document.addEventListener('DOMContentLoaded', () => {
    const dropZone             = document.getElementById('drop-zone');
    const fileInput            = document.getElementById('json-file-input');
    const errorMsg             = document.getElementById('error-msg');
    const uploadSection        = document.getElementById('upload-section');
    const optimizationSection  = document.getElementById('optimization-section');
    const dropDefault          = document.getElementById('drop-zone-default');
    const dropLoaded           = document.getElementById('drop-zone-loaded');
    const beforePreviewWrap    = document.getElementById('before-preview-wrap');
    const loadedFilename       = document.getElementById('detail-filename');
    const detailFilesize       = document.getElementById('detail-filesize');
    const controlsTitle        = document.getElementById('controls-panel-title');
    const optModeSelect        = document.getElementById('opt-mode-select');
    const optModeHint          = document.getElementById('opt-mode-hint');
    const optimizationErrorMsg = document.getElementById('optimization-error-msg');
    const triggerBtn           = document.getElementById('trigger-optimization-btn');
    const optProgress          = window.createButtonProgress(triggerBtn, {
        errorEl: optimizationErrorMsg,
        defaultText: 'Optimize Animation'
    });

    // Right Preview & Output Elements
    const previewEmptyState    = document.getElementById('preview-empty-state');
    const previewStageActive   = document.getElementById('preview-stage-active');
    const emptyPreviewTitle    = document.getElementById('empty-preview-title');
    const emptyPreviewSub      = document.getElementById('empty-preview-sub');
    const lottieOriginal       = document.getElementById('lottie-original');
    const lottieOptimized      = document.getElementById('lottie-optimized');
    const outputDownloadWrap   = document.getElementById('output-download-wrap');
    const downloadBtn          = document.getElementById('download-btn');
    const successResults       = document.getElementById('success-results');

    // UI Elements for stats
    const sizeOriginal         = document.getElementById('size-original');
    const sizeOptimized        = document.getElementById('size-optimized');
    const sizeReduction        = document.getElementById('size-reduction');

    const modeHints = {
        quality:  'Light compression. Keeps maximum vector precision and original assets.',
        balanced: 'Recommended balance of file size and animation quality.',
        maximum:  'Smallest file size. Removes hidden elements and compresses assets more aggressively.'
    };

    let originalBlobUrl        = null;
    let optimizedBlobUrl       = null;
    let originalFilename       = 'animation.json';
    let downloadFilename       = 'optimized_animation.json';
    let currentLottieData      = null;
    let currentOriginalSize    = 0;
    let globalOptimizedJsonStr = null;

    // --- CROSS CONNECTION (from Watermark Remover) ---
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
                            const transferStr = getReq.result;
                            const parsed = JSON.parse(transferStr);
                            loadLottieData(parsed, 'cleaned_animation.json', transferStr);

                            const delTx = db.transaction('transfers', 'readwrite');
                            delTx.objectStore('transfers').delete('transfer_json_data');
                            delTx.oncomplete = () => db.close();
                        } catch (err) {
                            console.error('Error auto-loading file from DB:', err);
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

    function formatBytes(bytes, decimals = 2) {
        if (!+bytes) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    }

    // --- DRAG & DROP ---
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.style.background = 'var(--bg-muted, #f3f4f6)';
            dropZone.style.borderColor = 'var(--accent)';
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.style.background = 'var(--bg-color)';
            dropZone.style.borderColor = 'var(--border-color)';
        }, false);
    });

    dropZone.addEventListener('drop', (e) => {
        const files = e.dataTransfer?.files;
        if (files && files.length > 0) handleFile(files[0]);
    });

    dropZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) handleFile(e.target.files[0]);
    });

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.style.display = 'block';
    }

    function resetForReoptimize() {
        if (previewStageActive) previewStageActive.style.display = 'none';
        if (previewEmptyState && currentLottieData) previewEmptyState.style.display = 'flex';
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        if (successResults) successResults.style.display = 'none';
        if (optimizedBlobUrl) {
            URL.revokeObjectURL(optimizedBlobUrl);
            optimizedBlobUrl = null;
        }
        globalOptimizedJsonStr = null;
        optProgress.reset();
    }

    function loadLottieData(parsed, filename, rawContent) {
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.layers)) {
            showError('The file does not appear to be a valid Lottie animation.');
            return;
        }

        errorMsg.style.display = 'none';
        currentOriginalSize = new Blob([rawContent]).size;
        currentLottieData = parsed;
        originalFilename = filename;

        if (originalBlobUrl) URL.revokeObjectURL(originalBlobUrl);
        originalBlobUrl = URL.createObjectURL(new Blob([rawContent], { type: 'application/json' }));

        if (lottieOriginal) lottieOriginal.load(originalBlobUrl);
        if (loadedFilename) loadedFilename.textContent = filename;
        if (detailFilesize) detailFilesize.textContent = formatBytes(currentOriginalSize);

        if (controlsTitle) controlsTitle.textContent = 'Optimization Settings';
        if (emptyPreviewTitle) emptyPreviewTitle.textContent = 'Ready to Optimize';
        if (emptyPreviewSub) emptyPreviewSub.textContent = 'Choose an Optimization Mode on the left, then click Optimize to preview and download your compressed JSON.';

        if (dropDefault) dropDefault.style.display = 'none';
        if (dropLoaded) dropLoaded.style.display = 'flex';
        if (uploadSection) uploadSection.style.flex = '0 0 auto';
        if (dropZone) {
            dropZone.classList.remove('is-stretch');
            dropZone.classList.add('is-compact');
        }
        if (beforePreviewWrap) beforePreviewWrap.style.display = 'block';
        if (optimizationSection) optimizationSection.style.display = 'block';

        resetForReoptimize();
    }

    function handleFile(file) {
        errorMsg.style.display = 'none';

        if (!file.name.endsWith('.json') && file.type !== 'application/json') {
            showError('Please upload a valid JSON file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const jsonContent = e.target.result;
                const parsed = JSON.parse(jsonContent);
                loadLottieData(parsed, file.name, jsonContent);
            } catch (err) {
                showError('Failed to parse JSON file. Ensure it is a valid Lottie file.');
                console.error(err);
            }
        };
        reader.onerror = () => showError('Error reading the file.');
        reader.readAsText(file);
    }

    if (optModeSelect) {
        optModeSelect.addEventListener('change', () => {
            if (optModeHint) {
                optModeHint.textContent = modeHints[optModeSelect.value] || modeHints.balanced;
            }
            if (currentLottieData) resetForReoptimize();
        });
    }

    // WebP Compression Helper
    function compressBase64Image(base64Str, quality = 0.8) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                const webpData = canvas.toDataURL('image/webp', quality);
                resolve(webpData);
            };
            img.onerror = () => resolve(base64Str);
            img.src = base64Str;
        });
    }

    triggerBtn.addEventListener('click', async () => {
        if (!currentLottieData) return;
        optProgress.start('Optimizing...');

        try {
            const dataClone = JSON.parse(JSON.stringify(currentLottieData));
            await optimizeLottie(dataClone, originalFilename, currentOriginalSize);
            optProgress.reset();
        } catch (err) {
            console.error(err);
            optProgress.error((err instanceof Error) ? err.message : String(err));
        }
    });

    async function optimizeLottie(data, filename, originalSize) {
        if (!data || typeof data !== 'object') {
            throw new Error('The file does not appear to be a valid Lottie animation.');
        }

        const mode = optModeSelect ? optModeSelect.value : 'balanced';

        let roundDigits = 3;
        let doNames = false;
        let doMetadata = true;
        let removeHiddenEmpty = false;
        let compressImages = true;
        let imageQuality = 0.85;

        if (mode === 'maximum') {
            roundDigits = 2;
            doNames = true;
            doMetadata = true;
            removeHiddenEmpty = true;
            compressImages = true;
            imageQuality = 0.70;
        } else if (mode === 'quality') {
            roundDigits = 4;
            doNames = false;
            doMetadata = false;
            removeHiddenEmpty = false;
            compressImages = false;
        }

        optProgress.update(15, 'Cleaning metadata...');

        // 1. Remove Root Metadata
        if (doMetadata) {
            if (data.meta) delete data.meta;
            if (data.generator) delete data.generator;
        }

        // 2. Compress Embedded Images to WebP
        if (compressImages && data.assets && Array.isArray(data.assets)) {
            const totalAssets = data.assets.length;
            for (let i = 0; i < totalAssets; i++) {
                const asset = data.assets[i];
                if (asset.p && typeof asset.p === 'string' && (asset.p.startsWith('data:image/png') || asset.p.startsWith('data:image/jpeg'))) {
                    optProgress.update(20 + Math.round(((i + 1) / totalAssets) * 45), `Optimizing assets (${i + 1}/${totalAssets})...`);
                    try {
                        const newWebp = await compressBase64Image(asset.p, imageQuality);
                        if (newWebp.length < asset.p.length) {
                            asset.p = newWebp;
                        }
                    } catch (e) {
                        console.error('Failed to compress image:', e);
                    }
                }
            }
        }

        optProgress.update(75, 'Compressing paths...');

        // Recursive optimizer function for vectors
        function traverseAndOptimize(obj) {
            if (Array.isArray(obj)) {
                if (removeHiddenEmpty) {
                    for (let i = obj.length - 1; i >= 0; i--) {
                        const layer = obj[i];
                        if (typeof layer === 'object' && layer !== null) {
                            if (layer.hd === true) {
                                obj.splice(i, 1);
                                continue;
                            }
                            if (layer.ty === 4 && (!layer.shapes || layer.shapes.length === 0)) {
                                obj.splice(i, 1);
                                continue;
                            }
                        }
                    }
                }

                for (let i = 0; i < obj.length; i++) {
                    if (typeof obj[i] === 'number') {
                        if (obj[i] % 1 !== 0) {
                            obj[i] = parseFloat(obj[i].toFixed(roundDigits));
                        }
                    } else if (typeof obj[i] === 'object' && obj[i] !== null) {
                        traverseAndOptimize(obj[i]);
                    }
                }
            } else if (typeof obj === 'object' && obj !== null) {
                for (const key in obj) {
                    if (Object.prototype.hasOwnProperty.call(obj, key)) {
                        if (doNames && (key === 'nm' || key === 'mn')) {
                            delete obj[key];
                            continue;
                        }

                        if (typeof obj[key] === 'number') {
                            if (obj[key] % 1 !== 0) {
                                obj[key] = parseFloat(obj[key].toFixed(roundDigits));
                            }
                        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                            traverseAndOptimize(obj[key]);
                        }
                    }
                }
            }
        }

        // 3. Traverse and optimize vector tree
        traverseAndOptimize(data);

        optProgress.update(95, 'Finalizing JSON...');

        // 4. Stringify (minifies automatically)
        const optimizedJson = JSON.stringify(data);
        globalOptimizedJsonStr = optimizedJson;
        const optimizedSize = new Blob([optimizedJson]).size;

        const blob = new Blob([optimizedJson], { type: 'application/json' });
        if (optimizedBlobUrl) URL.revokeObjectURL(optimizedBlobUrl);
        optimizedBlobUrl = URL.createObjectURL(blob);

        downloadFilename = filename.replace(/\.json$/i, '') + '_optimized.json';

        // 5. Update stats & preview
        if (sizeOriginal) sizeOriginal.textContent = formatBytes(originalSize);
        if (sizeOptimized) sizeOptimized.textContent = formatBytes(optimizedSize);

        let reductionPercent = 0;
        if (originalSize > 0 && originalSize > optimizedSize) {
            const percent = ((originalSize - optimizedSize) / originalSize) * 100;
            reductionPercent = percent < 1 && percent > 0 ? percent.toFixed(2) : Math.round(percent);
        }
        if (sizeReduction) sizeReduction.textContent = reductionPercent + '%';

        if (previewEmptyState) previewEmptyState.style.display = 'none';
        if (previewStageActive) previewStageActive.style.display = 'flex';
        if (lottieOptimized) lottieOptimized.load(optimizedBlobUrl);
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'block';
        if (successResults) successResults.style.display = 'block';
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (!optimizedBlobUrl) return;
            const a = document.createElement('a');
            a.href = optimizedBlobUrl;
            a.download = downloadFilename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        });
    }

    function transferToTool(targetPath) {
        if (!globalOptimizedJsonStr) {
            console.error('No JSON data available to transfer.');
            return;
        }
        try {
            const request = indexedDB.open('LottieTransferDB', 3);
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('transfers')) {
                    db.createObjectStore('transfers');
                }
            };
            request.onblocked = () => {
                alert('Please close other tool tabs to allow the database to update, then try again.');
            };
            request.onsuccess = (e) => {
                const db = e.target.result;
                const tx = db.transaction('transfers', 'readwrite');
                tx.objectStore('transfers').put(globalOptimizedJsonStr, 'transfer_json_data');
                tx.oncomplete = () => {
                    db.close();
                    window.location.href = targetPath + '?nocache=' + Date.now();
                };
                tx.onerror = () => {
                    db.close();
                    console.error('Transaction error', tx.error);
                    alert('Error saving file to database.');
                };
            };
            request.onerror = (e) => {
                console.error('IndexedDB error', e.target.error);
                alert('Error opening database for transfer.');
            };
        } catch (err) {
            console.error('Error transferring data', err);
            alert('Failed to initiate transfer.');
        }
    }

    const convertToMp4Btn = document.getElementById('convert-to-mp4-btn');
    if (convertToMp4Btn) {
        convertToMp4Btn.addEventListener('click', () => transferToTool('/tools/json-to-mp4-converter'));
    }

    const convertToGifBtn = document.getElementById('convert-to-gif-btn');
    if (convertToGifBtn) {
        convertToGifBtn.addEventListener('click', () => transferToTool('/tools/json-to-gif-converter'));
    }
});
