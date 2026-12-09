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
    const checkerToggleWrap = document.getElementById('bg-preview-checker-toggle');
    const backdropBtns      = document.querySelectorAll('.bg-rem-backdrop-btn');
    const actionErrorEl     = document.getElementById('bg-action-error');
    const actionsRow        = document.getElementById('bg-actions-row');
    const removeBgBtn       = document.getElementById('remove-bg-btn');
    const inlineWebmBtn     = document.getElementById('inline-convert-webm-btn');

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

    const EYE_OPEN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
    const EYE_OFF_SVG  = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';

    let currentData = null;
    let currentFilename = 'animation.json';
    let sourceBlobUrl = null;
    let cleanedBlobUrl = null;
    let cleanedJsonStr = null;
    let candidates = [];
    let selectedKeys = new Set();
    let showAllLayers = false;
    let checkerTheme = 'light';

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

    function isDarkHex(hex) {
        if (!hex || typeof hex !== 'string') return false;
        const clean = hex.replace('#', '').trim();
        if (clean.length !== 6) return false;
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return false;
        return (0.299 * r + 0.587 * g + 0.114 * b) < 130;
    }

    function getStaticOrFirstPair(val) {
        if (!Array.isArray(val) || val.length === 0) return null;
        if (typeof val[0] === 'number' && val.length >= 2) return [Math.abs(val[0]), Math.abs(val[1])];
        if (val[0] && Array.isArray(val[0].s) && val[0].s.length >= 2) {
            return [Math.abs(val[0].s[0]), Math.abs(val[0].s[1])];
        }
        return null;
    }

    function inspectShapeProperties(shapes, compW, compH) {
        let fillHex = null;
        let strokeHex = null;
        let shapeKind = '';
        let maxW = 0;
        let maxH = 0;
        let innerName = '';
        let coversCanvas = false;
        const stack = Array.isArray(shapes) ? [...shapes] : [];

        while (stack.length > 0) {
            const item = stack.pop();
            if (!item || typeof item !== 'object') continue;
            if (!innerName && item.ty === 'gr' && item.nm && !/^group/i.test(item.nm)) {
                innerName = item.nm;
            }
            if (item.ty === 'fl' && item.c) {
                const k = Array.isArray(item.c.k) ? item.c.k : null;
                if (k && typeof k[0] === 'number' && !fillHex) {
                    fillHex = lottieColorToHex(k);
                } else if (k && k[0] && Array.isArray(k[0].s) && !fillHex) {
                    fillHex = lottieColorToHex(k[0].s);
                }
            } else if (item.ty === 'st' && item.c && !strokeHex) {
                const k = Array.isArray(item.c.k) ? item.c.k : null;
                if (k && typeof k[0] === 'number') {
                    strokeHex = lottieColorToHex(k);
                }
            } else if (item.ty === 'gf' && item.g && item.g.k && Array.isArray(item.g.k.k) && !fillHex) {
                const gk = item.g.k.k;
                if (gk.length >= 4 && typeof gk[1] === 'number') {
                    fillHex = lottieColorToHex([gk[1], gk[2], gk[3]]);
                }
            } else if ((item.ty === 'rc' || item.ty === 'el') && item.s && item.s.k) {
                const pair = getStaticOrFirstPair(item.s.k);
                if (pair) {
                    maxW = Math.max(maxW, Math.round(pair[0]));
                    maxH = Math.max(maxH, Math.round(pair[1]));
                    if (!shapeKind) shapeKind = item.ty === 'rc' ? 'Rect' : 'Circle';
                    if (pair[0] >= compW * 0.72 && pair[1] >= compH * 0.72) {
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
                    const bw = Math.round(maxX - minX);
                    const bh = Math.round(maxY - minY);
                    maxW = Math.max(maxW, bw);
                    maxH = Math.max(maxH, bh);
                    if (!shapeKind) shapeKind = 'Path';
                    if (bw >= compW * 0.72 && bh >= compH * 0.72) {
                        coversCanvas = true;
                    }
                }
            }
            if (Array.isArray(item.it)) {
                for (let i = 0; i < item.it.length; i++) stack.push(item.it[i]);
            }
        }
        return {
            fillHex: fillHex || strokeHex,
            shapeKind,
            dimLabel: (maxW > 0 && maxH > 0) ? `${maxW}×${maxH}` : '',
            innerName,
            coversCanvas
        };
    }

    function buildVisualCandidate(layer, key, compW, compH, scopeTag, isBottom, bgNameRe, assetMap) {
        if (!layer || typeof layer !== 'object' || layer.ty === 3 || layer.hd === true) {
            return null;
        }
        const rawNm = layer.nm ? String(layer.nm).trim() : '';
        const typeName = LAYER_TYPE_NAMES[layer.ty] || ('Type ' + layer.ty);
        const hasBgName = bgNameRe.test(rawNm);

        let label = rawNm;
        let color = null;
        let dimLabel = '';
        let detailKind = typeName;
        let coversCanvas = false;

        if (layer.ty === 1) {
            color = layer.sc || '#ffffff';
            const sw = Math.round(parseFloat(layer.sw) || compW);
            const sh = Math.round(parseFloat(layer.sh) || compH);
            dimLabel = `${sw}×${sh}`;
            coversCanvas = sw >= compW * 0.72 && sh >= compH * 0.72;
            if (!label) label = 'Solid Layer #' + (layer.ind ?? '');
        } else if (layer.ty === 4) {
            const info = inspectShapeProperties(layer.shapes, compW, compH);
            color = info.fillHex;
            dimLabel = info.dimLabel;
            coversCanvas = info.coversCanvas;
            if (info.shapeKind) detailKind = info.shapeKind;
            if (!label) {
                label = info.innerName || `${detailKind} #${layer.ind ?? ''}`.trim();
            }
        } else if (layer.ty === 5) {
            const textStr = layer.t && layer.t.d && layer.t.d.k && layer.t.d.k[0] && layer.t.d.k[0].s
                ? String(layer.t.d.k[0].s.t || '').trim()
                : '';
            const fillArr = layer.t && layer.t.d && layer.t.d.k && layer.t.d.k[0] && layer.t.d.k[0].s
                ? layer.t.d.k[0].s.fc
                : null;
            color = lottieColorToHex(fillArr);
            if (!label) {
                label = textStr ? `Text: "${textStr.slice(0, 26)}"` : 'Text Layer';
            }
        } else if (layer.ty === 2) {
            const imgAsset = layer.refId && assetMap ? assetMap[layer.refId] : null;
            if (imgAsset && imgAsset.w && imgAsset.h) {
                dimLabel = `${imgAsset.w}×${imgAsset.h}`;
                coversCanvas = imgAsset.w >= compW * 0.72 && imgAsset.h >= compH * 0.72;
            }
            if (!label) label = (imgAsset && imgAsset.id) ? `Image (${imgAsset.id})` : 'Image Layer';
        } else if (!label) {
            label = `${typeName} #${layer.ind ?? ''}`.trim();
        }

        const isLikelyBg = (layer.ty === 1 && (coversCanvas || hasBgName || isBottom)) ||
            (layer.ty === 4 && (hasBgName || (coversCanvas && isBottom))) ||
            ((hasBgName || coversCanvas) && isBottom && layer.ty !== 5);

        const parts = [];
        if (scopeTag) parts.push(scopeTag);
        parts.push(detailKind);
        if (dimLabel) parts.push(dimLabel);
        if (color) parts.push(color.toUpperCase());
        if (isLikelyBg) parts.push('Likely BG');

        return {
            key,
            label,
            sub: parts.join(' · '),
            color,
            isLikelyBg,
            coversCanvas
        };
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
                sub: 'Metadata · ' + data.bg.trim().toUpperCase() + ' · Likely BG',
                color: data.bg.trim(),
                isLikelyBg: true,
                coversCanvas: true
            });
        }

        const assetMap = {};
        const assets = Array.isArray(data.assets) ? data.assets : [];
        assets.forEach((a) => {
            if (a && a.id) assetMap[a.id] = a;
        });

        const layers = Array.isArray(data.layers) ? data.layers : [];
        for (let i = layers.length - 1; i >= 0; i--) {
            const isBottom = i >= layers.length - 2;
            const cand = buildVisualCandidate(layers[i], 'main:' + i, compW, compH, '', isBottom, bgNameRe, assetMap);
            if (cand) list.push(cand);
        }

        assets.forEach((asset, aIdx) => {
            if (!asset || !Array.isArray(asset.layers)) return;
            const aLayers = asset.layers;
            const compName = asset.nm || asset.id || 'Precomp';
            for (let lIdx = aLayers.length - 1; lIdx >= 0; lIdx--) {
                const isBottom = lIdx >= aLayers.length - 2;
                const cand = buildVisualCandidate(
                    aLayers[lIdx],
                    `asset:${aIdx}:${lIdx}`,
                    parseFloat(asset.w) || compW,
                    parseFloat(asset.h) || compH,
                    compName,
                    isBottom,
                    bgNameRe,
                    assetMap
                );
                if (cand) list.push(cand);
            }
        });

        list.sort((a, b) => (Number(b.isLikelyBg) - Number(a.isLikelyBg)) || (Number(b.coversCanvas) - Number(a.coversCanvas)));
        return list;
    }

    function stripKeysFromData(data, keysSet) {
        const clone = JSON.parse(JSON.stringify(data));
        if (keysSet.has('root:bg')) {
            delete clone.bg;
        }
        if (Array.isArray(clone.layers)) {
            const removedInds = new Set();
            clone.layers = clone.layers.filter((layer, idx) => {
                if (keysSet.has('main:' + idx)) {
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
                    asset.layers = asset.layers.filter((layer, lIdx) => !keysSet.has(`asset:${aIdx}:${lIdx}`));
                }
            });
        }
        return clone;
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

    function applyCheckerTheme() {
        const isDark = checkerTheme === 'dark';
        [sourceAspectBox, cleanedAspectBox].forEach((el) => {
            if (el) el.classList.toggle('is-dark-checker', isDark);
        });
        backdropBtns.forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.checker === checkerTheme);
        });
    }

    function renderLiveSourcePreview() {
        if (!currentData || !lottiePreview) return;
        const hasChecked = selectedKeys.size > 0;
        const dataToShow = hasChecked ? stripKeysFromData(currentData, selectedKeys) : currentData;
        const jsonStr = JSON.stringify(dataToShow);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        if (sourceBlobUrl) URL.revokeObjectURL(sourceBlobUrl);
        sourceBlobUrl = URL.createObjectURL(blob);
        lottiePreview.load(sourceBlobUrl);

        if (detailFilesize) detailFilesize.textContent = utils.formatBytes(blob.size);
        if (previewStatusBadge) {
            previewStatusBadge.textContent = hasChecked ? 'Transparent Preview' : 'Original Lottie';
            previewStatusBadge.style.color = hasChecked ? 'var(--success)' : '';
            previewStatusBadge.style.display = 'inline-flex';
        }
    }

    function resetToLivePreview() {
        if (cleanedBlobUrl) {
            URL.revokeObjectURL(cleanedBlobUrl);
            cleanedBlobUrl = null;
        }
        cleanedJsonStr = null;
        if (successResults) successResults.style.display = 'none';
        utils.setRightPreviewMode({ mode: currentData ? 'source' : 'empty', playerEl: lottiePreview });
        if (currentData) {
            renderLiveSourcePreview();
            utils.syncSourceStagePreview({
                beforePreviewFrame,
                sourceAspectBox,
                lottiePreview,
                isTransparent: true,
                bgColor: 'transparent',
                speed: 1
            });
            applyCheckerTheme();
            requestAnimationFrame(updateAspectBoxes);
        }
        if (actionErrorEl) actionErrorEl.style.display = 'none';
        actionBtn.setConvertMode('Remove Background');

        const hasSelection = selectedKeys.size > 0;
        if (actionsRow) actionsRow.classList.toggle('is-single-action', hasSelection);
        if (removeBgBtn) removeBgBtn.disabled = !hasSelection;
        if (inlineWebmBtn) inlineWebmBtn.style.display = hasSelection ? 'none' : 'inline-flex';
    }

    function renderCandidateList() {
        if (!candidatesListEl) return;
        const visible = showAllLayers
            ? candidates
            : candidates.filter((c) => c.isLikelyBg || selectedKeys.has(c.key));

        if (showAllBtn) {
            showAllBtn.textContent = showAllLayers ? 'Show detected only' : 'View all layers';
        }

        const selectedCount = selectedKeys.size;
        const likelyCount = candidates.filter((c) => c.isLikelyBg).length;
        if (summaryEl) {
            if (likelyCount > 0) {
                summaryEl.textContent = selectedCount > 0
                    ? `${selectedCount} layer${selectedCount > 1 ? 's' : ''} hidden live. Click the eye icon to toggle or Remove Background to save.`
                    : `${likelyCount} background layer${likelyCount > 1 ? 's' : ''} found. Click the eye icon to hide & remove.`;
                summaryEl.style.marginBottom = '';
            } else {
                summaryEl.textContent = showAllLayers
                    ? 'Click the eye icon on any layer to hide & remove it live.'
                    : 'No background layer detected.';
                summaryEl.style.marginBottom = showAllLayers ? '' : '0';
            }
        }

        if (visible.length === 0) {
            candidatesListEl.innerHTML = '';
            candidatesListEl.style.display = 'none';
            return;
        }
        candidatesListEl.style.display = 'flex';

        candidatesListEl.innerHTML = visible.map((item) => {
            const isHidden = selectedKeys.has(item.key);
            const swatchStyle = item.color
                ? `background: ${escapeHtml(item.color)};`
                : 'background: linear-gradient(135deg, #e5e7eb 25%, #9ca3af 100%);';
            return `
                <div class="bg-rem-item${isHidden ? ' is-selected' : ''}" data-bg-key="${escapeHtml(item.key)}" role="button" tabindex="0" aria-pressed="${isHidden ? 'true' : 'false'}">
                    <span class="bg-rem-swatch" style="${swatchStyle}" aria-hidden="true"></span>
                    <span class="bg-rem-meta">
                        <span class="bg-rem-name">${escapeHtml(item.label)}</span>
                        <span class="bg-rem-sub">${escapeHtml(item.sub)}</span>
                    </span>
                    <button type="button" class="bg-rem-eye-btn${isHidden ? ' is-hidden' : ''}" data-bg-key="${escapeHtml(item.key)}" title="${isHidden ? 'Restore layer (currently hidden/removed)' : 'Hide & remove layer'}" aria-label="${isHidden ? 'Show layer' : 'Hide and remove layer'}">${isHidden ? EYE_OFF_SVG : EYE_OPEN_SVG}</button>
                </div>
            `;
        }).join('');

        function toggleLayerKey(k) {
            if (!k) return;
            if (selectedKeys.has(k)) selectedKeys.delete(k);
            else selectedKeys.add(k);
            resetToLivePreview();
            renderCandidateList();
        }

        candidatesListEl.querySelectorAll('.bg-rem-item').forEach((row) => {
            row.addEventListener('click', () => toggleLayerKey(row.dataset.bgKey));
            row.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleLayerKey(row.dataset.bgKey);
                }
            });
        });

        candidatesListEl.querySelectorAll('.bg-rem-eye-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleLayerKey(btn.dataset.bgKey);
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

        candidates = scanBackgroundCandidates(parsed);
        selectedKeys = new Set(candidates.filter((c) => c.isLikelyBg).map((c) => c.key));
        showAllLayers = false;

        // Auto-pick Dark Checkerboard if any auto-removed background is dark (so white text stays visible!)
        const hasDarkBgRemoved = candidates.some((c) => selectedKeys.has(c.key) && isDarkHex(c.color));
        checkerTheme = hasDarkBgRemoved ? 'dark' : 'light';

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
        if (checkerToggleWrap) checkerToggleWrap.style.display = 'inline-flex';

        renderCandidateList();
        resetToLivePreview();
    }

    function applyBackgroundRemoval() {
        if (!currentData) return;
        if (selectedKeys.size === 0) {
            actionBtn.error('Click the eye icon on at least one layer to hide & remove it.');
            return;
        }
        if (actionErrorEl) actionErrorEl.style.display = 'none';

        const clone = stripKeysFromData(currentData, selectedKeys);
        cleanedJsonStr = JSON.stringify(clone);
        const cleanedBlob = new Blob([cleanedJsonStr], { type: 'application/json' });
        if (cleanedBlobUrl) URL.revokeObjectURL(cleanedBlobUrl);
        cleanedBlobUrl = URL.createObjectURL(cleanedBlob);

        if (detailFilesize) detailFilesize.textContent = utils.formatBytes(cleanedBlob.size);
        if (lottieCleaned) lottieCleaned.load(cleanedBlobUrl);

        utils.setRightPreviewMode({ mode: 'output', playerEl: lottiePreview });
        applyCheckerTheme();
        requestAnimationFrame(updateAspectBoxes);
        if (previewStatusBadge) {
            previewStatusBadge.textContent = 'Background Removed ✓';
            previewStatusBadge.style.color = 'var(--success)';
            previewStatusBadge.style.display = 'inline-flex';
        }
        if (successResults) successResults.style.display = 'block';

        if (actionsRow) actionsRow.classList.add('is-single-action');
        if (inlineWebmBtn) inlineWebmBtn.style.display = 'none';
        if (removeBgBtn) removeBgBtn.disabled = false;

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

    backdropBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            checkerTheme = btn.dataset.checker === 'dark' ? 'dark' : 'light';
            applyCheckerTheme();
        });
    });

    utils.readTransferJson((parsed, filename, rawText) => {
        showLoadedState(parsed, filename, rawText);
    }, 'cleaned_animation.json');

    utils.bindLottieUpload({
        dropZone,
        fileInput,
        errorMsg,
        onLoaded: (parsed, filename, rawText) => showLoadedState(parsed, filename, rawText)
    });

    if (inlineWebmBtn) {
        inlineWebmBtn.addEventListener('click', () => {
            if (!currentData) return;
            utils.writeTransferJson(JSON.stringify(currentData), '/tools/lottie-to-webm-converter');
        });
    }

    const sendWebmBtn = document.getElementById('send-to-webm-btn');
    if (sendWebmBtn) {
        sendWebmBtn.addEventListener('click', () => utils.writeTransferJson(cleanedJsonStr, '/tools/lottie-to-webm-converter'));
    }

    const sendApngBtn = document.getElementById('send-to-apng-btn');
    if (sendApngBtn) {
        sendApngBtn.addEventListener('click', () => utils.writeTransferJson(cleanedJsonStr, '/tools/lottie-to-apng-converter'));
    }
});
