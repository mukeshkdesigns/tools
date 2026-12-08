/* ============================================================
   Shared Browser Utilities for Lottie Tools
   ============================================================ */
(function (global) {
  function formatBytes(bytes, decimals = 2) {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Failed to load script: ' + src));
      document.head.appendChild(s);
    });
  }

  function rasterizeSVG(svgEl, outWidth, outHeight, viewWidth, viewHeight) {
    return new Promise((resolve, reject) => {
      const clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
      clone.setAttribute('width', outWidth);
      clone.setAttribute('height', outHeight);
      clone.setAttribute('viewBox', `0 0 ${viewWidth} ${viewHeight}`);

      const rawSvgStr = new XMLSerializer().serializeToString(clone);
      const svgStr = rawSvgStr.replace(/url\((['"]?)(?:https?:|file:|blob:)[^#)'"]*#/gi, 'url($1#');
      const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      const img = new Image();
      img.onload = () => {
        resolve(img);
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to rasterize SVG frame'));
      };
      img.src = url;
    });
  }

  function bindLottieUpload({ dropZone, fileInput, errorMsg, onLoaded }) {
    if (!dropZone || !fileInput) return;

    ['dragenter', 'dragover'].forEach((evt) => {
      dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.style.background = 'var(--bg-muted, #f3f4f6)';
      }, false);
    });

    ['dragleave', 'drop'].forEach((evt) => {
      dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.style.background = 'var(--bg-color)';
      }, false);
    });

    function handleFile(file) {
      if (errorMsg) errorMsg.style.display = 'none';
      if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
        if (errorMsg) {
          errorMsg.textContent = 'Please upload a valid Lottie .json file.';
          errorMsg.style.display = 'block';
        }
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const rawText = ev.target.result;
          const parsed = JSON.parse(rawText);
          if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.layers)) {
            throw new Error('Missing Lottie layers array.');
          }
          onLoaded(parsed, file.name, rawText);
        } catch {
          if (errorMsg) {
            errorMsg.textContent = 'Failed to parse Lottie .json file.';
            errorMsg.style.display = 'block';
          }
        }
      };
      reader.readAsText(file);
    }

    dropZone.addEventListener('drop', (e) => {
      if (e.dataTransfer?.files?.length) handleFile(e.dataTransfer.files[0]);
    });
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      if (e.target.files?.length) handleFile(e.target.files[0]);
    });
  }

  let ffmpegInstance = null;
  let activeFFmpegProgress = null;

  function setFFmpegProgressHandler(fn) {
    activeFFmpegProgress = fn;
  }

  async function ensureFFmpeg(onStatus) {
    if (ffmpegInstance && ffmpegInstance.loaded) return ffmpegInstance;
    if (typeof onStatus === 'function') onStatus('Loading FFmpeg engine...');
    await loadScript('/tools/js/ffmpeg/ffmpeg.js');
    if (!global.FFmpegWASM || typeof global.FFmpegWASM.FFmpeg !== 'function') {
      throw new Error('FFmpeg runtime failed to initialize.');
    }
    const ff = new global.FFmpegWASM.FFmpeg();
    ff.on('progress', ({ progress }) => {
      if (typeof activeFFmpegProgress === 'function' && Number.isFinite(progress)) {
        activeFFmpegProgress(progress);
      }
    });
    const base = global.location.origin + '/tools/js/ffmpeg/';
    await ff.load({
      coreURL: base + 'ffmpeg-core.js',
      wasmURL: base + 'ffmpeg-core.wasm'
    });
    ffmpegInstance = ff;
    return ff;
  }

  function extractTiming(jsonData, overrideFps) {
    const jsonW = parseInt(jsonData.w, 10) || 800;
    const jsonH = parseInt(jsonData.h, 10) || 600;
    const rawFps = parseFloat(jsonData.fr);
    const sourceFps = (Number.isFinite(rawFps) && rawFps > 0) ? rawFps : 30;
    const rawIp = parseFloat(jsonData.ip);
    const ip = Number.isFinite(rawIp) ? rawIp : 0;
    const rawOp = parseFloat(jsonData.op);
    const op = (Number.isFinite(rawOp) && rawOp > ip) ? rawOp : (ip + sourceFps * 3);
    const sourceFrames = Math.max(1, Math.round(op - ip));
    const fps = (overrideFps && overrideFps > 0) ? overrideFps : sourceFps;
    const durationSec = sourceFrames / sourceFps;
    const totalFrames = (overrideFps && overrideFps > 0)
      ? Math.max(1, Math.round(durationSec * fps))
      : sourceFrames;

    return { jsonW, jsonH, sourceFps, fps, totalFrames, durationSec };
  }

  function readTransferJson(onLoaded, defaultFilename = 'cleaned_animation.json') {
    const transferData = sessionStorage.getItem('transfer_json_data');
    if (transferData) {
      try {
        const parsed = JSON.parse(transferData);
        sessionStorage.removeItem('transfer_json_data');
        onLoaded(parsed, defaultFilename, transferData);
        return;
      } catch (e) {
        console.error('Failed to parse transferred JSON', e);
      }
    }

    try {
      const request = indexedDB.open('LottieTransferDB', 3);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('transfers')) {
          db.createObjectStore('transfers');
        }
      };
      request.onblocked = () => console.warn('IndexedDB blocked because another tab is open.');
      request.onsuccess = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('transfers')) {
          db.close();
          return;
        }
        const tx = db.transaction('transfers', 'readonly');
        const getReq = tx.objectStore('transfers').get('transfer_json_data');
        getReq.onsuccess = () => {
          if (!getReq.result) {
            db.close();
            return;
          }
          try {
            const rawText = getReq.result;
            const parsed = JSON.parse(rawText);
            onLoaded(parsed, defaultFilename, rawText);
            const delTx = db.transaction('transfers', 'readwrite');
            delTx.objectStore('transfers').delete('transfer_json_data');
            delTx.oncomplete = () => db.close();
          } catch (err) {
            console.error('Failed to parse transferred IndexedDB JSON', err);
            db.close();
          }
        };
        getReq.onerror = () => db.close();
      };
    } catch (err) {
      console.warn('Could not check IndexedDB', err);
    }
  }

  function writeTransferJson(jsonStr, targetPath) {
    if (!jsonStr) {
      console.error('No JSON data available to transfer.');
      return;
    }
    try {
      const request = indexedDB.open('LottieTransferDB', 3);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('transfers')) {
          db.createObjectStore('transfers');
        }
      };
      request.onblocked = () => {
        alert('Please close other tool tabs to allow the database to update, then try again.');
      };
      request.onsuccess = (e) => {
        const db = e.target.result;
        const tx = db.transaction('transfers', 'readwrite');
        tx.objectStore('transfers').put(jsonStr, 'transfer_json_data');
        tx.oncomplete = () => {
          db.close();
          global.location.href = targetPath + '?nocache=' + Date.now();
        };
        tx.onerror = () => {
          db.close();
          console.error('Transaction error', tx.error);
          alert('Error saving file to database.');
        };
      };
      request.onerror = (e) => {
        console.error('IndexedDB error', e.target.error);
        alert('Error opening database for transfer.');
      };
    } catch (err) {
      console.error('Error transferring data', err);
      alert('Failed to initiate transfer.');
    }
  }

  function fitSourceAspectBox(frameEl, boxEl, w, h) {
    if (!frameEl || !boxEl) return;
    const width = parseFloat(w) || 800;
    const height = parseFloat(h) || 600;
    const rect = frameEl.getBoundingClientRect();
    const styles = window.getComputedStyle(frameEl);
    const padX = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
    const padY = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
    const availW = Math.max(80, rect.width - padX);
    const availH = Math.max(80, rect.height - padY);
    if (rect.width <= 0 || rect.height <= 0) return;
    const scale = Math.min(availW / width, availH / height);
    boxEl.style.width = Math.max(40, Math.round(width * scale)) + 'px';
    boxEl.style.height = Math.max(40, Math.round(height * scale)) + 'px';
  }

  function setRightPreviewMode(opts = {}) {
    const mode = opts.mode || 'empty';
    const emptyState = document.getElementById(opts.emptyStateId || 'preview-empty-state');
    const sourceWrap = document.getElementById(opts.sourceWrapId || 'preview-source-wrap');
    const activeStage = document.getElementById(opts.activeStageId || 'preview-stage-active');
    const activeDisplay = opts.activeDisplay || 'flex';
    const player = opts.playerEl || null;

    if (emptyState) emptyState.style.display = mode === 'empty' ? 'flex' : 'none';
    if (sourceWrap) sourceWrap.style.display = mode === 'source' ? 'flex' : 'none';
    if (activeStage) activeStage.style.display = mode === 'output' ? activeDisplay : 'none';

    if (player) {
      try {
        if (mode === 'source') {
          if (typeof player.play === 'function') player.play();
        } else {
          if (typeof player.pause === 'function') player.pause();
        }
      } catch (e) {}
    }
  }

  const DOWNLOAD_ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>';

  /**
   * Triggers a client-side file download from an object URL or data URL.
   * @param {string} url
   * @param {string} filename
   */
  function triggerFileDownload(url, filename) {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'animation';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  /**
   * Binds a single Convert/Process button that transitions into Download mode on completion
   * and reverts cleanly when settings change or a new file is uploaded.
   * @param {HTMLButtonElement|null} button
   * @param {Object} opts
   */
  function createSingleActionButton(button, opts = {}) {
    let currentDefault = opts.defaultLabel || (button ? button.textContent.trim() : '');
    const progress = (typeof global.createButtonProgress === 'function')
      ? global.createButtonProgress(button, { errorEl: opts.errorEl || null, defaultText: currentDefault })
      : { setDefaultText() {}, start() {}, update() {}, reset() {}, error() {} };

    let downloadPayload = null;

    function getLabelEl() {
      return button ? button.querySelector('.btn-progress-label') : null;
    }

    function setDefaultText(text) {
      currentDefault = text;
      if (!downloadPayload) {
        progress.setDefaultText(text);
      }
    }

    function setConvertMode(nextLabel) {
      downloadPayload = null;
      if (nextLabel) currentDefault = nextLabel;
      progress.setDefaultText(currentDefault);
      progress.reset();
      if (button) {
        button.classList.remove('is-download-ready');
        button.disabled = false;
      }
      const lbl = getLabelEl();
      if (lbl) lbl.textContent = currentDefault;
    }

    function setDownloadMode({ url, filename, label }) {
      downloadPayload = { url, filename };
      progress.reset();
      if (button) {
        button.classList.add('is-download-ready');
        button.disabled = false;
      }
      const lbl = getLabelEl();
      const text = label || 'Download';
      if (lbl) {
        const span = document.createElement('span');
        span.textContent = text;
        lbl.innerHTML = DOWNLOAD_ICON_SVG;
        lbl.appendChild(span);
      } else if (button) {
        const span = document.createElement('span');
        span.textContent = text;
        button.innerHTML = DOWNLOAD_ICON_SVG;
        button.appendChild(span);
      }
    }

    if (button && typeof opts.onAction === 'function') {
      button.addEventListener('click', () => {
        if (downloadPayload && downloadPayload.url) {
          triggerFileDownload(downloadPayload.url, downloadPayload.filename);
          return;
        }
        opts.onAction();
      });
    }

    return {
      setDefaultText,
      start: (msg) => {
        downloadPayload = null;
        if (button) button.classList.remove('is-download-ready');
        progress.start(msg);
      },
      update: progress.update,
      reset: () => setConvertMode(),
      error: (msg) => {
        downloadPayload = null;
        if (button) button.classList.remove('is-download-ready');
        progress.error(msg);
      },
      setConvertMode,
      setDownloadMode
    };
  }

  function computeContainLayout(jsonW, jsonH, presetKey, fixedSizes = {}, maxCap = 3840, evenDims = false) {
    const w = Math.max(2, parseInt(jsonW, 10) || 800);
    const h = Math.max(2, parseInt(jsonH, 10) || 600);
    let fw, fh;

    if (fixedSizes && fixedSizes[presetKey]) {
      fw = fixedSizes[presetKey].fw;
      fh = fixedSizes[presetKey].fh;
    } else {
      const maxDim = Math.max(w, h);
      const scale = maxDim > maxCap ? (maxCap / maxDim) : 1;
      const rawW = Math.max(2, Math.round(w * scale));
      const rawH = Math.max(2, Math.round(h * scale));
      fw = evenDims ? Math.max(2, rawW % 2 === 0 ? rawW : rawW - 1) : rawW;
      fh = evenDims ? Math.max(2, rawH % 2 === 0 ? rawH : rawH - 1) : rawH;
    }

    const fitScale = Math.min(fw / w, fh / h);
    const drawW = Math.max(2, Math.round(w * fitScale));
    const drawH = Math.max(2, Math.round(h * fitScale));
    const offsetX = Math.round((fw - drawW) / 2);
    const offsetY = Math.round((fh - drawH) / 2);

    return { fw, fh, drawW, drawH, offsetX, offsetY };
  }

  function updateResolutionOptions(selectEl, jsonW, jsonH, labelMap, fixedSizes, maxCap = 3840, evenDims = false) {
    if (!selectEl) return;
    Array.from(selectEl.options).forEach(opt => {
      const base = (labelMap && labelMap[opt.value]) || opt.value;
      const { fw, fh } = computeContainLayout(jsonW, jsonH, opt.value, fixedSizes, maxCap, evenDims);
      opt.textContent = `${base} (${fw}×${fh})`;
    });
    if (typeof global.refreshCustomSelect === 'function') {
      global.refreshCustomSelect(selectEl);
    }
  }

  function updateOriginalFpsOption(fpsSelectEl, srcFps) {
    if (!fpsSelectEl) return;
    const origOpt = Array.from(fpsSelectEl.options).find(o => o.value === 'original');
    if (origOpt) {
      origOpt.textContent = `Original (${srcFps} fps)`;
      if (typeof global.refreshCustomSelect === 'function') {
        global.refreshCustomSelect(fpsSelectEl);
      }
    }
  }

  function resolveBgSetting(bgSelect, customPicker) {
    const val = bgSelect ? bgSelect.value : 'transparent';
    if (val === 'transparent') return { isTransparent: true, isCustom: false, bgColor: 'transparent' };
    if (val === 'custom') {
      const hex = (customPicker && customPicker.value) ? customPicker.value : '#111827';
      return { isTransparent: false, isCustom: true, bgColor: hex };
    }
    return { isTransparent: false, isCustom: false, bgColor: '#ffffff' };
  }

  function syncCustomBgUI(bgSelect, customWrap, customPicker, customHex) {
    const isCustom = !!(bgSelect && bgSelect.value === 'custom');
    if (customWrap) customWrap.style.display = isCustom ? 'flex' : 'none';
    if (customHex && customPicker) {
      customHex.textContent = String(customPicker.value || '#111827').toUpperCase();
    }
  }

  function syncSourceStagePreview({ beforePreviewFrame, sourceAspectBox, lottiePreview, isTransparent, bgColor, speed }) {
    if (beforePreviewFrame) {
      beforePreviewFrame.classList.toggle('is-matte-stage', !!isTransparent);
    }
    if (sourceAspectBox) {
      sourceAspectBox.classList.toggle('is-transparent-canvas', !!isTransparent);
      sourceAspectBox.style.backgroundColor = isTransparent ? '' : (bgColor || '#ffffff');
      sourceAspectBox.style.backgroundImage = isTransparent ? '' : 'none';
      sourceAspectBox.style.border = isTransparent ? '' : 'none';
      sourceAspectBox.style.boxShadow = isTransparent ? '' : '0 4px 16px rgba(0, 0, 0, 0.12)';
    }
    if (lottiePreview) {
      lottiePreview.style.background = isTransparent ? 'transparent' : (bgColor || '#ffffff');
      const spd = parseFloat(speed || '1') || 1;
      try {
        if (typeof lottiePreview.setSpeed === 'function') lottiePreview.setSpeed(spd);
      } catch (e) {}
    }
  }

  function syncOutputStagePreview({ outputPreviewFrame, mediaEl, isTransparent }) {
    if (outputPreviewFrame) {
      outputPreviewFrame.classList.toggle('is-matte-stage', !!isTransparent);
    }
    if (mediaEl) {
      mediaEl.classList.toggle('is-transparent-canvas', !!isTransparent);
      mediaEl.style.background = isTransparent ? '' : 'transparent';
    }
  }

  global.MkdLottieUtils = {
    formatBytes,
    loadScript,
    rasterizeSVG,
    bindLottieUpload,
    ensureFFmpeg,
    setFFmpegProgressHandler,
    extractTiming,
    readTransferJson,
    writeTransferJson,
    fitSourceAspectBox,
    setRightPreviewMode,
    triggerFileDownload,
    createSingleActionButton,
    computeContainLayout,
    updateResolutionOptions,
    updateOriginalFpsOption,
    resolveBgSetting,
    syncCustomBgUI,
    syncSourceStagePreview,
    syncOutputStagePreview
  };
})(window);
