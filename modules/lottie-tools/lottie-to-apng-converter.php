<?php
require_once __DIR__ . '/../../data/tools_registry.php';
require_once __DIR__ . '/../../common/lottie-editor-partials.php';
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
    <?php renderLottieToolSwitcher($toolSlug); ?>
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
      <?php renderLottieUploadDropzone('Drop your .json animation here or browse to export lossless animated PNG (APNG).'); ?>

      <!-- Uploaded File Info Card -->
      <?php renderLottieFileInfoCard(); ?>

      <!-- Active Conversion / Settings Section -->
      <div id="conversion-section" style="display: none; width: 100%; margin-top: auto;">
        <div class="editor-settings-box mp4-settings-row" style="margin-bottom: var(--space-4);">
          <div>
            <label for="bg-mode-select" class="editor-section-label">Background</label>
            <select id="bg-mode-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="transparent" selected>Transparent (Alpha)</option>
              <option value="solid">Original Color</option>
              <option value="custom">Custom Color</option>
            </select>
          </div>

          <div>
            <label for="apng-quality-select" class="editor-section-label">Resolution</label>
            <select id="apng-quality-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="original" selected>Original Size</option>
              <option value="sticker">Sticker (320×320)</option>
              <option value="square">Square (512×512)</option>
              <option value="hd">HD 720p (1280×720)</option>
              <option value="vertical">Vertical (720×1280)</option>
            </select>
          </div>

          <div id="apng-custom-bg-wrap" class="mp4-custom-bg-wrap" style="display: none;">
            <label for="apng-custom-bg-picker" class="editor-section-label" style="margin: 0;">Custom Color</label>
            <div class="mp4-custom-bg-picker-row">
              <input type="color" id="apng-custom-bg-picker" value="#111827" aria-label="Pick background color">
              <span id="apng-custom-bg-hex" class="mp4-custom-bg-hex">#111827</span>
            </div>
          </div>

          <div>
            <label for="apng-fps-select" class="editor-section-label">Frame Rate</label>
            <select id="apng-fps-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="original" selected>Original FPS</option>
              <option value="15">15 fps (Light)</option>
              <option value="24">24 fps (Smooth)</option>
              <option value="30">30 fps (Standard)</option>
              <option value="60">60 fps (Ultra)</option>
            </select>
          </div>

          <div>
            <label for="apng-speed-select" class="editor-section-label">Playback Speed</label>
            <select id="apng-speed-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="0.5">0.5x (Slow)</option>
              <option value="1" selected>1x (Normal)</option>
              <option value="1.5">1.5x (Fast)</option>
              <option value="2">2x (Quick)</option>
            </select>
          </div>

          <div class="mp4-span-full">
            <label for="apng-loop-select" class="editor-section-label">Loop Mode</label>
            <select id="apng-loop-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="0" selected>Loop Forever</option>
              <option value="1">Play Once</option>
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
        <span class="mkd-badge" id="preview-status-badge" style="display: none;">Source Lottie</span>
      </div>

      <div class="editor-stage stage-direct">
        <!-- Empty State -->
        <?php renderLottieEmptyPreviewState(
          'APNG Canvas',
          'Converted APNG Preview',
          'Upload a Lottie .json file on the left, then click Convert to preview and download your lossless APNG.',
          '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>'
        ); ?>

        <?php renderLottieSourcePreview('lottie-preview'); ?>

        <!-- Active Converted APNG Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%; flex: 1; flex-direction: column;">
          <div id="output-preview-frame" class="editor-preview-frame checkerboard-stage direct-video-frame">
            <img id="apng-result-img" alt="Converted APNG preview" style="background: transparent;">
          </div>
        </div>
      </div>
    </section>

  </div>
</div>

<!-- Hidden elements for frame rendering -->
<div id="lottie-render-container" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999; overflow: hidden;"></div>
<canvas id="render-canvas" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999;"></canvas>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-tool-utils.js')) ?>"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-to-apng-converter.js')) ?>"></script>
</main>
<?php include 'common/bottom.php'; ?>

