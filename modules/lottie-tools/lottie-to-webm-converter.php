<?php
require_once __DIR__ . '/../../data/tools_registry.php';
require_once __DIR__ . '/../../common/lottie-editor-partials.php';
$toolSlug = 'lottie-to-webm-converter';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie to WebM Converter (Transparent Alpha) | Mukesh K Designs Tools';
$isTool = true;
$toolName = $toolData['name'] ?? 'Lottie to WebM Converter';
$moduleCss = 'lottie-to-webm-converter';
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
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Convert Lottie JSON animations into transparent WebM videos directly in your browser.') ?></p>
    <?php renderLottieToolSwitcher($toolSlug); ?>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls, Right: Video Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & WebM Export Settings -->
    <section class="editor-controls-panel" aria-label="Upload Animation and WebM Export Settings">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title" id="controls-panel-title">Upload Animation</h2>
        <span class="mkd-badge" id="export-format-badge">.JSON</span>
      </div>

      <!-- File Upload -->
      <?php renderLottieUploadDropzone('Drop your .json animation here or browse to export alpha-transparent WebM video.'); ?>

      <!-- Uploaded File Info Card -->
      <?php renderLottieFileInfoCard(); ?>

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
            <label for="webm-quality-select" class="editor-section-label">Video Quality</label>
            <select id="webm-quality-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="low">Low</option>
              <option value="balanced" selected>Medium</option>
              <option value="high">High</option>
              <option value="ultra">Ultra (2x)</option>
            </select>
          </div>
        </div>

        <p id="conversion-error-msg" style="color: var(--error); font-size: var(--text-sm); margin-bottom: var(--space-3); display: none; text-align: center;"></p>

        <button type="button" id="convert-btn" class="btn btn-primary btn-full btn-progress">Convert to WebM</button>
      </div>
    </section>

    <!-- Right Column: Converted WebM Preview -->
    <section class="editor-preview-panel" aria-label="Converted WebM Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">WebM Preview</h2>
        <span class="mkd-badge" id="preview-status-badge" style="display: none;">Source Lottie</span>
      </div>

      <div class="editor-stage stage-direct">
        <!-- Empty State -->
        <?php renderLottieEmptyPreviewState(
          'WebM Canvas',
          'Converted WebM Preview',
          'Upload a Lottie .json file on the left, then click Convert to export and preview your transparent WebM video.',
          '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>'
        ); ?>

        <?php renderLottieSourcePreview('lottie-preview'); ?>

        <!-- Active Converted WebM Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%; flex: 1; flex-direction: column;">
          <div id="output-preview-frame" class="editor-preview-frame checkerboard-stage direct-video-frame">
            <video id="webm-result-video" controls autoplay loop muted playsinline style="width: 100%; height: 100%; display: block; object-fit: contain; background: transparent;"></video>
          </div>
        </div>
      </div>

      <?php renderLottieDownloadButton('Download WebM'); ?>
    </section>

  </div>
</div>

<!-- Hidden elements for frame rendering -->
<div id="lottie-render-container" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999; overflow: hidden;"></div>
<canvas id="render-canvas" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999;"></canvas>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-tool-utils.js')) ?>"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-to-webm-converter.js')) ?>"></script>
</main>
<?php include 'common/bottom.php'; ?>

