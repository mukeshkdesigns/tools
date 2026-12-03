<?php
require_once __DIR__ . '/data/tools_registry.php';
require_once __DIR__ . '/common/tool-cards.php';

$pageTitle = 'Free Online Tools for Designers & Marketers | Mukesh K Designs Tools';
$isHome = true;
include 'common/header.php';

$recentTools = getRecentlyAdded($tools, 5);
?>
<main class="main-content" style="grid-area: main;">
      <section class="hero-section">
        <div class="tool-header-text">
          <span class="mkd-badge" style="margin-bottom: 1rem;">Browser-Based Creative Suite</span>
          <h1>Free Online Tools for<br>Designers &amp; Marketers</h1>
          <p>Powerful browser-based tools for graphic designers, video editors, and digital marketers. No signup, no downloads &mdash; just results.</p>
        </div>
        <?php include __DIR__ . '/common/tool-header-ad.php'; ?>
      </section>

      <!-- Discovery Section -->
      <section style="margin-bottom: var(--space-10);">
        <div class="discovery-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: var(--space-6);">
          <!-- Recently Added Widget -->
          <div class="widget" style="margin-bottom: 0;">
            <h3 class="widget-title">Recently Added</h3>
            <?php foreach ($recentTools as $rt): ?>
              <?php $rtUrl = strpos($rt['url'], '/') === 0 ? $rt['url'] : '/tools/' . ltrim($rt['url'], '/'); ?>
              <a href="<?= htmlspecialchars($rtUrl) ?>" class="widget-tool-item">
                <?= htmlspecialchars($rt['name']) ?>
              </a>
            <?php endforeach; ?>
            <?php if (empty($recentTools)): ?>
              <span style="font-size: var(--text-sm); color: var(--subtext);">No tools added yet.</span>
            <?php endif; ?>
          </div>

          <!-- Categories Widget -->
          <div class="widget" style="margin-bottom: 0;">
            <h3 class="widget-title">Categories</h3>
            <?php foreach ($categories as $_widgetCatSlug => $_widgetCat): ?>
              <?php $_widgetCount = countAllLiveInCategory($_widgetCatSlug, $tools, $directoryTools); ?>
              <?php if ($_widgetCount === 0) continue; ?>
              <a href="/tools/<?= htmlspecialchars($_widgetCatSlug) ?>" class="widget-tool-item">
                <?= htmlspecialchars($_widgetCat['name']) ?> <span class="category-count"><?= $_widgetCount ?></span>
              </a>
            <?php endforeach; ?>
          </div>
        </div>
      </section>

      <!-- Transparent Freely Rendered Ad Slot -->
      <div class="bottom-ad-row" style="margin-bottom: var(--space-10);">
        <ins class="adsbygoogle"
             style="display:block"
             data-ad-client="ca-pub-5727264568055843"
             data-ad-slot="8900292214"
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
        <script>
             (adsbygoogle = window.adsbygoogle || []).push({});
        </script>
      </div>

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
        <input type="search" id="dir-inline-search" class="dir-search-input" placeholder="Search tools, creators, or tags..." aria-label="Filter tools">
      </div>

      <p id="dir-empty-filter-msg" class="dir-empty-notice" style="display: none;">No tools match your selected filter or search term.</p>

      <!-- Tools Grids — one section per category (built-in + curated directory) -->
      <?php foreach ($categories as $_gridCatSlug => $_gridCat): ?>
        <?php
          $_gridTools = array_values(getLiveToolsByCategory($_gridCatSlug, $tools));
          $_gridDirTools = getLiveDirectoryByCategory($_gridCatSlug, $directoryTools);
          if (empty($_gridTools) && empty($_gridDirTools)) continue;
        ?>
        <section class="dir-category-section" style="margin-top: var(--space-10);">
          <a href="/tools/<?= htmlspecialchars($_gridCatSlug) ?>" style="text-decoration: none;">
            <h2 style="font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; margin-bottom: var(--space-5); color: var(--text-color); display: inline-flex; align-items: center; gap: var(--space-2);">
              <?= htmlspecialchars($_gridCat['name']) ?>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-color)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </h2>
          </a>
          <div class="tools-grid">
            <?php foreach ($_gridTools as $tool) { renderBuiltinToolCard($tool); } ?>
            <?php foreach ($_gridDirTools as $dirItem) { renderDirectoryToolCard($dirItem); } ?>
          </div>
        </section>
      <?php endforeach; ?>
</main>
<?php include 'common/bottom.php'; ?>
