document.addEventListener('DOMContentLoaded', () => {
    // --- DOM REFS ---
    const dropZone          = document.getElementById('drop-zone');
    const fileInput         = document.getElementById('json-file-input');
    const errorMsg          = document.getElementById('error-msg');
    const uploadSection     = document.getElementById('upload-section');
    const conversionSection = document.getElementById('conversion-section');
    const lottiePreview     = document.getElementById('lottie-preview');
    const mp4ResultVideo    = document.getElementById('mp4-result-video');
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
    let previewBlobUrl = null;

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
        if (mp4ResultVideo) {
            mp4ResultVideo.pause();
            mp4ResultVideo.removeAttribute('src');
            mp4ResultVideo.load();
            mp4ResultVideo.style.display = 'none';
        }
        if (lottiePreview) lottiePreview.style.display = '';
        if (previewBlobUrl) { URL.revokeObjectURL(previewBlobUrl); previewBlobUrl = null; }
        const blob = new Blob([JSON.stringify(currentJsonData)], { type: 'application/json' });
        previewBlobUrl = URL.createObjectURL(blob);
        lottiePreview.load(previewBlobUrl);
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
        if (mp4ResultVideo) {
            mp4ResultVideo.pause();
            mp4ResultVideo.removeAttribute('src');
            mp4ResultVideo.load();
            mp4ResultVideo.style.display = 'none';
        }
        if (lottiePreview) lottiePreview.style.display = '';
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
            // Clone and set explicit dimensions + namespaces on the SVG
            const clone = svgEl.cloneNode(true);
            clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
            clone.setAttribute('width', width);
            clone.setAttribute('height', height);
            clone.setAttribute('viewBox', `0 0 ${width} ${height}`);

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
    async function selectVideoEncoderConfig(fw, fh, fps) {
        const mbW = Math.ceil(fw / 16);
        const mbH = Math.ceil(fh / 16);
        const frameMBs = mbW * mbH;
        const mbRate = frameMBs * fps;
        const bitrate = Math.min(12_000_000, Math.max(2_500_000, Math.round(fw * fh * fps * 0.15)));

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

    // --- CONVERSION ENGINE (SVG renderer + H.264 MP4) ---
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

            const jsonW = parseInt(currentJsonData.w, 10) || 800;
            const jsonH = parseInt(currentJsonData.h, 10) || 600;
            const rawFps = parseFloat(currentJsonData.fr);
            const fps   = (Number.isFinite(rawFps) && rawFps > 0) ? rawFps : 30;
            const rawIp = parseFloat(currentJsonData.ip);
            const ip    = Number.isFinite(rawIp) ? rawIp : 0;
            const rawOp = parseFloat(currentJsonData.op);
            const op    = (Number.isFinite(rawOp) && rawOp > ip) ? rawOp : (ip + fps * 3);
            const totalFrames = Math.max(1, Math.round(op - ip));
            const bgStr = bgColorSelect.value;

            // Even dimensions required by YUV420 H.264 / VP9 encoders
            const fw = Math.max(2, jsonW % 2 === 0 ? jsonW : jsonW - 1);
            const fh = Math.max(2, jsonH % 2 === 0 ? jsonH : jsonH - 1);

            updateProgress(12, 'Setting up SVG renderer...');

            // Use SVG renderer — NO DPR scaling issues, resolution independent
            lottieContainer.innerHTML = '';
            lottieContainer.style.width  = fw + 'px';
            lottieContainer.style.height = fh + 'px';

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

            // Wait for all assets to load
            updateProgress(15, 'Loading animation assets...');
            if (!animItem.isLoaded) {
                await new Promise(resolve => {
                    const timeout = setTimeout(resolve, 10000);
                    animItem.addEventListener('DOMLoaded', () => { clearTimeout(timeout); resolve(); });
                });
            }
            await new Promise(r => setTimeout(r, 350));

            // Verify SVG element exists
            const svgEl = lottieContainer.querySelector('svg');
            if (!svgEl) throw new Error('Lottie SVG not found.');

            const effectiveTotalFrames = Math.max(1, Math.round(animItem.totalFrames || totalFrames));
            const selectedCodec = await selectVideoEncoderConfig(fw, fh, fps);
            updateProgress(18, `${fw}×${fh}px — ${effectiveTotalFrames} frames @ ${fps}fps`);

            // Set up output canvas at exact JSON resolution
            outputCanvas.width  = fw;
            outputCanvas.height = fh;
            const outCtx = outputCanvas.getContext('2d');

            // Set up muxer (universal H.264 avc1 by default)
            const { Muxer, ArrayBufferTarget } = Mp4Muxer;
            const muxTarget = new ArrayBufferTarget();
            const muxer = new Muxer({
                target: muxTarget,
                video: { codec: selectedCodec.muxerCodec, width: fw, height: fh },
                fastStart: 'in-memory'
            });

            // Set up encoder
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

            for (let i = 0; i < effectiveTotalFrames; i++) {
                // lottie-web goToAndStop(frame, true) expects frame offset starting at 0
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

                // Encode frame with exact timestamp and duration so players compute total length accurately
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
                updateProgress(25 + Math.round(((i + 1) / effectiveTotalFrames) * 63), `Frame ${i + 1} / ${effectiveTotalFrames}`);
            }

            animItem.destroy();
            lottieContainer.innerHTML = '';
            if (encError) throw encError;

            updateProgress(90, 'Finalizing...');
            await encoder.flush();
            encoder.close();
            if (encError) throw encError;
            muxer.finalize();
            if (!muxTarget.buffer || muxTarget.buffer.byteLength === 0) {
                throw new Error('Generated MP4 file was empty.');
            }

            if (mp4BlobUrl) {
                URL.revokeObjectURL(mp4BlobUrl);
            }
            mp4BlobUrl = URL.createObjectURL(new Blob([muxTarget.buffer], { type: 'video/mp4' }));
            if (mp4ResultVideo) {
                mp4ResultVideo.src = mp4BlobUrl;
                mp4ResultVideo.style.display = 'block';
                if (lottiePreview) lottiePreview.style.display = 'none';
                mp4ResultVideo.play().catch(() => {});
            }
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
