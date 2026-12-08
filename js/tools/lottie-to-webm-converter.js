document.addEventListener('DOMContentLoaded', () => {
    const utils              = window.MkdLottieUtils;
    const dropZone           = document.getElementById('drop-zone');
    const fileInput          = document.getElementById('json-file-input');
    const errorMsg           = document.getElementById('error-msg');
    const uploadSection      = document.getElementById('upload-section');
    const conversionSection  = document.getElementById('conversion-section');
    const lottiePreview      = document.getElementById('lottie-preview');
    const webmResultVideo    = document.getElementById('webm-result-video');
    const loadedFilename     = document.getElementById('detail-filename');
    const detailFilesize     = document.getElementById('detail-filesize');
    const dropDefault        = document.getElementById('drop-zone-default');
    const dropLoaded         = document.getElementById('drop-zone-loaded');
    const beforePreviewWrap  = document.getElementById('before-preview-wrap');
    const beforePreviewFrame = document.getElementById('before-preview-frame');
    const sourceAspectBox  = document.getElementById('source-aspect-box');
    const outputPreviewFrame = document.getElementById('output-preview-frame');
    const outputDownloadWrap = document.getElementById('output-download-wrap');
    const previewStatusBadge = document.getElementById('preview-status-badge');
    const controlsTitle      = document.getElementById('controls-panel-title');
    const exportFormatBadge  = document.getElementById('export-format-badge');
    const BADGE_ARROW_SVG    = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>';

    const bgModeSelect       = document.getElementById('bg-mode-select');
    const qualitySelect      = document.getElementById('webm-quality-select');
    const convertBtn         = document.getElementById('convert-btn');
    const conversionErrorMsg = document.getElementById('conversion-error-msg');
    const convertProgress    = window.createButtonProgress(convertBtn, {
        errorEl: conversionErrorMsg,
        defaultText: 'Convert to WebM'
    });
    const downloadBtn        = document.getElementById('download-btn');
    const lottieContainer    = document.getElementById('lottie-render-container');
    const outputCanvas       = document.getElementById('render-canvas');

    let currentJsonData = null;
    let currentFilename = 'animation.json';
    let videoBlobUrl    = null;
    let previewBlobUrl  = null;

    function isTransparentMode() {
        return !bgModeSelect || bgModeSelect.value === 'transparent';
    }

    function syncModeUI() {
        const isTrans = isTransparentMode();
        const hasFile = !!currentJsonData;
        if (controlsTitle) {
            controlsTitle.textContent = hasFile ? 'WebM Export Settings' : 'Upload Animation';
        }
        if (exportFormatBadge) {
            exportFormatBadge.innerHTML = !hasFile
                ? '.JSON'
                : `<span>.JSON</span>${BADGE_ARROW_SVG}<span>.WEBM</span>`;
        }
        if (sourceAspectBox) {
            sourceAspectBox.style.background = isTrans ? 'transparent' : '#ffffff';
            sourceAspectBox.style.boxShadow = isTrans ? 'none' : '0 4px 16px rgba(0, 0, 0, 0.12)';
        }
        if (lottiePreview) {
            lottiePreview.style.background = isTrans ? 'transparent' : '#ffffff';
        }
    }

    function updateAspectBox() {
        if (!currentJsonData) return;
        const jsonW = parseInt(currentJsonData.w, 10) || 800;
        const jsonH = parseInt(currentJsonData.h, 10) || 600;
        utils.fitSourceAspectBox(beforePreviewFrame, sourceAspectBox, jsonW, jsonH);
    }
    window.addEventListener('resize', updateAspectBox);

    function resetForReconvert() {
        if (webmResultVideo) {
            webmResultVideo.pause();
            webmResultVideo.removeAttribute('src');
            webmResultVideo.load();
        }
        if (videoBlobUrl) {
            URL.revokeObjectURL(videoBlobUrl);
            videoBlobUrl = null;
        }
        utils.setRightPreviewMode({ mode: currentJsonData ? 'source' : 'empty', playerEl: lottiePreview });
        if (currentJsonData) requestAnimationFrame(updateAspectBox);
        if (previewStatusBadge && currentJsonData) {
            previewStatusBadge.textContent = 'Source Lottie';
            previewStatusBadge.style.display = 'inline-flex';
        }
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        convertProgress.reset();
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
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';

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

        if (webmResultVideo) {
            webmResultVideo.pause();
            webmResultVideo.removeAttribute('src');
            webmResultVideo.load();
        }
        if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
        previewBlobUrl = URL.createObjectURL(blob);
        if (lottiePreview) lottiePreview.load(previewBlobUrl);

        syncModeUI();
        requestAnimationFrame(updateAspectBox);
        convertProgress.reset();
        if (videoBlobUrl) {
            URL.revokeObjectURL(videoBlobUrl);
            videoBlobUrl = null;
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
    if (qualitySelect) qualitySelect.addEventListener('change', resetForReconvert);
    syncModeUI();

    convertBtn.addEventListener('click', async () => {
        if (!currentJsonData) return;
        const isTransparent = isTransparentMode();
        if (outputDownloadWrap) outputDownloadWrap.style.display = 'none';
        convertProgress.start('Preparing WebM encoder...');
        convertProgress.update(5, 'Loading WebM encoder...');

        const writtenFiles = [];
        let animItem = null;
        let ffmpeg = null;

        try {
            await utils.loadScript('https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js');
            if (!window.lottie) throw new Error('Lottie library failed to load.');

            const { jsonW, jsonH, fps, totalFrames } = utils.extractTiming(currentJsonData);

            const presets = {
                low:      { scale: 1, bpp: 0.08, minBitrate: 1_000_000, maxBitrate: 3_500_000, vpxCpu: '6', vpxCrf: '32' },
                balanced: { scale: 1, bpp: 0.18, minBitrate: 2_500_000, maxBitrate: 10_000_000, vpxCpu: '4', vpxCrf: '22' },
                high:     { scale: 1, bpp: 0.28, minBitrate: 4_000_000, maxBitrate: 16_000_000, vpxCpu: '3', vpxCrf: '15' },
                ultra:    { scale: 2, bpp: 0.35, minBitrate: 6_000_000, maxBitrate: 24_000_000, vpxCpu: '3', vpxCrf: '10' }
            };
            const qCfg = presets[qualitySelect?.value] || presets.balanced;

            const maxDim = Math.max(jsonW, jsonH);
            const effectiveScale = (maxDim * qCfg.scale > 1920) ? (1920 / maxDim) : qCfg.scale;
            const rawW = Math.max(2, Math.round(jsonW * effectiveScale));
            const rawH = Math.max(2, Math.round(jsonH * effectiveScale));
            const fw = Math.max(2, rawW % 2 === 0 ? rawW : rawW - 1);
            const fh = Math.max(2, rawH % 2 === 0 ? rawH : rawH - 1);
            const targetBitrate = Math.min(qCfg.maxBitrate, Math.max(qCfg.minBitrate, Math.round(fw * fh * fps * qCfg.bpp)));

            convertProgress.update(10, 'Loading FFmpeg core...');
            ffmpeg = await utils.ensureFFmpeg();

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

            convertProgress.update(15, 'Loading animation assets...');
            if (!animItem.isLoaded) {
                await new Promise((resolve) => {
                    const timeout = setTimeout(resolve, 10000);
                    animItem.addEventListener('DOMLoaded', () => { clearTimeout(timeout); resolve(); });
                });
            }
            await new Promise((r) => setTimeout(r, 300));

            const svgEl = lottieContainer.querySelector('svg');
            if (!svgEl) throw new Error('Lottie SVG not found.');

            outputCanvas.width = fw;
            outputCanvas.height = fh;
            const outCtx = outputCanvas.getContext('2d', { alpha: true });

            for (let i = 0; i < totalFrames; i++) {
                animItem.goToAndStop(i, true);
                const img = await utils.rasterizeSVG(svgEl, fw, fh, jsonW, jsonH);
                outCtx.clearRect(0, 0, fw, fh);
                if (!isTransparent) {
                    outCtx.fillStyle = '#ffffff';
                    outCtx.fillRect(0, 0, fw, fh);
                }
                outCtx.drawImage(img, 0, 0, fw, fh);

                const pngBlob = await new Promise((resolve, reject) => {
                    outputCanvas.toBlob(
                        (b) => b ? resolve(b) : reject(new Error('Failed to capture frame.')),
                        'image/png'
                    );
                });
                const fname = `f_${String(i).padStart(5, '0')}.png`;
                await ffmpeg.writeFile(fname, new Uint8Array(await pngBlob.arrayBuffer()));
                writtenFiles.push(fname);

                convertProgress.update(20 + Math.round(((i + 1) / totalFrames) * 45), `Preparing frame ${i + 1} / ${totalFrames}`);
            }

            convertProgress.update(68, 'Encoding WebM...');
            utils.setFFmpegProgressHandler((p) => {
                const clamped = Math.max(0, Math.min(1, p));
                convertProgress.update(68 + Math.round(clamped * 29), `Encoding WebM... ${Math.round(clamped * 100)}%`);
            });

            const exitCode = await ffmpeg.exec([
                '-framerate', String(fps),
                '-i', 'f_%05d.png',
                '-c:v', 'libvpx',
                '-pix_fmt', isTransparent ? 'yuva420p' : 'yuv420p',
                '-auto-alt-ref', '0',
                '-deadline', 'realtime',
                '-cpu-used', qCfg.vpxCpu,
                '-crf', qCfg.vpxCrf,
                '-b:v', String(targetBitrate),
                '-y',
                'output.webm'
            ]);
            utils.setFFmpegProgressHandler(null);

            if (exitCode !== 0) {
                throw new Error('WebM encoder exited with code ' + exitCode);
            }

            const webmData = await ffmpeg.readFile('output.webm');
            if (!webmData || webmData.byteLength === 0) {
                throw new Error('Generated WebM file was empty.');
            }

            const outputBlob = new Blob([webmData.buffer], { type: 'video/webm' });
            if (videoBlobUrl) URL.revokeObjectURL(videoBlobUrl);
            videoBlobUrl = URL.createObjectURL(outputBlob);

            utils.setRightPreviewMode({ mode: 'output', playerEl: lottiePreview });
            if (previewStatusBadge) {
                previewStatusBadge.textContent = 'WebM Output';
                previewStatusBadge.style.display = 'inline-flex';
            }
            if (webmResultVideo) {
                webmResultVideo.style.background = 'transparent';
                webmResultVideo.src = videoBlobUrl;
                webmResultVideo.play().catch(() => {});
            }
            if (outputDownloadWrap) outputDownloadWrap.style.display = 'block';

            convertProgress.reset();

            if (downloadBtn) {
                downloadBtn.onclick = () => {
                    const a = document.createElement('a');
                    a.href = videoBlobUrl;
                    a.download = currentFilename.replace(/\.json$/i, '') + '.webm';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                };
            }
        } catch (err) {
            console.error('[LOTTIE→WEBM]', err);
            convertProgress.error((err instanceof Error) ? err.message : String(err));
        } finally {
            utils.setFFmpegProgressHandler(null);
            if (animItem) {
                try { animItem.destroy(); } catch (e) {}
            }
            lottieContainer.innerHTML = '';
            if (ffmpeg) {
                for (const f of writtenFiles) {
                    try { await ffmpeg.deleteFile(f); } catch (e) {}
                }
                try { await ffmpeg.deleteFile('output.webm'); } catch (e) {}
            }
        }
    });
});

