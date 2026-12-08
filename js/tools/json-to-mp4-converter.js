document.addEventListener('DOMContentLoaded', () => {
    const {
        formatBytes,
        loadScript,
        rasterizeSVG,
        bindLottieUpload,
        ensureFFmpeg,
        setFFmpegProgressHandler,
        readTransferJson,
        fitSourceAspectBox,
        setRightPreviewMode
    } = window.MkdLottieUtils;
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
    const sourceAspectBox = document.getElementById('source-aspect-box');
    const outputPreviewFrame = document.getElementById('output-preview-frame');
    const outputDownloadWrap = document.getElementById('output-download-wrap');
    const previewStatusBadge = document.getElementById('preview-status-badge');
    const controlsTitle     = document.getElementById('controls-panel-title');
    const exportFormatBadge = document.getElementById('export-format-badge');
    const BADGE_ARROW_SVG   = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
    const bgColorSelect     = document.getElementById('bg-color-select');
    const customBgWrap      = document.getElementById('mp4-custom-bg-wrap');
    const customBgPicker    = document.getElementById('mp4-custom-bg-picker');
    const customBgHex       = document.getElementById('mp4-custom-bg-hex');
    const qualitySelect     = document.getElementById('mp4-quality-select');
    const fpsSelect         = document.getElementById('mp4-fps-select');
    const speedSelect       = document.getElementById('mp4-speed-select');
    const convertBtn        = document.getElementById('convert-btn');
    const conversionErrorMsg = document.getElementById('conversion-error-msg');
    const convertProgress   = window.createButtonProgress(convertBtn, {
        errorEl: conversionErrorMsg,
        defaultText: 'Convert to MP4'
    });
    const downloadBtn       = document.getElementById('download-btn');
    const downloadBtnLabel  = document.getElementById('download-btn-label');
    const lottieContainer   = document.getElementById('lottie-render-container');
    const outputCanvas      = document.getElementById('render-canvas');

    let currentJsonData = null;
    let currentFilename = 'animation.json';
    let videoBlobUrl = null;
    let outputExtension = 'mp4';
    let previewBlobUrl = null;

    // --- CROSS CONNECTION (from Watermark Remover / Optimizer) ---
    readTransferJson((parsed, filename) => {
        currentJsonData = parsed;
        currentFilename = filename;
        showPreview();
    }, 'cleaned_animation.json');

    // --- DRAG & DROP ---
    bindLottieUpload({
        dropZone,
        fileInput,
        errorMsg,
        onLoaded: (parsed, filename) => {
            currentJsonData = parsed;
            currentFilename = filename;
            showPreview();
        }
    });

    function showPreview() {
        setRightPreviewMode({ mode: 'source', playerEl: lottiePreview });
        if (previewStatusBadge) {
            previewStatusBadge.textContent = 'Source Lottie';
            previewStatusBadge.style.display = 'inline-flex';
        }
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';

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

        updateDynamicSettingLabels();
        syncModeUI();
        requestAnimationFrame(updateAspectBox);
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        convertProgress.reset();
        if (convertBtn) convertBtn.style.display = 'inline-flex';
        if (videoBlobUrl) { URL.revokeObjectURL(videoBlobUrl); videoBlobUrl = null; }
    }

    function isTransparentMode() {
        return !!(bgColorSelect && bgColorSelect.value === 'transparent');
    }

    function getSolidBgColor() {
        const val = bgColorSelect ? bgColorSelect.value : 'white';
        if (val === 'black') return '#000000';
        if (val === 'custom') return (customBgPicker && customBgPicker.value) ? customBgPicker.value : '#111827';
        return '#ffffff';
    }

    function computePresetDims(jsonW, jsonH, presetKey, transparent) {
        const w = Math.max(2, parseInt(jsonW, 10) || 800);
        const h = Math.max(2, parseInt(jsonH, 10) || 600);
        const fixedSizes = {
            hd:       { fw: 1280, fh: 720 },
            fhd:      { fw: 1920, fh: 1080 },
            portrait: { fw: 1080, fh: 1920 },
            square:   { fw: 1080, fh: 1080 },
            '4k':     transparent ? { fw: 1920, fh: 1080 } : { fw: 3840, fh: 2160 }
        };

        let fw, fh;
        if (fixedSizes[presetKey]) {
            fw = fixedSizes[presetKey].fw;
            fh = fixedSizes[presetKey].fh;
        } else {
            const maxCap = transparent ? 1920 : 3840;
            const maxDim = Math.max(w, h);
            const scale = maxDim > maxCap ? (maxCap / maxDim) : 1;
            const rawW = Math.max(2, Math.round(w * scale));
            const rawH = Math.max(2, Math.round(h * scale));
            fw = Math.max(2, rawW % 2 === 0 ? rawW : rawW - 1);
            fh = Math.max(2, rawH % 2 === 0 ? rawH : rawH - 1);
        }

        // Fit original Lottie dimensions proportionally inside target canvas (contain, never stretched)
        const fitScale = Math.min(fw / w, fh / h);
        const drawW = Math.max(2, Math.round(w * fitScale));
        const drawH = Math.max(2, Math.round(h * fitScale));
        const offsetX = Math.round((fw - drawW) / 2);
        const offsetY = Math.round((fh - drawH) / 2);

        return { fw, fh, drawW, drawH, offsetX, offsetY };
    }

    function updateDynamicSettingLabels() {
        if (!currentJsonData) return;
        const jsonW = parseInt(currentJsonData.w, 10) || 800;
        const jsonH = parseInt(currentJsonData.h, 10) || 600;
        const rawFps = parseFloat(currentJsonData.fr);
        const srcFps = (Number.isFinite(rawFps) && rawFps > 0) ? Math.round(rawFps) : 30;
        const isTrans = isTransparentMode();

        if (qualitySelect) {
            const labels = {
                original: 'Original',
                hd:       'HD 720p',
                fhd:      'Full HD',
                portrait: 'Vertical / Reels',
                square:   'Square 1:1',
                '4k':     isTrans ? 'Max WebM' : '4K UHD'
            };
            Array.from(qualitySelect.options).forEach(opt => {
                const base = labels[opt.value] || opt.value;
                const { fw, fh } = computePresetDims(jsonW, jsonH, opt.value, isTrans);
                opt.textContent = `${base} (${fw}×${fh})`;
            });
            if (typeof window.refreshCustomSelect === 'function') {
                window.refreshCustomSelect(qualitySelect);
            }
        }

        if (fpsSelect) {
            const origOpt = Array.from(fpsSelect.options).find(o => o.value === 'original');
            if (origOpt) {
                origOpt.textContent = `Original (${srcFps} fps)`;
                if (typeof window.refreshCustomSelect === 'function') {
                    window.refreshCustomSelect(fpsSelect);
                }
            }
        }
    }

    function syncModeUI() {
        const isTrans = isTransparentMode();
        const isCustom = !!(bgColorSelect && bgColorSelect.value === 'custom');
        const bgColor = getSolidBgColor();
        const hasFile = !!currentJsonData;

        if (controlsTitle) {
            controlsTitle.textContent = hasFile ? 'Video Export Settings' : 'Upload Animation';
        }
        if (exportFormatBadge) {
            exportFormatBadge.innerHTML = !hasFile
                ? '.JSON'
                : `<span>.JSON</span>${BADGE_ARROW_SVG}<span>${isTrans ? '.WEBM' : '.MP4'}</span>`;
        }
        if (customBgWrap) {
            customBgWrap.style.display = isCustom ? 'flex' : 'none';
        }
        if (customBgHex && customBgPicker) {
            customBgHex.textContent = String(customBgPicker.value || '#111827').toUpperCase();
        }
        convertProgress.setDefaultText(isTrans ? 'Convert to WebM' : 'Convert to MP4');
        if (downloadBtnLabel) {
            downloadBtnLabel.textContent = isTrans ? 'Download WebM' : 'Download MP4';
        }
        if (sourceAspectBox) {
            sourceAspectBox.style.background = isTrans ? 'transparent' : bgColor;
            sourceAspectBox.style.boxShadow = isTrans ? 'none' : '0 4px 16px rgba(0, 0, 0, 0.12)';
        }
        if (lottiePreview) {
            lottiePreview.style.background = isTrans ? 'transparent' : bgColor;
            const speed = parseFloat(speedSelect && speedSelect.value ? speedSelect.value : '1') || 1;
            try {
                if (typeof lottiePreview.setSpeed === 'function') lottiePreview.setSpeed(speed);
            } catch (e) {}
        }
    }

    function updateAspectBox() {
        if (!currentJsonData) return;
        const jsonW = parseInt(currentJsonData.w, 10) || 800;
        const jsonH = parseInt(currentJsonData.h, 10) || 600;
        const qKey = qualitySelect ? qualitySelect.value : 'original';
        const { fw, fh } = computePresetDims(jsonW, jsonH, qKey, isTransparentMode());
        fitSourceAspectBox(beforePreviewFrame, sourceAspectBox, fw, fh);
    }
    window.addEventListener('resize', updateAspectBox);

    function resetForReconvert() {
        if (mp4ResultVideo) {
            mp4ResultVideo.pause();
            mp4ResultVideo.removeAttribute('src');
            mp4ResultVideo.load();
        }
        setRightPreviewMode({ mode: currentJsonData ? 'source' : 'empty', playerEl: lottiePreview });
        if (currentJsonData) requestAnimationFrame(updateAspectBox);
        if (previewStatusBadge && currentJsonData) {
            previewStatusBadge.textContent = 'Source Lottie';
            previewStatusBadge.style.display = 'inline-flex';
        }
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        convertProgress.reset();
        if (convertBtn && currentJsonData) {
            convertBtn.style.display = 'inline-flex';
            syncModeUI();
        }
    }

    if (bgColorSelect) {
        bgColorSelect.addEventListener('change', () => {
            updateDynamicSettingLabels();
            syncModeUI();
            resetForReconvert();
        });
    }
    if (customBgPicker) {
        customBgPicker.addEventListener('input', () => {
            syncModeUI();
            resetForReconvert();
        });
    }
    if (qualitySelect) {
        qualitySelect.addEventListener('change', () => {
            resetForReconvert();
        });
    }
    if (fpsSelect) fpsSelect.addEventListener('change', resetForReconvert);
    if (speedSelect) {
        speedSelect.addEventListener('change', () => {
            syncModeUI();
            resetForReconvert();
        });
    }
    syncModeUI();

    function updateProgress(pct, msg) {
        convertProgress.update(pct, msg);
    }

    function showConversionError(msg) {
        syncModeUI();
        convertProgress.error(msg);
        if (convertBtn) convertBtn.style.display = 'inline-flex';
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
        const candidateLevels = Array.from(new Set([minLevel.code, '2a', '32', '33', '34', '1f']));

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

    async function encodeTransparentWebM({ animItem, svgEl, jsonW, jsonH, fw, fh, drawW, drawH, offsetX, offsetY, fps, outFrames, srcTotalFrames, qCfg, targetBitrate }) {
        updateProgress(16, 'Loading transparent WebM encoder...');
        const ffmpeg = await ensureFFmpeg();

        outputCanvas.width  = fw;
        outputCanvas.height = fh;
        const outCtx = outputCanvas.getContext('2d', { alpha: true });

        updateProgress(20, `${fw}×${fh}px — ${outFrames} frames @ ${fps}fps (Alpha WebM)`);
        const writtenFiles = [];

        try {
            for (let i = 0; i < outFrames; i++) {
                const sampleFrame = outFrames > 1
                    ? (i / (outFrames - 1)) * Math.max(0, srcTotalFrames - 1)
                    : 0;
                animItem.goToAndStop(sampleFrame, true);
                const img = await rasterizeSVG(svgEl, drawW, drawH, jsonW, jsonH);
                outCtx.clearRect(0, 0, fw, fh);
                outCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

                const pngBlob = await new Promise((resolve, reject) => {
                    outputCanvas.toBlob(
                        b => b ? resolve(b) : reject(new Error('Failed to capture transparent frame.')),
                        'image/png'
                    );
                });
                const fname = `f_${String(i).padStart(5, '0')}.png`;
                await ffmpeg.writeFile(fname, new Uint8Array(await pngBlob.arrayBuffer()));
                writtenFiles.push(fname);

                updateProgress(20 + Math.round(((i + 1) / outFrames) * 45), `Preparing frame ${i + 1} / ${outFrames}`);
            }

            updateProgress(68, 'Encoding transparent WebM...');
            setFFmpegProgressHandler((p) => {
                const clamped = Math.max(0, Math.min(1, p));
                updateProgress(68 + Math.round(clamped * 28), `Encoding WebM... ${Math.round(clamped * 100)}%`);
            });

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
            setFFmpegProgressHandler(null);
            if (exitCode !== 0) {
                throw new Error('Transparent WebM encoder exited with code ' + exitCode);
            }

            const webmData = await ffmpeg.readFile('output.webm');
            if (!webmData || webmData.byteLength === 0) {
                throw new Error('Generated WebM file was empty.');
            }
            return new Blob([webmData.buffer], { type: 'video/webm' });
        } finally {
            setFFmpegProgressHandler(null);
            for (const f of writtenFiles) {
                try { await ffmpeg.deleteFile(f); } catch (e) {}
            }
            try { await ffmpeg.deleteFile('output.webm'); } catch (e) {}
        }
    }

    async function encodeOpaqueMP4({ animItem, svgEl, jsonW, jsonH, fw, fh, drawW, drawH, offsetX, offsetY, fps, outFrames, srcTotalFrames, bgColor, targetBitrate }) {
        const selectedCodec = await selectVideoEncoderConfig(fw, fh, fps, targetBitrate);
        updateProgress(18, `${fw}×${fh}px — ${outFrames} frames @ ${fps}fps`);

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

        for (let i = 0; i < outFrames; i++) {
            const sampleFrame = outFrames > 1
                ? (i / (outFrames - 1)) * Math.max(0, srcTotalFrames - 1)
                : 0;
            animItem.goToAndStop(sampleFrame, true);
            const img = await rasterizeSVG(svgEl, drawW, drawH, jsonW, jsonH);

            outCtx.clearRect(0, 0, fw, fh);
            outCtx.fillStyle = bgColor || '#ffffff';
            outCtx.fillRect(0, 0, fw, fh);
            outCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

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
            updateProgress(25 + Math.round(((i + 1) / outFrames) * 63), `Frame ${i + 1} / ${outFrames}`);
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
        convertProgress.start(isTransparent ? 'Converting to WebM...' : 'Converting to MP4...');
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
            const srcFps = (Number.isFinite(rawFps) && rawFps > 0) ? rawFps : 30;
            const selectedFps = (fpsSelect && fpsSelect.value !== 'original') ? parseFloat(fpsSelect.value) : srcFps;
            const fps = (Number.isFinite(selectedFps) && selectedFps > 0) ? selectedFps : srcFps;
            const speed = parseFloat(speedSelect && speedSelect.value ? speedSelect.value : '1') || 1;
            const bgColor = getSolidBgColor();

            const rawIp = parseFloat(currentJsonData.ip);
            const ip    = Number.isFinite(rawIp) ? rawIp : 0;
            const rawOp = parseFloat(currentJsonData.op);
            const op    = (Number.isFinite(rawOp) && rawOp > ip) ? rawOp : (ip + srcFps * 3);
            const fallbackFrames = Math.max(1, Math.round(op - ip));

            const qualityPresets = {
                original: { bpp: 0.22, minBitrate: 2_500_000, maxBitrate: 20_000_000, vpxCpu: '4', vpxCrf: '20' },
                hd:       { bpp: 0.16, minBitrate: 1_800_000, maxBitrate: 8_000_000,  vpxCpu: '4', vpxCrf: '24' },
                fhd:      { bpp: 0.24, minBitrate: 3_500_000, maxBitrate: 16_000_000, vpxCpu: '3', vpxCrf: '16' },
                portrait: { bpp: 0.24, minBitrate: 3_500_000, maxBitrate: 16_000_000, vpxCpu: '3', vpxCrf: '16' },
                square:   { bpp: 0.22, minBitrate: 2_800_000, maxBitrate: 12_000_000, vpxCpu: '4', vpxCrf: '18' },
                '4k':     { bpp: 0.30, minBitrate: 8_000_000, maxBitrate: 35_000_000, vpxCpu: '3', vpxCrf: '12' }
            };
            const qKey = (qualitySelect && qualityPresets[qualitySelect.value]) ? qualitySelect.value : 'original';
            const qCfg = qualityPresets[qKey];
            const { fw, fh, drawW, drawH, offsetX, offsetY } = computePresetDims(jsonW, jsonH, qKey, isTransparent);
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

            const srcTotalFrames = Math.max(1, Math.round(animItem.totalFrames || fallbackFrames));
            const srcDurationSec = srcTotalFrames / srcFps;
            const outFrames = Math.max(1, Math.round((srcDurationSec / speed) * fps));
            let outputBlob;

            try {
                if (isTransparent) {
                    outputBlob = await encodeTransparentWebM({ animItem, svgEl, jsonW, jsonH, fw, fh, drawW, drawH, offsetX, offsetY, fps, outFrames, srcTotalFrames, qCfg, targetBitrate });
                } else {
                    outputBlob = await encodeOpaqueMP4({ animItem, svgEl, jsonW, jsonH, fw, fh, drawW, drawH, offsetX, offsetY, fps, outFrames, srcTotalFrames, bgColor, targetBitrate });
                }
            } finally {
                animItem.destroy();
                lottieContainer.innerHTML = '';
            }

            if (videoBlobUrl) {
                URL.revokeObjectURL(videoBlobUrl);
            }
            videoBlobUrl = URL.createObjectURL(outputBlob);

            setRightPreviewMode({ mode: 'output', playerEl: lottiePreview });
            if (previewStatusBadge) {
                previewStatusBadge.textContent = isTransparent ? 'WebM Output' : 'MP4 Output';
                previewStatusBadge.style.display = 'inline-flex';
            }
            if (mp4ResultVideo) {
                mp4ResultVideo.style.background = 'transparent';
                mp4ResultVideo.src = videoBlobUrl;
                mp4ResultVideo.play().catch(() => {});
            }
            if (outputDownloadWrap) outputDownloadWrap.style.display = 'block';

            convertProgress.reset();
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
