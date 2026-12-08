<?php
require_once __DIR__ . '/../../data/tools_registry.php';
require_once __DIR__ . '/../../common/lottie-editor-partials.php';
$toolSlug = 'jitter-watermark-remover';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Jitter Watermark Remover | Mukesh K Designs Tools';
$isTool = true; 
$toolName = $toolData['name'] ?? 'Jitter Watermark Remover';
$moduleCss = 'jitter-watermark-remover';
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
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Remove watermark from Jitter Lottie exports.') ?></p>
    <?php renderLottieToolSwitcher($toolSlug); ?>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls, Right: Live Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & File Details Panel -->
    <section class="editor-controls-panel" aria-label="Upload Jitter JSON">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Upload &amp; Clean</h2>
        <span class="mkd-badge">.JSON</span>
      </div>

      <?php renderLottieUploadDropzone('Drop your Jitter .json export here or browse to strip jitter.video watermarks.', 'upload-wrapper'); ?>

      <!-- Separate File Info Card -->
      <?php renderLottieFileInfoCard(); ?>

      <div id="remove-action-wrap" style="display: none; margin-top: auto;">
        <button type="button" id="remove-watermark-btn" class="btn btn-primary btn-full">
          Remove Watermark
        </button>
      </div>
    </section>

    <!-- Right Column: Cleaned Output Preview Canvas -->
    <section class="editor-preview-panel" aria-label="Cleaned Animation Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Cleaned Preview</h2>
        <span class="mkd-badge" id="after-status-badge">Watermark Free</span>
      </div>

      <div class="editor-stage">
        <!-- Empty / Waiting State -->
        <?php renderLottieEmptyPreviewState(
          'After',
          'Watermark-Free Preview',
          'Upload your Jitter scene.json file on the left, then click Remove Watermark to preview the cleaned animation.',
          '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
          false
        ); ?>

        <!-- Active Cleaned Preview -->
        <?php renderLottieSourcePreview('lottie-before', false, 'mp4-stage'); ?>

        <div id="preview-active-state" style="display: none; width: 100%;">
          <div id="after-preview-container" class="editor-preview-box">
            <div class="editor-preview-frame checkerboard-stage mp4-stage">
              <lottie-player id="lottie-after" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
            </div>
          </div>
        </div>
      </div>

      <?php renderLottieDownloadButton('Download Cleaned JSON', 'cleaned-download-wrap'); ?>
    </section>

  </div>

  <!-- ===== ROW 3 PART 1: NEXT STEPS (Full-width Horizontal Card) ===== -->
  <div class="palette-results" id="success-results" style="display: none;">
    <div class="preview-card">
      <div class="row3-next-steps">
        <div class="next-steps-header">
          <h3 style="font-size: 1.05rem; margin: 0; font-weight: 700; color: var(--text-color);">What's Next?</h3>
        </div>
        <div class="next-steps-grid">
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

          <button type="button" id="optimize-json-btn" class="next-step-card">
            <span class="next-step-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>
            </span>
            <span class="next-step-info">
              <span class="next-step-title">Optimize JSON</span>
              <span class="next-step-desc">Shrink Lottie file size up to 80% for faster web load.</span>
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
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-tool-utils.js')) ?>"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/jitter-watermark-remover.js')) ?>"></script>
</main>
<?php include 'common/bottom.php'; ?>
