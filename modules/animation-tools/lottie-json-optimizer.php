<?php
require_once __DIR__ . '/../../data/tools_registry.php';
$toolSlug = 'lottie-json-optimizer';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie JSON Optimizer | Mukesh K Designs Tools';
$isTool = true; 
$toolName = $toolData['name'] ?? 'Lottie JSON Optimizer';
$moduleCss = 'lottie-json-optimizer';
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
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Optimize your Lottie animations for the web.') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls, Right: Live Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & Optimization Controls -->
    <section class="editor-controls-panel" aria-label="Upload and Optimization Settings">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Animation Controls</h2>
        <span class="typepair-badge">.JSON</span>
      </div>

      <!-- File Upload -->
      <div>
        <span class="editor-section-label">1. Upload Lottie File</span>
        <div id="drop-zone" class="editor-dropzone">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="margin: 0 auto 0.75rem; color: var(--subtext);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          <h3 style="margin: 0 0 0.25rem 0; font-size: 1rem; font-weight: 600; color: var(--text-color);">Upload your JSON file</h3>
          <p style="margin: 0; font-size: 0.85rem; color: var(--subtext);">Click or drag a Lottie .json file here</p>
          <input type="file" id="json-file-input" accept=".json,application/json" style="display: none;">
        </div>
        <p id="error-msg" style="color: var(--error); font-size: var(--text-sm); margin-top: var(--space-3); display: none; text-align: center;"></p>
      </div>

      <!-- Optimization Modes -->
      <div>
        <span class="editor-section-label">2. Optimization Mode</span>
        <div class="opt-modes opt-modes-stack">
          <!-- Balanced -->
          <label class="mode-card is-selected">
            <input type="radio" name="opt_mode" value="balanced" checked style="display: none;">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem;">
              <h4>Balanced</h4>
              <span class="typepair-badge" style="background: var(--accent); color: var(--accent-text); border-color: var(--accent);">Recommended</span>
            </div>
            <p>Great compression, 100% safe for all animations.</p>
          </label>

          <!-- Maximum Compression -->
          <label class="mode-card">
            <input type="radio" name="opt_mode" value="maximum" style="display: none;">
            <h4>Max Compression</h4>
            <p>Smallest file size. Removes hidden &amp; empty elements.</p>
          </label>

          <!-- High Quality -->
          <label class="mode-card">
            <input type="radio" name="opt_mode" value="quality">
            <h4>High Quality</h4>
            <p>Light compression. Keeps all original vector precision.</p>
          </label>
        </div>
      </div>

      <div style="margin-top: auto;">
        <button type="button" id="trigger-optimization-btn" class="btn btn-primary btn-full" disabled>
          Optimize Animation
        </button>
      </div>
    </section>

    <!-- Right Column: Live Preview Canvas -->
    <section class="editor-preview-panel" aria-label="Animation Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Live Preview</h2>
        <span class="typepair-badge">Before &amp; After</span>
      </div>

      <div class="editor-stage">
        <!-- Empty State (Shown before file upload) -->
        <div id="preview-empty-state" class="editor-empty-state">
          <div class="editor-empty-cards">
            <div class="editor-empty-tile">
              <span class="typepair-badge" style="position: absolute; top: 10px; left: 10px;">Original</span>
              <div class="editor-empty-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              </div>
              <span class="editor-empty-label">Source Lottie</span>
              <span class="editor-empty-sub">Plays your original .json file for side-by-side comparison.</span>
            </div>
            <div class="editor-empty-tile">
              <span class="typepair-badge" style="position: absolute; top: 10px; left: 10px;">Optimized</span>
              <div class="editor-empty-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>
              </div>
              <span class="editor-empty-label">Compressed Output</span>
              <span class="editor-empty-sub">Synced playback after optimization to verify zero visual loss.</span>
            </div>
          </div>
          <p class="editor-empty-sub" style="max-width: 420px; margin: 0;">Upload a Lottie .json file on the left panel to preview both versions live in your browser.</p>
        </div>

        <!-- Active Live Preview Section (Shown when file is loaded) -->
        <div id="preview-section" style="display: none;">
          <div class="editor-preview-grid">
            <!-- Before -->
            <div class="editor-preview-box">
              <p class="editor-preview-box-label">Original</p>
              <div class="editor-preview-frame checkerboard-stage">
                <lottie-player id="lottie-original" autoplay loop mode="normal" style="max-width: 100%; max-height: 230px;"></lottie-player>
              </div>
            </div>
            <!-- After -->
            <div id="optimized-preview-container" class="editor-preview-box" style="opacity: 0.4; pointer-events: none; transition: opacity 0.3s;">
              <p class="editor-preview-box-label">Optimized <span id="preview-sync-status" style="color: var(--success); margin-left: 4px;"></span></p>
              <div class="editor-preview-frame checkerboard-stage">
                <lottie-player id="lottie-optimized" autoplay loop mode="normal" style="max-width: 100%; max-height: 230px;"></lottie-player>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

  </div>

  <style>
    .mode-card input[type="radio"] { display: none; }
  </style>

  <!-- ===== ROW 3 PART 1: RESULTS (Full-width Horizontal Card) ===== -->
  <div class="palette-results" id="success-results" style="display: none;">
    <div class="preview-card">
      <div class="row3-results-header">
        <div>
          <span class="typepair-badge" style="margin-bottom: 0.5rem; color: var(--success);">Optimized</span>
          <h2 style="font-size: 1.5rem; font-weight: 700; margin: 0 0 0.25rem; color: var(--text-color);">Optimization Complete</h2>
          <p style="font-size: 0.95rem; color: var(--subtext); margin: 0;">Your Lottie animation has been compressed in the browser.</p>

          <div class="row3-results-stats">
            <div class="row3-stat-tile">
              <span class="row3-stat-label">Original</span>
              <span id="size-original" class="row3-stat-value" style="color: var(--error);">0 KB</span>
            </div>
            <div class="row3-stat-tile">
              <span class="row3-stat-label">Optimized</span>
              <span id="size-optimized" class="row3-stat-value" style="color: var(--success);">0 KB</span>
            </div>
            <div class="row3-stat-tile">
              <span class="row3-stat-label">Saved</span>
              <span id="size-reduction" class="row3-stat-value">0%</span>
            </div>
          </div>
        </div>
        <div class="download-actions">
          <button type="button" id="download-btn" class="btn btn-primary btn-download-hero">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download Optimized JSON
          </button>
        </div>
      </div>

      <!-- Next Steps Cards -->
      <div class="row3-next-steps">
        <div class="next-steps-header">
          <h3 style="font-size: 1.05rem; margin: 0; font-weight: 700; color: var(--text-color);">What's Next?</h3>
          <p style="font-size: 0.85rem; color: var(--subtext); margin: 0;">Convert your optimized animation directly into GIF or MP4 video.</p>
        </div>
        <div class="next-steps-grid">
          <button type="button" id="convert-to-gif-btn" class="next-step-card">
            <span class="next-step-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            </span>
            <span class="next-step-info">
              <span class="next-step-title">Convert to GIF</span>
              <span class="next-step-desc">Create a transparent animated GIF with custom FPS.</span>
            </span>
            <svg class="next-step-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </button>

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
        </div>
      </div>
    </div>
  </div>
</div>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="https://unpkg.com/@lottiefiles/lottie-player@2.0.4/dist/lottie-player.js"></script>
<script src="/tools/js/tools/lottie-json-optimizer.js?v=6"></script>
</main>
<?php include 'common/bottom.php'; ?>
