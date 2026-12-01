<?php
require_once __DIR__ . '/../../data/tools_registry.php';
$toolSlug = 'lottie-json-optimizer';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie JSON Optimizer | Mukesh K Designs Tools';
$isTool = true; 
$toolName = $toolData['name'] ?? 'Lottie JSON Optimizer';
$moduleCss = 'lottie-json-optimizer';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
    ['name' => 'Animation Tools', 'url' => '/tools/animation-tools']
];
include 'common/header.php';
?>
<!-- Tool Header (Left-aligned Title + Right Banner Ad) -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Optimize your Lottie animations for the web.') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls, Right: Live Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & Optimization Controls -->
    <section class="editor-controls-panel" aria-label="Upload and Optimization Settings">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title" id="controls-panel-title">Upload Animation</h2>
        <span class="mkd-badge" id="export-format-badge">.JSON</span>
      </div>

      <!-- File Upload -->
      <div id="upload-section" class="jitter-upload-wrap">
        <div id="drop-zone" class="editor-dropzone is-stretch">
          <div id="drop-zone-default">
            <div class="dropzone-icon-wrap">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            </div>
            <h3 class="dropzone-title">Upload your Lottie JSON</h3>
            <p class="dropzone-subtitle">Drop your .json animation here or browse to shrink file size without losing quality.</p>
            <span class="dropzone-browse-pill">Choose .JSON File</span>
          </div>
          <div id="drop-zone-loaded" style="display: none; align-items: center; justify-content: center; gap: 0.75rem; text-align: left;">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0; color: var(--text-color);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            <div>
              <strong style="display: block; font-size: 0.88rem; color: var(--text-color);">Upload Another File</strong>
              <span style="display: block; font-size: 0.78rem; color: var(--subtext);">Drop or click here to upload another .json</span>
            </div>
          </div>
          <input type="file" id="json-file-input" accept=".json,application/json" style="display: none;">
        </div>
        <p id="error-msg" style="color: var(--error); font-size: var(--text-sm); margin-top: var(--space-3); display: none; text-align: center;"></p>
      </div>

      <!-- Uploaded JSON Preview + File Details -->
      <div id="before-preview-wrap" class="preview-file-card" style="display: none;">
        <div class="uploaded-preview-wrap">
          <div class="editor-preview-frame checkerboard-stage before-compact">
            <lottie-player id="lottie-original" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
          </div>
        </div>
        <div id="file-details-card" class="uploaded-file-list">
          <div class="uploaded-file-row">
            <span class="uploaded-file-icon">JSON</span>
            <div class="uploaded-file-meta">
              <span class="uploaded-file-name" id="detail-filename">-</span>
              <span class="uploaded-file-size" id="detail-filesize">-</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Active Optimization Settings & Trigger -->
      <div id="optimization-section" style="display: none; width: 100%; margin-top: auto;">
        <div class="editor-settings-box" style="margin-bottom: var(--space-4);">
          <label for="opt-mode-select" class="editor-section-label">Optimization Mode</label>
          <select id="opt-mode-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
            <option value="quality">Low Compression</option>
            <option value="balanced" selected>Medium Compression</option>
            <option value="maximum">High Compression</option>
          </select>
          <p id="opt-mode-hint" style="font-size: 0.8rem; color: var(--subtext); margin-top: 0.55rem; margin-bottom: 0;">Recommended balance of file size and animation quality.</p>
        </div>

        <p id="optimization-error-msg" style="color: var(--error); font-size: var(--text-sm); margin-bottom: var(--space-3); display: none; text-align: center;"></p>

        <button type="button" id="trigger-optimization-btn" class="btn btn-primary btn-full btn-progress">Optimize Animation</button>
      </div>
    </section>

    <!-- Right Column: Optimized Output Preview -->
    <section class="editor-preview-panel" aria-label="Optimized Animation Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Optimized Preview</h2>
      </div>

      <div class="editor-stage stage-direct">
        <!-- Empty State (Shown before optimization) -->
        <div id="preview-empty-state" class="editor-empty-state" style="padding: 0; flex: 1;">
          <div class="editor-empty-tile single" style="flex: 1; width: 100%;">
            <span class="mkd-badge" style="position: absolute; top: 10px; left: 10px;">Optimized Canvas</span>
            <div class="editor-empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>
            </div>
            <span class="editor-empty-label" id="empty-preview-title">Optimized Lottie Preview</span>
            <span class="editor-empty-sub" id="empty-preview-sub">Upload a Lottie .json file on the left, then click Optimize to preview and download your compressed file.</span>
          </div>
        </div>

        <!-- Active Optimized Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%; flex: 1; flex-direction: column;">
          <div id="output-preview-frame" class="editor-preview-frame checkerboard-stage direct-video-frame">
            <lottie-player id="lottie-optimized" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
          </div>
        </div>
      </div>

      <div id="output-download-wrap" style="display: none;">
        <div class="row3-results-stats" style="margin-top: 0; margin-bottom: var(--space-3);">
          <div class="row3-stat-tile">
            <span class="row3-stat-label">Original</span>
            <span id="size-original" class="row3-stat-value">0 KB</span>
          </div>
          <div class="row3-stat-tile">
            <span class="row3-stat-label">Optimized</span>
            <span id="size-optimized" class="row3-stat-value" style="color: var(--success);">0 KB</span>
          </div>
          <div class="row3-stat-tile">
            <span class="row3-stat-label">Saved</span>
            <span id="size-reduction" class="row3-stat-value">0%</span>
          </div>
        </div>

        <button type="button" id="download-btn" class="btn btn-primary btn-full">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download Optimized JSON
        </button>
      </div>
    </section>

  </div>

  <!-- ===== ROW 3 PART 1: NEXT STEPS (Full-width Horizontal Card) ===== -->
  <div class="palette-results" id="success-results" style="display: none;">
    <div class="preview-card">
      <div class="row3-next-steps">
        <div class="next-steps-header">
          <h3 style="font-size: 1.05rem; margin: 0; font-weight: 700; color: var(--text-color);">What's Next?</h3>
          <p style="font-size: 0.85rem; color: var(--subtext); margin: 0;">Convert your optimized animation directly into GIF or MP4 video.</p>
        </div>
        <div class="next-steps-grid">
          <button type="button" id="convert-to-gif-btn" class="next-step-card">
            <span class="next-step-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            </span>
            <span class="next-step-info">
              <span class="next-step-title">Convert to GIF</span>
              <span class="next-step-desc">Create a transparent animated GIF with custom FPS.</span>
            </span>
            <svg class="next-step-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>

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
        </div>
      </div>
    </div>
  </div>
</div>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="https://unpkg.com/@lottiefiles/lottie-player@2.0.4/dist/lottie-player.js"></script>
<script src="/tools/js/tools/lottie-json-optimizer.js?v=8"></script>
</main>
<?php include 'common/bottom.php'; ?>
