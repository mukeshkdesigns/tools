<?php
require_once __DIR__ . '/../../data/tools_registry.php';
require_once __DIR__ . '/../../common/lottie-editor-partials.php';
$toolSlug = 'lottie-json-inspector';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie JSON Inspector | Mukesh K Designs Tools';
$isTool = true;
$toolName = $toolData['name'] ?? 'Lottie JSON Inspector';
$moduleCss = 'lottie-json-inspector';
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
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Inspect layers, assets, markers, and animations inside any Lottie JSON file.') ?></p>
    <?php renderLottieToolSwitcher($toolSlug); ?>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls/Inspector, Right: Pure Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace inspector-workspace">

    <!-- Left Column: Upload, Playback Controls & JSON Inspector -->
    <section class="editor-controls-panel" aria-label="Upload Animation, Playback Controls, and JSON Inspector">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title" id="controls-panel-title">Upload Animation</h2>
        <span class="mkd-badge" id="export-format-badge">.JSON</span>
      </div>

      <!-- File Upload -->
      <?php renderLottieUploadDropzone('Drop your .json animation here or browse to inspect layers, assets, and metadata.'); ?>

      <!-- Uploaded File Info Card -->
      <?php renderLottieFileInfoCard(); ?>

      <!-- Active Playback Settings & JSON Inspector (Left Panel) -->
      <div id="inspector-stage-active" class="inspector-active-stage" style="display: none;">
        <!-- Playback & Backdrop Settings -->
        <div id="inspector-player-bar" class="inspector-player-bar">
          <div class="inspector-player-row">
            <button type="button" id="inspector-play-btn" class="inspector-icon-btn" aria-label="Pause animation" title="Play / Pause"></button>
            <input type="range" id="inspector-scrubber" class="inspector-scrubber-slider" min="0" max="100" value="0" aria-label="Scrub animation frame">
            <span id="inspector-frame-counter" class="inspector-frame-badge">0/0</span>
          </div>
          <div class="inspector-player-tools">
            <div class="inspector-backdrop-group" role="group" aria-label="Preview backdrop">
              <button type="button" class="inspector-bg-swatch swatch-checker is-active" data-bg="checkerboard" title="Transparent checkerboard" aria-label="Transparent checkerboard"></button>
              <button type="button" class="inspector-bg-swatch swatch-white" data-bg="white" title="White backdrop" aria-label="White backdrop"></button>
              <button type="button" class="inspector-bg-swatch swatch-dark" data-bg="dark" title="Dark backdrop" aria-label="Dark backdrop"></button>
            </div>
            <div class="inspector-player-toggles">
              <button type="button" id="inspector-speed-btn" class="inspector-pill-btn" title="Change playback speed">1x</button>
              <button type="button" id="inspector-loop-btn" class="inspector-pill-btn is-active" title="Toggle loop" aria-label="Toggle loop">
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>
              </button>
            </div>
          </div>
        </div>

        <div class="inspector-stats-bar">
          <div class="inspector-stat-cell">
            <span class="inspector-stat-label">Resolution</span>
            <span class="inspector-stat-value" id="stat-dimensions">-</span>
          </div>
          <div class="inspector-stat-cell">
            <span class="inspector-stat-label">Duration</span>
            <span class="inspector-stat-value" id="stat-timing">-</span>
          </div>
          <div class="inspector-stat-cell">
            <span class="inspector-stat-label">Layers</span>
            <span class="inspector-stat-value" id="stat-structure">-</span>
          </div>
          <div class="inspector-stat-cell">
            <span class="inspector-stat-label">Spec &amp; Size</span>
            <span class="inspector-stat-value" id="stat-version">-</span>
          </div>
        </div>

        <div class="inspector-tabs" role="tablist">
          <button type="button" class="inspector-tab-btn is-active" data-tab="overview" role="tab" aria-selected="true">Overview</button>
          <button type="button" class="inspector-tab-btn" data-tab="layers" role="tab" aria-selected="false">Layers <span class="inspector-tab-count" id="tab-count-layers">0</span></button>
          <button type="button" class="inspector-tab-btn" data-tab="assets" role="tab" aria-selected="false">Assets <span class="inspector-tab-count" id="tab-count-assets">0</span></button>
          <button type="button" class="inspector-tab-btn" data-tab="raw" role="tab" aria-selected="false">Raw JSON</button>
        </div>

        <div id="tab-panel-overview" class="inspector-panel-body">
          <div id="inspector-meta-grid" class="inspector-list-card"></div>
          <div id="inspector-audit-list" class="inspector-list-card"></div>
        </div>

        <div id="tab-panel-layers" class="inspector-panel-body" style="display: none;">
          <input type="text" id="layer-search-input" class="inspector-search-input" placeholder="Search layers by name, type, or index..." autocomplete="off">
          <div id="inspector-layers-list" class="inspector-list-card inspector-list-scroll"></div>
        </div>

        <div id="tab-panel-assets" class="inspector-panel-body" style="display: none;">
          <div id="inspector-assets-list" class="inspector-list-card inspector-list-scroll"></div>
        </div>

        <div id="tab-panel-raw" class="inspector-panel-body" style="display: none;">
          <div class="inspector-actions-row">
            <button type="button" id="copy-json-btn" class="btn btn-secondary btn-sm">Copy Formatted JSON</button>
            <button type="button" id="download-pretty-btn" class="btn btn-primary btn-sm">Download Formatted .json</button>
          </div>
          <pre id="inspector-raw-pre" class="inspector-raw-pre"></pre>
        </div>
      </div>
    </section>

    <!-- Right Column: Pure Animation Preview Window -->
    <section class="editor-preview-panel inspector-preview-panel" aria-label="Animation Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Animation Preview</h2>
        <span class="mkd-badge" id="preview-status-badge" style="display: none;">Source Lottie</span>
      </div>

      <div class="editor-stage stage-direct">
        <!-- Empty State -->
        <?php renderLottieEmptyPreviewState(
          'Inspector Canvas',
          'Lottie Animation Preview',
          'Upload a Lottie .json file on the left to preview the animation and inspect its layers, assets, and structure.',
          '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>'
        ); ?>

        <!-- Pure Preview Only -->
        <?php renderLottieSourcePreview('lottie-preview'); ?>
      </div>
    </section>

  </div>

  <!-- ===== ROW 3: NEXT STEPS ===== -->
  <div class="palette-results" id="inspector-next-steps" style="display: none;">
    <div class="preview-card">
      <div class="row3-next-steps">
        <div class="next-steps-header">
          <h3 style="font-size: 1.05rem; margin: 0; font-weight: 700; color: var(--text-color);">What's Next?</h3>
          <p style="font-size: 0.85rem; color: var(--subtext); margin: 0;">Send this animation straight to our optimizer or video converters.</p>
        </div>
        <div class="next-steps-grid">
          <button type="button" id="send-to-optimizer-btn" class="next-step-card">
            <span class="next-step-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>
            </span>
            <span class="next-step-info">
              <span class="next-step-title">Optimize JSON</span>
              <span class="next-step-desc">Strip metadata, round coordinates, and shrink file size.</span>
            </span>
            <svg class="next-step-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>

          <button type="button" id="send-to-mp4-btn" class="next-step-card">
            <span class="next-step-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
            </span>
            <span class="next-step-info">
              <span class="next-step-title">Convert to MP4</span>
              <span class="next-step-desc">Export crisp HD MP4 or transparent WebM video.</span>
            </span>
            <svg class="next-step-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-tool-utils.js')) ?>"></script>
<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/lottie-json-inspector.js')) ?>"></script>
</main>
<?php include 'common/bottom.php'; ?>

