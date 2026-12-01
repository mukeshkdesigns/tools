document.addEventListener('DOMContentLoaded', () => {
    // --- DOM REFS ---
    const dropZone          = document.getElementById('drop-zone');
    const fileInput         = document.getElementById('json-file-input');
    const errorMsg          = document.getElementById('error-msg');
    const uploadSection     = document.getElementById('upload-section');
    const conversionSection = document.getElementById('conversion-section');
    const lottiePreview     = document.getElementById('lottie-preview');
    const mp4ResultVideo    = document.getElementById('mp4-result-video');
    const loadedFilename    = document.getElementById('detail-filename');
    const detailFilesize    = document.getElementById('detail-filesize');
    const dropDefault       = document.getElementById('drop-zone-default');
    const dropLoaded        = document.getElementById('drop-zone-loaded');
    const beforePreviewWrap = document.getElementById('before-preview-wrap');
    const beforePreviewFrame = document.getElementById('before-preview-frame');
    const outputPreviewFrame = document.getElementById('output-preview-frame');
    const outputDownloadWrap = document.getElementById('output-download-wrap');
    const emptyPreviewTitle = document.getElementById('empty-preview-title');
    const emptyPreviewSub   = document.getElementById('empty-preview-sub');
    const controlsTitle     = document.getElementById('controls-panel-title');
    const exportFormatBadge = document.getElementById('export-format-badge');
    const BADGE_ARROW_SVG   = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
    const bgColorSelect     = document.getElementById('bg-color-select');
    const qualitySelect     = document.getElementById('mp4-quality-select');
    const convertBtn        = document.getElementById('convert-btn');
    const convertBtnProgress = document.getElementById('convert-btn-progress');
    const convertBtnLabel   = document.getElementById('convert-btn-label');
    const conversionErrorMsg = document.getElementById('conversion-error-msg');
    const downloadBtn       = document.getElementById('download-btn');
    const downloadBtnLabel  = document.getElementById('download-btn-label');

    function formatBytes(bytes, decimals = 2) {
        if (!bytes) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
    }
    const lottieContainer   = document.getElementById('lottie-render-container');
    const outputCanvas      = document.getElementById('render-canvas');

    let currentJsonData = null;
    let currentFilename = 'animation.json';
    let videoBlobUrl = null;
    let outputExtension = 'mp4';
    let previewBlobUrl = null;
    let ffmpegInstance = null;
    let activeFFmpegProgress = null;

    // --- CROSS CONNECTION (from Watermark Remover) ---
    // Try sessionStorage first (for backward compatibility if any old tab remains)
    const transferData = sessionStorage.getItem('transfer_json_data');
    if (transferData) {
        try {
            currentJsonData = JSON.parse(transferData);
            currentFilename = 'cleaned_animation.json';
            sessionStorage.removeItem('transfer_json_data');
            showPreview();
        } catch (e) {
            console.error('Failed to parse transferred JSON', e);
        }
    } else {
        // Check IndexedDB for large file transfers
        const request = indexedDB.open("LottieTransferDB", 3);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('transfers')) {
                db.createObjectStore('transfers');
            }
        };
        request.onblocked = () => {
            console.warn("IndexedDB blocked because another tab is open.");
        };
        request.onsuccess = (e) => {
            const db = e.target.result;
            if (db.objectStoreNames.contains('transfers')) {
                const tx = db.transaction('transfers', 'readonly');
                const store = tx.objectStore('transfers');
                const getReq = store.get('transfer_json_data');
                getReq.onsuccess = () => {
                    if (getReq.result) {
                        try {
                            currentJsonData = JSON.parse(getReq.result);
                            currentFilename = 'cleaned_animation.json';
                            showPreview();
                            
                            // Delete it after reading so it doesn't show up again
                            const delTx = db.transaction('transfers', 'readwrite');
                            delTx.objectStore('transfers').delete('transfer_json_data');
                            delTx.oncomplete = () => db.close();
                        } catch (err) {
                            console.error('Failed to parse transferred IndexedDB JSON', err);
                            db.close();
                        }
                    } else {
                        db.close();
                    }
                };
                getReq.onerror = () => db.close();
            } else {
                db.close();
            }
        };
    }

    // --- DRAG & DROP ---
    ['dragenter', 'dragover'].forEach(evt => {
        dropZone.addEventListener(evt, e => { e.preventDefault(); e.stopPropagation(); dropZone.style.background = 'var(--bg-muted, #f3f4f6)'; }, false);
    });
    ['dragleave', 'drop'].forEach(evt => {
        dropZone.addEventListener(evt, e => { e.preventDefault(); e.stopPropagation(); dropZone.style.background = 'var(--bg-color)'; }, false);
    });
    dropZone.addEventListener('drop', e => { if (e.dataTransfer.files?.length) handleFile(e.dataTransfer.files[0]); });
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => { if (e.target.files?.length) handleFile(e.target.files[0]); });

    function handleFile(file) {
        errorMsg.style.display = 'none';
        if (!file.name.endsWith('.json') && file.type !== 'application/json') {
            errorMsg.textContent = 'Please upload a valid Lottie .json file.';
            errorMsg.style.display = 'block';
            return;
        }
        const reader = new FileReader();
        reader.onload = ev => {
            try {
                currentJsonData = JSON.parse(ev.target.result);
                currentFilename = file.name;
                showPreview();
            } catch {
                errorMsg.textContent = 'Failed to parse JSON file.';
                errorMsg.style.display = 'block';
            }
        };
        reader.readAsText(file);
    }

    function showPreview() {
        const emptyState = document.getElementById('preview-empty-state');
        const activeStage = document.getElementById('preview-stage-active');
        if (emptyState) emptyState.style.display = 'flex';
        if (activeStage) activeStage.style.display = 'none';
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        if (emptyPreviewTitle) emptyPreviewTitle.textContent = 'Ready to Convert';
        if (emptyPreviewSub) emptyPreviewSub.textContent = 'Choose Background & Quality on the left, then click Convert to preview and download your video.';

        if (dropDefault) dropDefault.style.display = 'none';
        if (dropLoaded) dropLoaded.style.display = 'flex';
        if (uploadSection) uploadSection.style.flex = '0 0 auto';
        if (dropZone) {
            dropZone.classList.remove('is-stretch');
            dropZone.classList.add('is-compact');
        }
        if (beforePreviewWrap) beforePreviewWrap.style.display = 'block';
        conversionSection.style.display = 'block';

        const blob = new Blob([JSON.stringify(currentJsonData)], { type: 'application/json' });
        if (loadedFilename) loadedFilename.textContent = currentFilename;
        if (detailFilesize) detailFilesize.textContent = formatBytes(blob.size);
        if (mp4ResultVideo) {
            mp4ResultVideo.pause();
            mp4ResultVideo.removeAttribute('src');
            mp4ResultVideo.load();
        }
        if (previewBlobUrl) { URL.revokeObjectURL(previewBlobUrl); previewBlobUrl = null; }
        previewBlobUrl = URL.createObjectURL(blob);
        if (lottiePreview) lottiePreview.load(previewBlobUrl);

        syncModeUI();
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        if (convertBtnProgress) convertBtnProgress.style.width = '0%';
        if (convertBtn) {
            convertBtn.classList.remove('is-converting');
            convertBtn.disabled = false;
            convertBtn.style.display = 'inline-flex';
        }
        if (videoBlobUrl) { URL.revokeObjectURL(videoBlobUrl); videoBlobUrl = null; }
    }

    function isTransparentMode() {
        return !!(bgColorSelect && bgColorSelect.value === 'transparent');
    }

    function syncModeUI() {
        const isTrans = isTransparentMode();
        const hasFile = !!currentJsonData;
        if (controlsTitle) {
            controlsTitle.textContent = hasFile ? 'Video Export Settings' : 'Upload Animation';
        }
        if (exportFormatBadge) {
            exportFormatBadge.innerHTML = !hasFile
                ? '.JSON'
                : `<span>.JSON</span>${BADGE_ARROW_SVG}<span>${isTrans ? '.WEBM' : '.MP4'}</span>`;
        }
        if (convertBtnLabel) {
            convertBtnLabel.textContent = isTrans ? 'Convert to WebM' : 'Convert to MP4';
        }
        if (downloadBtnLabel) {
            downloadBtnLabel.textContent = isTrans ? 'Download WebM' : 'Download MP4';
        }
        if (beforePreviewFrame) {
            beforePreviewFrame.classList.toggle('solid-bg-stage', !isTrans);
        }
        if (lottiePreview) {
            lottiePreview.style.background = isTrans ? 'transparent' : '#ffffff';
        }
    }

    function resetForReconvert() {
        const emptyState = document.getElementById('preview-empty-state');
        const activeStage = document.getElementById('preview-stage-active');
        if (mp4ResultVideo) {
            mp4ResultVideo.pause();
            mp4ResultVideo.removeAttribute('src');
            mp4ResultVideo.load();
        }
        if (activeStage) activeStage.style.display = 'none';
        if (emptyState && currentJsonData) emptyState.style.display = 'flex';
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        if (convertBtnProgress) convertBtnProgress.style.width = '0%';
        if (convertBtn && currentJsonData) {
            convertBtn.classList.remove('is-converting');
            convertBtn.disabled = false;
            convertBtn.style.display = 'inline-flex';
            syncModeUI();
        }
    }

    if (bgColorSelect) {
        bgColorSelect.addEventListener('change', () => {
            syncModeUI();
            resetForReconvert();
        });
    }
    if (qualitySelect) qualitySelect.addEventListener('change', resetForReconvert);
    syncModeUI();

    function updateProgress(pct, msg) {
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        if (convertBtn) convertBtn.classList.add('is-converting');
        if (convertBtnProgress) {
            convertBtnProgress.style.width = Math.max(0, Math.min(100, pct)) + '%';
        }
        if (convertBtnLabel && msg !== undefined) {
            convertBtnLabel.textContent = msg;
        }
    }

    function showConversionError(msg) {
        if (convertBtnProgress) convertBtnProgress.style.width = '0%';
        if (convertBtn) {
            convertBtn.classList.remove('is-converting');
            convertBtn.disabled = false;
            convertBtn.style.display = 'inline-flex';
            syncModeUI();
        }
        if (conversionErrorMsg) {
            conversionErrorMsg.textContent = 'Error: ' + msg;
            conversionErrorMsg.style.display = 'block';
        }
    }

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
            const s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = () => reject(new Error('Failed to load: ' + src));
            document.head.appendChild(s);
        });
    }

    // Rasterize an SVG element onto an image at target pixel dimensions while preserving original viewBox
    function rasterizeSVG(svgEl, outWidth, outHeight, viewWidth, viewHeight) {
        return new Promise((resolve, reject) => {
            // Clone and set explicit dimensions + namespaces on the SVG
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

    // Pick a universally playable H.264 (AVC) WebCodecs configuration (no B-frames)
    async function selectVideoEncoderConfig(fw, fh, fps, targetBitrate) {
        const mbW = Math.ceil(fw / 16);
        const mbH = Math.ceil(fh / 16);
        const frameMBs = mbW * mbH;
        const mbRate = frameMBs * fps;
        const bitrate = targetBitrate || Math.min(12_000_000, Math.max(2_500_000, Math.round(fw * fh * fps * 0.18)));

        const levels = [
            { code: '1f', maxMBs: 3600, maxRate: 108000 },
            { code: '20', maxMBs: 5120, maxRate: 216000 },
            { code: '28', maxMBs: 8192, maxRate: 245760 },
            { code: '2a', maxMBs: 8704, maxRate: 522240 },
            { code: '32', maxMBs: 22080, maxRate: 589824 },
            { code: '33', maxMBs: 36864, maxRate: 983040 },
            { code: '34', maxMBs: 36864, maxRate: 2073600 }
        ];
        const minLevel = levels.find(l => frameMBs <= l.maxMBs && mbRate <= l.maxRate) || levels[levels.length - 1];
        const candidateLevels = Array.from(new Set([minLevel.code, '2a', '32', '33', '1f']));

        const avcConfigs = [];
        const profiles = ['4200', '42E0', '4d00', '6400'];
        for (const hw of ['no-preference', 'prefer-software']) {
            for (const prof of profiles) {
                for (const lvl of candidateLevels) {
                    avcConfigs.push({
                        muxerCodec: 'avc',
                        encoderConfig: {
                            codec: `avc1.${prof}${lvl}`,
                            width: fw,
                            height: fh,
                            bitrate,
                            framerate: fps,
                            hardwareAcceleration: hw,
                            latencyMode: 'realtime',
                            avc: { format: 'avc' }
                        }
                    });
                }
            }
        }

        // Fallback to VP9 only if browser lacks H.264 WebCodecs support
        const vp9Level = (frameMBs * 256 > 921600 || fps > 30) ? '41' : '31';
        const fallbackConfigs = [
            ...avcConfigs,
            {
                muxerCodec: 'vp9',
                encoderConfig: {
                    codec: `vp09.00.${vp9Level}.08`,
                    width: fw,
                    height: fh,
                    bitrate,
                    framerate: fps,
                    latencyMode: 'quality'
                }
            }
        ];

        for (const candidate of fallbackConfigs) {
            try {
                const support = await VideoEncoder.isConfigSupported(candidate.encoderConfig);
                if (support && support.supported) {
                    const resolvedConfig = Object.assign({}, support.config || candidate.encoderConfig);
                    if (candidate.encoderConfig.avc) {
                        resolvedConfig.avc = candidate.encoderConfig.avc;
                    }
                    return {
                        muxerCodec: candidate.muxerCodec,
                        encoderConfig: resolvedConfig
                    };
                }
            } catch (e) {
                // Continue probing next candidate codec
            }
        }
        throw new Error('No supported MP4 video encoder found in this browser.');
    }

    async function ensureFFmpegLoaded() {
        if (ffmpegInstance && ffmpegInstance.loaded) return ffmpegInstance;
        await loadScript('/tools/js/ffmpeg/ffmpeg.js');
        if (!window.FFmpegWASM || typeof window.FFmpegWASM.FFmpeg !== 'function') {
            throw new Error('FFmpeg library failed to load.');
        }
        ffmpegInstance = new window.FFmpegWASM.FFmpeg();
        ffmpegInstance.on('progress', ({ progress }) => {
            if (typeof activeFFmpegProgress === 'function' && Number.isFinite(progress)) {
                activeFFmpegProgress(progress);
            }
        });
        const base = window.location.origin + '/tools/js/ffmpeg/';
        await ffmpegInstance.load({
            coreURL: base + 'ffmpeg-core.js',
            wasmURL: base + 'ffmpeg-core.wasm'
        });
        return ffmpegInstance;
    }

    async function encodeTransparentWebM({ animItem, svgEl, jsonW, jsonH, fw, fh, fps, totalFrames, qCfg, targetBitrate }) {
        updateProgress(16, 'Loading transparent WebM encoder...');
        const ffmpeg = await ensureFFmpegLoaded();

        outputCanvas.width  = fw;
        outputCanvas.height = fh;
        const outCtx = outputCanvas.getContext('2d', { alpha: true });

        updateProgress(20, `${fw}×${fh}px — ${totalFrames} frames @ ${fps}fps (Alpha WebM)`);
        const writtenFiles = [];

        try {
            for (let i = 0; i < totalFrames; i++) {
                animItem.goToAndStop(i, true);
                const img = await rasterizeSVG(svgEl, fw, fh, jsonW, jsonH);
                outCtx.clearRect(0, 0, fw, fh);
                outCtx.drawImage(img, 0, 0, fw, fh);

                const pngBlob = await new Promise((resolve, reject) => {
                    outputCanvas.toBlob(
                        b => b ? resolve(b) : reject(new Error('Failed to capture transparent frame.')),
                        'image/png'
                    );
                });
                const fname = `f_${String(i).padStart(5, '0')}.png`;
                await ffmpeg.writeFile(fname, new Uint8Array(await pngBlob.arrayBuffer()));
                writtenFiles.push(fname);

                updateProgress(20 + Math.round(((i + 1) / totalFrames) * 45), `Preparing frame ${i + 1} / ${totalFrames}`);
            }

            updateProgress(68, 'Encoding transparent WebM...');
            activeFFmpegProgress = (p) => {
                const clamped = Math.max(0, Math.min(1, p));
                updateProgress(68 + Math.round(clamped * 28), `Encoding WebM... ${Math.round(clamped * 100)}%`);
            };

            const exitCode = await ffmpeg.exec([
                '-framerate', String(fps),
                '-i', 'f_%05d.png',
                '-c:v', 'libvpx',
                '-pix_fmt', 'yuva420p',
                '-auto-alt-ref', '0',
                '-deadline', 'realtime',
                '-cpu-used', qCfg.vpxCpu,
                '-crf', qCfg.vpxCrf,
                '-b:v', String(targetBitrate),
                '-y',
                'output.webm'
            ]);
            activeFFmpegProgress = null;
            if (exitCode !== 0) {
                throw new Error('Transparent WebM encoder exited with code ' + exitCode);
            }

            const webmData = await ffmpeg.readFile('output.webm');
            if (!webmData || webmData.byteLength === 0) {
                throw new Error('Generated WebM file was empty.');
            }
            return new Blob([webmData.buffer], { type: 'video/webm' });
        } finally {
            activeFFmpegProgress = null;
            for (const f of writtenFiles) {
                try { await ffmpeg.deleteFile(f); } catch (e) {}
            }
            try { await ffmpeg.deleteFile('output.webm'); } catch (e) {}
        }
    }

    async function encodeOpaqueMP4({ animItem, svgEl, jsonW, jsonH, fw, fh, fps, totalFrames, targetBitrate }) {
        const selectedCodec = await selectVideoEncoderConfig(fw, fh, fps, targetBitrate);
        updateProgress(18, `${fw}×${fh}px — ${totalFrames} frames @ ${fps}fps`);

        outputCanvas.width  = fw;
        outputCanvas.height = fh;
        const outCtx = outputCanvas.getContext('2d');

        const { Muxer, ArrayBufferTarget } = Mp4Muxer;
        const muxTarget = new ArrayBufferTarget();
        const muxer = new Muxer({
            target: muxTarget,
            video: { codec: selectedCodec.muxerCodec, width: fw, height: fh },
            fastStart: 'in-memory'
        });

        let encError = null;
        const encoder = new VideoEncoder({
            output: (chunk, meta) => {
                try {
                    muxer.addVideoChunk(chunk, meta);
                } catch (e) {
                    encError = e;
                }
            },
            error: e => { encError = e; }
        });
        encoder.configure(selectedCodec.encoderConfig);
        await new Promise(r => setTimeout(r, 80));
        if (encError) throw new Error('Encoder init: ' + encError.message);

        updateProgress(25, 'Encoding frames...');
        const keyframeInterval = Math.max(1, Math.round(fps));

        for (let i = 0; i < totalFrames; i++) {
            animItem.goToAndStop(i, true);
            const img = await rasterizeSVG(svgEl, fw, fh, jsonW, jsonH);

            outCtx.clearRect(0, 0, fw, fh);
            outCtx.fillStyle = '#ffffff';
            outCtx.fillRect(0, 0, fw, fh);
            outCtx.drawImage(img, 0, 0, fw, fh);

            const timestamp = Math.round((i / fps) * 1_000_000);
            const nextTimestamp = Math.round(((i + 1) / fps) * 1_000_000);
            const duration = Math.max(1, nextTimestamp - timestamp);
            const vf = new VideoFrame(outputCanvas, { timestamp, duration });
            encoder.encode(vf, { keyFrame: i === 0 || (i % keyframeInterval === 0) });
            vf.close();

            if (encoder.encodeQueueSize > 8) {
                await new Promise(r => setTimeout(r, 10));
            }

            if (encError) throw encError;
            updateProgress(25 + Math.round(((i + 1) / totalFrames) * 63), `Frame ${i + 1} / ${totalFrames}`);
        }

        updateProgress(90, 'Finalizing...');
        await encoder.flush();
        encoder.close();
        if (encError) throw encError;
        muxer.finalize();
        if (!muxTarget.buffer || muxTarget.buffer.byteLength === 0) {
            throw new Error('Generated MP4 file was empty.');
        }
        return new Blob([muxTarget.buffer], { type: 'video/mp4' });
    }

    // --- CONVERSION ENGINE (Original -> MP4 | Transparent -> Alpha WebM) ---
    convertBtn.addEventListener('click', async () => {
        const isTransparent = isTransparentMode();
        outputExtension = isTransparent ? 'webm' : 'mp4';
        convertBtn.disabled = true;
        convertBtn.classList.add('is-converting');
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        if (convertBtnLabel) {
            convertBtnLabel.textContent = isTransparent ? 'Converting to WebM...' : 'Converting to MP4...';
        }
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        updateProgress(5, 'Checking browser...');

        try {
            if (!isTransparent) {
                if (typeof VideoEncoder === 'undefined') throw new Error('WebCodecs not supported. Use Chrome 94+.');
                if (typeof Mp4Muxer === 'undefined') throw new Error('MP4 library not loaded. Hard refresh (Ctrl+F5).');
            }

            updateProgress(8, 'Loading animation engine...');
            await loadScript('https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js');
            if (!window.lottie) throw new Error('Lottie library failed to load.');

            const jsonW = parseInt(currentJsonData.w, 10) || 800;
            const jsonH = parseInt(currentJsonData.h, 10) || 600;
            const rawFps = parseFloat(currentJsonData.fr);
            const fps   = (Number.isFinite(rawFps) && rawFps > 0) ? rawFps : 30;
            const rawIp = parseFloat(currentJsonData.ip);
            const ip    = Number.isFinite(rawIp) ? rawIp : 0;
            const rawOp = parseFloat(currentJsonData.op);
            const op    = (Number.isFinite(rawOp) && rawOp > ip) ? rawOp : (ip + fps * 3);
            const fallbackFrames = Math.max(1, Math.round(op - ip));

            const qualityPresets = {
                low:      { scale: 1, bpp: 0.08, minBitrate: 1_000_000, maxBitrate: 3_500_000, vpxCpu: '6', vpxCrf: '32' },
                balanced: { scale: 1, bpp: 0.18, minBitrate: 2_500_000, maxBitrate: 10_000_000, vpxCpu: '4', vpxCrf: '22' },
                high:     { scale: 1, bpp: 0.28, minBitrate: 4_000_000, maxBitrate: 16_000_000, vpxCpu: '3', vpxCrf: '15' },
                ultra:    { scale: 2, bpp: 0.35, minBitrate: 6_000_000, maxBitrate: 24_000_000, vpxCpu: '3', vpxCrf: '10' }
            };
            const qKey = (qualitySelect && qualityPresets[qualitySelect.value]) ? qualitySelect.value : 'balanced';
            const qCfg = qualityPresets[qKey];

            // Compute scaled even dimensions required by YUV420 encoders
            const maxDim = Math.max(jsonW, jsonH);
            const maxAllowedDim = isTransparent ? 1920 : 2560;
            const effectiveScale = (maxDim * qCfg.scale > maxAllowedDim) ? (maxAllowedDim / maxDim) : qCfg.scale;
            const rawW = Math.max(2, Math.round(jsonW * effectiveScale));
            const rawH = Math.max(2, Math.round(jsonH * effectiveScale));
            const fw = Math.max(2, rawW % 2 === 0 ? rawW : rawW - 1);
            const fh = Math.max(2, rawH % 2 === 0 ? rawH : rawH - 1);

            const targetBitrate = Math.min(qCfg.maxBitrate, Math.max(qCfg.minBitrate, Math.round(fw * fh * fps * qCfg.bpp)));

            updateProgress(12, 'Setting up SVG renderer...');

            lottieContainer.innerHTML = '';
            lottieContainer.style.width  = jsonW + 'px';
            lottieContainer.style.height = jsonH + 'px';

            if (typeof window.lottie.setLocationHref === 'function') {
                window.lottie.setLocationHref('');
            }
            const animItem = window.lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: false,
                autoplay: false,
                animationData: JSON.parse(JSON.stringify(currentJsonData))
            });

            updateProgress(15, 'Loading animation assets...');
            if (!animItem.isLoaded) {
                await new Promise(resolve => {
                    const timeout = setTimeout(resolve, 10000);
                    animItem.addEventListener('DOMLoaded', () => { clearTimeout(timeout); resolve(); });
                });
            }
            await new Promise(r => setTimeout(r, 350));

            const svgEl = lottieContainer.querySelector('svg');
            if (!svgEl) throw new Error('Lottie SVG not found.');

            const totalFrames = Math.max(1, Math.round(animItem.totalFrames || fallbackFrames));
            let outputBlob;

            try {
                if (isTransparent) {
                    outputBlob = await encodeTransparentWebM({ animItem, svgEl, jsonW, jsonH, fw, fh, fps, totalFrames, qCfg, targetBitrate });
                } else {
                    outputBlob = await encodeOpaqueMP4({ animItem, svgEl, jsonW, jsonH, fw, fh, fps, totalFrames, targetBitrate });
                }
            } finally {
                animItem.destroy();
                lottieContainer.innerHTML = '';
            }

            if (videoBlobUrl) {
                URL.revokeObjectURL(videoBlobUrl);
            }
            videoBlobUrl = URL.createObjectURL(outputBlob);

            const emptyState = document.getElementById('preview-empty-state');
            const activeStage = document.getElementById('preview-stage-active');
            if (emptyState) emptyState.style.display = 'none';
            if (activeStage) activeStage.style.display = 'flex';
            if (outputPreviewFrame) {
                outputPreviewFrame.classList.toggle('solid-bg-stage', !isTransparent);
            }
            if (mp4ResultVideo) {
                mp4ResultVideo.style.background = isTransparent ? 'transparent' : '#ffffff';
                mp4ResultVideo.src = videoBlobUrl;
                mp4ResultVideo.play().catch(() => {});
            }
            if (outputDownloadWrap) outputDownloadWrap.style.display = 'block';

            if (convertBtnProgress) convertBtnProgress.style.width = '0%';
            if (convertBtn) {
                convertBtn.classList.remove('is-converting');
                convertBtn.disabled = false;
            }
            syncModeUI();

            downloadBtn.onclick = () => {
                const a = document.createElement('a');
                a.href = videoBlobUrl;
                a.download = currentFilename.replace(/\.json$/i, '') + '.' + outputExtension;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            };

        } catch (err) {
            console.error('[JSON→VIDEO]', err);
            showConversionError((err instanceof Error) ? err.message : String(err));
        }
    });
});
