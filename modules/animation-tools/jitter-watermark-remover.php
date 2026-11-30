<?php
require_once __DIR__ . '/../../data/tools_registry.php';
$toolSlug = 'jitter-watermark-remover';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Jitter Watermark Remover | Mukesh K Designs Tools';
$isTool = true; 
$toolName = $toolData['name'] ?? 'Jitter Watermark Remover';
$moduleCss = 'jitter-watermark-remover';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
    ['name' => 'Animation Tools', 'url' => '/tools/animation-tools']
];
include 'common/header.php';
?>
<!-- Tool Header (Left-aligned TypePair style + Right Banner Ad) -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Remove watermark from Jitter Lottie exports.') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls, Right: Live Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & File Details Panel -->
    <section class="editor-controls-panel" aria-label="Upload Jitter JSON">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Upload &amp; Clean</h2>
        <span class="typepair-badge">.JSON</span>
      </div>

      <div id="upload-wrapper" class="jitter-upload-wrap">
        <span class="editor-section-label">1. Upload Jitter Export</span>
        <div id="drop-zone" class="editor-dropzone is-stretch">
          <div id="drop-zone-default">
            <svg xmlns="http://www.w3.org/2000/svg" width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="margin: 0 auto 0.75rem; color: var(--subtext);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            <h3 style="margin: 0 0 0.25rem 0; font-size: 1rem; font-weight: 600; color: var(--text-color);">Upload your JSON file</h3>
            <p style="margin: 0; font-size: 0.85rem; color: var(--subtext);">Drop your Jitter .json export here &mdash; cleans automatically</p>
          </div>
          <div id="drop-zone-loaded" style="display: none; align-items: center; justify-content: center; gap: 0.65rem; text-align: left;">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            <div>
              <strong style="display: block; font-size: 0.9rem; color: var(--text-color);">File Loaded &amp; Cleaned</strong>
              <span style="display: block; font-size: 0.78rem; color: var(--subtext);">Click or drop another .json file to replace</span>
            </div>
          </div>
          <input type="file" id="json-file-input" accept=".json,application/json" style="display: none;">
        </div>
        <p id="error-msg" style="color: var(--error); font-size: var(--text-sm); margin-top: var(--space-3); display: none; text-align: center;"></p>
      </div>

      <!-- File Details (Shown after upload) -->
      <div id="file-details-card" class="editor-settings-box" style="display: none;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-3);">
          <span class="editor-section-label" style="margin-bottom: 0;">File Details</span>
          <span class="typepair-badge" id="detail-status-badge" style="color: var(--success);">Ready</span>
        </div>
        <div class="file-details-grid">
          <div class="file-detail-item" style="grid-column: 1 / -1;">
            <span class="file-detail-label">File Name</span>
            <span class="file-detail-value" id="detail-filename">-</span>
          </div>
          <div class="file-detail-item">
            <span class="file-detail-label">Size (Before &rarr; After)</span>
            <span class="file-detail-value" id="detail-filesize">-</span>
          </div>
          <div class="file-detail-item">
            <span class="file-detail-label">Dimensions</span>
            <span class="file-detail-value" id="detail-dimensions">-</span>
          </div>
          <div class="file-detail-item">
            <span class="file-detail-label">FPS &amp; Duration</span>
            <span class="file-detail-value" id="detail-timing">-</span>
          </div>
          <div class="file-detail-item">
            <span class="file-detail-label">Layers Cleaned</span>
            <span class="file-detail-value" id="detail-layers">-</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Right Column: Before & After Preview Canvas -->
    <section class="editor-preview-panel" aria-label="Before and After Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Before &amp; After Preview</h2>
        <span class="typepair-badge">Watermark Check</span>
      </div>

      <div class="editor-stage">
        <!-- Empty State (Before Upload) -->
        <div id="preview-empty-state" class="editor-empty-state">
          <div class="editor-empty-cards">
            <div class="editor-empty-tile">
              <span class="typepair-badge" style="position: absolute; top: 10px; left: 10px;">Before</span>
              <div class="editor-empty-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
              </div>
              <span class="editor-empty-label">With Watermark</span>
              <span class="editor-empty-sub">Shows your uploaded Jitter export with the watermark layer.</span>
            </div>
            <div class="editor-empty-tile">
              <span class="typepair-badge" style="position: absolute; top: 10px; left: 10px;">After</span>
              <div class="editor-empty-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              </div>
              <span class="editor-empty-label">Cleaned Output</span>
              <span class="editor-empty-sub">Instant watermark-free animation ready for download.</span>
            </div>
          </div>
          <p class="editor-empty-sub" style="max-width: 420px; margin: 0;">Upload your Jitter scene.json file on the left to automatically strip the watermark.</p>
        </div>

        <!-- Active Previews (Shown once processed) -->
        <div id="preview-active-state" style="display: none;">
          <div class="editor-preview-grid">
            <div class="editor-preview-box">
              <p class="editor-preview-box-label" style="color: var(--error);">Before (With Watermark)</p>
              <div class="editor-preview-frame checkerboard-stage">
                <lottie-player id="lottie-before" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
              </div>
            </div>
            <div class="editor-preview-box">
              <p class="editor-preview-box-label" style="color: var(--success);">After (Watermark Removed)</p>
              <div class="editor-preview-frame checkerboard-stage">
                <lottie-player id="lottie-after" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

  </div>

  <!-- ===== ROW 3 PART 1: RESULTS (Full-width Horizontal Card) ===== -->
  <div class="palette-results" id="success-results" style="display: none;">
    <div class="preview-card">
      <div class="row3-results-header">
        <div>
          <h2 style="font-size: 1.5rem; font-weight: 700; margin: 0 0 0.25rem; color: var(--text-color);">Watermark Successfully Removed</h2>
          <p id="stats-msg" style="color: var(--subtext); font-size: 0.95rem; margin: 0;">Your cleaned animation is ready to download.</p>
        </div>
        <div class="download-actions">
          <button type="button" id="download-btn" class="btn btn-primary btn-download-hero">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download Cleaned JSON
          </button>
        </div>
      </div>

      <div class="row3-next-steps">
        <div class="next-steps-header">
          <h3 style="font-size: 1.05rem; margin: 0; font-weight: 700; color: var(--text-color);">What's Next?</h3>
        </div>
        <div class="next-steps-grid">
          <button type="button" id="convert-to-mp4-btn" class="next-step-card">
            <span class="next-step-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
            </span>
            <span class="next-step-info">
              <span class="next-step-title">Convert to MP4</span>
              <span class="next-step-desc">Export crisp HD video ready for social media or decks.</span>
            </span>
            <svg class="next-step-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>

          <button type="button" id="optimize-json-btn" class="next-step-card">
            <span class="next-step-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>
            </span>
            <span class="next-step-info">
              <span class="next-step-title">Optimize JSON</span>
              <span class="next-step-desc">Shrink Lottie file size up to 80% for faster web load.</span>
            </span>
            <svg class="next-step-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="https://unpkg.com/@lottiefiles/lottie-player@2.0.4/dist/lottie-player.js"></script>
<script src="/tools/js/tools/jitter-watermark-remover.js?v=7"></script>
</main>
<?php include 'common/bottom.php'; ?>
