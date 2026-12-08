document.addEventListener('DOMContentLoaded', () => {
    const utils              = window.MkdLottieUtils;
    const dropZone           = document.getElementById('drop-zone');
    const fileInput          = document.getElementById('json-file-input');
    const errorMsg           = document.getElementById('error-msg');
    const uploadSection      = document.getElementById('upload-section');
    const conversionSection  = document.getElementById('conversion-section');
    const lottiePreview      = document.getElementById('lottie-preview');
    const webmResultVideo    = document.getElementById('webm-result-video');
    const loadedFilename     = document.getElementById('detail-filename');
    const detailFilesize     = document.getElementById('detail-filesize');
    const dropDefault        = document.getElementById('drop-zone-default');
    const dropLoaded         = document.getElementById('drop-zone-loaded');
    const beforePreviewWrap  = document.getElementById('before-preview-wrap');
    const beforePreviewFrame = document.getElementById('before-preview-frame');
    const sourceAspectBox  = document.getElementById('source-aspect-box');
    const outputPreviewFrame = document.getElementById('output-preview-frame');
    const previewStatusBadge = document.getElementById('preview-status-badge');
    const controlsTitle      = document.getElementById('controls-panel-title');
    const exportFormatBadge  = document.getElementById('export-format-badge');
    const BADGE_ARROW_SVG    = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';

    const bgModeSelect       = document.getElementById('bg-mode-select');
    const customBgWrap       = document.getElementById('webm-custom-bg-wrap');
    const customBgPicker     = document.getElementById('webm-custom-bg-picker');
    const customBgHex        = document.getElementById('webm-custom-bg-hex');
    const qualitySelect      = document.getElementById('webm-quality-select');
    const fpsSelect          = document.getElementById('webm-fps-select');
    const speedSelect        = document.getElementById('webm-speed-select');
    const convertBtn         = document.getElementById('convert-btn');
    const conversionErrorMsg = document.getElementById('conversion-error-msg');
    const convertProgress    = utils.createSingleActionButton(convertBtn, {
        errorEl: conversionErrorMsg,
        defaultLabel: 'Convert to WebM',
        onAction: runConversion
    });
    const lottieContainer    = document.getElementById('lottie-render-container');
    const outputCanvas       = document.getElementById('render-canvas');

    let currentJsonData = null;
    let currentFilename = 'animation.json';
    let videoBlobUrl    = null;
    let previewBlobUrl  = null;

    const WEBM_PRESETS = {
        hd:       { fw: 1280, fh: 720 },
        fhd:      { fw: 1920, fh: 1080 },
        portrait: { fw: 1080, fh: 1920 },
        square:   { fw: 1080, fh: 1080 }
    };
    const WEBM_LABELS = {
        original: 'Original',
        hd:       'HD 720p',
        fhd:      'Full HD',
        portrait: 'Vertical',
        square:   'Square 1:1'
    };

    function getBgState() {
        return utils.resolveBgSetting(bgModeSelect, customBgPicker);
    }

    function updateDynamicLabels() {
        if (!currentJsonData) return;
        const { jsonW, jsonH, fps } = utils.extractTiming(currentJsonData);
        utils.updateResolutionOptions(qualitySelect, jsonW, jsonH, WEBM_LABELS, WEBM_PRESETS, 1920, true);
        utils.updateOriginalFpsOption(fpsSelect, Math.round(fps));
    }

    function syncModeUI() {
        const { isTransparent, bgColor } = getBgState();
        const hasFile = !!currentJsonData;
        if (controlsTitle) {
            controlsTitle.textContent = hasFile ? 'WebM Export Settings' : 'Upload Animation';
        }
        if (exportFormatBadge) {
            exportFormatBadge.innerHTML = !hasFile
                ? '.JSON'
                : `<span>.JSON</span>${BADGE_ARROW_SVG}<span>.WEBM</span>`;
        }
        utils.syncCustomBgUI(bgModeSelect, customBgWrap, customBgPicker, customBgHex);
        if (sourceAspectBox) {
            sourceAspectBox.style.background = isTransparent ? 'transparent' : bgColor;
            sourceAspectBox.style.boxShadow = isTransparent ? 'none' : '0 4px 16px rgba(0, 0, 0, 0.12)';
        }
        if (lottiePreview) {
            lottiePreview.style.background = isTransparent ? 'transparent' : bgColor;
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
        const { fw, fh } = utils.computeContainLayout(jsonW, jsonH, qKey, WEBM_PRESETS, 1920, true);
        utils.fitSourceAspectBox(beforePreviewFrame, sourceAspectBox, fw, fh);
    }
    window.addEventListener('resize', updateAspectBox);

    function resetForReconvert() {
        if (webmResultVideo) {
            webmResultVideo.pause();
            webmResultVideo.removeAttribute('src');
            webmResultVideo.load();
        }
        if (videoBlobUrl) {
            URL.revokeObjectURL(videoBlobUrl);
            videoBlobUrl = null;
        }
        utils.setRightPreviewMode({ mode: currentJsonData ? 'source' : 'empty', playerEl: lottiePreview });
        if (currentJsonData) requestAnimationFrame(updateAspectBox);
        if (previewStatusBadge && currentJsonData) {
            previewStatusBadge.textContent = 'Source Lottie';
            previewStatusBadge.style.display = 'inline-flex';
        }
        convertProgress.setConvertMode('Convert to WebM');
        if (convertBtn && currentJsonData) {
            convertBtn.style.display = 'inline-flex';
        }
    }

    function showPreview() {
        utils.setRightPreviewMode({ mode: 'source', playerEl: lottiePreview });
        if (previewStatusBadge) {
            previewStatusBadge.textContent = 'Source Lottie';
            previewStatusBadge.style.display = 'inline-flex';
        }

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
        if (detailFilesize) detailFilesize.textContent = utils.formatBytes(blob.size);

        if (webmResultVideo) {
            webmResultVideo.pause();
            webmResultVideo.removeAttribute('src');
            webmResultVideo.load();
        }
        if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
        previewBlobUrl = URL.createObjectURL(blob);
        if (lottiePreview) lottiePreview.load(previewBlobUrl);

        updateDynamicLabels();
        syncModeUI();
        requestAnimationFrame(updateAspectBox);
        convertProgress.setConvertMode('Convert to WebM');
        if (videoBlobUrl) {
            URL.revokeObjectURL(videoBlobUrl);
            videoBlobUrl = null;
        }
    }

    utils.bindLottieUpload({
        dropZone,
        fileInput,
        errorMsg,
        onLoaded: (parsed, filename) => {
            currentJsonData = parsed;
            currentFilename = filename;
            showPreview();
        }
    });

    if (bgModeSelect) {
        bgModeSelect.addEventListener('change', () => {
            syncModeUI();
            resetForReconvert();
        });
    }
    if (customBgPicker) {
        const onBgInput = () => {
            syncModeUI();
            resetForReconvert();
        };
        customBgPicker.addEventListener('input', onBgInput);
        customBgPicker.addEventListener('change', onBgInput);
    }
    if (qualitySelect) qualitySelect.addEventListener('change', resetForReconvert);
    if (fpsSelect) fpsSelect.addEventListener('change', resetForReconvert);
    if (speedSelect) {
        speedSelect.addEventListener('change', () => {
            syncModeUI();
            resetForReconvert();
        });
    }
    syncModeUI();

    async function runConversion() {
        if (!currentJsonData) return;
        const { isTransparent, bgColor } = getBgState();
        convertProgress.start('Preparing WebM encoder...');
        convertProgress.update(5, 'Loading WebM encoder...');

        const writtenFiles = [];
        let animItem = null;
        let ffmpeg = null;

        try {
            await utils.loadScript('https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js');
            if (!window.lottie) throw new Error('Lottie library failed to load.');

            const { jsonW, jsonH, fps: srcFps, totalFrames: fallbackFrames } = utils.extractTiming(currentJsonData);
            const selectedFps = (fpsSelect && fpsSelect.value !== 'original') ? parseFloat(fpsSelect.value) : srcFps;
            const fps = (Number.isFinite(selectedFps) && selectedFps > 0) ? selectedFps : srcFps;
            const speed = parseFloat(speedSelect && speedSelect.value ? speedSelect.value : '1') || 1;
            const qKey = qualitySelect ? qualitySelect.value : 'original';
            const { fw, fh, drawW, drawH, offsetX, offsetY } = utils.computeContainLayout(jsonW, jsonH, qKey, WEBM_PRESETS, 1920, true);
            const targetBitrate = Math.min(20_000_000, Math.max(2_500_000, Math.round(fw * fh * fps * 0.22)));

            convertProgress.update(10, 'Loading FFmpeg core...');
            ffmpeg = await utils.ensureFFmpeg();

            lottieContainer.innerHTML = '';
            lottieContainer.style.width = jsonW + 'px';
            lottieContainer.style.height = jsonH + 'px';
            if (typeof window.lottie.setLocationHref === 'function') {
                window.lottie.setLocationHref('');
            }

            animItem = window.lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: false,
                autoplay: false,
                animationData: JSON.parse(JSON.stringify(currentJsonData))
            });

            convertProgress.update(15, 'Loading animation assets...');
            if (!animItem.isLoaded) {
                await new Promise((resolve) => {
                    const timeout = setTimeout(resolve, 10000);
                    animItem.addEventListener('DOMLoaded', () => { clearTimeout(timeout); resolve(); });
                });
            }
            await new Promise((r) => setTimeout(r, 300));

            const svgEl = lottieContainer.querySelector('svg');
            if (!svgEl) throw new Error('Lottie SVG not found.');

            const srcTotalFrames = Math.max(1, Math.round(animItem.totalFrames || fallbackFrames));
            const srcDurationSec = srcTotalFrames / srcFps;
            const outFrames = Math.max(1, Math.round((srcDurationSec / speed) * fps));

            outputCanvas.width = fw;
            outputCanvas.height = fh;
            const outCtx = outputCanvas.getContext('2d', { alpha: true });

            for (let i = 0; i < outFrames; i++) {
                const sampleFrame = outFrames > 1
                    ? (i / (outFrames - 1)) * Math.max(0, srcTotalFrames - 1)
                    : 0;
                animItem.goToAndStop(sampleFrame, true);
                const img = await utils.rasterizeSVG(svgEl, drawW, drawH, jsonW, jsonH);
                outCtx.clearRect(0, 0, fw, fh);
                if (!isTransparent) {
                    outCtx.fillStyle = bgColor;
                    outCtx.fillRect(0, 0, fw, fh);
                }
                outCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

                const pngBlob = await new Promise((resolve, reject) => {
                    outputCanvas.toBlob(
                        (b) => b ? resolve(b) : reject(new Error('Failed to capture frame.')),
                        'image/png'
                    );
                });
                const fname = `f_${String(i).padStart(5, '0')}.png`;
                await ffmpeg.writeFile(fname, new Uint8Array(await pngBlob.arrayBuffer()));
                writtenFiles.push(fname);

                convertProgress.update(20 + Math.round(((i + 1) / outFrames) * 45), `Preparing frame ${i + 1} / ${outFrames}`);
            }

            convertProgress.update(68, 'Encoding WebM...');
            utils.setFFmpegProgressHandler((p) => {
                const clamped = Math.max(0, Math.min(1, p));
                convertProgress.update(68 + Math.round(clamped * 29), `Encoding WebM... ${Math.round(clamped * 100)}%`);
            });

            const exitCode = await ffmpeg.exec([
                '-framerate', String(fps),
                '-i', 'f_%05d.png',
                '-c:v', 'libvpx',
                '-pix_fmt', isTransparent ? 'yuva420p' : 'yuv420p',
                '-auto-alt-ref', '0',
                '-deadline', 'realtime',
                '-cpu-used', '4',
                '-crf', '18',
                '-b:v', String(targetBitrate),
                '-y',
                'output.webm'
            ]);
            utils.setFFmpegProgressHandler(null);

            if (exitCode !== 0) {
                throw new Error('WebM encoder exited with code ' + exitCode);
            }

            const webmData = await ffmpeg.readFile('output.webm');
            if (!webmData || webmData.byteLength === 0) {
                throw new Error('Generated WebM file was empty.');
            }

            const outputBlob = new Blob([webmData.buffer], { type: 'video/webm' });
            if (videoBlobUrl) URL.revokeObjectURL(videoBlobUrl);
            videoBlobUrl = URL.createObjectURL(outputBlob);

            utils.setRightPreviewMode({ mode: 'output', playerEl: lottiePreview });
            if (previewStatusBadge) {
                previewStatusBadge.textContent = 'WebM Output';
                previewStatusBadge.style.display = 'inline-flex';
            }
            if (webmResultVideo) {
                webmResultVideo.style.background = 'transparent';
                webmResultVideo.src = videoBlobUrl;
                webmResultVideo.play().catch(() => {});
            }

            convertProgress.setDownloadMode({
                url: videoBlobUrl,
                filename: currentFilename.replace(/\.json$/i, '') + '.webm',
                label: 'Download WebM'
            });
        } catch (err) {
            console.error('[LOTTIE→WEBM]', err);
            convertProgress.error((err instanceof Error) ? err.message : String(err));
        } finally {
            utils.setFFmpegProgressHandler(null);
            if (animItem) {
                try { animItem.destroy(); } catch (e) {}
            }
            lottieContainer.innerHTML = '';
            if (ffmpeg) {
                for (const f of writtenFiles) {
                    try { await ffmpeg.deleteFile(f); } catch (e) {}
                }
                try { await ffmpeg.deleteFile('output.webm'); } catch (e) {}
            }
        }
    }
});

