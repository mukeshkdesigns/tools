document.addEventListener('DOMContentLoaded', () => {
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
    const outputPreviewFrame = document.getElementById('output-preview-frame');
    const outputDownloadWrap = document.getElementById('output-download-wrap');
    const emptyPreviewTitle  = document.getElementById('empty-preview-title');
    const emptyPreviewSub    = document.getElementById('empty-preview-sub');
    const controlsTitle      = document.getElementById('controls-panel-title');
    const exportFormatBadge  = document.getElementById('export-format-badge');
    const BADGE_ARROW_SVG    = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';

    // Settings DOM Refs
    const presetBtns         = document.querySelectorAll('.preset-btn');
    const presetHint         = document.getElementById('preset-hint');
    const fpsSelect          = document.getElementById('gif-fps');
    const qualitySelect      = document.getElementById('gif-quality');
    const transparentCheck   = document.getElementById('gif-transparent');

    const toggleAdvancedBtn  = document.getElementById('toggle-advanced-btn');
    const advancedSettings   = document.getElementById('advanced-settings-container');

    const convertBtn         = document.getElementById('convert-btn');
    const downloadBtn        = document.getElementById('download-btn');
    const conversionErrorMsg = document.getElementById('conversion-error-msg');
    const convertProgress    = window.createButtonProgress(convertBtn, {
        errorEl: conversionErrorMsg,
        defaultText: 'Convert to GIF'
    });

    // Render elements
    const lottieContainer    = document.getElementById('lottie-render-container');
    const outputCanvas       = document.getElementById('render-canvas');

    let currentJsonData = null;
    let currentFilename = 'animation.json';
    let gifBlobUrl = null;
    let previewBlobUrl = null;

    function formatBytes(bytes, decimals = 2) {
        if (!bytes) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
    }

    // --- PRESETS LOGIC ---
    const presets = {
        'low': {
            hint: '15 FPS, smaller file size, faster export.',
            fps: '15',
            quality: '20'
        },
        'medium': {
            hint: '30 FPS, balanced quality and file size.',
            fps: '30',
            quality: '10'
        },
        'high': {
            hint: '60 FPS, sharpest quality, larger file size.',
            fps: '60',
            quality: '1'
        }
    };

    function updatePreset(presetName) {
        const p = presets[presetName];
        if (!p) return;
        presetBtns.forEach(btn => {
            btn.className = (btn.dataset.preset === presetName) ? 'preset-btn btn-primary' : 'preset-btn btn-outline';
        });
        if (presetHint) presetHint.textContent = p.hint;
        fpsSelect.value = p.fps;
        qualitySelect.value = p.quality;
        resetForReconvert();
    }

    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            updatePreset(btn.dataset.preset);
        });
    });

    if (fpsSelect) fpsSelect.addEventListener('change', resetForReconvert);
    if (qualitySelect) qualitySelect.addEventListener('change', resetForReconvert);

    if (toggleAdvancedBtn && advancedSettings) {
        toggleAdvancedBtn.addEventListener('click', () => {
            if (advancedSettings.style.display === 'none') {
                advancedSettings.style.display = 'block';
                toggleAdvancedBtn.textContent = '- Hide Advanced Settings';
            } else {
                advancedSettings.style.display = 'none';
                toggleAdvancedBtn.textContent = '+ Advanced Settings';
            }
        });
    }

    // --- CROSS CONNECTION (from Watermark Remover / Optimizer) ---
    try {
        const request = indexedDB.open('LottieTransferDB', 3);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('transfers')) {
                db.createObjectStore('transfers');
            }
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
    } catch (err) {
        console.warn('Could not check IndexedDB', err);
    }

    // --- UPLOAD LOGIC ---
    ['dragenter', 'dragover'].forEach(ev => {
        dropZone.addEventListener(ev, e => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.style.background = 'var(--bg-muted)';
            dropZone.style.borderColor = 'var(--accent)';
        }, false);
    });
    ['dragleave', 'drop'].forEach(ev => {
        dropZone.addEventListener(ev, e => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.style.background = 'var(--bg-color)';
            dropZone.style.borderColor = 'var(--border-color)';
        }, false);
    });

    dropZone.addEventListener('drop', e => {
        const dt = e.dataTransfer;
        if (dt.files && dt.files.length > 0) handleFile(dt.files[0]);
    });
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', e => {
        if (e.target.files && e.target.files.length > 0) handleFile(e.target.files[0]);
    });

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

    function syncBackgroundUI() {
        const isTrans = transparentCheck ? !!transparentCheck.checked : true;
        if (controlsTitle) {
            controlsTitle.textContent = currentJsonData ? 'GIF Export Settings' : 'Upload Animation';
        }
        if (exportFormatBadge) {
            exportFormatBadge.innerHTML = !currentJsonData
                ? '.JSON'
                : `<span>.JSON</span>${BADGE_ARROW_SVG}<span>.GIF</span>`;
        }
        if (beforePreviewFrame) {
            beforePreviewFrame.classList.toggle('solid-bg-stage', !isTrans);
        }
        if (lottiePreview) {
            lottiePreview.style.background = isTrans ? 'transparent' : '#ffffff';
        }
    }

    function showPreview() {
        const emptyState = document.getElementById('preview-empty-state');
        const activeStage = document.getElementById('preview-stage-active');
        if (emptyState) emptyState.style.display = 'flex';
        if (activeStage) activeStage.style.display = 'none';
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        if (emptyPreviewTitle) emptyPreviewTitle.textContent = 'Ready to Convert';
        if (emptyPreviewSub) emptyPreviewSub.textContent = 'Choose GIF settings on the left, then click Convert to preview and download your GIF.';

        if (dropDefault) dropDefault.style.display = 'none';
        if (dropLoaded) dropLoaded.style.display = 'flex';
        if (uploadSection) uploadSection.style.flex = '0 0 auto';
        if (dropZone) {
            dropZone.classList.remove('is-stretch');
            dropZone.classList.add('is-compact');
        }
        if (beforePreviewWrap) beforePreviewWrap.style.display = 'block';
        conversionSection.style.display = 'block';

        // Calculate dimensions from JSON
        let scaledW = parseInt(currentJsonData.w, 10) || 800;
        let scaledH = parseInt(currentJsonData.h, 10) || 600;

        // Scale down if too large to keep GIF encoding responsive in browser
        if (scaledW > 800 || scaledH > 800) {
            const ratio = Math.min(800 / scaledW, 800 / scaledH);
            scaledW = Math.round(scaledW * ratio);
            scaledH = Math.round(scaledH * ratio);
        }

        currentJsonData._renderW = scaledW;
        currentJsonData._renderH = scaledH;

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

        syncBackgroundUI();
        convertProgress.reset();
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        if (convertBtn) convertBtn.style.display = 'inline-flex';
    }

    function resetForReconvert() {
        const emptyState = document.getElementById('preview-empty-state');
        const activeStage = document.getElementById('preview-stage-active');
        if (gifResultImg) {
            gifResultImg.removeAttribute('src');
        }
        if (gifBlobUrl) {
            URL.revokeObjectURL(gifBlobUrl);
            gifBlobUrl = null;
        }
        if (activeStage) activeStage.style.display = 'none';
        if (emptyState && currentJsonData) emptyState.style.display = 'flex';
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        if (conversionErrorMsg) conversionErrorMsg.style.display = 'none';
        convertProgress.reset();
        if (convertBtn && currentJsonData) {
            convertBtn.style.display = 'inline-flex';
        }
    }

    if (transparentCheck) {
        transparentCheck.addEventListener('change', () => {
            syncBackgroundUI();
            resetForReconvert();
        });
    }
    syncBackgroundUI();

    function updateProgress(pct, msg) {
        convertProgress.update(pct, msg);
    }

    function showConversionError(msg) {
        convertProgress.error(msg);
        if (convertBtn) convertBtn.style.display = 'inline-flex';
    }

    // Rasterize SVG onto a canvas preserving source viewBox
    function rasterizeSVG(svgEl, width, height, viewWidth, viewHeight) {
        return new Promise((resolve, reject) => {
            const clone = svgEl.cloneNode(true);
            clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
            clone.setAttribute('width', width);
            clone.setAttribute('height', height);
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

    // Fetch the web worker as a blob to bypass cross-origin restrictions on Web Workers
    async function getWorkerUrl() {
        const response = await fetch('https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js');
        if (!response.ok) throw new Error('Could not fetch gif.worker.js');
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    }

    // --- CONVERSION ENGINE ---
    convertBtn.addEventListener('click', async () => {
        if (!currentJsonData) return;
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        convertProgress.start('Initializing encoder...');
        updateProgress(5, 'Initializing encoder...');

        try {
            if (!window.lottie) throw new Error('Lottie library failed to load.');
            if (typeof GIF === 'undefined') throw new Error('GIF library failed to load.');

            const jsonW = parseInt(currentJsonData.w, 10) || 800;
            const jsonH = parseInt(currentJsonData.h, 10) || 600;
            const fw = currentJsonData._renderW || 500;
            const fh = currentJsonData._renderH || 500;
            const fps = parseInt(fpsSelect.value, 10) || 30;
            const quality = parseInt(qualitySelect.value, 10) || 10;
            const isTransparent = transparentCheck ? !!transparentCheck.checked : true;

            const originalFps = parseFloat(currentJsonData.fr) || 30;
            const ip = parseFloat(currentJsonData.ip) || 0;
            const op = parseFloat(currentJsonData.op) || (originalFps * 3);
            const durationFrames = Math.max(1, Math.round(op - ip));
            const durationMs = (durationFrames / originalFps) * 1000;
            const framesToCapture = Math.max(1, Math.round((durationMs / 1000) * fps));
            const frameDelay = 1000 / fps;

            updateProgress(10, 'Loading worker...');
            const workerUrl = await getWorkerUrl();

            const gif = new GIF({
                workers: 2,
                quality: quality,
                width: fw,
                height: fh,
                workerScript: workerUrl,
                transparent: isTransparent ? 'rgba(0,0,0,0)' : null,
                background: isTransparent ? '#000000' : '#ffffff'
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

            outputCanvas.width = fw;
            outputCanvas.height = fh;
            const outCtx = outputCanvas.getContext('2d');

            updateProgress(20, 'Capturing frames...');

            try {
                for (let i = 0; i < framesToCapture; i++) {
                    const timeInMs = (i / fps) * 1000;
                    const originalFrame = (timeInMs / 1000) * originalFps;

                    animItem.goToAndStop(originalFrame, true);

                    const img = await rasterizeSVG(svgEl, fw, fh, jsonW, jsonH);

                    outCtx.clearRect(0, 0, fw, fh);
                    if (!isTransparent) {
                        outCtx.fillStyle = '#ffffff';
                        outCtx.fillRect(0, 0, fw, fh);
                    }
                    outCtx.drawImage(img, 0, 0, fw, fh);

                    gif.addFrame(outCtx, { copy: true, delay: frameDelay });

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

                const emptyState = document.getElementById('preview-empty-state');
                const activeStage = document.getElementById('preview-stage-active');
                if (emptyState) emptyState.style.display = 'none';
                if (activeStage) activeStage.style.display = 'flex';
                if (outputPreviewFrame) {
                    outputPreviewFrame.classList.toggle('solid-bg-stage', !isTransparent);
                }
                if (gifResultImg) {
                    gifResultImg.style.background = isTransparent ? 'transparent' : '#ffffff';
                    gifResultImg.src = gifBlobUrl;
                }
                if (outputDownloadWrap) outputDownloadWrap.style.display = 'block';

                convertProgress.reset();
                URL.revokeObjectURL(workerUrl);
            });

            gif.render();

        } catch (err) {
            console.error(err);
            showConversionError((err instanceof Error) ? err.message : String(err));
        }
    });

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (!gifBlobUrl) return;
            const a = document.createElement('a');
            a.href = gifBlobUrl;
            a.download = currentFilename.replace(/\.json$/i, '') + '.gif';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        });
    }
});
