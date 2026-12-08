document.addEventListener('DOMContentLoaded', () => {
    const utils              = window.MkdLottieUtils;
    const dropZone           = document.getElementById('drop-zone');
    const fileInput          = document.getElementById('json-file-input');
    const errorMsg           = document.getElementById('error-msg');
    const uploadSection      = document.getElementById('upload-section');
    const dropDefault        = document.getElementById('drop-zone-default');
    const dropLoaded         = document.getElementById('drop-zone-loaded');
    const beforePreviewWrap  = document.getElementById('before-preview-wrap');
    const beforePreviewFrame = document.getElementById('before-preview-frame');
    const sourceAspectBox    = document.getElementById('source-aspect-box');
    const previewStatusBadge = document.getElementById('preview-status-badge');
    const lottiePreview      = document.getElementById('lottie-preview');
    const loadedFilename     = document.getElementById('detail-filename');
    const detailFilesize     = document.getElementById('detail-filesize');
    const controlsTitle      = document.getElementById('controls-panel-title');
    let activeBackdrop       = 'checkerboard';

    const speedBtn           = document.getElementById('inspector-speed-btn');
    const loopBtn            = document.getElementById('inspector-loop-btn');
    const bgSwatches         = document.querySelectorAll('.inspector-bg-swatch');
    const playBtn            = document.getElementById('inspector-play-btn');
    const scrubber           = document.getElementById('inspector-scrubber');
    const frameCounter       = document.getElementById('inspector-frame-counter');

    const PLAY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';
    const PAUSE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
    const SPEED_STEPS = [1, 1.5, 2, 0.25, 0.5];
    let speedIndex = 0;
    let isLooping = true;

    const previewEmptyState  = document.getElementById('preview-empty-state');
    const activeStage        = document.getElementById('inspector-stage-active');
    const nextStepsWrap      = document.getElementById('inspector-next-steps');

    const statDimensions     = document.getElementById('stat-dimensions');
    const statTiming         = document.getElementById('stat-timing');
    const statStructure      = document.getElementById('stat-structure');
    const statVersion        = document.getElementById('stat-version');

    const tabBtns            = document.querySelectorAll('.inspector-tab-btn');
    const tabPanels          = {
        overview: document.getElementById('tab-panel-overview'),
        layers:   document.getElementById('tab-panel-layers'),
        assets:   document.getElementById('tab-panel-assets'),
        raw:      document.getElementById('tab-panel-raw')
    };
    const tabCountLayers     = document.getElementById('tab-count-layers');
    const tabCountAssets     = document.getElementById('tab-count-assets');

    const metaGrid           = document.getElementById('inspector-meta-grid');
    const auditList          = document.getElementById('inspector-audit-list');
    const layerSearchInput   = document.getElementById('layer-search-input');
    const layersList         = document.getElementById('inspector-layers-list');
    const assetsList         = document.getElementById('inspector-assets-list');
    const rawPre             = document.getElementById('inspector-raw-pre');
    const copyJsonBtn        = document.getElementById('copy-json-btn');
    const downloadPrettyBtn  = document.getElementById('download-pretty-btn');

    let currentData          = null;
    let currentRawText       = '';
    let currentFilename      = 'animation.json';
    let previewBlobUrl       = null;
    let isPlaying            = true;
    let totalFramesCount     = 1;
    let parsedLayerItems     = [];

    const LAYER_TYPES = {
        0: 'Precomp',
        1: 'Solid',
        2: 'Image',
        3: 'Null',
        4: 'Shape',
        5: 'Text',
        6: 'Audio',
        13: 'Camera',
        14: 'Light'
    };

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function countExpressions(node) {
        let count = 0;
        const stack = [node];
        while (stack.length > 0) {
            const cur = stack.pop();
            if (!cur || typeof cur !== 'object') continue;
            if (Array.isArray(cur)) {
                for (let i = 0; i < cur.length; i++) stack.push(cur[i]);
            } else {
                if (typeof cur.x === 'string' && cur.x.trim().length > 0) count++;
                for (const key in cur) {
                    if (Object.prototype.hasOwnProperty.call(cur, key) && key !== 'x') {
                        const v = cur[key];
                        if (v && typeof v === 'object') stack.push(v);
                    }
                }
            }
        }
        return count;
    }

    function collectLayerStats(layers, scopeName, allItems) {
        if (!Array.isArray(layers)) return;
        for (const layer of layers) {
            if (!layer || typeof layer !== 'object') continue;
            const typeName = LAYER_TYPES[layer.ty] || `Type ${layer.ty}`;
            const flags = [];
            if (layer.hd === true) flags.push('Hidden');
            if (layer.ddd === 1) flags.push('3D');
            if (typeof layer.tt === 'number') flags.push('Track Matte');
            if (Array.isArray(layer.masksProperties) && layer.masksProperties.length > 0) flags.push(`Masks (${layer.masksProperties.length})`);
            if (typeof layer.bm === 'number' && layer.bm !== 0) flags.push(`Blend #${layer.bm}`);
            if (countExpressions(layer) > 0) flags.push('Expressions');

            allItems.push({
                scope: scopeName,
                ind: layer.ind !== undefined ? layer.ind : '-',
                name: layer.nm || '(Unnamed Layer)',
                type: typeName,
                ty: layer.ty,
                ip: layer.ip ?? 0,
                op: layer.op ?? 0,
                parent: layer.parent,
                flags,
                raw: layer
            });
        }
    }

    function switchTab(tabKey) {
        tabBtns.forEach((btn) => {
            const active = btn.dataset.tab === tabKey;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        Object.keys(tabPanels).forEach((key) => {
            if (tabPanels[key]) {
                tabPanels[key].style.display = (key === tabKey) ? 'flex' : 'none';
            }
        });
    }

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    function renderLayersList(query = '') {
        if (!layersList) return;
        const q = query.trim().toLowerCase();
        const filtered = q
            ? parsedLayerItems.filter((item) =>
                item.name.toLowerCase().includes(q) ||
                item.type.toLowerCase().includes(q) ||
                item.scope.toLowerCase().includes(q) ||
                String(item.ind).includes(q)
              )
            : parsedLayerItems;

        if (filtered.length === 0) {
            layersList.innerHTML = '<div class="inspector-kv-row"><span class="inspector-kv-key">No layers match your search.</span></div>';
            return;
        }

        layersList.innerHTML = filtered.map((item) => {
            const flagBadges = item.flags.slice(0, 2).map((f) => `<span class="mkd-badge">${escapeHtml(f)}</span>`).join('');
            const parentText = item.parent !== undefined ? ` → Parent #${escapeHtml(item.parent)}` : '';
            return `
                <div class="inspector-layer-item">
                    <button type="button" class="inspector-layer-head">
                        <span class="inspector-layer-left">
                            <span class="inspector-layer-idx">#${escapeHtml(item.ind)}</span>
                            <span class="inspector-layer-name">${escapeHtml(item.name)}</span>
                        </span>
                        <span class="inspector-layer-tags">
                            ${flagBadges}
                            <span class="mkd-badge">${escapeHtml(item.type)}</span>
                        </span>
                    </button>
                    <pre class="inspector-layer-json">${escapeHtml(item.scope)} · ${escapeHtml(item.ip)}f – ${escapeHtml(item.op)}f${parentText}\n${escapeHtml(JSON.stringify(item.raw, null, 2))}</pre>
                </div>
            `;
        }).join('');

        layersList.querySelectorAll('.inspector-layer-head').forEach((headBtn) => {
            headBtn.addEventListener('click', () => {
                headBtn.closest('.inspector-layer-item').classList.toggle('is-open');
            });
        });
    }

    function renderAssets(data) {
        if (!assetsList) return;
        const assets = Array.isArray(data.assets) ? data.assets : [];
        const fonts = (data.fonts && Array.isArray(data.fonts.list)) ? data.fonts.list : [];

        if (assets.length === 0 && fonts.length === 0) {
            assetsList.innerHTML = '<div class="inspector-kv-row"><span class="inspector-kv-key">No external assets, precomps, or fonts (pure vector animation).</span></div>';
            return;
        }

        const htmlParts = [];

        assets.forEach((asset, idx) => {
            if (!asset || typeof asset !== 'object') return;
            if (Array.isArray(asset.layers)) {
                htmlParts.push(`
                    <div class="inspector-asset-row">
                        <div class="uploaded-file-icon">COMP</div>
                        <div class="inspector-asset-info">
                            <div class="inspector-asset-title">${escapeHtml(asset.nm || asset.id || ('Precomp ' + idx))}</div>
                            <div class="inspector-asset-sub">ID: ${escapeHtml(asset.id || '-')} · ${asset.layers.length} layers</div>
                        </div>
                        <span class="mkd-badge">Precomp</span>
                    </div>
                `);
                return;
            }

            const pStr = typeof asset.p === 'string' ? asset.p : '';
            const isDataUri = pStr.startsWith('data:image/');
            const approxBytes = isDataUri ? Math.round((pStr.length - pStr.indexOf(',') - 1) * 0.75) : 0;
            const dims = (asset.w && asset.h) ? `${asset.w}×${asset.h}px` : 'Auto size';
            const srcUrl = isDataUri ? pStr : ((asset.u || '') + pStr);
            const thumbHtml = isDataUri
                ? `<img src="${escapeHtml(pStr)}" alt="Embedded asset preview" class="inspector-asset-thumb">`
                : `<div class="uploaded-file-icon">IMG</div>`;
            const downloadAction = isDataUri
                ? `<button type="button" class="btn btn-secondary btn-sm inspector-extract-btn" data-asset-idx="${idx}">Save Image</button>`
                : `<span class="mkd-badge">External URL</span>`;

            htmlParts.push(`
                <div class="inspector-asset-row">
                    ${thumbHtml}
                    <div class="inspector-asset-info">
                        <div class="inspector-asset-title">${escapeHtml(asset.id || ('asset_' + idx))}</div>
                        <div class="inspector-asset-sub">${escapeHtml(dims)}${isDataUri ? ' · Embedded (' + utils.formatBytes(approxBytes) + ')' : ' · ' + escapeHtml(srcUrl || 'No path')}</div>
                    </div>
                    ${downloadAction}
                </div>
            `);
        });

        fonts.forEach((font) => {
            htmlParts.push(`
                <div class="inspector-asset-row">
                    <div class="uploaded-file-icon">FONT</div>
                    <div class="inspector-asset-info">
                        <div class="inspector-asset-title">${escapeHtml(font.fName || font.fFamily || 'Unnamed Font')}</div>
                        <div class="inspector-asset-sub">Family: ${escapeHtml(font.fFamily || '-')} · Style: ${escapeHtml(font.fStyle || '-')}</div>
                    </div>
                    <span class="mkd-badge">Font</span>
                </div>
            `);
        });

        assetsList.innerHTML = htmlParts.join('');

        assetsList.querySelectorAll('.inspector-extract-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.dataset.assetIdx, 10);
                const asset = assets[idx];
                if (!asset || typeof asset.p !== 'string') return;
                const extMatch = asset.p.match(/^data:image\/([a-zA-Z0-9+]+);/);
                let ext = extMatch ? extMatch[1].toLowerCase() : 'png';
                if (ext === 'svg+xml') ext = 'svg';
                if (ext === 'jpeg') ext = 'jpg';
                const a = document.createElement('a');
                a.href = asset.p;
                a.download = (asset.id || `asset_${idx}`) + '.' + ext;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            });
        });
    }

    function renderOverviewAndAudit(data, timing, byteSize) {
        const assets = Array.isArray(data.assets) ? data.assets : [];
        const precomps = assets.filter((a) => a && Array.isArray(a.layers));
        const images = assets.filter((a) => a && typeof a.p === 'string' && !Array.isArray(a.layers));
        const embeddedImages = images.filter((a) => a.p.startsWith('data:image/'));
        const markers = Array.isArray(data.markers) ? data.markers : [];
        const fonts = (data.fonts && Array.isArray(data.fonts.list)) ? data.fonts.list : [];

        const exprCount = countExpressions(data);
        const hiddenLayers = parsedLayerItems.filter((l) => l.raw.hd === true).length;
        const matteLayers = parsedLayerItems.filter((l) => typeof l.raw.tt === 'number').length;
        const layers3d = parsedLayerItems.filter((l) => l.raw.ddd === 1).length;
        const jitterWatermark = parsedLayerItems.some((l) => {
            const nm = String(l.name).toLowerCase();
            return nm.includes('jitter') || nm.includes('watermark');
        });

        const metaRows = [
            ['Composition', data.nm || '(Untitled)'],
            ['Frame Range', `${data.ip ?? 0} → ${data.op ?? timing.totalFrames} (${timing.totalFrames} frames)`],
            ['Layers & Precomps', `${Array.isArray(data.layers) ? data.layers.length : 0} main · ${precomps.length} precomps`],
            ['Assets, Markers & Fonts', `${embeddedImages.length}/${images.length} images · ${markers.length} markers · ${fonts.length} fonts`],
            ['Generator', data.generator || data.meta?.g || 'Not specified']
        ];

        if (metaGrid) {
            metaGrid.innerHTML = metaRows.map(([k, v]) => `
                <div class="inspector-kv-row">
                    <span class="inspector-kv-key">${escapeHtml(k)}</span>
                    <span class="inspector-kv-val">${escapeHtml(v)}</span>
                </div>
            `).join('');
        }

        const audits = [
            {
                label: 'Expressions',
                note: exprCount > 0 ? `${exprCount} found (may not run on iOS/Android)` : 'None used',
                ok: exprCount === 0,
                badge: exprCount > 0 ? `${exprCount} Found` : 'Clean'
            },
            {
                label: 'Hidden Layers',
                note: hiddenLayers > 0 ? `${hiddenLayers} unused hidden layer(s)` : 'None found',
                ok: hiddenLayers === 0,
                badge: hiddenLayers > 0 ? `${hiddenLayers} Hidden` : 'Clean'
            },
            {
                label: 'Mattes & 3D',
                note: `${matteLayers} matte(s) · ${layers3d} 3D layer(s)`,
                ok: layers3d === 0,
                badge: layers3d > 0 ? '3D Used' : 'Standard'
            }
        ];

        if (jitterWatermark) {
            audits.unshift({
                label: 'Watermark Layer',
                note: 'Detected Jitter/Watermark layer',
                ok: false,
                badge: 'Notice'
            });
        }

        if (auditList) {
            auditList.innerHTML = audits.map((a) => `
                <div class="inspector-audit-row">
                    <div>
                        <span class="inspector-audit-label">${escapeHtml(a.label)}</span>
                        <span class="inspector-audit-note">${escapeHtml(a.note)}</span>
                    </div>
                    <span class="inspector-status-pill ${a.ok ? 'is-ok' : 'is-warn'}">${escapeHtml(a.badge)}</span>
                </div>
            `).join('');
        }
    }

    function updateScrubberUI(frame) {
        const clamped = Math.max(0, Math.min(totalFramesCount - 1, Math.round(frame)));
        if (scrubber) scrubber.value = String(clamped);
        if (frameCounter) frameCounter.textContent = `${clamped}/${totalFramesCount}`;
    }

    function syncPlayButton() {
        if (!playBtn) return;
        playBtn.innerHTML = isPlaying ? PAUSE_SVG : PLAY_SVG;
        playBtn.setAttribute('aria-label', isPlaying ? 'Pause animation' : 'Play animation');
    }

    function applyInspectorBackdrop() {
        const speed = SPEED_STEPS[speedIndex];
        if (activeBackdrop === 'white') {
            utils.syncSourceStagePreview({ beforePreviewFrame, sourceAspectBox, lottiePreview, isTransparent: false, bgColor: '#ffffff', speed });
        } else if (activeBackdrop === 'dark') {
            utils.syncSourceStagePreview({ beforePreviewFrame, sourceAspectBox, lottiePreview, isTransparent: false, bgColor: '#111111', speed });
        } else {
            utils.syncSourceStagePreview({ beforePreviewFrame, sourceAspectBox, lottiePreview, isTransparent: true, bgColor: 'transparent', speed });
        }
    }

    function updateAspectBox() {
        if (!currentData) return;
        const { jsonW, jsonH } = utils.extractTiming(currentData);
        utils.fitSourceAspectBox(beforePreviewFrame, sourceAspectBox, jsonW, jsonH);
    }
    window.addEventListener('resize', updateAspectBox);

    function loadInspection(parsed, filename, rawText) {
        currentData = parsed;
        currentFilename = filename;
        currentRawText = rawText || JSON.stringify(parsed);

        const byteSize = new Blob([currentRawText]).size;
        const timing = utils.extractTiming(parsed);
        totalFramesCount = Math.max(1, timing.totalFrames);

        parsedLayerItems = [];
        collectLayerStats(parsed.layers, 'Main Comp', parsedLayerItems);
        if (Array.isArray(parsed.assets)) {
            parsed.assets.forEach((asset) => {
                if (asset && Array.isArray(asset.layers)) {
                    collectLayerStats(asset.layers, asset.nm || asset.id || 'Precomp', parsedLayerItems);
                }
            });
        }

        if (controlsTitle) controlsTitle.textContent = 'Inspector & Playback';
        if (dropDefault) dropDefault.style.display = 'none';
        if (dropLoaded) dropLoaded.style.display = 'flex';
        if (uploadSection) uploadSection.style.flex = '0 0 auto';
        if (dropZone) {
            dropZone.classList.remove('is-stretch');
            dropZone.classList.add('is-compact');
        }
        if (beforePreviewWrap) beforePreviewWrap.style.display = 'block';

        if (loadedFilename) loadedFilename.textContent = currentFilename;
        if (detailFilesize) detailFilesize.textContent = utils.formatBytes(byteSize);

        utils.setRightPreviewMode({ mode: 'source', playerEl: lottiePreview });
        if (previewStatusBadge) {
            previewStatusBadge.textContent = `${timing.jsonW}×${timing.jsonH} · ${timing.fps}fps`;
            previewStatusBadge.style.display = 'inline-flex';
        }
        if (activeStage) activeStage.style.display = 'flex';
        if (nextStepsWrap) nextStepsWrap.style.display = 'block';

        if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
        previewBlobUrl = URL.createObjectURL(new Blob([currentRawText], { type: 'application/json' }));

        isPlaying = true;
        syncPlayButton();
        if (scrubber) {
            scrubber.max = String(Math.max(0, totalFramesCount - 1));
            scrubber.value = '0';
        }
        updateScrubberUI(0);

        if (lottiePreview) {
            lottiePreview.loop = isLooping;
            lottiePreview.addEventListener('ready', () => {
                lottiePreview.setSpeed(SPEED_STEPS[speedIndex]);
            }, { once: true });
            lottiePreview.load(previewBlobUrl);
        }
        applyInspectorBackdrop();
        requestAnimationFrame(updateAspectBox);

        if (statDimensions) statDimensions.textContent = `${timing.jsonW} × ${timing.jsonH}`;
        if (statTiming) statTiming.textContent = `${timing.durationSec.toFixed(2)}s · ${timing.fps}fps`;
        if (statStructure) statStructure.textContent = `${parsedLayerItems.length} layers`;
        if (statVersion) statVersion.textContent = (parsed.v ? `v${parsed.v} · ` : '') + utils.formatBytes(byteSize);

        if (tabCountLayers) tabCountLayers.textContent = String(parsedLayerItems.length);
        const assetsCount = (Array.isArray(parsed.assets) ? parsed.assets.length : 0) + ((parsed.fonts && Array.isArray(parsed.fonts.list)) ? parsed.fonts.list.length : 0);
        if (tabCountAssets) tabCountAssets.textContent = String(assetsCount);

        renderOverviewAndAudit(parsed, timing, byteSize);
        if (layerSearchInput) layerSearchInput.value = '';
        renderLayersList('');
        renderAssets(parsed);

        if (rawPre) {
            const pretty = JSON.stringify(parsed, null, 2);
            rawPre.textContent = pretty.length > 200000
                ? pretty.slice(0, 200000) + '\n\n... [Preview truncated at 200 KB — use Download Formatted .json for full file]'
                : pretty;
        }
    }

    if (lottiePreview) {
        lottiePreview.addEventListener('frame', (e) => {
            if (e.detail && typeof e.detail.frame === 'number') {
                updateScrubberUI(e.detail.frame);
            }
        });
    }

    if (playBtn) {
        syncPlayButton();
        playBtn.addEventListener('click', () => {
            if (!lottiePreview || !currentData) return;
            if (isPlaying) {
                lottiePreview.pause();
                isPlaying = false;
            } else {
                lottiePreview.play();
                isPlaying = true;
            }
            syncPlayButton();
        });
    }

    if (scrubber) {
        scrubber.addEventListener('input', () => {
            if (!lottiePreview || !currentData) return;
            const frame = parseInt(scrubber.value, 10) || 0;
            lottiePreview.pause();
            isPlaying = false;
            syncPlayButton();
            const lottieInst = typeof lottiePreview.getLottie === 'function' ? lottiePreview.getLottie() : null;
            if (lottieInst && typeof lottieInst.goToAndStop === 'function') {
                lottieInst.goToAndStop(frame, true);
            } else if (typeof lottiePreview.seek === 'function') {
                lottiePreview.seek(frame);
            }
            updateScrubberUI(frame);
        });
    }

    if (speedBtn) {
        speedBtn.addEventListener('click', () => {
            speedIndex = (speedIndex + 1) % SPEED_STEPS.length;
            const sp = SPEED_STEPS[speedIndex];
            speedBtn.textContent = sp + 'x';
            if (lottiePreview) lottiePreview.setSpeed(sp);
        });
    }

    if (loopBtn) {
        loopBtn.addEventListener('click', () => {
            isLooping = !isLooping;
            loopBtn.classList.toggle('is-active', isLooping);
            if (lottiePreview) {
                lottiePreview.loop = isLooping;
                const lottieInst = typeof lottiePreview.getLottie === 'function' ? lottiePreview.getLottie() : null;
                if (lottieInst) lottieInst.loop = isLooping;
            }
        });
    }

    bgSwatches.forEach((btn) => {
        btn.addEventListener('click', () => {
            bgSwatches.forEach((s) => s.classList.remove('is-active'));
            btn.classList.add('is-active');
            activeBackdrop = btn.dataset.bg || 'checkerboard';
            applyInspectorBackdrop();
        });
    });

    if (layerSearchInput) {
        layerSearchInput.addEventListener('input', () => renderLayersList(layerSearchInput.value));
    }

    if (copyJsonBtn) {
        copyJsonBtn.addEventListener('click', () => {
            if (!currentData) return;
            navigator.clipboard.writeText(JSON.stringify(currentData, null, 2)).then(() => {
                copyJsonBtn.textContent = 'Copied!';
                setTimeout(() => { copyJsonBtn.textContent = 'Copy Formatted JSON'; }, 1600);
            });
        });
    }

    if (downloadPrettyBtn) {
        downloadPrettyBtn.addEventListener('click', () => {
            if (!currentData) return;
            const blob = new Blob([JSON.stringify(currentData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = currentFilename.replace(/\.json$/i, '') + '_formatted.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }

    utils.readTransferJson((parsed, filename, rawText) => {
        loadInspection(parsed, filename, rawText);
    }, 'cleaned_animation.json');

    utils.bindLottieUpload({
        dropZone,
        fileInput,
        errorMsg,
        onLoaded: (parsed, filename, rawText) => loadInspection(parsed, filename, rawText)
    });

    const sendOptBtn = document.getElementById('send-to-optimizer-btn');
    if (sendOptBtn) {
        sendOptBtn.addEventListener('click', () => utils.writeTransferJson(currentRawText, '/tools/lottie-json-optimizer'));
    }

    const sendMp4Btn = document.getElementById('send-to-mp4-btn');
    if (sendMp4Btn) {
        sendMp4Btn.addEventListener('click', () => utils.writeTransferJson(currentRawText, '/tools/json-to-mp4-converter'));
    }
});
