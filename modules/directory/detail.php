<?php
require_once __DIR__ . '/../../data/tools_registry.php';

$dirSlug = $directorySlug ?? ($_GET['item'] ?? '');
$dirItem = getDirectoryToolById($dirSlug, $directoryTools);

if (!$dirItem) {
    http_response_code(404);
    $pageTitle = 'Tool Not Found | Mukesh K Designs Tools';
    $breadcrumbs = [['name' => 'Home', 'url' => '/tools'], ['name' => 'Directory', 'url' => '/tools/directory']];
    include 'common/header.php';
    echo '<div class="tool-header"><h1>Tool Not Found</h1><p class="tool-tagline">This directory listing does not exist.</p></div>
    <main class="main-content" style="grid-area: main;"><div style="text-align:center;"><a href="/tools/directory" class="btn btn-primary" style="display:inline-flex;">Browse Directory</a></div></main>';
    include 'common/bottom.php';
    exit;
}

$content = getDirectoryToolContent($dirSlug);
$catSlug = $dirItem['category'] ?? '';
$catData = $categories[$catSlug] ?? null;

$toolName = $dirItem['name'];
$pageTitle = ($content['meta']['title'] ?? '') ?: ($toolName . ' — Review, Pricing & Alternatives | Mukesh K Designs Tools');
$metaDescription = ($content['meta']['description'] ?? '') ?: ($dirItem['tagline'] ?? '');
$isTool = false;
$isDirectoryItem = true;
$toolData = [
    'id' => $dirItem['id'],
    'name' => $toolName,
    'category' => $catSlug,
    'description' => $dirItem['tagline'] ?? ''
];

$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
    ['name' => $catData['name'] ?? 'Directory', 'url' => $catData ? '/tools/' . $catSlug : '/tools/directory']
];
include 'common/header.php';

$domain = getDomainFromUrl($dirItem['website_url'] ?? '');
$pricing = strtolower($dirItem['pricing'] ?? 'free');
$pricingLabel = formatPricingLabel($pricing);
$initial = strtoupper(substr($toolName, 0, 1));
$faviconUrl = $domain ? 'https://www.google.com/s2/favicons?domain=' . urlencode($domain) . '&sz=64' : '';

// Resolve linked free built-in tools
$relatedBuiltins = [];
foreach (($dirItem['related_builtin'] ?? []) as $rSlug) {
    foreach ($tools as $bt) {
        if ($bt['id'] === $rSlug && ($bt['status'] ?? '') === 'live') {
            $relatedBuiltins[] = $bt;
        }
    }
}
?>
<!-- Directory Item Header -->
<div class="tool-header has-ad">
  <div class="tool-header-text">
    <div class="dir-detail-brand-row">
      <span class="dir-favicon-wrap dir-favicon-lg" data-initial="<?= htmlspecialchars($initial) ?>">
        <?php if ($faviconUrl !== ''): ?>
          <img src="<?= htmlspecialchars($faviconUrl) ?>" alt="" width="28" height="28" onerror="this.remove();">
        <?php endif; ?>
        <span class="dir-favicon-fallback"><?= htmlspecialchars($initial) ?></span>
      </span>
      <span class="mkd-badge dir-pricing-<?= htmlspecialchars($pricing) ?>"><?= htmlspecialchars($pricingLabel) ?></span>
      <?php if ($domain !== ''): ?>
        <span class="mkd-badge"><?= htmlspecialchars($domain) ?></span>
      <?php endif; ?>
    </div>
    <h1><?= htmlspecialchars($toolName) ?></h1>
    <p class="tool-tagline"><?= htmlspecialchars($dirItem['tagline'] ?? '') ?></p>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</div>

