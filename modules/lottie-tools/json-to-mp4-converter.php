<?php
require_once __DIR__ . '/../../data/tools_registry.php';
require_once __DIR__ . '/../../common/lottie-editor-partials.php';
$toolSlug = 'json-to-mp4-converter';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie to MP4 Converter – Free, No Upload, No Watermark';
$metaDescription = ($content['meta']['description'] ?? '') ?: '';
$ogTitle = ($content['meta']['ogTitle'] ?? '') ?: '';
$ogDescription = ($content['meta']['ogDescription'] ?? '') ?: '';
$isTool = true; 
$toolName = $toolData['name'] ?? 'Lottie JSON to MP4 Converter';
$moduleCss = 'json-to-mp4-converter';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
    ['name' => 'Lottie Tools', 'url' => '/tools/lottie-tools']
];
include 'common/header.php';
?>

<!-- mp4-muxer loaded statically so Mp4Muxer global is available before JS runs -->
<script src="<?= htmlspecialchars(assetUrl('/tools/js/ffmpeg/mp4-muxer.js')) ?>"></script>

<!-- Tool Header (Left-aligned Title + Right Banner Ad) -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Convert Lottie JSON to MP4.') ?></p>
    <?php renderLottieToolSwitcher($toolSlug); ?>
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
      <?php renderLottieUploadDropzone('Drop your Lottie .json file here, or browse to export crisp MP4 video.'); ?>

      <!-- Uploaded File Info Card -->
      <?php renderLottieFileInfoCard(); ?>

      <!-- Active Conversion / Settings Section -->
      <div id="conversion-section" style="display: none; width: 100%; margin-top: auto;">
        <div class="editor-settings-box mp4-settings-row" style="margin-bottom: var(--space-4);">
          <div>
            <label for="bg-color-select" class="editor-section-label">Background</label>
            <select id="bg-color-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="original" selected>Original Color</option>
              <option value="custom">Custom Color</option>
            </select>
          </div>

          <div>
            <label for="mp4-quality-select" class="editor-section-label">Resolution</label>
            <select id="mp4-quality-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="original" selected>Original Size</option>
              <option value="hd">HD 720p (1280×720)</option>
              <option value="fhd">Full HD (1920×1080)</option>
              <option value="portrait">Vertical (1080×1920)</option>
              <option value="square">Square 1:1 (1080×1080)</option>
              <option value="4k">4K UHD (3840×2160)</option>
            </select>
          </div>

          <div id="mp4-custom-bg-wrap" class="mp4-custom-bg-wrap" style="display: none;">
            <label for="mp4-custom-bg-picker" class="editor-section-label" style="margin: 0;">Custom Color</label>
            <div class="mp4-custom-bg-picker-row">
              <input type="color" id="mp4-custom-bg-picker" value="#111827" aria-label="Pick background color">
              <span id="mp4-custom-bg-hex" class="mp4-custom-bg-hex">#111827</span>
            </div>
          </div>

          <div>
            <label for="mp4-fps-select" class="editor-section-label">Frame Rate</label>
            <select id="mp4-fps-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="original" selected>Original FPS</option>
              <option value="24">24 fps (Cinema)</option>
              <option value="30">30 fps (Standard)</option>
              <option value="60">60 fps (Smooth)</option>
            </select>
          </div>

          <div>
            <label for="mp4-speed-select" class="editor-section-label">Playback Speed</label>
            <select id="mp4-speed-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="0.5">0.5x (Slow)</option>
              <option value="1" selected>1x (Normal)</option>
              <option value="1.5">1.5x (Fast)</option>
              <option value="2">2x (Quick)</option>
            </select>
          </div>
        </div>

        <p id="conversion-error-msg" style="color: var(--error); font-size: var(--text-sm); margin-bottom: var(--space-3); display: none; text-align: center;"></p>

        <button type="button" id="convert-btn" class="btn btn-primary btn-full btn-progress">Convert to MP4</button>
      </div>
    </section>

    <!-- Right Column: Converted Video Output Preview -->
    <section class="editor-preview-panel" aria-label="Converted Video Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Video Preview</h2>
        <span class="mkd-badge" id="preview-status-badge" style="display: none;">Source Lottie</span>
      </div>

      <div class="editor-stage stage-direct">
        <!-- Empty State -->
        <?php renderLottieEmptyPreviewState(
          'Video Canvas',
          'Converted Video Preview',
          'Upload a Lottie .json file on the left, then click Convert to preview and download your MP4 video.',
          '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>'
        ); ?>

        <?php renderLottieSourcePreview('lottie-preview'); ?>

        <!-- Active Converted Video Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%; flex: 1; flex-direction: column;">
          <div id="output-preview-frame" class="editor-preview-frame checkerboard-stage direct-video-frame">
            <video id="mp4-result-video" controls autoplay loop muted playsinline style="background: transparent;"></video>
          </div>
        </div>
      </div>
    </section>

  </div>
</div>
<p class="tool-trust-line">Runs 100% in your browser · No signup · No watermark · Updated December 2026 · By Mukesh K Designs</p>

<!-- Hidden div for Lottie canvas renderer -->
<div id="lottie-render-container" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999; overflow: hidden;"></div>
<canvas id="render-canvas" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999;"></canvas>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<!-- External Scripts -->
<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<!-- Main Application Logic -->
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-tool-utils.js')) ?>"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/json-to-mp4-converter.js')) ?>"></script>
</main>
<?php include 'common/bottom.php'; ?>
