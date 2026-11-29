document.addEventListener('DOMContentLoaded', () => {
    // --- DOM REFS ---
    const dropZone          = document.getElementById('drop-zone');
    const fileInput         = document.getElementById('json-file-input');
    const errorMsg          = document.getElementById('error-msg');
    const uploadSection     = document.getElementById('upload-section');
    const conversionSection = document.getElementById('conversion-section');
    const lottiePreview     = document.getElementById('lottie-preview');
    const loadedFilename    = document.getElementById('loaded-filename');
    const bgColorSelect     = document.getElementById('bg-color-select');
    const convertBtn        = document.getElementById('convert-btn');
    const cancelBtn         = document.getElementById('cancel-btn');
    const downloadBtn       = document.getElementById('download-btn');
    const progressContainer = document.getElementById('progress-container');
    const progressBar       = document.getElementById('progress-bar');
    const statusMsg         = document.getElementById('status-msg');
    const lottieContainer   = document.getElementById('lottie-render-container');
    const outputCanvas      = document.getElementById('render-canvas');

    let currentJsonData = null;
    let currentFilename = 'animation.json';
    let mp4BlobUrl = null;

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
        if (emptyState) emptyState.style.display = 'none';
        if (activeStage) activeStage.style.display = 'block';
        uploadSection.style.display = 'none';
        conversionSection.style.display = 'block';
        loadedFilename.textContent = currentFilename;
        const blob = new Blob([JSON.stringify(currentJsonData)], { type: 'application/json' });
        lottiePreview.load(URL.createObjectURL(blob));
        progressContainer.style.display = 'none';
        progressBar.style.width = '0%';
        progressBar.style.background = 'var(--accent)';
        statusMsg.style.color = '';
        statusMsg.textContent = '';
        downloadBtn.style.display = 'none';
        convertBtn.style.display = 'inline-flex';
        cancelBtn.style.display = 'inline-flex';
        cancelBtn.textContent = 'Upload Different File';
        if (mp4BlobUrl) { URL.revokeObjectURL(mp4BlobUrl); mp4BlobUrl = null; }
    }

    cancelBtn.addEventListener('click', () => {
        const emptyState = document.getElementById('preview-empty-state');
        const activeStage = document.getElementById('preview-stage-active');
        if (emptyState) emptyState.style.display = 'flex';
        if (activeStage) activeStage.style.display = 'none';
        loadedFilename.textContent = 'No file loaded';
        uploadSection.style.display = 'block';
        conversionSection.style.display = 'none';
        currentJsonData = null;
        fileInput.value = '';
        lottieContainer.innerHTML = '';
    });

    bgColorSelect.addEventListener('change', () => {
        lottiePreview.style.background = bgColorSelect.value === 'transparent' ? 'transparent' : '';
    });

    function updateProgress(pct, msg) {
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

    // Rasterize an SVG element onto a canvas at exact pixel dimensions
    function rasterizeSVG(svgEl, width, height) {
        return new Promise((resolve, reject) => {
            // Clone and set explicit dimensions on the SVG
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

    // --- CONVERSION ENGINE (SVG renderer approach) ---
    convertBtn.addEventListener('click', async () => {
        convertBtn.style.display = 'none';
        cancelBtn.style.display = 'none';
        updateProgress(5, 'Checking browser...');

        try {
            if (typeof VideoEncoder === 'undefined') throw new Error('WebCodecs not supported. Use Chrome 94+.');
            if (typeof Mp4Muxer === 'undefined') throw new Error('MP4 library not loaded. Hard refresh (Ctrl+F5).');

            updateProgress(8, 'Loading animation engine...');
            await loadScript('https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js');
            if (!window.lottie) throw new Error('Lottie library failed to load.');

            const jsonW = parseInt(currentJsonData.w) || 800;
            const jsonH = parseInt(currentJsonData.h) || 600;
            const fps   = parseFloat(currentJsonData.fr) || 30;
            const ip    = parseFloat(currentJsonData.ip) || 0;
            const op    = parseFloat(currentJsonData.op) || (fps * 3);
            const totalFrames = Math.max(1, Math.round(op - ip));
            const bgStr = bgColorSelect.value;

            // Even dimensions for VP9
            const fw = jsonW % 2 === 0 ? jsonW : jsonW - 1;
            const fh = jsonH % 2 === 0 ? jsonH : jsonH - 1;

            updateProgress(12, 'Setting up SVG renderer...');

            // Use SVG renderer — NO DPR scaling issues, resolution independent
            // This is the same renderer that <lottie-player> uses for the preview
            lottieContainer.innerHTML = '';
            lottieContainer.style.width  = fw + 'px';
            lottieContainer.style.height = fh + 'px';

            const animItem = window.lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',      // SVG, not canvas — avoids all DPR issues
                loop: false,
                autoplay: false,
                animationData: JSON.parse(JSON.stringify(currentJsonData))
            });

            // Wait for all assets to load
            updateProgress(15, 'Loading animation assets...');
            await new Promise(resolve => {
                const timeout = setTimeout(resolve, 10000);
                animItem.addEventListener('DOMLoaded', () => { clearTimeout(timeout); resolve(); });
            });
            await new Promise(r => setTimeout(r, 500));

            // Verify SVG element exists
            const svgEl = lottieContainer.querySelector('svg');
            if (!svgEl) throw new Error('Lottie SVG not found.');

            updateProgress(18, `${fw}×${fh}px — ${totalFrames} frames @ ${fps}fps`);

            // Set up output canvas at exact JSON resolution
            outputCanvas.width  = fw;
            outputCanvas.height = fh;
            const outCtx = outputCanvas.getContext('2d');

            // Set up muxer
            const { Muxer, ArrayBufferTarget } = Mp4Muxer;
            const muxTarget = new ArrayBufferTarget();
            const muxer = new Muxer({
                target: muxTarget,
                video: { codec: 'vp9', width: fw, height: fh },
                fastStart: 'in-memory'
            });

            // Set up encoder
            let encError = null;
            const encoder = new VideoEncoder({
                output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
                error: e => { encError = e; }
            });
            encoder.configure({
                codec: 'vp09.00.10.08',
                width: fw, height: fh,
                bitrate: 5_000_000,
                framerate: fps,
                latencyMode: 'quality'
            });
            await new Promise(r => setTimeout(r, 150));
            if (encError) throw new Error('Encoder init: ' + encError.message);

            updateProgress(25, 'Encoding frames...');
            const frameUs = Math.round((1 / fps) * 1_000_000);

            for (let i = 0; i < totalFrames; i++) {
                // Seek animation to frame i
                animItem.goToAndStop(i, true);

                // Rasterize the SVG onto our canvas
                const img = await rasterizeSVG(svgEl, fw, fh);

                // Draw background + SVG frame
                outCtx.clearRect(0, 0, fw, fh);
                if (bgStr !== 'transparent') {
                    outCtx.fillStyle = (bgStr === 'original') ? '#ffffff' : bgStr;
                    outCtx.fillRect(0, 0, fw, fh);
                }
                outCtx.drawImage(img, 0, 0, fw, fh);

                // Encode frame
                const vf = new VideoFrame(outputCanvas, { timestamp: i * frameUs });
                encoder.encode(vf, { keyFrame: i % Math.round(fps * 2) === 0 });
                vf.close();

                if (encError) throw encError;
                updateProgress(25 + Math.round((i / totalFrames) * 63), `Frame ${i + 1} / ${totalFrames}`);
            }

            animItem.destroy();
            lottieContainer.innerHTML = '';
            if (encError) throw encError;

            updateProgress(90, 'Finalizing...');
            await encoder.flush();
            if (encError) throw encError;
            muxer.finalize();

            mp4BlobUrl = URL.createObjectURL(new Blob([muxTarget.buffer], { type: 'video/mp4' }));
            updateProgress(100, '✅ Done!');
            progressBar.style.background = '#22c55e';

            setTimeout(() => {
                // Keep the progress bar visible at 100% instead of hiding it
                downloadBtn.style.display = 'inline-flex';
                cancelBtn.style.display = 'inline-flex';
                cancelBtn.textContent = 'Convert Another';
            }, 800);

            downloadBtn.onclick = () => {
                const a = document.createElement('a');
                a.href = mp4BlobUrl;
                a.download = currentFilename.replace(/\.json$/i, '') + '.mp4';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            };

        } catch (err) {
            console.error('[JSON→MP4]', err);
            showConversionError((err instanceof Error) ? err.message : String(err));
        }
    });
});
