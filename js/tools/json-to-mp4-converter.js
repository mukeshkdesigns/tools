document.addEventListener('DOMContentLoaded', () => {
    const {
        formatBytes,
        loadScript,
        rasterizeSVG,
        bindLottieUpload,
        ensureFFmpeg,
        setFFmpegProgressHandler,
        readTransferJson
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
        convertProgress.reset();
        if (convertBtn) convertBtn.style.display = 'inline-flex';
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
        convertProgress.setDefaultText(isTrans ? 'Convert to WebM' : 'Convert to MP4');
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
        convertProgress.reset();
        if (convertBtn && currentJsonData) {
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

    async function encodeTransparentWebM({ animItem, svgEl, jsonW, jsonH, fw, fh, fps, totalFrames, qCfg, targetBitrate }) {
        updateProgress(16, 'Loading transparent WebM encoder...');
        const ffmpeg = await ensureFFmpeg();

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
