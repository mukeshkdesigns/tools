<?php
require_once __DIR__ . '/../../data/tools_registry.php';
$toolSlug = 'json-to-mp4-converter';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'Lottie JSON to MP4 Converter | Mukesh K Designs Tools';
$isTool = true; 
$toolName = $toolData['name'] ?? 'Lottie JSON to MP4 Converter';
$moduleCss = 'json-to-mp4-converter';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
    ['name' => 'Animation Tools', 'url' => '/tools/animation-tools']
];
include 'common/header.php';
?>

<!-- mp4-muxer loaded statically so Mp4Muxer global is available before JS runs -->
<script src="/tools/js/ffmpeg/mp4-muxer.js"></script>

<!-- Tool Header (Left-aligned Title + Right Banner Ad) -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'Convert Lottie JSON to MP4.') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: Upload/Controls, Right: Live Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: Upload & MP4 Export Settings -->
    <section class="editor-controls-panel" aria-label="MP4 Export Settings">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">MP4 Export Settings</h2>
        <span class="mkd-badge">.JSON &rarr; .MP4</span>
      </div>

      <!-- File Upload -->
      <div id="upload-section">
        <span class="editor-section-label">1. Upload Lottie File</span>
        <div id="drop-zone" class="editor-dropzone">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="margin: 0 auto 0.75rem; color: var(--subtext);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          <h3 style="margin: 0 0 0.25rem 0; font-size: 1rem; font-weight: 600; color: var(--text-color);">Upload your JSON file</h3>
          <p style="margin: 0; font-size: 0.85rem; color: var(--subtext);">Click or drag your Lottie .json file here to convert to MP4</p>
          <input type="file" id="json-file-input" accept=".json,application/json" style="display: none;">
        </div>
        <p id="error-msg" style="color: var(--error); font-size: var(--text-sm); margin-top: var(--space-3); display: none; text-align: center;"></p>
      </div>

      <!-- Active Conversion / Settings Section -->
      <div id="conversion-section" style="display: none; width: 100%;">
        <div class="editor-settings-box" style="margin-bottom: var(--space-4); display: flex; flex-direction: column; gap: var(--space-4);">
          <div>
            <label for="bg-color-select" class="editor-section-label">Background Color</label>
            <select id="bg-color-select" style="padding: 0.65rem 0.85rem; font-size: 0.9rem;">
              <option value="original" selected>White / Original (#FFFFFF)</option>
              <option value="#000000">Black (#000000)</option>
              <option value="#00ff00">Green Screen (#00FF00)</option>
              <option value="custom">Custom Color...</option>
            </select>
            <div id="custom-bg-wrap" style="display: none; align-items: center; gap: 0.65rem; margin-top: 0.6rem;">
              <input type="color" id="mp4-custom-bg" value="#ffffff" aria-label="Custom MP4 background color" style="width: 40px; height: 40px; min-width: 40px; border: 1px solid var(--card-border); border-radius: var(--radius-md); padding: 2px; background: var(--bg-color); cursor: pointer;">
              <span id="mp4-custom-bg-hex" style="font-family: var(--font-mono); font-size: 0.82rem; font-weight: 600; color: var(--text-color);">#FFFFFF</span>
            </div>
            <p style="font-size: 0.76rem; color: var(--subtext); margin: 0.5rem 0 0; line-height: 1.45;">
              MP4 (H.264) does not support alpha transparency. Use Green Screen for editing, or <a href="/tools/json-to-gif-converter" style="color: var(--text-color); text-decoration: underline; font-weight: 600;">JSON to GIF</a> for transparent exports.
            </p>
          </div>

          <div class="gif-advanced-grid" style="padding-top: var(--space-3); border-top: 1px solid var(--card-border);">
            <div>
              <label for="mp4-quality-select" class="editor-section-label" style="margin-bottom: 0.45rem;">Video Quality</label>
              <select id="mp4-quality-select" style="padding: 0.5rem; font-size: 0.85rem;">
                <option value="low">Standard (Small File)</option>
                <option value="balanced" selected>High (Balanced)</option>
                <option value="ultra">Ultra HD (2&times; Sharp)</option>
              </select>
            </div>
            <div>
              <label for="mp4-fps-select" class="editor-section-label" style="margin-bottom: 0.45rem;">Frame Rate</label>
              <select id="mp4-fps-select" style="padding: 0.5rem; font-size: 0.85rem;">
                <option value="auto" selected>Auto (Original)</option>
                <option value="24">24 FPS</option>
                <option value="30">30 FPS</option>
                <option value="60">60 FPS</option>
              </select>
            </div>
          </div>
        </div>

        <div id="progress-container" style="display: none; margin-bottom: var(--space-4);">
          <p id="status-msg" style="margin-bottom: 0.45rem; font-size: 0.85rem; font-weight: 600; color: var(--text-color);">Starting conversion...</p>
          <div style="width: 100%; height: 8px; background: var(--bg-color); border: 1px solid var(--card-border); border-radius: 999px; overflow: hidden;">
            <div id="progress-bar" style="height: 100%; width: 0%; background: var(--accent); transition: width 0.3s;"></div>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: var(--space-3);">
          <button type="button" id="convert-btn" class="btn btn-primary btn-full">Convert to MP4</button>
          <button type="button" id="download-btn" class="btn btn-success btn-full" style="display: none;">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download MP4
          </button>
          <button type="button" id="cancel-btn" class="btn btn-secondary btn-full">Upload Different File</button>
        </div>
      </div>
    </section>

    <!-- Right Column: Live Video Preview Canvas -->
    <section class="editor-preview-panel" aria-label="Animation Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Animation Preview</h2>
        <span class="mkd-badge" id="loaded-filename">No file loaded</span>
      </div>

      <div class="editor-stage">
        <!-- Empty State -->
        <div id="preview-empty-state" class="editor-empty-state">
          <div class="editor-empty-tile single">
            <span class="mkd-badge" style="position: absolute; top: 10px; left: 10px;">MP4 Canvas</span>
            <div class="editor-empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
            </div>
            <span class="editor-empty-label">Video Render Stage</span>
            <span class="editor-empty-sub">Upload a Lottie .json file on the left to preview and export crisp H.264 MP4 video.</span>
          </div>
        </div>

        <!-- Active Preview -->
        <div id="preview-stage-active" style="display: none; width: 100%;">
          <div class="editor-preview-frame checkerboard-stage mp4-stage">
            <lottie-player id="lottie-preview" background="transparent" speed="1" style="width: 100%; height: 100%;" loop autoplay></lottie-player>
            <video id="mp4-result-video" controls autoplay loop muted playsinline style="display: none; width: 100%; height: 100%; object-fit: contain; border-radius: var(--radius-md); background: #000;"></video>
          </div>
        </div>
      </div>
    </section>

  </div>
</div>

<!-- Hidden div for Lottie canvas renderer -->
<div id="lottie-render-container" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999; overflow: hidden;"></div>
<canvas id="render-canvas" style="position: fixed; left: 0; top: 0; opacity: 0; pointer-events: none; z-index: -9999;"></canvas>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<!-- External Scripts -->
<script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>
<!-- Main Application Logic -->
<script src="/tools/js/tools/json-to-mp4-converter.js?v=7"></script>
</main>
<?php include 'common/bottom.php'; ?>
