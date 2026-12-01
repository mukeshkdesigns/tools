<?php
require_once __DIR__ . '/../../data/tools_registry.php';
$toolSlug = 'json-to-mp4-converter';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie JSON to MP4 Converter | Mukesh K Designs Tools';
$isTool = true; 
$toolName = $toolData['name'] ?? 'Lottie JSON to MP4 Converter';
$moduleCss = 'json-to-mp4-converter';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
    ['name' => 'Animation Tools', 'url' => '/tools/animation-tools']
];
include 'common/header.php';
?>

<!-- mp4-muxer loaded statically so Mp4Muxer global is available before JS runs -->
<script src="/tools/js/ffmpeg/mp4-muxer.js"></script>

<!-- Tool Header (Left-aligned Title + Right Banner Ad) -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Convert Lottie JSON to MP4.') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls, Right: Live Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & Video Export Settings -->
    <section class="editor-controls-panel" aria-label="Upload Animation and Video Export Settings">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title" id="controls-panel-title">Upload Animation</h2>
        <span class="mkd-badge" id="export-format-badge">.JSON</span>
      </div>

      <!-- File Upload -->
      <div id="upload-section" class="jitter-upload-wrap">
        <span class="editor-section-label">1. Select Lottie File</span>
        <div id="drop-zone" class="editor-dropzone is-stretch">
          <div id="drop-zone-default">
            <div class="dropzone-icon-wrap">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            </div>
            <h3 class="dropzone-title">Upload your Lottie JSON</h3>
            <p class="dropzone-subtitle">Drop your .json animation here or browse to export crisp MP4 or transparent WebM video.</p>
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

      <!-- Uploaded JSON Preview + File Details (inside Upload Container like Watermark Remover) -->
      <div id="before-preview-wrap" class="preview-file-card" style="display: none;">
        <div class="uploaded-preview-wrap">
          <div id="before-preview-frame" class="editor-preview-frame checkerboard-stage before-compact solid-bg-stage">
            <lottie-player id="lottie-preview" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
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

      <!-- Active Conversion / Settings Section -->
      <div id="conversion-section" style="display: none; width: 100%; margin-top: auto;">
        <div class="editor-settings-box" style="margin-bottom: var(--space-4); display: flex; flex-direction: column; gap: var(--space-4);">
          <div>
            <label for="bg-color-select" class="editor-section-label">Background</label>
            <select id="bg-color-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="original" selected>Original (MP4)</option>
              <option value="transparent">Transparent Background (WebM)</option>
            </select>
          </div>

          <div style="padding-top: var(--space-3); border-top: 1px solid var(--card-border);">
            <label for="mp4-quality-select" class="editor-section-label">Video Quality</label>
            <select id="mp4-quality-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="low">Low (Small File)</option>
              <option value="balanced" selected>Balanced (Recommended)</option>
              <option value="high">High (Crisp HD)</option>
              <option value="ultra">Ultra HD (2&times; Sharp)</option>
            </select>
          </div>
        </div>

        <div id="progress-container" style="display: none; margin-bottom: var(--space-4);">
          <p id="status-msg" style="margin-bottom: 0.45rem; font-size: 0.85rem; font-weight: 600; color: var(--text-color);">Starting conversion...</p>
          <div style="width: 100%; height: 8px; background: var(--bg-color); border: 1px solid var(--card-border); border-radius: 999px; overflow: hidden;">
            <div id="progress-bar" style="height: 100%; width: 0%; background: var(--accent); transition: width 0.3s;"></div>
          </div>
        </div>

        <button type="button" id="convert-btn" class="btn btn-primary btn-full">Convert to MP4</button>
      </div>
    </section>

    <!-- Right Column: Converted Video Output Preview -->
    <section class="editor-preview-panel" aria-label="Converted Video Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Video Preview</h2>
        <span class="mkd-badge" id="output-status-badge">Waiting</span>
      </div>

      <div class="editor-stage">
        <!-- Empty State -->
        <div id="preview-empty-state" class="editor-empty-state">
          <div class="editor-empty-tile single">
            <span class="mkd-badge" style="position: absolute; top: 10px; left: 10px;">Video Canvas</span>
            <div class="editor-empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
            </div>
            <span class="editor-empty-label" id="empty-preview-title">Converted Video Preview</span>
            <span class="editor-empty-sub" id="empty-preview-sub">Upload a Lottie .json file on the left, then click Convert to preview and download your MP4 or transparent WebM video.</span>
          </div>
        </div>

        <!-- Active Converted Video Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%;">
          <div id="output-preview-frame" class="editor-preview-frame checkerboard-stage mp4-stage">
            <video id="mp4-result-video" controls autoplay loop muted playsinline style="width: 100%; height: 100%; object-fit: contain; border-radius: var(--radius-md); background: transparent;"></video>
          </div>
        </div>
      </div>

      <div id="output-download-wrap" style="display: none;">
        <button type="button" id="download-btn" class="btn btn-primary btn-full">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          <span id="download-btn-label">Download MP4</span>
        </button>
      </div>
    </section>

  </div>
</div>

<!-- Hidden div for Lottie canvas renderer -->
<div id="lottie-render-container" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999; overflow: hidden;"></div>
<canvas id="render-canvas" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999;"></canvas>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<!-- External Scripts -->
<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<!-- Main Application Logic -->
<script src="/tools/js/tools/json-to-mp4-converter.js?v=10"></script>
</main>
<?php include 'common/bottom.php'; ?>
