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
<!-- Tool Header -->
<div class="tool-header">
  <h1><?= htmlspecialchars($toolName) ?></h1>
  <p class="tool-tagline"><?= htmlspecialchars($content['page']['tagline'] ?? $toolData['description'] ?? 'View and download any YouTube video thumbnail in HD quality.') ?></p>
</div>

<main class="main-content" style="grid-area: main;">

<!-- ===================== TOOL WORKING AREA ===================== -->
<div class="tool-area" id="tool-area">
  <div class="tool-controls-grid" style="grid-template-columns: 1fr; max-width: 800px; margin: 0 auto;">
    <!-- YouTube Link Input -->
    <div class="control-card">
      <h2 class="tool-section-title" style="margin-top:0;">YouTube Video URL</h2>
      
      <div class="input-group">
        <label for="yt-url-input">Enter Video Link (e.g., https://www.youtube.com/watch?v=...)</label>
        <div style="display: flex; gap: var(--space-3); flex-wrap: wrap; justify-content: center;">
          <input type="url" id="yt-url-input" placeholder="Paste YouTube link here..." autocomplete="off" style="flex: 1; min-width: 250px; padding: var(--space-4); border-radius: var(--radius-md); border: 1px solid var(--border-color); font-family: var(--font-body); font-size: var(--text-base);">
          <button id="fetch-btn" class="btn btn-primary" style="margin: 0 auto; min-width: 180px; padding: var(--space-3) var(--space-6); white-space: nowrap; background: var(--accent);">Get Thumbnail</button>
        </div>
        <p id="error-msg" style="color: #ef4444; font-size: var(--text-sm); margin-top: var(--space-2); display: none;">Invalid YouTube URL. Please try again.</p>
      </div>
    </div>
  </div>

  <!-- ===== RESULTS: THUMBNAIL PREVIEW ===== -->
  <div class="palette-results" id="thumbnail-results" style="display: none; max-width: 800px; margin: var(--space-8) auto 0;">
    <h2 class="tool-section-title">Thumbnail Preview</h2>
    
    <div class="preview-card" style="background: var(--card-bg); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: var(--space-6); text-align: center;">
      <div class="image-wrapper" style="border-radius: var(--radius-md); overflow: hidden; margin-bottom: var(--space-6); background: var(--border-light); position: relative; padding-bottom: 56.25%;">
        <img id="thumbnail-img" src="" alt="YouTube Thumbnail Preview" width="1280" height="720" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: contain;">
      </div>
      
      <div class="download-actions" style="display: flex; gap: var(--space-4); justify-content: center; flex-wrap: wrap;">
        <a id="download-btn-hd" href="#" download="youtube-thumbnail-hd.jpg" target="_blank" class="btn btn-primary" style="background: var(--accent);">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 8px;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download HD (1280x720)
        </a>
      </div>
    </div>
  </div>
</div>

<?php include __DIR__ . '/../../common/tool-content.php'; ?>




<script src="js/tools/youtube-thumbnail-downloader.js"></script>
</main>
<?php include 'common/bottom.php'; ?>
