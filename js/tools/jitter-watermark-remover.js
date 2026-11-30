document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('json-file-input');
    const errorMsg = document.getElementById('error-msg');
    const successResults = document.getElementById('success-results');
    const downloadBtn = document.getElementById('download-btn');
    const statsMsg = document.getElementById('stats-msg');
    const removeWatermarkBtn = document.getElementById('remove-watermark-btn');
    const removeActionWrap = document.getElementById('remove-action-wrap');
    const replaceFileBtn = document.getElementById('replace-file-btn');
    const unifiedBox = document.getElementById('upload-unified-box');
    
    // UI Elements for stats
    const sizeOriginal = document.getElementById('size-original');

    // Utility: Format bytes
    function formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    let cleanedBlobUrl = null;
    let originalBlobUrl = null;
    let originalFilename = 'scene_cleaned.json';
    let globalCleanedJsonStr = null;
    let pendingLottieData = null;
    let pendingOriginalContent = null;
    let pendingFilename = null;

    // Highlight drop zone on drag over
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropZone.style.background = 'var(--bg-muted, #f3f4f6)';
            dropZone.style.borderColor = 'var(--accent, #3b82f6)';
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

    // Handle drop
    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
    });

    // Handle click
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    if (replaceFileBtn) {
        replaceFileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.click();
        });
    }

    // Handle file selection
    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.style.display = 'block';
        successResults.style.display = 'none';
        const emptyState = document.getElementById('preview-empty-state');
        const activeState = document.getElementById('preview-active-state');
        const dropDefault = document.getElementById('drop-zone-default');
        const dropLoaded = document.getElementById('drop-zone-loaded');
        const detailsCard = document.getElementById('file-details-card');
        const beforePreviewWrap = document.getElementById('before-preview-wrap');
        const uploadWrap = document.getElementById('upload-wrapper');
        const emptyTitle = document.getElementById('empty-preview-title');
        const emptySub = document.getElementById('empty-preview-sub');
        const afterBadge = document.getElementById('after-status-badge');
        if (emptyState) emptyState.style.display = 'flex';
        if (activeState) activeState.style.display = 'none';
        if (beforePreviewWrap) beforePreviewWrap.style.display = 'none';
        if (emptyTitle) emptyTitle.textContent = 'Watermark-Free Preview';
        if (emptySub) emptySub.textContent = 'Upload your Jitter scene.json file on the left, then click Remove Watermark to preview the cleaned animation.';
        if (afterBadge) {
            afterBadge.textContent = 'Watermark Free';
            afterBadge.style.color = '';
        }
        if (dropDefault) dropDefault.style.display = 'block';
        if (dropLoaded) dropLoaded.style.display = 'none';
        if (detailsCard) detailsCard.style.display = 'none';
        if (removeActionWrap) removeActionWrap.style.display = 'none';
        if (uploadWrap) uploadWrap.style.flex = '1';
        if (unifiedBox) unifiedBox.classList.remove('has-file');
        dropZone.classList.remove('is-compact');
        dropZone.classList.add('is-stretch');
        pendingLottieData = null;
        pendingOriginalContent = null;
        pendingFilename = null;

        if (cleanedBlobUrl) {
            URL.revokeObjectURL(cleanedBlobUrl);
            cleanedBlobUrl = null;
        }
        if (originalBlobUrl) {
            URL.revokeObjectURL(originalBlobUrl);
            originalBlobUrl = null;
        }
    }

    function handleFile(file) {
        errorMsg.style.display = 'none';
        successResults.style.display = 'none';

        if (!file.name.endsWith('.json') && file.type !== 'application/json') {
            showError('Please upload a valid JSON file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const jsonContent = e.target.result;
                const lottieData = JSON.parse(jsonContent);
                prepareLoadedFile(lottieData, file.name, jsonContent);
            } catch (err) {
                showError('Failed to parse JSON file. Ensure it is a valid Lottie file.');
                console.error(err);
            }
        };
        reader.onerror = () => {
            showError('Error reading the file.');
        };
        reader.readAsText(file);
    }

    function prepareLoadedFile(data, filename, originalContent) {
        if (!data || typeof data !== 'object' || !Array.isArray(data.layers)) {
            showError('The file does not appear to be a valid Lottie animation (missing layers array).');
            return;
        }

        pendingLottieData = data;
        pendingOriginalContent = originalContent;
        pendingFilename = filename;
        globalCleanedJsonStr = null;

        const originalBlob = new Blob([originalContent], { type: 'application/json' });
        if (originalBlobUrl) {
            URL.revokeObjectURL(originalBlobUrl);
        }
        originalBlobUrl = URL.createObjectURL(originalBlob);

        if (cleanedBlobUrl) {
            URL.revokeObjectURL(cleanedBlobUrl);
            cleanedBlobUrl = null;
        }

        // Load Before preview inside Left container; keep Right panel waiting for Remove Watermark click
        const playerBefore = document.getElementById('lottie-before');
        const beforePreviewWrap = document.getElementById('before-preview-wrap');
        const afterBadge = document.getElementById('after-status-badge');
        const emptyState = document.getElementById('preview-empty-state');
        const activeState = document.getElementById('preview-active-state');
        const emptyTitle = document.getElementById('empty-preview-title');
        const emptySub = document.getElementById('empty-preview-sub');

        if (playerBefore) playerBefore.load(originalBlobUrl);
        if (beforePreviewWrap) beforePreviewWrap.style.display = 'block';
        if (afterBadge) {
            afterBadge.textContent = 'Ready to Clean';
            afterBadge.style.color = 'var(--subtext)';
        }
        if (emptyTitle) emptyTitle.textContent = 'Ready to Remove Watermark';
        if (emptySub) emptySub.textContent = 'Click "Remove Watermark" on the left panel to generate and preview your cleaned animation.';
        if (emptyState) emptyState.style.display = 'flex';
        if (activeState) activeState.style.display = 'none';

        // Compact upload box + show File Name & original Size + show Remove Watermark button
        const dropDefault = document.getElementById('drop-zone-default');
        const dropLoaded = document.getElementById('drop-zone-loaded');
        const detailsCard = document.getElementById('file-details-card');
        const uploadWrap = document.getElementById('upload-wrapper');
        if (dropDefault) dropDefault.style.display = 'none';
        if (dropLoaded) dropLoaded.style.display = 'flex';
        if (uploadWrap) uploadWrap.style.flex = '0 0 auto';
        if (unifiedBox) unifiedBox.classList.add('has-file');
        dropZone.classList.remove('is-stretch');
        dropZone.classList.add('is-compact');

        if (detailsCard) {
            const detailFilename = document.getElementById('detail-filename');
            const detailFilesize = document.getElementById('detail-filesize');
            if (detailFilename) detailFilename.textContent = filename;
            if (detailFilesize) detailFilesize.textContent = formatBytes(originalBlob.size);
            detailsCard.style.display = 'block';
        }

        if (removeActionWrap) removeActionWrap.style.display = 'block';
        if (removeWatermarkBtn) {
            removeWatermarkBtn.disabled = false;
            removeWatermarkBtn.textContent = 'Remove Watermark';
        }
        successResults.style.display = 'none';
    }

    if (removeWatermarkBtn) {
        removeWatermarkBtn.addEventListener('click', () => {
            if (!pendingLottieData || !pendingOriginalContent) return;
            const dataClone = JSON.parse(JSON.stringify(pendingLottieData));
            processLottie(dataClone, pendingFilename, pendingOriginalContent);
        });
    }

    function processLottie(data, filename, originalContent) {
        if (!data || typeof data !== 'object' || !Array.isArray(data.layers)) {
            showError('The file does not appear to be a valid Lottie animation (missing layers array).');
            return;
        }

        const originalLayerCount = data.layers.length;
        
        // Jitter explicitly sets the generator meta tag
        const isJitterExport = data.meta && typeof data.meta.g === 'string' && data.meta.g.includes('jitter.video');
        
        if (isJitterExport && data.layers.length > 0) {
            // The Jitter watermark is injected as the top-most layer (index 0)
            data.layers.shift();
            // Remove the meta tag so it's fully cleaned
            delete data.meta.g;
        } else {
            // Fallback for older versions or modified files
            let jitterAssetIds = new Set();
            if (Array.isArray(data.assets)) {
                data.assets.forEach(asset => {
                    if (asset.id && String(asset.id).toLowerCase().includes('jitter')) {
                        jitterAssetIds.add(asset.id);
                    } else if (asset.p && String(asset.p).toLowerCase().includes('jitter')) { 
                        jitterAssetIds.add(asset.id);
                    }
                });
            }

            data.layers = data.layers.filter(layer => {
                if (layer.nm && String(layer.nm).toLowerCase().includes('jitter')) return false;
                if (layer.nm && String(layer.nm).toLowerCase().includes('watermark')) return false;
                if (layer.refId && jitterAssetIds.has(layer.refId)) return false;

                if (layer.ty === 5 && layer.t && layer.t.d && layer.t.d.k && layer.t.d.k[0] && layer.t.d.k[0].s && layer.t.d.k[0].s.t) {
                    const textContent = String(layer.t.d.k[0].s.t).toLowerCase();
                    if (textContent.includes('jitter') || textContent.includes('made with')) {
                        return false;
                    }
                }
                return true;
            });
        }

        const newLayerCount = data.layers.length;
        const removedCount = originalLayerCount - newLayerCount;

        // Create blobs
        const originalBlob = new Blob([originalContent], { type: 'application/json' });
        if (originalBlobUrl) {
            URL.revokeObjectURL(originalBlobUrl);
        }
        originalBlobUrl = URL.createObjectURL(originalBlob);

        const cleanedJson = JSON.stringify(data);
        globalCleanedJsonStr = cleanedJson;
        const blob = new Blob([cleanedJson], { type: 'application/json' });
        
        if (cleanedBlobUrl) {
            URL.revokeObjectURL(cleanedBlobUrl);
        }
        cleanedBlobUrl = URL.createObjectURL(blob);
        
        // Generate new filename
        originalFilename = filename.replace(/\.json$/i, '') + '_cleaned.json';
        
        // Update Previews & show Cleaned stage on Right
        const playerBefore = document.getElementById('lottie-before');
        const playerAfter = document.getElementById('lottie-after');
        const afterBadge = document.getElementById('after-status-badge');
        
        if (playerBefore && playerAfter) {
            playerBefore.load(originalBlobUrl);
            playerAfter.load(cleanedBlobUrl);
        }
        if (afterBadge) {
            afterBadge.textContent = 'Cleaned';
            afterBadge.style.color = 'var(--success)';
        }

        setTimeout(() => {
            try {
                if (playerBefore && playerAfter) {
                    playerBefore.seek(0);
                    playerAfter.seek(0);
                    playerBefore.play();
                    playerAfter.play();
                }
            } catch (e) {}
        }, 400);

        // Calculate and update sizes
        const cleanedSize = new Blob([cleanedJson]).size;
        
        if (sizeOriginal) {
            sizeOriginal.textContent = formatBytes(cleanedSize);
        }

        const detailFilesize = document.getElementById('detail-filesize');
        if (detailFilesize) detailFilesize.textContent = formatBytes(cleanedSize);

        if (removeWatermarkBtn) {
            removeWatermarkBtn.disabled = true;
            removeWatermarkBtn.textContent = 'Watermark Removed ✓';
        }

        // Update UI
        const emptyState = document.getElementById('preview-empty-state');
        const activeState = document.getElementById('preview-active-state');
        if (emptyState) emptyState.style.display = 'none';
        if (activeState) activeState.style.display = 'block';
        if (statsMsg) {
            statsMsg.textContent = "Watermark removed! Your animation is ready to download.";
        }
        successResults.style.display = 'block';
    }

    downloadBtn.addEventListener('click', () => {
        if (!cleanedBlobUrl) return;

        const a = document.createElement('a');
        a.href = cleanedBlobUrl;
        a.download = originalFilename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });

    const convertToMp4Btn = document.getElementById('convert-to-mp4-btn');
    if (convertToMp4Btn) {
        convertToMp4Btn.addEventListener('click', () => {
            if (!globalCleanedJsonStr) {
                console.error("No JSON data available to transfer.");
                return;
            }
            try {
                // Use IndexedDB to bypass 5MB storage limit
                const request = indexedDB.open("LottieTransferDB", 3);
                request.onupgradeneeded = (e) => {
                    const db = e.target.result;
                    if (!db.objectStoreNames.contains('transfers')) {
                        db.createObjectStore('transfers');
                    }
                };
                request.onblocked = () => {
                    alert("Please close other tool tabs to allow the database to update, then try again.");
                };
                request.onsuccess = (e) => {
                    const db = e.target.result;
                    const tx = db.transaction('transfers', 'readwrite');
                    const store = tx.objectStore('transfers');
                    store.put(globalCleanedJsonStr, 'transfer_json_data');
                    tx.oncomplete = () => {
                        db.close();
                        window.location.href = '/tools/json-to-mp4-converter?nocache=' + Date.now();
                    };
                    tx.onerror = () => {
                        db.close();
                        console.error("Transaction error", tx.error);
                        alert("Error saving file to database.");
                    };
                };
                request.onerror = (e) => {
                    console.error("IndexedDB error", e.target.error);
                    alert("Error opening database for transfer.");
                };
            } catch (err) {
                console.error("Error transferring data", err);
                alert("Failed to initiate transfer.");
            }
        });
    }

    const optimizeJsonBtn = document.getElementById('optimize-json-btn');
    if (optimizeJsonBtn) {
        optimizeJsonBtn.addEventListener('click', () => {
            if (!globalCleanedJsonStr) {
                console.error("No JSON data available to transfer.");
                return;
            }
            try {
                // Use IndexedDB to bypass 5MB storage limit
                const request = indexedDB.open("LottieTransferDB", 3);
                request.onupgradeneeded = (e) => {
                    const db = e.target.result;
                    if (!db.objectStoreNames.contains('transfers')) {
                        db.createObjectStore('transfers');
                    }
                };
                request.onblocked = () => {
                    alert("Please close other tool tabs to allow the database to update, then try again.");
                };
                request.onsuccess = (e) => {
                    const db = e.target.result;
                    const tx = db.transaction('transfers', 'readwrite');
                    const store = tx.objectStore('transfers');
                    store.put(globalCleanedJsonStr, 'transfer_json_data');
                    tx.oncomplete = () => {
                        db.close();
                        window.location.href = '/tools/lottie-json-optimizer?nocache=' + Date.now();
                    };
                    tx.onerror = () => {
                        db.close();
                        console.error("Transaction error", tx.error);
                        alert("Error saving file to database.");
                    };
                };
                request.onerror = (e) => {
                    console.error("IndexedDB error", e.target.error);
                    alert("Error opening database for transfer.");
                };
            } catch (err) {
                console.error("Error transferring data", err);
                alert("Failed to initiate transfer.");
            }
        });
    }
});