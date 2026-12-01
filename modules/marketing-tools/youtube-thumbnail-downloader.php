<?php
require_once __DIR__ . '/../../data/tools_registry.php';
$toolSlug = 'youtube-thumbnail-downloader';
$content = getToolContent($toolSlug);
$toolData = array_filter($tools, fn($t) => $t['id'] === $toolSlug);
$toolData = !empty($toolData) ? array_values($toolData)[0] : null;

$pageTitle = ($content['meta']['title'] ?? '') ?: 'YouTube Thumbnail Viewer & Downloader Tool (HD) | Mukesh K Designs Tools';
$isTool = true; 
$toolName = $toolData['name'] ?? 'YouTube Thumbnail Downloader';
$moduleCss = 'youtube-thumbnail-downloader';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
    ['name' => 'Marketing Tools', 'url' => '/tools/marketing-tools']
];
include 'common/header.php';
?>
<!-- Tool Header (Left-aligned Title + Right Banner Ad) -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'View and download any YouTube video thumbnail in HD quality.') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== ROW 2: TOOL WORKING AREA (Left: URL Input, Right: Thumbnail Preview) ===================== -->
<div class="tool-area editor-shell" id="tool-area">
  <div class="editor-workspace">

    <!-- Left Column: YouTube URL Input -->
    <section class="editor-controls-panel" aria-label="YouTube Video URL">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">YouTube Video URL</h2>
        <span class="mkd-badge">HD 1280&times;720</span>
      </div>

      <div class="editor-settings-box">
        <span class="editor-section-label">1. Paste Video Link</span>
        <div class="input-group">
          <label for="yt-url-input">Video URL (watch, youtu.be, or shorts)</label>
          <input type="url" id="yt-url-input" placeholder="https://www.youtube.com/watch?v=..." autocomplete="off">
          <span class="input-hint">Paste any public YouTube link &mdash; previews automatically.</span>
        </div>
        <p id="error-msg" style="color: var(--error); font-size: var(--text-sm); margin-top: var(--space-3); margin-bottom: 0; display: none;">Invalid YouTube URL. Please try again.</p>
      </div>

      <div class="editor-settings-box">
        <span class="editor-section-label">Supported Formats</span>
        <ul style="display: flex; flex-direction: column; gap: 0.45rem; font-size: 0.84rem; color: var(--subtext); margin: 0; padding: 0;">
          <li>&bull; Standard: youtube.com/watch?v=VIDEO_ID</li>
          <li>&bull; Short link: youtu.be/VIDEO_ID</li>
          <li>&bull; YouTube Shorts: youtube.com/shorts/VIDEO_ID</li>
        </ul>
      </div>

      <div style="margin-top: auto;">
        <button type="button" id="fetch-btn" class="btn btn-primary btn-full">Get Thumbnail</button>
      </div>
    </section>

    <!-- Right Column: Thumbnail Preview Canvas -->
    <section class="editor-preview-panel" aria-label="Thumbnail Preview">
      <div class="editor-panel-header">
        <h2 class="editor-panel-title">Thumbnail Preview</h2>
        <span class="mkd-badge">16:9 HD</span>
      </div>

      <div class="editor-stage">
        <!-- Empty State (Shown before URL fetch) -->
        <div id="preview-empty-state" class="editor-empty-state">
          <div class="editor-empty-tile single">
            <span class="mkd-badge" style="position: absolute; top: 10px; left: 10px;">Preview</span>
            <div class="editor-empty-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"></rect><polygon points="10 9 15 12 10 15 10 9"></polygon></svg>
            </div>
            <span class="editor-empty-label">HD Thumbnail Stage</span>
            <span class="editor-empty-sub">Paste a YouTube video link on the left panel to preview and download the full-resolution thumbnail.</span>
          </div>
        </div>

        <!-- Active Thumbnail Result -->
        <div class="palette-results" id="thumbnail-results" style="display: none; margin-top: 0 !important;">
          <div class="image-wrapper" style="border-radius: var(--radius-lg); overflow: hidden; margin-bottom: var(--space-5); background: var(--card-bg); border: 1px solid var(--card-border); position: relative; padding-bottom: 56.25%;">
            <img id="thumbnail-img" src="" alt="YouTube Thumbnail Preview" width="1280" height="720" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: contain;">
          </div>

          <div class="download-actions" style="display: flex; justify-content: center;">
            <a id="download-btn-hd" href="#" download="youtube-thumbnail-hd.jpg" target="_blank" rel="noopener" class="btn btn-primary btn-full">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              Download HD (1280&times;720)
            </a>
          </div>
        </div>
      </div>
    </section>

  </div>
</div>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>

<script src="<?= htmlspecialchars(assetUrl('/tools/js/tools/youtube-thumbnail-downloader.js')) ?>"></script>
</main>
<?php include 'common/bottom.php'; ?>
