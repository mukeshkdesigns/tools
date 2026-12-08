document.addEventListener('DOMContentLoaded', () => {
    const utils = window.MkdLottieUtils;
    const dropZone          = document.getElementById('drop-zone');
    const fileInput         = document.getElementById('json-file-input');
    const errorMsg          = document.getElementById('error-msg');
    const uploadSection     = document.getElementById('upload-section');
    const bgRemovalSection  = document.getElementById('bg-removal-section');
    const dropDefault       = document.getElementById('drop-zone-default');
    const dropLoaded        = document.getElementById('drop-zone-loaded');
    const beforePreviewWrap = document.getElementById('before-preview-wrap');
    const loadedFilename    = document.getElementById('detail-filename');
    const detailFilesize    = document.getElementById('detail-filesize');
    const controlsTitle     = document.getElementById('controls-panel-title');
    const exportFormatBadge = document.getElementById('export-format-badge');

    const showAllBtn        = document.getElementById('bg-show-all-btn');
    const summaryEl         = document.getElementById('bg-detection-summary');
    const candidatesListEl  = document.getElementById('bg-candidates-list');
    const actionErrorEl     = document.getElementById('bg-action-error');
    const removeBgBtn       = document.getElementById('remove-bg-btn');

    const beforePreviewFrame = document.getElementById('before-preview-frame');
    const sourceAspectBox    = document.getElementById('source-aspect-box');
    const outputPreviewFrame = document.getElementById('output-preview-frame');
    const cleanedAspectBox   = document.getElementById('cleaned-aspect-box');
    const lottiePreview      = document.getElementById('lottie-preview');
    const lottieCleaned      = document.getElementById('lottie-cleaned');
    const previewStatusBadge = document.getElementById('preview-status-badge');
    const successResults     = document.getElementById('success-results');

    const LAYER_TYPE_NAMES = {
        0: 'Precomp',
        1: 'Solid',
        2: 'Image',
        3: 'Null',
        4: 'Shape',
        5: 'Text'
    };

    let currentData = null;
    let currentFilename = 'animation.json';
    let sourceBlobUrl = null;
    let cleanedBlobUrl = null;
    let cleanedJsonStr = null;
    let candidates = [];
    let selectedKeys = new Set();
    let showAllLayers = false;

    const actionBtn = utils.createSingleActionButton(removeBgBtn, {
        errorEl: actionErrorEl,
        defaultLabel: 'Remove Background',
        onAction: applyBackgroundRemoval
    });

    function toHexComponent(n) {
        const clamped = Math.max(0, Math.min(255, Math.round(n)));
        return clamped.toString(16).padStart(2, '0');
    }

    function lottieColorToHex(arr) {
        if (!Array.isArray(arr) || arr.length < 3) return null;
        const maxC = Math.max(arr[0], arr[1], arr[2]);
        const mult = maxC <= 1.05 ? 255 : 1;
        return '#' + toHexComponent(arr[0] * mult) + toHexComponent(arr[1] * mult) + toHexComponent(arr[2] * mult);
    }

    function inspectShapeProperties(shapes, compW, compH) {
        let fillHex = null;
        let coversCanvas = false;
        const stack = Array.isArray(shapes) ? [...shapes] : [];

        while (stack.length > 0) {
            const item = stack.pop();
            if (!item || typeof item !== 'object') continue;
            if (item.ty === 'fl' && item.c) {
                const k = Array.isArray(item.c.k) ? item.c.k : null;
                if (k && typeof k[0] === 'number' && !fillHex) {
                    fillHex = lottieColorToHex(k);
                }
            } else if (item.ty === 'gf' && item.g && item.g.k && Array.isArray(item.g.k.k) && !fillHex) {
                const gk = item.g.k.k;
                if (gk.length >= 4 && typeof gk[1] === 'number') {
                    fillHex = lottieColorToHex([gk[1], gk[2], gk[3]]);
                }
            } else if (item.ty === 'rc' && item.s && item.s.k) {
                const sk = Array.isArray(item.s.k) ? item.s.k : null;
                const pair = (sk && typeof sk[0] === 'number') ? sk : (sk && sk[0] && Array.isArray(sk[0].s) ? sk[0].s : null);
                if (pair && pair.length >= 2) {
                    if (Math.abs(pair[0]) >= compW * 0.72 && Math.abs(pair[1]) >= compH * 0.72) {
                        coversCanvas = true;
                    }
                }
            } else if (item.ty === 'sh' && item.ks && item.ks.k) {
                const ks = Array.isArray(item.ks.k.v) ? item.ks.k.v : (Array.isArray(item.ks.k) && item.ks.k[0] && Array.isArray(item.ks.k[0].s) && item.ks.k[0].s[0] ? item.ks.k[0].s[0].v : null);
                if (Array.isArray(ks) && ks.length >= 3) {
                    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
                    for (const pt of ks) {
                        if (Array.isArray(pt) && pt.length >= 2) {
                            minX = Math.min(minX, pt[0]); maxX = Math.max(maxX, pt[0]);
                            minY = Math.min(minY, pt[1]); maxY = Math.max(maxY, pt[1]);
                        }
                    }
                    if ((maxX - minX) >= compW * 0.72 && (maxY - minY) >= compH * 0.72) {
                        coversCanvas = true;
                    }
                }
            }
            if (Array.isArray(item.it)) {
                for (let i = 0; i < item.it.length; i++) stack.push(item.it[i]);
            }
        }
        return { fillHex, coversCanvas };
    }

    function scanBackgroundCandidates(data) {
        const list = [];
        const compW = parseFloat(data.w) || 800;
        const compH = parseFloat(data.h) || 600;
        const bgNameRe = /(^|[\s_-])(bg|background|backdrop|canvas|plate|matte|solid)([\s_-]|$)/i;

        if (typeof data.bg === 'string' && data.bg.trim() !== '') {
            list.push({
                key: 'root:bg',
                label: 'Root Canvas Background (bg)',
                sub: 'Metadata · ' + data.bg.trim(),
                color: data.bg.trim(),
                isLikelyBg: true
            });
        }

        const layers = Array.isArray(data.layers) ? data.layers : [];
        for (let i = layers.length - 1; i >= 0; i--) {
            const layer = layers[i];
            if (!layer || typeof layer !== 'object') continue;
            const nm = String(layer.nm || ('Layer #' + (layer.ind ?? i)));
            const isBottom = i >= layers.length - 2;
            const hasBgName = bgNameRe.test(nm);
            const typeName = LAYER_TYPE_NAMES[layer.ty] || ('Type ' + layer.ty);

            let color = null;
            let coversCanvas = false;
            if (layer.ty === 1) {
                color = layer.sc || '#ffffff';
                const sw = parseFloat(layer.sw) || compW;
                const sh = parseFloat(layer.sh) || compH;
                coversCanvas = sw >= compW * 0.72 && sh >= compH * 0.72;
            } else if (layer.ty === 4) {
                const info = inspectShapeProperties(layer.shapes, compW, compH);
                color = info.fillHex;
                coversCanvas = info.coversCanvas;
            }

            const isLikelyBg = (layer.ty === 1 && (coversCanvas || hasBgName || isBottom)) ||
                (layer.ty === 4 && (hasBgName || (coversCanvas && isBottom))) ||
                (hasBgName && isBottom);

            list.push({
                key: 'main:' + i,
                label: nm,
                sub: `#${layer.ind ?? i} · ${typeName}${color ? ' · ' + color.toUpperCase() : ''}${isLikelyBg ? ' · Likely BG' : ''}`,
                color: color,
                isLikelyBg
            });
        }

        const assets = Array.isArray(data.assets) ? data.assets : [];
        assets.forEach((asset, aIdx) => {
            if (!asset || !Array.isArray(asset.layers)) return;
            const aLayers = asset.layers;
            for (let lIdx = aLayers.length - 1; lIdx >= 0; lIdx--) {
                const layer = aLayers[lIdx];
                if (!layer || typeof layer !== 'object') continue;
                const nm = String(layer.nm || ('Precomp Layer #' + (layer.ind ?? lIdx)));
                const isBottom = lIdx >= aLayers.length - 2;
                const hasBgName = bgNameRe.test(nm);
                let color = null;
                let coversCanvas = false;
                if (layer.ty === 1) {
                    color = layer.sc || '#ffffff';
                    coversCanvas = (parseFloat(layer.sw) || compW) >= compW * 0.72 && (parseFloat(layer.sh) || compH) >= compH * 0.72;
                } else if (layer.ty === 4) {
                    const info = inspectShapeProperties(layer.shapes, compW, compH);
                    color = info.fillHex;
                    coversCanvas = info.coversCanvas;
                }
                const isLikelyBg = (layer.ty === 1 && (coversCanvas || hasBgName)) || (layer.ty === 4 && (hasBgName || (coversCanvas && isBottom)));
                if (isLikelyBg) {
                    list.push({
                        key: `asset:${aIdx}:${lIdx}`,
                        label: `${nm} (${asset.nm || asset.id || 'Precomp'})`,
                        sub: `Precomp #${layer.ind ?? lIdx}${color ? ' · ' + color.toUpperCase() : ''} · Likely BG`,
                        color,
                        isLikelyBg: true
                    });
                }
            }
        });

        return list;
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function updateAspectBoxes() {
        if (!currentData) return;
        const { jsonW, jsonH } = utils.extractTiming(currentData);
        utils.fitSourceAspectBox(beforePreviewFrame, sourceAspectBox, jsonW, jsonH);
        utils.fitSourceAspectBox(outputPreviewFrame, cleanedAspectBox, jsonW, jsonH);
    }
    window.addEventListener('resize', updateAspectBoxes);

    function resetToSourcePreview() {
        if (cleanedBlobUrl) {
            URL.revokeObjectURL(cleanedBlobUrl);
            cleanedBlobUrl = null;
        }
        cleanedJsonStr = null;
        if (successResults) successResults.style.display = 'none';
        utils.setRightPreviewMode({ mode: currentData ? 'source' : 'empty', playerEl: lottiePreview });
        if (currentData) {
            utils.syncSourceStagePreview({
                beforePreviewFrame,
                sourceAspectBox,
                lottiePreview,
                isTransparent: true,
                bgColor: 'transparent',
                speed: 1
            });
            requestAnimationFrame(updateAspectBoxes);
        }
        if (previewStatusBadge && currentData) {
            previewStatusBadge.textContent = 'Source Lottie';
            previewStatusBadge.style.color = '';
            previewStatusBadge.style.display = 'inline-flex';
        }
        if (actionErrorEl) actionErrorEl.style.display = 'none';
        actionBtn.setConvertMode('Remove Background');
    }

    function renderCandidateList() {
        if (!candidatesListEl) return;
        const visible = showAllLayers
            ? candidates
            : candidates.filter((c) => c.isLikelyBg || selectedKeys.has(c.key));

        if (showAllBtn) {
            showAllBtn.textContent = showAllLayers ? 'Show detected only' : 'Show all layers';
        }

        const selectedCount = selectedKeys.size;
        if (summaryEl) {
            const likelyCount = candidates.filter((c) => c.isLikelyBg).length;
            if (likelyCount > 0) {
                summaryEl.textContent = `${likelyCount} background element${likelyCount > 1 ? 's' : ''} detected (${selectedCount} selected to remove).`;
            } else {
                summaryEl.textContent = 'No automatic background layer detected. Click "Show all layers" to pick any layer manually.';
            }
        }

        if (visible.length === 0) {
            candidatesListEl.innerHTML = '<div class="bg-rem-empty">No solid background layer auto-detected. Click <strong>Show all layers</strong> above to inspect and select manually.</div>';
            return;
        }

        candidatesListEl.innerHTML = visible.map((item) => {
            const checked = selectedKeys.has(item.key);
            const swatchStyle = item.color
                ? `background: ${escapeHtml(item.color)};`
                : 'background: linear-gradient(135deg, #e5e7eb 25%, #9ca3af 100%);';
            return `
                <label class="bg-rem-item${checked ? ' is-selected' : ''}">
                    <input type="checkbox" class="bg-rem-checkbox" data-bg-key="${escapeHtml(item.key)}"${checked ? ' checked' : ''}>
                    <span class="bg-rem-swatch" style="${swatchStyle}" aria-hidden="true"></span>
                    <span class="bg-rem-meta">
                        <span class="bg-rem-name">${escapeHtml(item.label)}</span>
                        <span class="bg-rem-sub">${escapeHtml(item.sub)}</span>
                    </span>
                </label>
            `;
        }).join('');

        candidatesListEl.querySelectorAll('.bg-rem-checkbox').forEach((cb) => {
            cb.addEventListener('change', () => {
                const k = cb.dataset.bgKey;
                if (!k) return;
                if (cb.checked) selectedKeys.add(k);
                else selectedKeys.delete(k);
                const row = cb.closest('.bg-rem-item');
                if (row) row.classList.toggle('is-selected', cb.checked);
                resetToSourcePreview();
                renderCandidateList();
            });
        });
    }

    function showLoadedState(parsed, filename, rawText) {
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.layers)) {
            if (errorMsg) {
                errorMsg.textContent = 'The file does not appear to be a valid Lottie animation.';
                errorMsg.style.display = 'block';
            }
            return;
        }
        if (errorMsg) errorMsg.style.display = 'none';

        currentData = parsed;
        currentFilename = filename || 'animation.json';
        showAllLayers = false;

        candidates = scanBackgroundCandidates(parsed);
        selectedKeys = new Set(candidates.filter((c) => c.isLikelyBg).map((c) => c.key));

        const jsonStr = rawText || JSON.stringify(parsed);
        const origBlob = new Blob([jsonStr], { type: 'application/json' });

        if (loadedFilename) loadedFilename.textContent = currentFilename;
        if (detailFilesize) detailFilesize.textContent = utils.formatBytes(origBlob.size);
        if (controlsTitle) controlsTitle.textContent = 'Background Settings';
        if (exportFormatBadge) {
            exportFormatBadge.textContent = 'TRANSPARENT .JSON';
        }

        if (dropDefault) dropDefault.style.display = 'none';
        if (dropLoaded) dropLoaded.style.display = 'flex';
        if (uploadSection) uploadSection.style.flex = '0 0 auto';
        if (dropZone) {
            dropZone.classList.remove('is-stretch');
            dropZone.classList.add('is-compact');
        }
        if (beforePreviewWrap) beforePreviewWrap.style.display = 'block';
        if (bgRemovalSection) bgRemovalSection.style.display = 'block';

        if (sourceBlobUrl) URL.revokeObjectURL(sourceBlobUrl);
        sourceBlobUrl = URL.createObjectURL(origBlob);
        if (lottiePreview) lottiePreview.load(sourceBlobUrl);

        renderCandidateList();
        resetToSourcePreview();
    }

    function applyBackgroundRemoval() {
        if (!currentData) return;
        if (selectedKeys.size === 0) {
            actionBtn.error('Select at least one background layer to remove.');
            return;
        }
        if (actionErrorEl) actionErrorEl.style.display = 'none';

        const clone = JSON.parse(JSON.stringify(currentData));
        if (selectedKeys.has('root:bg')) {
            delete clone.bg;
        }

        if (Array.isArray(clone.layers)) {
            const removedInds = new Set();
            clone.layers = clone.layers.filter((layer, idx) => {
                if (selectedKeys.has('main:' + idx)) {
                    if (layer && layer.ind !== undefined) removedInds.add(layer.ind);
                    return false;
                }
                return true;
            });
            if (removedInds.size > 0) {
                clone.layers.forEach((layer) => {
                    if (layer && removedInds.has(layer.parent)) {
                        delete layer.parent;
                    }
                });
            }
        }

        if (Array.isArray(clone.assets)) {
            clone.assets.forEach((asset, aIdx) => {
                if (asset && Array.isArray(asset.layers)) {
                    asset.layers = asset.layers.filter((layer, lIdx) => !selectedKeys.has(`asset:${aIdx}:${lIdx}`));
                }
            });
        }

        cleanedJsonStr = JSON.stringify(clone);
        const cleanedBlob = new Blob([cleanedJsonStr], { type: 'application/json' });
        if (cleanedBlobUrl) URL.revokeObjectURL(cleanedBlobUrl);
        cleanedBlobUrl = URL.createObjectURL(cleanedBlob);

        if (detailFilesize) detailFilesize.textContent = utils.formatBytes(cleanedBlob.size);
        if (lottieCleaned) lottieCleaned.load(cleanedBlobUrl);

        utils.setRightPreviewMode({ mode: 'output', playerEl: lottiePreview });
        requestAnimationFrame(updateAspectBoxes);
        if (previewStatusBadge) {
            previewStatusBadge.textContent = 'Background Removed ✓';
            previewStatusBadge.style.color = 'var(--success)';
            previewStatusBadge.style.display = 'inline-flex';
        }
        if (successResults) successResults.style.display = 'block';

        const outFilename = currentFilename.replace(/\.json$/i, '') + '_transparent.json';
        actionBtn.setDownloadMode({
            url: cleanedBlobUrl,
            filename: outFilename,
            label: 'Download Transparent JSON'
        });
    }

    if (showAllBtn) {
        showAllBtn.addEventListener('click', () => {
            showAllLayers = !showAllLayers;
            renderCandidateList();
        });
    }

    utils.readTransferJson((parsed, filename, rawText) => {
        showLoadedState(parsed, filename, rawText);
    }, 'cleaned_animation.json');

    utils.bindLottieUpload({
        dropZone,
        fileInput,
        errorMsg,
        onLoaded: (parsed, filename, rawText) => showLoadedState(parsed, filename, rawText)
    });

    const sendWebmBtn = document.getElementById('send-to-webm-btn');
    if (sendWebmBtn) {
        sendWebmBtn.addEventListener('click', () => utils.writeTransferJson(cleanedJsonStr, '/tools/lottie-to-webm-converter'));
    }

    const sendApngBtn = document.getElementById('send-to-apng-btn');
    if (sendApngBtn) {
        sendApngBtn.addEventListener('click', () => utils.writeTransferJson(cleanedJsonStr, '/tools/lottie-to-apng-converter'));
    }
});

