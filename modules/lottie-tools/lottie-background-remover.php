<?php
require_once __DIR__ . '/../../data/tools_registry.php';
require_once __DIR__ . '/../../common/lottie-editor-partials.php';
$toolSlug = 'lottie-background-remover';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie Background Remover – Make Lottie JSON Transparent';
$metaDescription = ($content['meta']['description'] ?? '') ?: '';
$ogTitle = ($content['meta']['ogTitle'] ?? '') ?: '';
$ogDescription = ($content['meta']['ogDescription'] ?? '') ?: '';
$isTool = true;
$toolName = $toolData['name'] ?? 'Lottie Background Remover';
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
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Remove solid background layers from any Lottie JSON file in your browser.') ?></p>
    <?php renderLottieToolSwitcher($toolSlug); ?>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload & Layer Controls, Right: Pure Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & Background Layer Selection -->
    <section class="editor-controls-panel" aria-label="Upload Animation and Background Removal Settings">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title" id="controls-panel-title">Upload Animation</h2>
        <span class="mkd-badge" id="export-format-badge">.JSON</span>
      </div>

      <!-- File Upload -->
      <?php renderLottieUploadDropzone('Drop your Lottie .json file here, or browse to detect and strip solid background layers.'); ?>

      <!-- Uploaded File Info Card -->
      <?php renderLottieFileInfoCard(); ?>

      <!-- Detected Background Candidates & Settings -->
      <div id="bg-removal-section" style="display: none; width: 100%; margin-top: auto;">
        <div class="editor-settings-box" style="margin-bottom: var(--space-4);">
          <div class="bg-rem-header-row">
            <label class="editor-section-label" style="margin: 0;">Layers to Remove</label>
            <button type="button" id="bg-show-all-btn" class="bg-rem-toggle-link">View all layers</button>
          </div>
          <p id="bg-detection-summary" class="bg-rem-summary">Scanning animation layers...</p>
          <div id="bg-candidates-list" class="bg-rem-list" role="group" aria-label="Toggle layer visibility for removal"></div>
        </div>

        <p id="bg-action-error" style="color: var(--error); font-size: var(--text-sm); margin-bottom: var(--space-3); display: none; text-align: center;"></p>

        <div id="bg-actions-row" class="bg-rem-actions-row is-single-action">
          <button type="button" id="remove-bg-btn" class="btn btn-primary btn-full btn-progress">Remove Background</button>
          <button type="button" id="inline-convert-webm-btn" class="btn btn-primary btn-full" style="display: none;">Convert to WebM</button>
        </div>
      </div>
    </section>

    <!-- Right Column: Pure Animation Preview -->
    <section class="editor-preview-panel" aria-label="Transparent Animation Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Animation Preview</h2>
        <div class="bg-rem-preview-header-actions">
          <div id="bg-preview-checker-toggle" class="bg-rem-backdrop-pills" role="group" aria-label="Preview checkerboard theme" style="display: none;">
            <button type="button" class="bg-rem-backdrop-btn is-active" data-checker="light" title="Light checkerboard">Light</button>
            <button type="button" class="bg-rem-backdrop-btn" data-checker="dark" title="Dark checkerboard">Dark</button>
          </div>
          <span class="mkd-badge" id="preview-status-badge" style="display: none;">Source Lottie</span>
        </div>
      </div>

      <div class="editor-stage stage-direct">
        <!-- Empty State -->
        <?php renderLottieEmptyPreviewState(
          'Transparent Canvas',
          'Transparent Lottie Preview',
          'Upload a Lottie .json file on the left to inspect background layers, preview transparency, and export a clean .json file.',
          '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M3 9h18"></path><path d="M9 21V9"></path></svg>'
        ); ?>

        <?php renderLottieSourcePreview('lottie-preview'); ?>

        <!-- Active Cleaned Transparent Output Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%; flex: 1; flex-direction: column;">
          <div id="output-preview-frame" class="editor-preview-frame checkerboard-stage direct-video-frame is-matte-stage">
            <div id="cleaned-aspect-box" class="source-aspect-box is-transparent-canvas">
              <lottie-player id="lottie-cleaned" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
            </div>
          </div>
        </div>
      </div>
    </section>

  </div>

  <!-- ===== ROW 3 PART 1: NEXT STEPS ===== -->
  <div class="palette-results" id="success-results" style="display: none;">
    <div class="preview-card">
      <div class="row3-next-steps">
        <div class="next-steps-header">
          <h3 style="font-size: 1.05rem; margin: 0; font-weight: 700; color: var(--text-color);">What's Next?</h3>
          <p style="font-size: 0.85rem; color: var(--subtext); margin: 0;">Send your transparent animation directly into another Lottie export or optimizer tool.</p>
        </div>
        <div class="next-steps-grid">
          <button type="button" id="send-to-webm-btn" class="next-step-card">
            <span class="next-step-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
            </span>
            <span class="next-step-info">
              <span class="next-step-title">Export Transparent WebM</span>
              <span class="next-step-desc">Create an alpha-channel video for overlays &amp; web.</span>
            </span>
            <svg class="next-step-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>

          <button type="button" id="send-to-apng-btn" class="next-step-card">
            <span class="next-step-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            </span>
            <span class="next-step-info">
              <span class="next-step-title">Export Lossless APNG</span>
              <span class="next-step-desc">Save crisp 32-bit transparent stickers &amp; UI loops.</span>
            </span>
            <svg class="next-step-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
<p class="tool-trust-line">Runs 100% in your browser · No signup · No watermark · Updated December 2026 · By Mukesh K Designs</p>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-tool-utils.js')) ?>"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-background-remover.js')) ?>"></script>
</main>
<?php include 'common/bottom.php'; ?>