<main class="main-content" style="grid-area: main;">

  <!-- Quick Summary & CTA Card -->
  <section class="tool-area dir-overview-card" aria-label="<?= htmlspecialchars($toolName) ?> Overview">
    <div class="dir-overview-grid">
      <div class="dir-overview-meta">
        <div class="dir-meta-list">
          <div class="dir-meta-item">
            <span class="dir-meta-label">Created By</span>
            <span class="dir-meta-val"><?= htmlspecialchars($dirItem['creator'] ?? $domain) ?></span>
          </div>
          <div class="dir-meta-item">
            <span class="dir-meta-label">Pricing Model</span>
            <span class="dir-meta-val"><?= htmlspecialchars($pricingLabel) ?></span>
          </div>
          <div class="dir-meta-item">
            <span class="dir-meta-label">Category</span>
            <span class="dir-meta-val">
              <a href="/tools/<?= htmlspecialchars($catSlug) ?>"><?= htmlspecialchars($catData['name'] ?? $catSlug) ?></a>
            </span>
          </div>
          <?php if (!empty($dirItem['platforms'])): ?>
          <div class="dir-meta-item">
            <span class="dir-meta-label">Platforms</span>
            <span class="dir-meta-val"><?= htmlspecialchars(implode(' · ', $dirItem['platforms'])) ?></span>
          </div>
          <?php endif; ?>
        </div>

        <?php if (!empty($dirItem['tags'])): ?>
        <div class="dir-tags-row">
          <?php foreach ($dirItem['tags'] as $tag): ?>
            <span class="mkd-badge"><?= htmlspecialchars($tag) ?></span>
          <?php endforeach; ?>
        </div>
        <?php endif; ?>

        <?php if (!empty($content['pricingNote'])): ?>
        <p class="dir-pricing-note"><?= htmlspecialchars($content['pricingNote']) ?></p>
        <?php endif; ?>
      </div>

      <div class="dir-overview-actions">
        <a href="<?= htmlspecialchars($dirItem['website_url']) ?>"
           target="_blank"
           rel="noopener noreferrer nofollow"
           class="btn btn-primary btn-full">
          <span>Visit <?= htmlspecialchars($toolName) ?></span>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
        </a>

        <?php if (!empty($relatedBuiltins)): ?>
        <div class="dir-alt-box">
          <span class="editor-section-label" style="margin-bottom: 0.45rem;">Free Tools on This Site</span>
          <?php foreach ($relatedBuiltins as $bt): ?>
            <?php $bHref = strpos($bt['url'], '/') === 0 ? $bt['url'] : '/tools/' . ltrim($bt['url'], '/'); ?>
            <a href="<?= htmlspecialchars($bHref) ?>" class="dir-alt-link">
              <span><?= htmlspecialchars($bt['name']) ?></span>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </a>
          <?php endforeach; ?>
        </div>
        <?php endif; ?>
      </div>
    </div>

    <?php if (!empty($content['highlights']) || !empty($content['pros']) || !empty($content['cons'])): ?>
    <div class="dir-review-pillars">
      <?php if (!empty($content['highlights'])): ?>
      <div class="dir-pillar-card">
        <h3>Key Highlights</h3>
        <ul>
          <?php foreach ($content['highlights'] as $h): ?>
            <li><?= htmlspecialchars($h) ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
      <?php endif; ?>

      <?php if (!empty($content['pros'])): ?>
      <div class="dir-pillar-card">
        <h3>Pros</h3>
        <ul>
          <?php foreach ($content['pros'] as $p): ?>
            <li><?= htmlspecialchars($p) ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
      <?php endif; ?>

      <?php if (!empty($content['cons'])): ?>
      <div class="dir-pillar-card">
        <h3>Limitations</h3>
        <ul>
          <?php foreach ($content['cons'] as $c): ?>
            <li><?= htmlspecialchars($c) ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
      <?php endif; ?>
    </div>
    <?php endif; ?>
  </section>

  <?php include __DIR__ . '/../../common/tool-content.php'; ?>
</main>
<?php include 'common/bottom.php'; ?>
