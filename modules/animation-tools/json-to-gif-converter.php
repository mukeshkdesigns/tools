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
<!-- Tool Header (Left-aligned TypePair style + Right Banner Ad) -->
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
    <section class="editor-controls-panel" aria-label="GIF Export Settings">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">GIF Export Settings</h2>
        <span class="typepair-badge">.JSON &rarr; .GIF</span>
      </div>

      <!-- File Upload -->
      <div id="upload-section">
        <span class="editor-section-label">1. Upload Lottie File</span>
        <div id="drop-zone" class="editor-dropzone">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="margin: 0 auto 0.75rem; color: var(--subtext);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          <h3 style="margin: 0 0 0.25rem 0; font-size: 1rem; font-weight: 600; color: var(--text-color);">Upload your JSON file</h3>
          <p style="margin: 0; font-size: 0.85rem; color: var(--subtext);">Click or drag your Lottie .json file here to convert to GIF</p>
          <input type="file" id="json-file-input" accept=".json,application/json" style="display: none;">
        </div>
        <p id="error-msg" style="color: var(--error); font-size: var(--text-sm); margin-top: var(--space-3); display: none; text-align: center;"></p>
      </div>

      <!-- Active Conversion / Settings Section -->
      <div id="conversion-section" style="display: none; width: 100%;">
        <div class="editor-settings-box" style="margin-bottom: var(--space-4);">
          <div style="margin-bottom: var(--space-4);">
            <span class="editor-section-label">Quality Preset</span>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="preset-btn btn-outline" data-preset="fast" style="flex: 1; padding: 0.5rem; font-size: 0.85rem;">Fast</button>
              <button type="button" class="preset-btn btn-primary" data-preset="balanced" style="flex: 1; padding: 0.5rem; font-size: 0.85rem;">Balanced</button>
              <button type="button" class="preset-btn btn-outline" data-preset="premium" style="flex: 1; padding: 0.5rem; font-size: 0.85rem;">Premium</button>
            </div>
            <p id="preset-hint" style="font-size: 0.8rem; color: var(--subtext); margin-top: 0.6rem; margin-bottom: 0; display: flex; align-items: center; gap: 6px;">Best balance of quality and speed</p>
          </div>

          <div style="margin-bottom: 0.75rem;">
            <a href="javascript:void(0)" id="toggle-advanced-btn" style="font-size: 0.82rem; color: var(--text-color); font-weight: 600; text-decoration: underline;">+ Advanced Settings</a>
          </div>

          <div id="advanced-settings-container" style="display: none; padding-top: 0.75rem; border-top: 1px dashed var(--card-border); margin-bottom: 1rem;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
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
                <label for="gif-quality" style="display: block; font-size: 0.78rem; font-weight: 600; margin-bottom: 0.35rem; color: var(--subtext);">Compression</label>
                <select id="gif-quality" style="padding: 0.5rem; font-size: 0.85rem;">
                  <option value="1">High (Large)</option>
                  <option value="10" selected>Medium (Balanced)</option>
                  <option value="20">Low (Small)</option>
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

        <div id="progress-container" style="display: none; margin-bottom: var(--space-4);">
          <p id="status-msg" style="margin-bottom: 0.45rem; font-size: 0.85rem; font-weight: 600; color: var(--text-color);">Starting conversion...</p>
          <div style="width: 100%; height: 8px; background: var(--bg-color); border: 1px solid var(--card-border); border-radius: 999px; overflow: hidden;">
            <div id="progress-bar" style="height: 100%; width: 0%; background: var(--accent); transition: width 0.3s;"></div>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: var(--space-3);">
          <button type="button" id="convert-btn" class="btn btn-primary btn-full">Convert to GIF</button>
          <button type="button" id="download-btn" class="btn btn-success btn-full" style="display: none;">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download GIF
          </button>
          <button type="button" id="cancel-btn" class="btn btn-secondary btn-full">Upload Different File</button>
        </div>
      </div>
    </section>

    <!-- Right Column: Live GIF Preview Canvas -->
    <section class="editor-preview-panel" aria-label="Animation Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Animation Preview</h2>
        <span class="typepair-badge" id="loaded-filename">No file loaded</span>
      </div>

      <div class="editor-stage">
        <!-- Empty State -->
        <div id="preview-empty-state" class="editor-empty-state">
          <div class="editor-empty-tile single">
            <span class="typepair-badge" style="position: absolute; top: 10px; left: 10px;">GIF Canvas</span>
            <div class="editor-empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            </div>
            <span class="editor-empty-label">Transparent GIF Stage</span>
            <span class="editor-empty-sub">Upload a Lottie .json file on the left to inspect frames and convert to GIF.</span>
          </div>
        </div>

        <!-- Active Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%;">
          <div id="preview-container" class="checkerboard-stage" style="margin: 0 auto; width: 100%; max-width: 420px; max-height: 360px; display: flex; align-items: center; justify-content: center; overflow: hidden; border-radius: var(--radius-lg); border: 1px solid var(--card-border);">
            <lottie-player id="lottie-preview" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
          </div>
        </div>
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
<script src="/tools/js/tools/json-to-gif-converter.js?v=8"></script>
</main>
<?php include 'common/bottom.php'; ?>
