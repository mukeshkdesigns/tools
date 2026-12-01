<?php
require_once __DIR__ . '/../../data/tools_registry.php';
$toolSlug = 'json-to-gif-converter';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie JSON to GIF Converter | Mukesh K Designs Tools';
$isTool = true; 
$toolName = $toolData['name'] ?? 'Lottie JSON to GIF Converter';
$moduleCss = 'json-to-gif-converter';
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
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Convert Lottie to GIF.') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls, Right: Live Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & GIF Export Settings -->
    <section class="editor-controls-panel" aria-label="Upload Animation and GIF Export Settings">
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
            <p class="dropzone-subtitle">Drop your .json animation here or browse to export crisp transparent GIF.</p>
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
        <div class="editor-settings-box" style="margin-bottom: var(--space-4);">
          <div style="margin-bottom: var(--space-4);">
            <span class="editor-section-label">Quality</span>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="preset-btn btn-outline" data-preset="low" style="flex: 1; min-width: 82px; padding: 0.5rem; font-size: 0.85rem;">Low</button>
              <button type="button" class="preset-btn btn-primary" data-preset="medium" style="flex: 1; min-width: 82px; padding: 0.5rem; font-size: 0.85rem;">Medium</button>
              <button type="button" class="preset-btn btn-outline" data-preset="high" style="flex: 1; min-width: 82px; padding: 0.5rem; font-size: 0.85rem;">High</button>
            </div>
            <p id="preset-hint" style="font-size: 0.8rem; color: var(--subtext); margin-top: 0.6rem; margin-bottom: 0;">30 FPS, balanced quality and file size.</p>
          </div>

          <div style="margin-bottom: 0.75rem;">
            <a href="javascript:void(0)" id="toggle-advanced-btn" style="font-size: 0.82rem; color: var(--text-color); font-weight: 600; text-decoration: underline;">+ Advanced Settings</a>
          </div>

          <div id="advanced-settings-container" style="display: none; padding-top: 0.75rem; border-top: 1px dashed var(--card-border); margin-bottom: 1rem;">
            <div class="gif-advanced-grid">
              <div>
                <label for="gif-fps" style="display: block; font-size: 0.78rem; font-weight: 600; margin-bottom: 0.35rem; color: var(--subtext);">Frame Rate</label>
                <select id="gif-fps" style="padding: 0.5rem; font-size: 0.85rem;">
                  <option value="15">15 FPS</option>
                  <option value="24">24 FPS</option>
                  <option value="30" selected>30 FPS</option>
                  <option value="50">50 FPS</option>
                  <option value="60">60 FPS</option>
                </select>
              </div>
              <div>
                <label for="gif-quality" style="display: block; font-size: 0.78rem; font-weight: 600; margin-bottom: 0.35rem; color: var(--subtext);">Color Quality</label>
                <select id="gif-quality" style="padding: 0.5rem; font-size: 0.85rem;">
                  <option value="1">High</option>
                  <option value="10" selected>Medium</option>
                  <option value="20">Low</option>
                </select>
              </div>
            </div>
          </div>

          <div style="padding-top: 0.75rem; border-top: 1px solid var(--card-border);">
            <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer; margin: 0;">
              <span style="font-size: 0.875rem; font-weight: 600; color: var(--text-color);">Transparent Background</span>
              <input type="checkbox" id="gif-transparent" checked style="width: 16px; height: 16px; accent-color: var(--accent);" />
            </label>
          </div>
        </div>

        <p id="conversion-error-msg" style="color: var(--error); font-size: var(--text-sm); margin-bottom: var(--space-3); display: none; text-align: center;"></p>

        <button type="button" id="convert-btn" class="btn btn-primary btn-full btn-progress">Convert to GIF</button>
      </div>
    </section>

    <!-- Right Column: Converted GIF Output Preview -->
    <section class="editor-preview-panel" aria-label="Converted GIF Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">GIF Preview</h2>
      </div>

      <div class="editor-stage stage-direct">
        <!-- Empty State -->
        <div id="preview-empty-state" class="editor-empty-state" style="padding: 0; flex: 1;">
          <div class="editor-empty-tile single" style="flex: 1; width: 100%;">
            <span class="mkd-badge" style="position: absolute; top: 10px; left: 10px;">GIF Canvas</span>
            <div class="editor-empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            </div>
            <span class="editor-empty-label" id="empty-preview-title">Converted GIF Preview</span>
            <span class="editor-empty-sub" id="empty-preview-sub">Upload a Lottie .json file on the left, then click Convert to preview and download your GIF.</span>
          </div>
        </div>

        <!-- Active Converted GIF Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%; flex: 1; flex-direction: column;">
          <div id="output-preview-frame" class="editor-preview-frame checkerboard-stage direct-video-frame">
            <img id="gif-result-img" alt="Converted GIF preview" style="width: 100%; height: 100%; display: block; object-fit: contain; background: transparent;">
          </div>
        </div>
      </div>

      <div id="output-download-wrap" style="display: none;">
        <button type="button" id="download-btn" class="btn btn-primary btn-full">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download GIF
        </button>
      </div>
    </section>

  </div>
</div>

<!-- Hidden elements for encoding -->
<div id="lottie-render-container" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999; overflow: hidden;"></div>
<canvas id="render-canvas" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999;"></canvas>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<!-- External Scripts -->
<script src="https://unpkg.com/@lottiefiles/lottie-player@2.0.4/dist/lottie-player.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.js"></script>

<!-- Main Application Logic -->
<script src="/tools/js/tools/json-to-gif-converter.js?v=13"></script>
</main>
<?php include 'common/bottom.php'; ?>
