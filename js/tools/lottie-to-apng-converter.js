document.addEventListener('DOMContentLoaded', () => {
    const utils              = window.MkdLottieUtils;
    const dropZone           = document.getElementById('drop-zone');
    const fileInput          = document.getElementById('json-file-input');
    const errorMsg           = document.getElementById('error-msg');
    const uploadSection      = document.getElementById('upload-section');
    const conversionSection  = document.getElementById('conversion-section');
    const lottiePreview      = document.getElementById('lottie-preview');
    const apngResultImg      = document.getElementById('apng-result-img');
    const loadedFilename     = document.getElementById('detail-filename');
    const detailFilesize     = document.getElementById('detail-filesize');
    const dropDefault        = document.getElementById('drop-zone-default');
    const dropLoaded         = document.getElementById('drop-zone-loaded');
    const beforePreviewWrap  = document.getElementById('before-preview-wrap');
    const beforePreviewFrame = document.getElementById('before-preview-frame');
    const sourceAspectBox    = document.getElementById('source-aspect-box');
    const outputPreviewFrame = document.getElementById('output-preview-frame');
    const previewStatusBadge = document.getElementById('preview-status-badge');
    const controlsTitle      = document.getElementById('controls-panel-title');
    const exportFormatBadge  = document.getElementById('export-format-badge');
    const BADGE_ARROW_SVG    = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';

    const bgModeSelect       = document.getElementById('bg-mode-select');
    const customBgWrap       = document.getElementById('apng-custom-bg-wrap');
    const customBgPicker     = document.getElementById('apng-custom-bg-picker');
    const customBgHex        = document.getElementById('apng-custom-bg-hex');
    const qualitySelect      = document.getElementById('apng-quality-select');
    const fpsSelect          = document.getElementById('apng-fps-select');
    const speedSelect        = document.getElementById('apng-speed-select');
    const loopSelect         = document.getElementById('apng-loop-select');
    const convertBtn         = document.getElementById('convert-btn');
    const conversionErrorMsg = document.getElementById('conversion-error-msg');
    const convertProgress    = utils.createSingleActionButton(convertBtn, {
        errorEl: conversionErrorMsg,
        defaultLabel: 'Convert to APNG',
        onAction: runConversion
    });
    const lottieContainer    = document.getElementById('lottie-render-container');
    const outputCanvas       = document.getElementById('render-canvas');

    let currentJsonData = null;
    let currentFilename = 'animation.json';
    let apngBlobUrl     = null;
    let previewBlobUrl  = null;

    // --- Pure Browser 32-bit RGBA APNG Binary Encoder ---
    const CRC_TABLE = (() => {
        const table = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) {
                c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
            }
            table[n] = c >>> 0;
        }
        return table;
    })();

    function crc32(bytes) {
        let c = 0xffffffff;
        for (let i = 0; i < bytes.length; i++) {
            c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
        }
        return (c ^ 0xffffffff) >>> 0;
    }

    function adler32(bytes) {
        let a = 1;
        let b = 0;
        for (let i = 0; i < bytes.length; i++) {
            a = (a + bytes[i]) % 65521;
            b = (b + a) % 65521;
        }
        return ((b << 16) | a) >>> 0;
    }

    function zlibStoreFallback(raw) {
        const maxBlock = 65535;
        const blocks = Math.max(1, Math.ceil(raw.length / maxBlock));
        const out = new Uint8Array(2 + raw.length + blocks * 5 + 4);
        let pos = 0;
        out[pos++] = 0x78;
        out[pos++] = 0x01;
        for (let i = 0; i < blocks; i++) {
            const start = i * maxBlock;
            const len = Math.min(maxBlock, raw.length - start);
            const isFinal = (i === blocks - 1) ? 1 : 0;
            out[pos++] = isFinal;
            out[pos++] = len & 0xff;
            out[pos++] = (len >>> 8) & 0xff;
            const nlen = (~len) & 0xffff;
            out[pos++] = nlen & 0xff;
            out[pos++] = (nlen >>> 8) & 0xff;
            out.set(raw.subarray(start, start + len), pos);
            pos += len;
        }
        const sum = adler32(raw);
        out[pos++] = (sum >>> 24) & 0xff;
        out[pos++] = (sum >>> 16) & 0xff;
        out[pos++] = (sum >>> 8) & 0xff;
        out[pos++] = sum & 0xff;
        return out;
    }

    async function zlibCompress(raw) {
        if (typeof CompressionStream === 'function') {
            const cs = new CompressionStream('deflate');
            const writer = cs.writable.getWriter();
            writer.write(raw);
            writer.close();
            const buf = await new Response(cs.readable).arrayBuffer();
            return new Uint8Array(buf);
        }
        return zlibStoreFallback(raw);
    }

    function makeChunk(typeStr, data) {
        const len = data ? data.length : 0;
        const chunk = new Uint8Array(12 + len);
        const view = new DataView(chunk.buffer);
        view.setUint32(0, len, false);
        for (let i = 0; i < 4; i++) {
            chunk[4 + i] = typeStr.charCodeAt(i);
        }
        if (len > 0) chunk.set(data, 8);
        const crc = crc32(chunk.subarray(4, 8 + len));
        view.setUint32(8 + len, crc, false);
        return chunk;
    }

    function rgbaToScanlines(rgba, width, height) {
        const rowLen = width * 4;
        const scan = new Uint8Array((rowLen + 1) * height);
        for (let y = 0; y < height; y++) {
            const srcOffset = y * rowLen;
            const dstOffset = y * (rowLen + 1);
            scan[dstOffset] = 0;
            scan.set(rgba.subarray(srcOffset, srcOffset + rowLen), dstOffset + 1);
        }
        return scan;
    }

    async function encodeAPNG(compressedFrames, width, height, delayNum, delayDen, numPlays = 0) {
        const parts = [];
        parts.push(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]));

        const ihdr = new Uint8Array(13);
        const ihdrView = new DataView(ihdr.buffer);
        ihdrView.setUint32(0, width, false);
        ihdrView.setUint32(4, height, false);
        ihdr[8] = 8;  // 8-bit depth
        ihdr[9] = 6;  // RGBA
        ihdr[10] = 0;
        ihdr[11] = 0;
        ihdr[12] = 0;
        parts.push(makeChunk('IHDR', ihdr));

        const actl = new Uint8Array(8);
        const actlView = new DataView(actl.buffer);
        actlView.setUint32(0, compressedFrames.length, false);
        actlView.setUint32(4, numPlays, false); // 0 = Infinite loops, 1 = Play once
        parts.push(makeChunk('acTL', actl));

        let seq = 0;
        for (let i = 0; i < compressedFrames.length; i++) {
            const fctl = new Uint8Array(26);
            const fctlView = new DataView(fctl.buffer);
            fctlView.setUint32(0, seq++, false);
            fctlView.setUint32(4, width, false);
            fctlView.setUint32(8, height, false);
            fctlView.setUint32(12, 0, false);
            fctlView.setUint32(16, 0, false);
            fctlView.setUint16(20, delayNum, false);
            fctlView.setUint16(22, delayDen, false);
            fctl[24] = 1; // APNG_DISPOSE_OP_BACKGROUND (clean frame before next)
            fctl[25] = 0; // APNG_BLEND_OP_SOURCE
            parts.push(makeChunk('fcTL', fctl));

            if (i === 0) {
                parts.push(makeChunk('IDAT', compressedFrames[i]));
            } else {
                const payload = new Uint8Array(4 + compressedFrames[i].length);
                new DataView(payload.buffer).setUint32(0, seq++, false);
                payload.set(compressedFrames[i], 4);
                parts.push(makeChunk('fdAT', payload));
            }
        }

        parts.push(makeChunk('IEND', null));
        return new Blob(parts, { type: 'image/png' });
    }

    const APNG_PRESETS = {
        sticker:  { fw: 320, fh: 320 },
        square:   { fw: 512, fh: 512 },
        hd:       { fw: 1280, fh: 720 },
        vertical: { fw: 720, fh: 1280 }
    };
    const APNG_LABELS = {
        original: 'Original',
        sticker:  'Sticker',
        square:   'Square',
        hd:       'HD 720p',
        vertical: 'Vertical'
    };

    function getBgState() {
        return utils.resolveBgSetting(bgModeSelect, customBgPicker);
    }

    function updateDynamicLabels() {
        if (!currentJsonData) return;
        const { jsonW, jsonH, fps } = utils.extractTiming(currentJsonData);
        utils.updateResolutionOptions(qualitySelect, jsonW, jsonH, APNG_LABELS, APNG_PRESETS, 1200, false);
        utils.updateOriginalFpsOption(fpsSelect, Math.round(fps));
    }

    function syncModeUI() {
        const { isTransparent, bgColor } = getBgState();
        const hasFile = !!currentJsonData;
        if (controlsTitle) {
            controlsTitle.textContent = hasFile ? 'APNG Export Settings' : 'Upload Animation';
        }
        if (exportFormatBadge) {
            exportFormatBadge.innerHTML = !hasFile
                ? '.JSON'
                : `<span>.JSON</span>${BADGE_ARROW_SVG}<span>.APNG</span>`;
        }
        utils.syncCustomBgUI(bgModeSelect, customBgWrap, customBgPicker, customBgHex);
        if (sourceAspectBox) {
            sourceAspectBox.style.background = isTransparent ? 'transparent' : bgColor;
            sourceAspectBox.style.boxShadow = isTransparent ? 'none' : '0 4px 16px rgba(0, 0, 0, 0.12)';
        }
        if (lottiePreview) {
            lottiePreview.style.background = isTransparent ? 'transparent' : bgColor;
            const speed = parseFloat(speedSelect && speedSelect.value ? speedSelect.value : '1') || 1;
            try {
                if (typeof lottiePreview.setSpeed === 'function') lottiePreview.setSpeed(speed);
            } catch (e) {}
        }
    }

    function updateAspectBox() {
        if (!currentJsonData) return;
        const jsonW = parseInt(currentJsonData.w, 10) || 800;
        const jsonH = parseInt(currentJsonData.h, 10) || 600;
        const qKey = qualitySelect ? qualitySelect.value : 'original';
        const { fw, fh } = utils.computeContainLayout(jsonW, jsonH, qKey, APNG_PRESETS, 1200, false);
        utils.fitSourceAspectBox(beforePreviewFrame, sourceAspectBox, fw, fh);
    }
    window.addEventListener('resize', updateAspectBox);

    function resetForReconvert() {
        if (apngResultImg) apngResultImg.removeAttribute('src');
        if (apngBlobUrl) {
            URL.revokeObjectURL(apngBlobUrl);
            apngBlobUrl = null;
        }
        utils.setRightPreviewMode({ mode: currentJsonData ? 'source' : 'empty', playerEl: lottiePreview });
        if (currentJsonData) requestAnimationFrame(updateAspectBox);
        if (previewStatusBadge && currentJsonData) {
            previewStatusBadge.textContent = 'Source Lottie';
            previewStatusBadge.style.display = 'inline-flex';
        }
        convertProgress.setConvertMode('Convert to APNG');
        if (convertBtn && currentJsonData) {
            convertBtn.style.display = 'inline-flex';
        }
    }

    function showPreview() {
        utils.setRightPreviewMode({ mode: 'source', playerEl: lottiePreview });
        if (previewStatusBadge) {
            previewStatusBadge.textContent = 'Source Lottie';
            previewStatusBadge.style.display = 'inline-flex';
        }

        if (dropDefault) dropDefault.style.display = 'none';
        if (dropLoaded) dropLoaded.style.display = 'flex';
        if (uploadSection) uploadSection.style.flex = '0 0 auto';
        if (dropZone) {
            dropZone.classList.remove('is-stretch');
            dropZone.classList.add('is-compact');
        }
        if (beforePreviewWrap) beforePreviewWrap.style.display = 'block';
        conversionSection.style.display = 'block';

        const blob = new Blob([JSON.stringify(currentJsonData)], { type: 'application/json' });
        if (loadedFilename) loadedFilename.textContent = currentFilename;
        if (detailFilesize) detailFilesize.textContent = utils.formatBytes(blob.size);

        if (apngResultImg) apngResultImg.removeAttribute('src');
        if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
        previewBlobUrl = URL.createObjectURL(blob);
        if (lottiePreview) lottiePreview.load(previewBlobUrl);

        updateDynamicLabels();
        syncModeUI();
        requestAnimationFrame(updateAspectBox);
        convertProgress.setConvertMode('Convert to APNG');
        if (apngBlobUrl) {
            URL.revokeObjectURL(apngBlobUrl);
            apngBlobUrl = null;
        }
    }

    utils.bindLottieUpload({
        dropZone,
        fileInput,
        errorMsg,
        onLoaded: (parsed, filename) => {
            currentJsonData = parsed;
            currentFilename = filename;
            showPreview();
        }
    });

    if (bgModeSelect) {
        bgModeSelect.addEventListener('change', () => {
            syncModeUI();
            resetForReconvert();
        });
    }
    if (customBgPicker) {
        const onBgInput = () => {
            syncModeUI();
            resetForReconvert();
        };
        customBgPicker.addEventListener('input', onBgInput);
        customBgPicker.addEventListener('change', onBgInput);
    }
    if (qualitySelect) qualitySelect.addEventListener('change', resetForReconvert);
    if (fpsSelect) fpsSelect.addEventListener('change', resetForReconvert);
    if (speedSelect) {
        speedSelect.addEventListener('change', () => {
            syncModeUI();
            resetForReconvert();
        });
    }
    if (loopSelect) loopSelect.addEventListener('change', resetForReconvert);
    syncModeUI();

    async function runConversion() {
        if (!currentJsonData) return;
        const { isTransparent, bgColor } = getBgState();
        convertProgress.start('Preparing APNG encoder...');
        convertProgress.update(5, 'Loading Lottie engine...');

        let animItem = null;

        try {
            await utils.loadScript('https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js');
            if (!window.lottie) throw new Error('Lottie library failed to load.');

            const { jsonW, jsonH, fps: srcFps, totalFrames: fallbackFrames } = utils.extractTiming(currentJsonData);
            const selectedFps = (fpsSelect && fpsSelect.value !== 'original') ? parseFloat(fpsSelect.value) : srcFps;
            const fps = (Number.isFinite(selectedFps) && selectedFps > 0) ? selectedFps : srcFps;
            const speed = parseFloat(speedSelect && speedSelect.value ? speedSelect.value : '1') || 1;
            const numPlays = Math.max(0, parseInt(loopSelect && loopSelect.value ? loopSelect.value : '0', 10) || 0);
            const qKey = qualitySelect ? qualitySelect.value : 'original';
            const { fw, fh, drawW, drawH, offsetX, offsetY } = utils.computeContainLayout(jsonW, jsonH, qKey, APNG_PRESETS, 1200, false);

            lottieContainer.innerHTML = '';
            lottieContainer.style.width = jsonW + 'px';
            lottieContainer.style.height = jsonH + 'px';
            if (typeof window.lottie.setLocationHref === 'function') {
                window.lottie.setLocationHref('');
            }

            animItem = window.lottie.loadAnimation({
                container: lottieContainer,
                renderer: 'svg',
                loop: false,
                autoplay: false,
                animationData: JSON.parse(JSON.stringify(currentJsonData))
            });

            convertProgress.update(12, 'Loading animation assets...');
            if (!animItem.isLoaded) {
                await new Promise((resolve) => {
                    const timeout = setTimeout(resolve, 10000);
                    animItem.addEventListener('DOMLoaded', () => { clearTimeout(timeout); resolve(); });
                });
            }
            await new Promise((r) => setTimeout(r, 300));

            const svgEl = lottieContainer.querySelector('svg');
            if (!svgEl) throw new Error('Lottie SVG not found.');

            const srcTotalFrames = Math.max(1, Math.round(animItem.totalFrames || fallbackFrames));
            const srcDurationSec = srcTotalFrames / srcFps;
            const outFrames = Math.max(1, Math.round((srcDurationSec / speed) * fps));

            outputCanvas.width = fw;
            outputCanvas.height = fh;
            const outCtx = outputCanvas.getContext('2d', { alpha: true, willReadFrequently: true });

            const compressedFrames = [];
            for (let i = 0; i < outFrames; i++) {
                const sampleFrame = outFrames > 1
                    ? (i / (outFrames - 1)) * Math.max(0, srcTotalFrames - 1)
                    : 0;
                animItem.goToAndStop(sampleFrame, true);
                const img = await utils.rasterizeSVG(svgEl, drawW, drawH, jsonW, jsonH);
                outCtx.clearRect(0, 0, fw, fh);
                if (!isTransparent) {
                    outCtx.fillStyle = bgColor;
                    outCtx.fillRect(0, 0, fw, fh);
                }
                outCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

                const imageData = outCtx.getImageData(0, 0, fw, fh);
                const scanlines = rgbaToScanlines(imageData.data, fw, fh);
                const deflated = await zlibCompress(scanlines);
                compressedFrames.push(deflated);

                convertProgress.update(15 + Math.round(((i + 1) / outFrames) * 75), `Encoding frame ${i + 1} / ${outFrames}`);
            }

            convertProgress.update(95, 'Packaging APNG...');
            const delayDen = 1000;
            const delayNum = Math.max(10, Math.round(1000 / fps));
            const outputBlob = await encodeAPNG(compressedFrames, fw, fh, delayNum, delayDen, numPlays);

            if (apngBlobUrl) URL.revokeObjectURL(apngBlobUrl);
            apngBlobUrl = URL.createObjectURL(outputBlob);

            utils.setRightPreviewMode({ mode: 'output', playerEl: lottiePreview });
            if (previewStatusBadge) {
                previewStatusBadge.textContent = 'APNG Output';
                previewStatusBadge.style.display = 'inline-flex';
            }
            if (apngResultImg) {
                apngResultImg.style.background = 'transparent';
                apngResultImg.src = apngBlobUrl;
            }

            convertProgress.setDownloadMode({
                url: apngBlobUrl,
                filename: currentFilename.replace(/\.json$/i, '') + '.png',
                label: 'Download APNG'
            });
        } catch (err) {
            console.error('[LOTTIE→APNG]', err);
            convertProgress.error((err instanceof Error) ? err.message : String(err));
        } finally {
            if (animItem) {
                try { animItem.destroy(); } catch (e) {}
            }
            lottieContainer.innerHTML = '';
        }
    }
});

