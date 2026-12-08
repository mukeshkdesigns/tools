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
    setRightPreviewMode
  };
})(window);
