document.addEventListener('DOMContentLoaded', () => {
    // --- DOM REFS ---
    const dropZone          = document.getElementById('drop-zone');
    const fileInput         = document.getElementById('json-file-input');
    const errorMsg          = document.getElementById('error-msg');
    const uploadSection     = document.getElementById('upload-section');
    const conversionSection = document.getElementById('conversion-section');
    const lottiePreview     = document.getElementById('lottie-preview');
    const loadedFilename    = document.getElementById('loaded-filename');
    const controlsTitle     = document.getElementById('controls-panel-title');
    const exportFormatBadge = document.getElementById('export-format-badge');
    const BADGE_ARROW_SVG   = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';
    
    // Settings DOM Refs
    const presetBtns        = document.querySelectorAll('.preset-btn');
    const presetHint        = document.getElementById('preset-hint');
    const fpsSelect         = document.getElementById('gif-fps');
    const qualitySelect     = document.getElementById('gif-quality');
    const transparentCheck  = document.getElementById('gif-transparent');
    
    const toggleAdvancedBtn = document.getElementById('toggle-advanced-btn');
    const advancedSettings  = document.getElementById('advanced-settings-container');
    
    const convertBtn        = document.getElementById('convert-btn');
    const cancelBtn         = document.getElementById('cancel-btn');
    const downloadBtn       = document.getElementById('download-btn');
    const progressContainer = document.getElementById('progress-container');
    const progressBar       = document.getElementById('progress-bar');
    const progressSpacer    = document.getElementById('progress-spacer');
    const statusMsg         = document.getElementById('status-msg');
    
    // Render elements
    const lottieContainer   = document.getElementById('lottie-render-container');
    const outputCanvas      = document.getElementById('render-canvas');

    let currentJsonData = null;
    let currentFilename = 'animation.json';
    let gifBlobUrl = null;

    // --- PRESETS LOGIC ---
    const presets = {
        'fast': {
            hint: 'Fastest encoding, lower quality.',
            fps: '15',
            quality: '20'
        },
        'balanced': {
            hint: 'Best balance of quality and speed.',
            fps: '30',
            quality: '10'
        },
        'premium': {
            hint: 'Highest quality, larger file size, slower encoding.',
            fps: '60',
            quality: '1'
        }
    };

    function updatePreset(presetName) {
        presetBtns.forEach(btn => {
            if (btn.dataset.preset === presetName) {
                btn.className = 'preset-btn btn-primary';
            } else {
                btn.className = 'preset-btn btn-outline';
            }
        });
        const p = presets[presetName];
        presetHint.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg> ${p.hint}`;
        fpsSelect.value = p.fps;
        qualitySelect.value = p.quality;
    }

    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            updatePreset(btn.dataset.preset);
        });
    });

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
        const request = indexedDB.open("LottieTransferDB", 3);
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
                            currentFilename = 'animation.json';
                            showPreview();
                            
                            // Delete it after reading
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
            }
        };
    } catch(err) {
        console.warn("Could not check IndexedDB", err);
    }

    // --- UPLOAD LOGIC ---
    ['dragenter', 'dragover'].forEach(ev => {
        dropZone.addEventListener(ev, e => {
            e.preventDefault(); e.stopPropagation();
            dropZone.style.background = 'var(--bg-muted)';
            dropZone.style.borderColor = 'var(--accent)';
        }, false);
    });
    ['dragleave', 'drop'].forEach(ev => {
        dropZone.addEventListener(ev, e => {
            e.preventDefault(); e.stopPropagation();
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

    function showPreview() {
        const emptyState = document.getElementById('preview-empty-state');
        const activeStage = document.getElementById('preview-stage-active');
        if (emptyState) emptyState.style.display = 'none';
        if (activeStage) activeStage.style.display = 'block';
        uploadSection.style.display = 'none';
        conversionSection.style.display = 'block';
        loadedFilename.textContent = currentFilename;
        if (controlsTitle) controlsTitle.textContent = 'GIF Export Settings';
        if (exportFormatBadge) exportFormatBadge.innerHTML = `<span>.JSON</span>${BADGE_ARROW_SVG}<span>.GIF</span>`;
        
        // Calculate dimensions from JSON
        let scaledW = parseInt(currentJsonData.w) || 800;
        let scaledH = parseInt(currentJsonData.h) || 600;
        
        // Scale down if it's too large to prevent browser crash (GIFs are heavy)
        if (scaledW > 800 || scaledH > 800) {
            const ratio = Math.min(800 / scaledW, 800 / scaledH);
            scaledW = Math.round(scaledW * ratio);
            scaledH = Math.round(scaledH * ratio);
        }
        
        // Store the scaled dimensions on currentJsonData for encoding
        currentJsonData._renderW = scaledW;
        currentJsonData._renderH = scaledH;
        
        const blob = new Blob([JSON.stringify(currentJsonData)], { type: 'application/json' });
        lottiePreview.load(URL.createObjectURL(blob));
        
        resetUI();
    }

    function resetUI() {
        progressContainer.style.display = 'none';
        if (progressSpacer) progressSpacer.style.display = 'block';
        progressBar.style.width = '0%';
        progressBar.style.background = 'var(--accent)';
        statusMsg.style.color = '';
        statusMsg.textContent = '';
        downloadBtn.style.display = 'none';
        convertBtn.style.display = 'inline-flex';
        cancelBtn.style.display = 'inline-flex';
        cancelBtn.textContent = 'Upload Different File';
        if (gifBlobUrl) { URL.revokeObjectURL(gifBlobUrl); gifBlobUrl = null; }
    }

    cancelBtn.addEventListener('click', () => {
        const emptyState = document.getElementById('preview-empty-state');
        const activeStage = document.getElementById('preview-stage-active');
        if (emptyState) emptyState.style.display = 'flex';
        if (activeStage) activeStage.style.display = 'none';
        loadedFilename.textContent = 'No file loaded';
        uploadSection.style.display = 'flex';
        conversionSection.style.display = 'none';
        if (controlsTitle) controlsTitle.textContent = 'Upload Animation';
        if (exportFormatBadge) exportFormatBadge.textContent = '.JSON';
        currentJsonData = null;
        fileInput.value = '';
        lottieContainer.innerHTML = '';
    });

    transparentCheck.addEventListener('change', () => {
        lottiePreview.style.background = transparentCheck.checked ? 'transparent' : '#ffffff';
    });

    function updateProgress(pct, msg) {
        if (progressSpacer) progressSpacer.style.display = 'none';
        progressContainer.style.display = 'block';
        progressBar.style.width = pct + '%';
        if (msg !== undefined) statusMsg.textContent = msg;
    }

    function showConversionError(msg) {
        progressBar.style.width = '100%';
        progressBar.style.background = '#ef4444';
        statusMsg.textContent = 'Error: ' + msg;
        statusMsg.style.color = '#ef4444';
        convertBtn.style.display = 'inline-flex';
        cancelBtn.style.display = 'inline-flex';
        cancelBtn.textContent = 'Try Another File';
    }

    // Rasterize SVG onto a canvas
    function rasterizeSVG(svgEl, width, height) {
        return new Promise((resolve, reject) => {
            const clone = svgEl.cloneNode(true);
            clone.setAttribute('width', width);
            clone.setAttribute('height', height);
            clone.setAttribute('viewBox', `0 0 ${width} ${height}`);

            const svgStr = new XMLSerializer().serializeToString(clone);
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
        if (!response.ok) throw new Error("Could not fetch gif.worker.js");
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    }

    // --- CONVERSION ENGINE ---
    convertBtn.addEventListener('click', async () => {
        convertBtn.style.display = 'none';
        cancelBtn.style.display = 'none';
        updateProgress(5, 'Initializing encoder...');

        try {
            if (!window.lottie) throw new Error('Lottie library failed to load.');
            if (typeof GIF === 'undefined') throw new Error('GIF library failed to load.');

            const fw = currentJsonData._renderW || 500;
            const fh = currentJsonData._renderH || 500;
            const fps = parseInt(fpsSelect.value) || 30;
            const quality = parseInt(qualitySelect.value) || 10;
            const isTransparent = transparentCheck.checked;
            
            const originalFps = parseFloat(currentJsonData.fr) || 30;
            const ip = parseFloat(currentJsonData.ip) || 0;
            const op = parseFloat(currentJsonData.op) || (originalFps * 3);
            const durationFrames = Math.max(1, Math.round(op - ip));
            const durationMs = (durationFrames / originalFps) * 1000;
            const framesToCapture = Math.round((durationMs / 1000) * fps);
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
            lottieContainer.style.width = fw + 'px';
            lottieContainer.style.height = fh + 'px';

            const animItem = window.lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: false,
                autoplay: false,
                animationData: JSON.parse(JSON.stringify(currentJsonData))
            });

            // Wait for assets
            await new Promise(resolve => {
                const timeout = setTimeout(resolve, 10000);
                animItem.addEventListener('DOMLoaded', () => { clearTimeout(timeout); resolve(); });
            });
            await new Promise(r => setTimeout(r, 500));

            const svgEl = lottieContainer.querySelector('svg');
            if (!svgEl) throw new Error('Lottie SVG not found.');

            outputCanvas.width = fw;
            outputCanvas.height = fh;
            const outCtx = outputCanvas.getContext('2d');

            updateProgress(20, 'Capturing frames...');
            
            for (let i = 0; i < framesToCapture; i++) {
                // Calculate the exact time in the original animation
                const timeInMs = (i / fps) * 1000;
                const originalFrame = (timeInMs / 1000) * originalFps;
                
                animItem.goToAndStop(originalFrame, true);

                const img = await rasterizeSVG(svgEl, fw, fh);

                outCtx.clearRect(0, 0, fw, fh);
                if (!isTransparent) {
                    outCtx.fillStyle = '#ffffff';
                    outCtx.fillRect(0, 0, fw, fh);
                }
                outCtx.drawImage(img, 0, 0, fw, fh);

                gif.addFrame(outCtx, { copy: true, delay: frameDelay });
                
                if (i % 5 === 0) {
                    const progress = 20 + Math.round((i / framesToCapture) * 40);
                    updateProgress(progress, `Capturing frames (${i}/${framesToCapture})...`);
                }
            }

            updateProgress(60, 'Encoding GIF (this may take a while)...');

            gif.on('progress', p => {
                const encProgress = 60 + Math.round(p * 35);
                updateProgress(encProgress, `Encoding GIF... ${Math.round(p * 100)}%`);
            });

            gif.on('finished', blob => {
                updateProgress(100, 'Conversion Complete!');
                progressBar.style.background = '#22c55e';
                
                gifBlobUrl = URL.createObjectURL(blob);
                
                convertBtn.style.display = 'none';
                cancelBtn.style.display = 'inline-flex';
                cancelBtn.textContent = 'Upload New File';
                downloadBtn.style.display = 'inline-flex';
            });

            gif.render();

        } catch (err) {
            console.error(err);
            showConversionError(err.message || 'Unknown error occurred.');
        }
    });

    downloadBtn.addEventListener('click', () => {
        if (!gifBlobUrl) return;
        const a = document.createElement('a');
        a.href = gifBlobUrl;
        a.download = currentFilename.replace(/\.json$/i, '') + '.gif';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });
});
