document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('json-file-input');
    const errorMsg = document.getElementById('error-msg');
    const successResults = document.getElementById('success-results');
    const downloadBtn = document.getElementById('download-btn');
    const triggerBtn = document.getElementById('trigger-optimization-btn');
    
    // UI Elements for stats
    const sizeOriginal = document.getElementById('size-original');
    const sizeOptimized = document.getElementById('size-optimized');
    const sizeReduction = document.getElementById('size-reduction');

    // Preview Elements
    const previewEmptyState = document.getElementById('preview-empty-state');
    const previewSection = document.getElementById('preview-section');
    const lottieOriginal = document.getElementById('lottie-original');
    const lottieOptimized = document.getElementById('lottie-optimized');
    const optimizedContainer = document.getElementById('optimized-preview-container');
    const syncStatus = document.getElementById('preview-sync-status');

    // UI styling for radio buttons
    const modeCards = document.querySelectorAll('.mode-card');
    const radios = document.querySelectorAll('input[name="opt_mode"]');
    
    radios.forEach(radio => {
        radio.addEventListener('change', () => {
            modeCards.forEach(card => {
                card.classList.remove('is-selected');
            });
            if (radio.checked) {
                radio.closest('.mode-card').classList.add('is-selected');
            }
        });
    });

    let optimizedBlobUrl = null;
    let originalFilename = 'optimized_animation.json';
    let currentLottieData = null;
    let currentOriginalSize = 0;
    let globalOptimizedJsonStr = null;

    // --- CROSS CONNECTION (from Watermark Remover) ---
    // Check IndexedDB for file transfer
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
                            const transferStr = getReq.result;
                            const file = new File([transferStr], 'cleaned_animation.json', { type: 'application/json' });
                            handleFile(file);
                            
                            // Delete it so it doesn't loop on refresh
                            const delTx = db.transaction('transfers', 'readwrite');
                            delTx.objectStore('transfers').delete('transfer_json_data');
                        } catch (err) {
                            console.error('Error auto-loading file from DB:', err);
                        }
                    }
                };
            }
        };
    } catch(err) {
        console.warn("Could not check IndexedDB", err);
    }

    // Format bytes function
    function formatBytes(bytes, decimals = 2) {
        if (!+bytes) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    }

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
        if (previewEmptyState) previewEmptyState.style.display = 'flex';
        previewSection.style.display = 'none';

        if (optimizedBlobUrl) {
            URL.revokeObjectURL(optimizedBlobUrl);
            optimizedBlobUrl = null;
        }
    }

    function handleFile(file) {
        errorMsg.style.display = 'none';
        successResults.style.display = 'none';
        previewSection.style.display = 'none';
        if (previewEmptyState) previewEmptyState.style.display = 'flex';
        optimizedContainer.style.opacity = '0.4';
        optimizedContainer.style.pointerEvents = 'none';
        syncStatus.textContent = '';
        
        currentLottieData = null;
        triggerBtn.disabled = true;
        triggerBtn.textContent = 'Optimize Animation';

        if (!file.name.endsWith('.json') && file.type !== 'application/json') {
            showError('Please upload a valid JSON file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const jsonContent = e.target.result;
                currentOriginalSize = new Blob([jsonContent]).size;
                currentLottieData = JSON.parse(jsonContent);
                originalFilename = file.name;
                
                // File is loaded, enable button
                triggerBtn.disabled = false;
                dropZone.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="margin: 0 auto 0.75rem;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    <h3 style="margin: 0 0 0.25rem 0; font-size: 1rem; font-weight: 600; color: var(--success);">File Loaded</h3>
                    <p style="margin: 0; font-size: 0.85rem; color: var(--subtext);">${file.name} (click to replace)</p>
                `;
                
                // Show Before Preview
                const originalBlobUrl = URL.createObjectURL(new Blob([jsonContent], { type: 'application/json' }));
                lottieOriginal.load(originalBlobUrl);
                if (previewEmptyState) previewEmptyState.style.display = 'none';
                previewSection.style.display = 'block';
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
            img.onerror = () => resolve(base64Str); // Fallback to original on error
            img.src = base64Str;
        });
    }
    
    triggerBtn.addEventListener('click', async () => {
        if (!currentLottieData) return;
        triggerBtn.textContent = 'Optimizing...';
        triggerBtn.disabled = true;
        
        // Deep clone data to allow multiple re-optimizations
        const dataClone = JSON.parse(JSON.stringify(currentLottieData));
        await optimizeLottie(dataClone, originalFilename, currentOriginalSize);
        
        triggerBtn.textContent = 'Optimize Animation';
        triggerBtn.disabled = false;
    });

    async function optimizeLottie(data, filename, originalSize) {
        if (!data || typeof data !== 'object') {
            showError('The file does not appear to be a valid Lottie animation.');
            return;
        }

        const mode = document.querySelector('input[name="opt_mode"]:checked').value;
        
        let roundDigits = 3;
        let doNames = false;
        let doMetadata = true;
        let removeHiddenEmpty = false;
        let compressImages = true;
        let imageQuality = 0.85;
        
        if (mode === 'balanced') {
            roundDigits = 3;
            doNames = false;
            doMetadata = true;
            removeHiddenEmpty = false;
            compressImages = true;
            imageQuality = 0.85;
        } else if (mode === 'maximum') {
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
            compressImages = false; // Do not touch images
        }

        // 1. Remove Root Metadata
        if (doMetadata) {
            if (data.meta) delete data.meta;
            if (data.generator) delete data.generator;
        }

        // 2. Compress Embedded Images to WebP
        if (compressImages && data.assets && Array.isArray(data.assets)) {
            for (let i = 0; i < data.assets.length; i++) {
                let asset = data.assets[i];
                if (asset.p && typeof asset.p === 'string' && (asset.p.startsWith('data:image/png') || asset.p.startsWith('data:image/jpeg'))) {
                    try {
                        const newWebp = await compressBase64Image(asset.p, imageQuality);
                        // Only use WebP if it's actually smaller
                        if (newWebp.length < asset.p.length) {
                            asset.p = newWebp;
                        }
                    } catch (e) {
                        console.error('Failed to compress image:', e);
                    }
                }
            }
        }

        // Recursive optimizer function for vectors
        function traverseAndOptimize(obj) {
            if (Array.isArray(obj)) {
                // If it's the root 'layers' array, filter it safely
                if (removeHiddenEmpty) {
                    for (let i = obj.length - 1; i >= 0; i--) {
                        let layer = obj[i];
                        if (typeof layer === 'object' && layer !== null) {
                            // Remove hidden layers
                            if (layer.hd === true) {
                                obj.splice(i, 1);
                                continue;
                            }
                            // Remove completely empty layers (no shapes, no text)
                            if (layer.ty === 4 && (!layer.shapes || layer.shapes.length === 0)) {
                                obj.splice(i, 1);
                                continue;
                            }
                        }
                    }
                }
                
                for (let i = 0; i < obj.length; i++) {
                    if (typeof obj[i] === 'number') {
                        // Round floats
                        if (obj[i] % 1 !== 0) {
                            obj[i] = parseFloat(obj[i].toFixed(roundDigits));
                        }
                    } else if (typeof obj[i] === 'object' && obj[i] !== null) {
                        traverseAndOptimize(obj[i]);
                    }
                }
            } else if (typeof obj === 'object' && obj !== null) {
                for (let key in obj) {
                    if (obj.hasOwnProperty(key)) {
                        // Remove layer/shape names
                        if (doNames && (key === 'nm' || key === 'mn')) {
                            delete obj[key];
                            continue;
                        }

                        if (typeof obj[key] === 'number') {
                            // Round floats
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

        // 3. Traverse and optimize the rest of the vector tree
        traverseAndOptimize(data);

        // 4. Stringify (Minifies automatically by omitting space arguments)
        let optimizedJson = JSON.stringify(data);
        globalOptimizedJsonStr = optimizedJson;
        let optimizedSize = new Blob([optimizedJson]).size;

        // 5. Create Blob URL
        const blob = new Blob([optimizedJson], { type: 'application/json' });
        if (optimizedBlobUrl) {
            URL.revokeObjectURL(optimizedBlobUrl);
        }
        optimizedBlobUrl = URL.createObjectURL(blob);
        
        // Generate new filename
        originalFilename = filename.replace(/\.json$/i, '') + '_optimized.json';
        
        // 5. Update UI
        sizeOriginal.textContent = formatBytes(originalSize);
        sizeOptimized.textContent = formatBytes(optimizedSize);
        
        // 6. Update Preview
        lottieOptimized.load(optimizedBlobUrl);
        optimizedContainer.style.opacity = '1';
        optimizedContainer.style.pointerEvents = 'auto';
        
        // Sync players
        setTimeout(() => {
            try {
                lottieOriginal.seek(0);
                lottieOptimized.seek(0);
                lottieOriginal.play();
                lottieOptimized.play();
                syncStatus.textContent = '(Synced)';
            } catch (e) {
                console.warn('Could not sync players', e);
            }
        }, 500);
        
        let reductionPercent = 0;
        if (originalSize > 0 && originalSize > optimizedSize) {
            let percent = ((originalSize - optimizedSize) / originalSize) * 100;
            reductionPercent = percent < 1 && percent > 0 ? percent.toFixed(2) : Math.round(percent);
        }
        
        sizeReduction.textContent = reductionPercent + '%';
        successResults.style.display = 'block';
    }

    downloadBtn.addEventListener('click', () => {
        if (!optimizedBlobUrl) return;

        const a = document.createElement('a');
        a.href = optimizedBlobUrl;
        a.download = originalFilename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });

    const convertToMp4Btn = document.getElementById('convert-to-mp4-btn');
    if (convertToMp4Btn) {
        convertToMp4Btn.addEventListener('click', () => {
            if (!globalOptimizedJsonStr) {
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
                    store.put(globalOptimizedJsonStr, 'transfer_json_data');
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

    const convertToGifBtn = document.getElementById('convert-to-gif-btn');
    if (convertToGifBtn) {
        convertToGifBtn.addEventListener('click', () => {
            if (!globalOptimizedJsonStr) {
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
                    store.put(globalOptimizedJsonStr, 'transfer_json_data');
                    tx.oncomplete = () => {
                        db.close();
                        window.location.href = '/tools/json-to-gif-converter?nocache=' + Date.now();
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
