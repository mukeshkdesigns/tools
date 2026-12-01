<?php
require_once __DIR__ . '/../../data/tools_registry.php';
$toolSlug = 'lottie-to-apng-converter';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie to APNG Converter (Lossless Transparent) | Mukesh K Designs Tools';
$isTool = true;
$toolName = $toolData['name'] ?? 'Lottie to APNG Converter';
$moduleCss = 'lottie-to-apng-converter';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
    ['name' => 'Lottie Tools', 'url' => '/tools/lottie-tools']
];
include 'common/header.php';
?>
<!-- Tool Header (Left-aligned Title + Right Banner Ad) -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Convert Lottie JSON animations into crisp 32-bit animated PNGs directly in your browser.') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls, Right: APNG Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & APNG Export Settings -->
    <section class="editor-controls-panel" aria-label="Upload Animation and APNG Export Settings">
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
            <p class="dropzone-subtitle">Drop your .json animation here or browse to export lossless animated PNG (APNG).</p>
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
          <div id="before-preview-frame" class="editor-preview-frame checkerboard-stage before-compact">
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
        <div class="editor-settings-box mp4-settings-row" style="margin-bottom: var(--space-4);">
          <div>
            <label for="bg-mode-select" class="editor-section-label">Background</label>
            <select id="bg-mode-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="transparent" selected>Transparent (Alpha)</option>
              <option value="solid">Solid White</option>
            </select>
          </div>

          <div>
            <label for="apng-quality-select" class="editor-section-label">Resolution</label>
            <select id="apng-quality-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="0.5">Low (0.5x)</option>
              <option value="1" selected>Medium (1x)</option>
              <option value="2">High (2x)</option>
            </select>
          </div>
        </div>

        <p id="conversion-error-msg" style="color: var(--error); font-size: var(--text-sm); margin-bottom: var(--space-3); display: none; text-align: center;"></p>

        <button type="button" id="convert-btn" class="btn btn-primary btn-full btn-progress">Convert to APNG</button>
      </div>
    </section>

    <!-- Right Column: Converted APNG Preview -->
    <section class="editor-preview-panel" aria-label="Converted APNG Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">APNG Preview</h2>
      </div>

      <div class="editor-stage stage-direct">
        <!-- Empty State -->
        <div id="preview-empty-state" class="editor-empty-state" style="padding: 0; flex: 1;">
          <div class="editor-empty-tile single" style="flex: 1; width: 100%;">
            <span class="mkd-badge" style="position: absolute; top: 10px; left: 10px;">APNG Canvas</span>
            <div class="editor-empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            </div>
            <span class="editor-empty-label" id="empty-preview-title">Converted APNG Preview</span>
            <span class="editor-empty-sub" id="empty-preview-sub">Upload a Lottie .json file on the left, then click Convert to preview and download your lossless APNG.</span>
          </div>
        </div>

        <!-- Active Converted APNG Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%; flex: 1; flex-direction: column;">
          <div id="output-preview-frame" class="editor-preview-frame checkerboard-stage direct-video-frame">
            <img id="apng-result-img" alt="Converted APNG preview" style="width: 100%; height: 100%; display: block; object-fit: contain; background: transparent;">
          </div>
        </div>
      </div>

      <div id="output-download-wrap" style="display: none;">
        <button type="button" id="download-btn" class="btn btn-primary btn-full">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download APNG
        </button>
      </div>
    </section>

  </div>
</div>

<!-- Hidden elements for frame rendering -->
<div id="lottie-render-container" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999; overflow: hidden;"></div>
<canvas id="render-canvas" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999;"></canvas>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<script src="/tools/js/tools/lottie-tool-utils.js?v=1"></script>
<script src="/tools/js/tools/lottie-to-apng-converter.js?v=1"></script>
</main>
<?php include 'common/bottom.php'; ?>
