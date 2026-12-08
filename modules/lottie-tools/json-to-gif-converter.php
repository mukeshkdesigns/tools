<?php
require_once __DIR__ . '/../../data/tools_registry.php';
require_once __DIR__ . '/../../common/lottie-editor-partials.php';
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
    ['name' => 'Lottie Tools', 'url' => '/tools/lottie-tools']
];
include 'common/header.php';
?>
<!-- Tool Header (Left-aligned Title + Right Banner Ad) -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Convert Lottie to GIF.') ?></p>
    <?php renderLottieToolSwitcher($toolSlug); ?>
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
      <?php renderLottieUploadDropzone('Drop your .json animation here or browse to export crisp transparent GIF.'); ?>

      <!-- Uploaded File Info Card -->
      <?php renderLottieFileInfoCard(); ?>

      <!-- Active Conversion / Settings Section -->
      <div id="conversion-section" style="display: none; width: 100%; margin-top: auto;">
        <div class="editor-settings-box" style="margin-bottom: var(--space-4);">
          <div class="mp4-settings-row" style="margin-bottom: 0.9rem;">
            <div>
              <label for="gif-fps" class="editor-section-label">Frame Rate</label>
              <select id="gif-fps" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
                <option value="15">15 FPS</option>
                <option value="24">24 FPS</option>
                <option value="30" selected>30 FPS</option>
                <option value="50">50 FPS</option>
                <option value="60">60 FPS</option>
              </select>
            </div>
            <div>
              <label for="gif-quality" class="editor-section-label">Color Quality</label>
              <select id="gif-quality" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
                <option value="1">High</option>
                <option value="10" selected>Medium</option>
                <option value="20">Low</option>
              </select>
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
        <span class="mkd-badge" id="preview-status-badge" style="display: none;">Source Lottie</span>
      </div>

      <div class="editor-stage stage-direct">
        <!-- Empty State -->
        <?php renderLottieEmptyPreviewState(
          'GIF Canvas',
          'Converted GIF Preview',
          'Upload a Lottie .json file on the left, then click Convert to preview and download your GIF.',
          '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>'
        ); ?>

        <?php renderLottieSourcePreview('lottie-preview'); ?>

        <!-- Active Converted GIF Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%; flex: 1; flex-direction: column;">
          <div id="output-preview-frame" class="editor-preview-frame checkerboard-stage direct-video-frame">
            <img id="gif-result-img" alt="Converted GIF preview" style="width: 100%; height: 100%; display: block; object-fit: contain; background: transparent;">
          </div>
        </div>
      </div>

      <?php renderLottieDownloadButton('Download GIF'); ?>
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
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-tool-utils.js')) ?>"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/json-to-gif-converter.js')) ?>"></script>
</main>
<?php include 'common/bottom.php'; ?>
