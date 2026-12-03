<?php
require_once __DIR__ . '/../../data/tools_registry.php';
require_once __DIR__ . '/../../common/tool-cards.php';

$pageTitle = 'Curated Design, AI & Motion Tools Directory | Mukesh K Designs Tools';
$toolName = 'Tools Directory';
$isHome = false;
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
];
include 'common/header.php';

$totalCurated = count(array_filter($directoryTools, fn($t) => ($t['status'] ?? '') === 'live'));
$totalBuiltin = count(array_filter($tools, fn($t) => ($t['status'] ?? '') === 'live'));
?>
<!-- Directory Header -->
<section class="tool-header has-ad">
  <div class="tool-header-text">
    <h1>Tools Directory</h1>
    <p class="tool-tagline">Hand-picked free browser utilities, UI design platforms, AI workflows, icon sets, and motion resources — reviewed with real pros, cons, and pricing notes.</p>
    <span class="mkd-badge" style="margin-top: 1rem;">
      <?= $totalBuiltin ?> free browser tools &middot; <?= $totalCurated ?> curated websites
    </span>
  </div>
  <?php include __DIR__ . '/../../common/tool-header-ad.php'; ?>
</section>

<main class="main-content" style="grid-area: main;">
  <!-- Unified Filter Bar -->
  <div class="dir-filter-bar" id="dir-filter-bar">
    <div class="dir-filter-pills" role="group" aria-label="Filter tools by access type">
      <button type="button" class="dir-filter-pill is-active" data-filter="all">All</button>
      <button type="button" class="dir-filter-pill" data-filter="builtin">Built-in Free</button>
      <button type="button" class="dir-filter-pill" data-filter="free">Free</button>
      <button type="button" class="dir-filter-pill" data-filter="open-source">Open Source</button>
      <button type="button" class="dir-filter-pill" data-filter="freemium">Freemium</button>
      <button type="button" class="dir-filter-pill" data-filter="paid">Paid</button>
    </div>
    <input type="search" id="dir-inline-search" class="dir-search-input" placeholder="Search tools, creators, or tags..." aria-label="Filter directory tools">
  </div>

  <p id="dir-empty-filter-msg" class="dir-empty-notice" style="display: none;">No tools match your selected filter or search term.</p>

  <?php foreach ($categories as $_catSlug => $_cat): ?>
    <?php
      $_builtinItems = array_values(getLiveToolsByCategory($_catSlug, $tools));
      $_dirItems = getLiveDirectoryByCategory($_catSlug, $directoryTools);
      if (empty($_builtinItems) && empty($_dirItems)) continue;
    ?>
    <section class="dir-category-section" style="margin-top: var(--space-8);">
      <a href="/tools/<?= htmlspecialchars($_catSlug) ?>" style="text-decoration: none;">
        <h2 class="dir-section-heading">
          <?= htmlspecialchars($_cat['name']) ?>
          <span class="mkd-badge"><?= count($_builtinItems) + count($_dirItems) ?></span>
        </h2>
      </a>
      <div class="tools-grid">
        <?php foreach ($_builtinItems as $bTool) { renderBuiltinToolCard($bTool); } ?>
        <?php foreach ($_dirItems as $dTool) { renderDirectoryToolCard($dTool); } ?>
      </div>
    </section>
  <?php endforeach; ?>
</main>
<?php include 'common/bottom.php'; ?>
