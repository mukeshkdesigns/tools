document.addEventListener('DOMContentLoaded', () => {
    const utils = window.MkdLottieUtils;
    const {
        formatBytes,
        rasterizeSVG,
        bindLottieUpload,
        readTransferJson,
        setRightPreviewMode,
        createSingleActionButton
    } = utils;
    // --- DOM REFS ---
    const dropZone           = document.getElementById('drop-zone');
    const fileInput          = document.getElementById('json-file-input');
    const errorMsg           = document.getElementById('error-msg');
    const uploadSection      = document.getElementById('upload-section');
    const conversionSection  = document.getElementById('conversion-section');
    const lottiePreview      = document.getElementById('lottie-preview');
    const gifResultImg       = document.getElementById('gif-result-img');
    const loadedFilename     = document.getElementById('detail-filename');
    const detailFilesize     = document.getElementById('detail-filesize');
    const dropDefault        = document.getElementById('drop-zone-default');
    const dropLoaded         = document.getElementById('drop-zone-loaded');
    const beforePreviewWrap  = document.getElementById('before-preview-wrap');
    const beforePreviewFrame = document.getElementById('before-preview-frame');
    const sourceAspectBox    = document.getElementById('source-aspect-box');
    const outputPreviewFrame = document.getElementById('output-preview-frame');
    const previewStatusBadge = document.getElementById('preview-status-badge');
    const controlsTitle      = document.getElementById('controls-panel-title');
    const exportFormatBadge  = document.getElementById('export-format-badge');
    const BADGE_ARROW_SVG    = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';

    // Settings DOM Refs
    const bgSelect           = document.getElementById('gif-bg-select');
    const resSelect          = document.getElementById('gif-resolution');
    const customBgWrap       = document.getElementById('gif-custom-bg-wrap');
    const customBgPicker     = document.getElementById('gif-custom-bg-picker');
    const customBgHex        = document.getElementById('gif-custom-bg-hex');
    const fpsSelect          = document.getElementById('gif-fps');
    const speedSelect        = document.getElementById('gif-speed');
    const qualitySelect      = document.getElementById('gif-quality');
    const loopSelect         = document.getElementById('gif-loop');

    const convertBtn         = document.getElementById('convert-btn');
    const conversionErrorMsg = document.getElementById('conversion-error-msg');
    const convertProgress    = createSingleActionButton(convertBtn, {
        errorEl: conversionErrorMsg,
        defaultLabel: 'Convert to GIF',
        onAction: runConversion
    });

    // Render elements
    const lottieContainer    = document.getElementById('lottie-render-container');
    const outputCanvas       = document.getElementById('render-canvas');

    let currentJsonData = null;
    let currentFilename = 'animation.json';
    let gifBlobUrl = null;
    let previewBlobUrl = null;

    const GIF_PRESETS = {
        sticker:   { fw: 320, fh: 320 },
        square:    { fw: 512, fh: 512 },
        landscape: { fw: 800, fh: 450 },
        vertical:  { fw: 450, fh: 800 }
    };
    const GIF_LABELS = {
        original:  'Original',
        sticker:   'Sticker',
        square:    'Square',
        landscape: 'Landscape',
        vertical:  'Vertical'
    };

    function getBgState() {
        return utils.resolveBgSetting(bgSelect, customBgPicker);
    }

    function updateDynamicLabels() {
        if (!currentJsonData) return;
        const { jsonW, jsonH } = utils.extractTiming(currentJsonData);
        utils.updateResolutionOptions(resSelect, jsonW, jsonH, GIF_LABELS, GIF_PRESETS, 800, false);
    }

    function updateAspectBox() {
        if (!currentJsonData) return;
        const jsonW = parseInt(currentJsonData.w, 10) || 800;
        const jsonH = parseInt(currentJsonData.h, 10) || 600;
        const qKey = resSelect ? resSelect.value : 'original';
        const { fw, fh } = utils.computeContainLayout(jsonW, jsonH, qKey, GIF_PRESETS, 800, false);
        utils.fitSourceAspectBox(beforePreviewFrame, sourceAspectBox, fw, fh);
    }
    window.addEventListener('resize', updateAspectBox);

    if (bgSelect) {
        bgSelect.addEventListener('change', () => {
            syncBackgroundUI();
            resetForReconvert();
        });
    }
    if (customBgPicker) {
        const onBgInput = () => {
            syncBackgroundUI();
            resetForReconvert();
        };
        customBgPicker.addEventListener('input', onBgInput);
        customBgPicker.addEventListener('change', onBgInput);
    }
    if (resSelect) resSelect.addEventListener('change', resetForReconvert);
    if (fpsSelect) fpsSelect.addEventListener('change', resetForReconvert);
    if (speedSelect) {
        speedSelect.addEventListener('change', () => {
            syncBackgroundUI();
            resetForReconvert();
        });
    }
    if (qualitySelect) qualitySelect.addEventListener('change', resetForReconvert);
    if (loopSelect) loopSelect.addEventListener('change', resetForReconvert);

    // --- CROSS CONNECTION (from Watermark Remover / Optimizer) ---
    readTransferJson((parsed) => {
        currentJsonData = parsed;
        currentFilename = 'animation.json';
        showPreview();
    }, 'animation.json');

    // --- UPLOAD LOGIC ---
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

    function syncBackgroundUI() {
        const { isTransparent, bgColor } = getBgState();
        if (controlsTitle) {
            controlsTitle.textContent = currentJsonData ? 'GIF Export Settings' : 'Upload Animation';
        }
        if (exportFormatBadge) {
            exportFormatBadge.innerHTML = !currentJsonData
                ? '.JSON'
                : `<span>.JSON</span>${BADGE_ARROW_SVG}<span>.GIF</span>`;
        }
        utils.syncCustomBgUI(bgSelect, customBgWrap, customBgPicker, customBgHex);
        utils.syncSourceStagePreview({
            beforePreviewFrame,
            sourceAspectBox,
            lottiePreview,
            isTransparent,
            bgColor,
            speed: speedSelect && speedSelect.value
        });
    }

    function showPreview() {
        setRightPreviewMode({ mode: 'source', playerEl: lottiePreview });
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
        if (detailFilesize) detailFilesize.textContent = formatBytes(blob.size);

        if (gifResultImg) {
            gifResultImg.removeAttribute('src');
        }
        if (gifBlobUrl) {
            URL.revokeObjectURL(gifBlobUrl);
            gifBlobUrl = null;
        }
        if (previewBlobUrl) {
            URL.revokeObjectURL(previewBlobUrl);
            previewBlobUrl = null;
        }
        previewBlobUrl = URL.createObjectURL(blob);
        if (lottiePreview) lottiePreview.load(previewBlobUrl);

        updateDynamicLabels();
        syncBackgroundUI();
        requestAnimationFrame(updateAspectBox);
        convertProgress.setConvertMode('Convert to GIF');
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        if (convertBtn) convertBtn.style.display = 'inline-flex';
    }

    function resetForReconvert() {
        if (gifResultImg) {
            gifResultImg.classList.remove('is-transparent-canvas');
            gifResultImg.removeAttribute('src');
        }
        if (outputPreviewFrame) {
            outputPreviewFrame.classList.remove('is-matte-stage');
        }
        if (gifBlobUrl) {
            URL.revokeObjectURL(gifBlobUrl);
            gifBlobUrl = null;
        }
        setRightPreviewMode({ mode: currentJsonData ? 'source' : 'empty', playerEl: lottiePreview });
        if (currentJsonData) requestAnimationFrame(updateAspectBox);
        if (previewStatusBadge && currentJsonData) {
            previewStatusBadge.textContent = 'Source Lottie';
            previewStatusBadge.style.display = 'inline-flex';
        }
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        convertProgress.setConvertMode('Convert to GIF');
        if (convertBtn && currentJsonData) {
            convertBtn.style.display = 'inline-flex';
        }
    }
    syncBackgroundUI();

    function updateProgress(pct, msg) {
        convertProgress.update(pct, msg);
    }

    function showConversionError(msg) {
        convertProgress.error(msg);
        if (convertBtn) convertBtn.style.display = 'inline-flex';
    }

    // Fetch the web worker as a blob to bypass cross-origin restrictions on Web Workers
    async function getWorkerUrl() {
        const response = await fetch('https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js');
        if (!response.ok) throw new Error('Could not fetch gif.worker.js');
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    }

    // --- CONVERSION ENGINE ---
    async function runConversion() {
        if (!currentJsonData) return;
        convertProgress.start('Initializing encoder...');
        updateProgress(5, 'Initializing encoder...');

        try {
            if (!window.lottie) throw new Error('Lottie library failed to load.');
            if (typeof GIF === 'undefined') throw new Error('GIF library failed to load.');

            const { jsonW, jsonH, fps: originalFps, totalFrames: fallbackFrames } = utils.extractTiming(currentJsonData);
            const qKey = resSelect ? resSelect.value : 'original';
            const { fw, fh, drawW, drawH, offsetX, offsetY } = utils.computeContainLayout(jsonW, jsonH, qKey, GIF_PRESETS, 800, false);
            const fps = parseInt(fpsSelect.value, 10) || 24;
            const speed = parseFloat(speedSelect && speedSelect.value ? speedSelect.value : '1') || 1;
            const quality = parseInt(qualitySelect.value, 10) || 10;
            const repeat = parseInt(loopSelect && loopSelect.value !== undefined ? loopSelect.value : '0', 10);
            const { isTransparent, bgColor } = getBgState();

            const frameDelay = 1000 / fps;

            updateProgress(10, 'Loading worker...');
            const workerUrl = await getWorkerUrl();

            const TRANSPARENT_KEY_HEX = 0xfe01fe;
            const gif = new GIF({
                workers: 2,
                quality: quality,
                width: fw,
                height: fh,
                repeat: Number.isFinite(repeat) ? repeat : 0,
                workerScript: workerUrl,
                transparent: isTransparent ? TRANSPARENT_KEY_HEX : null,
                background: isTransparent ? '#fe01fe' : bgColor
            });

            updateProgress(15, 'Setting up rendering engine...');

            lottieContainer.innerHTML = '';
            lottieContainer.style.width = jsonW + 'px';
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

            await new Promise(resolve => {
                const timeout = setTimeout(resolve, 10000);
                animItem.addEventListener('DOMLoaded', () => { clearTimeout(timeout); resolve(); });
            });
            await new Promise(r => setTimeout(r, 400));

            const svgEl = lottieContainer.querySelector('svg');
            if (!svgEl) {
                animItem.destroy();
                lottieContainer.innerHTML = '';
                throw new Error('Lottie SVG not found.');
            }

            const srcTotalFrames = Math.max(1, Math.round(animItem.totalFrames || fallbackFrames));
            const srcDurationSec = srcTotalFrames / originalFps;
            const framesToCapture = Math.max(1, Math.round((srcDurationSec / speed) * fps));

            outputCanvas.width = fw;
            outputCanvas.height = fh;
            const outCtx = outputCanvas.getContext('2d', { alpha: true, willReadFrequently: true });

            updateProgress(20, 'Capturing frames...');

            try {
                for (let i = 0; i < framesToCapture; i++) {
                    const originalFrame = framesToCapture > 1
                        ? (i / (framesToCapture - 1)) * Math.max(0, srcTotalFrames - 1)
                        : 0;

                    animItem.goToAndStop(originalFrame, true);

                    const img = await rasterizeSVG(svgEl, drawW, drawH, jsonW, jsonH);

                    outCtx.clearRect(0, 0, fw, fh);
                    if (!isTransparent) {
                        outCtx.fillStyle = bgColor;
                        outCtx.fillRect(0, 0, fw, fh);
                    }
                    outCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

                    if (isTransparent) {
                        const frameData = outCtx.getImageData(0, 0, fw, fh);
                        const px = frameData.data;
                        for (let p = 0; p < px.length; p += 4) {
                            if (px[p + 3] < 128) {
                                px[p] = 254;
                                px[p + 1] = 1;
                                px[p + 2] = 254;
                                px[p + 3] = 255;
                            } else {
                                if (px[p] === 254 && px[p + 1] === 1 && px[p + 2] === 254) {
                                    px[p + 1] = 2;
                                }
                                px[p + 3] = 255;
                            }
                        }
                        outCtx.putImageData(frameData, 0, 0);
                    }

                    gif.addFrame(outCtx, { copy: true, delay: frameDelay, dispose: isTransparent ? 2 : 1 });

                    if (i % 5 === 0 || i === framesToCapture - 1) {
                        const progress = 20 + Math.round(((i + 1) / framesToCapture) * 40);
                        updateProgress(progress, `Capturing frames (${i + 1}/${framesToCapture})`);
                    }
                }
            } finally {
                animItem.destroy();
                lottieContainer.innerHTML = '';
            }

            updateProgress(60, 'Encoding GIF...');

            gif.on('progress', p => {
                const encProgress = 60 + Math.round(p * 38);
                updateProgress(encProgress, `Encoding GIF... ${Math.round(p * 100)}%`);
            });

            gif.on('finished', blob => {
                if (gifBlobUrl) URL.revokeObjectURL(gifBlobUrl);
                gifBlobUrl = URL.createObjectURL(blob);

                setRightPreviewMode({ mode: 'output', playerEl: lottiePreview });
                if (previewStatusBadge) {
                    previewStatusBadge.textContent = 'GIF Output';
                    previewStatusBadge.style.display = 'inline-flex';
                }
                utils.syncOutputStagePreview({
                    outputPreviewFrame,
                    mediaEl: gifResultImg,
                    isTransparent
                });
                if (gifResultImg) {
                    gifResultImg.src = gifBlobUrl;
                }

                convertProgress.setDownloadMode({
                    url: gifBlobUrl,
                    filename: currentFilename.replace(/\.json$/i, '') + '.gif',
                    label: 'Download GIF'
                });
                URL.revokeObjectURL(workerUrl);
            });

            gif.render();

        } catch (err) {
            console.error(err);
            showConversionError((err instanceof Error) ? err.message : String(err));
        }
    }
});
