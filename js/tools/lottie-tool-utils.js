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
          const parsed = JSON.parse(ev.target.result);
          if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.layers)) {
            throw new Error('Missing Lottie layers array.');
          }
          onLoaded(parsed, file.name);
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

  global.MkdLottieUtils = {
    formatBytes,
    loadScript,
    rasterizeSVG,
    bindLottieUpload,
    ensureFFmpeg,
    setFFmpegProgressHandler,
    extractTiming
  };
})(window);
