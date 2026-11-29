document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('json-file-input');
    const errorMsg = document.getElementById('error-msg');
    const successResults = document.getElementById('success-results');
    const downloadBtn = document.getElementById('download-btn');
    const statsMsg = document.getElementById('stats-msg');

    let cleanedBlobUrl = null;
    let originalBlobUrl = null;
    let originalFilename = 'scene_cleaned.json';
    let globalCleanedJsonStr = null;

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
                processLottie(lottieData, file.name, jsonContent);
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
        
        // Update Previews
        const playerBefore = document.getElementById('lottie-before');
        const playerAfter = document.getElementById('lottie-after');
        
        if (playerBefore && playerAfter) {
            playerBefore.load(originalBlobUrl);
            playerAfter.load(cleanedBlobUrl);
        }

        // Update UI
        statsMsg.textContent = "Watermark removed! Your animation is ready to download.";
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
                sessionStorage.setItem('transfer_json_data', globalCleanedJsonStr);
                window.location.href = 'json-to-mp4-converter';
            } catch (err) {
                console.error("Error transferring data", err);
            }
        });
    }
});
