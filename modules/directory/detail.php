<?php
require_once __DIR__ . '/../../data/tools_registry.php';

$dirSlug = $directorySlug ?? ($id ?? '');
$dirItem = getDirectoryToolById($dirSlug, $directoryTools);

if (!$dirItem) {
    http_response_code(404);
    $pageTitle = 'Tool Not Found | Mukesh K Designs Tools';
    $breadcrumbs = [['name' => 'Home', 'url' => '/tools']];
    include 'common/header.php';
    echo '<div class="tool-header"><h1>Tool Not Found</h1><p class="tool-tagline">This tool page does not exist.</p></div>
    <main class="main-content" style="grid-area: main;"><div style="text-align:center;"><a href="/tools" class="btn btn-primary" style="display:inline-flex;">Browse All Tools</a></div></main>';
    include 'common/bottom.php';
    exit;
}

$content = getDirectoryToolContent($dirSlug);
$content = enrichDirectoryToolContent($dirItem, $content, $directoryTools, $categories, $tools);
$catSlug = $dirItem['category'] ?? '';
$catData = $categories[$catSlug] ?? null;

$toolName = $dirItem['name'];
$pageTitle = ($content['meta']['title'] ?? '') ?: ($toolName . ' — Review, Pricing & Alternatives | Mukesh K Designs Tools');
$metaDescription = ($content['meta']['description'] ?? '') ?: ($dirItem['tagline'] ?? '');
$ogTitle = ($content['meta']['ogTitle'] ?? '') ?: $pageTitle;
$ogDescription = ($content['meta']['ogDescription'] ?? '') ?: $metaDescription;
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
    ['name' => $catData['name'] ?? 'Tools', 'url' => $catData ? '/tools/' . $catSlug : '/tools']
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
<main class="main-content dir-detail-main" style="grid-area: main;">

  <!-- Hero Action Card (Separate Top Card with Right Ad) -->
  <section class="tool-area dir-hero-card" aria-label="<?= htmlspecialchars($toolName) ?>">
    <div class="dir-card-hero">
      <div class="dir-card-hero-left">
        <div class="dir-card-hero-brand">
          <span class="dir-favicon-wrap dir-favicon-xl" data-initial="<?= htmlspecialchars($initial) ?>">
            <?php if ($faviconUrl !== ''): ?>
              <img src="<?= htmlspecialchars($faviconUrl) ?>" alt="<?= htmlspecialchars($toolName) ?> icon" width="32" height="32" onerror="this.remove();">
            <?php endif; ?>
            <span class="dir-favicon-fallback"><?= htmlspecialchars($initial) ?></span>
          </span>
          <div class="dir-card-hero-info">
            <div class="dir-card-hero-title-row">
              <h1 class="dir-hero-title"><?= htmlspecialchars($toolName) ?></h1>
              <span class="mkd-badge dir-pricing-<?= htmlspecialchars($pricing) ?>"><?= htmlspecialchars($pricingLabel) ?></span>
              <?php if ($domain !== ''): ?>
                <span class="mkd-badge dir-domain-chip"><?= htmlspecialchars($domain) ?></span>
              <?php endif; ?>
            </div>
            <?php if (!empty($dirItem['tagline'])): ?>
              <p class="dir-hero-tagline"><?= htmlspecialchars($dirItem['tagline']) ?></p>
            <?php endif; ?>
          </div>
        </div>

        <div class="dir-card-hero-cta">
          <?php $visitUrl = function_exists('getOutboundToolUrl') ? getOutboundToolUrl($dirItem['website_url'] ?? '#') : ($dirItem['website_url'] ?? '#'); ?>
          <a href="<?= htmlspecialchars($visitUrl) ?>"
             target="_blank"
             rel="noopener noreferrer nofollow"
             class="btn btn-primary dir-hero-visit-btn">
            <span>Visit <?= htmlspecialchars($toolName) ?></span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          </a>
        </div>
      </div>

      <div class="dir-card-hero-ad">
        <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
      </div>
    </div>
  </section>

  <!-- Separate Details, Pricing & Highlights Card -->
  <section class="tool-area dir-overview-card" aria-label="<?= htmlspecialchars($toolName) ?> Details">
    <div class="dir-meta-list">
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

    <?php if (!empty($content['pricingNote']) || !empty($dirItem['tags'])): ?>
    <div class="dir-meta-extras">
      <?php if (!empty($content['pricingNote'])): ?>
        <p class="dir-pricing-note"><?= htmlspecialchars($content['pricingNote']) ?></p>
      <?php endif; ?>
      <?php if (!empty($dirItem['tags'])): ?>
        <div class="dir-tags-row">
          <?php foreach ($dirItem['tags'] as $tag): ?>
            <span class="mkd-badge dir-tag-chip"><?= htmlspecialchars($tag) ?></span>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>
    <?php endif; ?>

    <?php if (!empty($relatedBuiltins)): ?>
    <div class="dir-alt-strip">
      <span class="dir-alt-strip-label">Free Built-in Tools on This Site</span>
      <div class="dir-alt-strip-links">
        <?php foreach ($relatedBuiltins as $bt): ?>
          <?php $bHref = strpos($bt['url'], '/') === 0 ? $bt['url'] : '/tools/' . ltrim($bt['url'], '/'); ?>
          <a href="<?= htmlspecialchars($bHref) ?>" class="dir-alt-link">
            <span><?= htmlspecialchars($bt['name']) ?></span>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </a>
        <?php endforeach; ?>
      </div>
    </div>
    <?php endif; ?>

    <?php if (!empty($content['highlights']) || !empty($content['pros']) || !empty($content['cons'])): ?>
    <div class="dir-review-pillars">
      <?php if (!empty($content['highlights'])): ?>
      <div class="dir-pillar-card">
        <h3><span class="dir-pillar-dot dir-pillar-dot-info" aria-hidden="true"></span>Key Highlights</h3>
        <ul>
          <?php foreach ($content['highlights'] as $h): ?>
            <li><?= htmlspecialchars($h) ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
      <?php endif; ?>

      <?php if (!empty($content['pros'])): ?>
      <div class="dir-pillar-card">
        <h3><span class="dir-pillar-dot dir-pillar-dot-pro" aria-hidden="true"></span>Pros</h3>
        <ul>
          <?php foreach ($content['pros'] as $p): ?>
            <li><?= htmlspecialchars($p) ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
      <?php endif; ?>

      <?php if (!empty($content['cons'])): ?>
      <div class="dir-pillar-card">
        <h3><span class="dir-pillar-dot dir-pillar-dot-con" aria-hidden="true"></span>Limitations</h3>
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
