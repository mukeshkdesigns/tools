<?php
require_once __DIR__ . '/data/tools_registry.php';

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
              <a href="/tools/<?= htmlspecialchars($_widgetCatSlug) ?>" class="widget-tool-item">
                <?= htmlspecialchars($_widgetCat['name']) ?> <span class="category-count"><?= countLiveTools($_widgetCatSlug, $tools) ?></span>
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

      <!-- Tools Grids — one section per category -->
      <?php foreach ($categories as $_gridCatSlug => $_gridCat): ?>
        <?php $_gridTools = getToolsByCategory($_gridCatSlug, $tools); ?>
        <section style="margin-top: var(--space-10);">
          <a href="/tools/<?= htmlspecialchars($_gridCatSlug) ?>" style="text-decoration: none;">
            <h2 style="font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; margin-bottom: var(--space-5); color: var(--text-color); display: inline-flex; align-items: center; gap: var(--space-2);">
              <?= htmlspecialchars($_gridCat['name']) ?>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-color)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </h2>
          </a>
          <div class="tools-grid">
            <?php foreach ($_gridTools as $tool): ?>
              <?php if ($tool['status'] === 'live'): ?>
                <?php $tUrl = strpos($tool['url'], '/') === 0 ? $tool['url'] : '/tools/' . ltrim($tool['url'], '/'); ?>
                <a href="<?= htmlspecialchars($tUrl) ?>" class="tool-card animate-in" id="tool-<?= htmlspecialchars($tool['id']) ?>">
                  <h3><?= htmlspecialchars($tool['name']) ?></h3>
                  <p><?= htmlspecialchars($tool['description']) ?></p>
                  <span class="tool-card-link">Use Tool <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></span>
                </a>
              <?php else: ?>
                <div class="tool-card coming-soon animate-in">
                  <h3><?= htmlspecialchars($tool['name']) ?></h3>
                  <p><?= htmlspecialchars($tool['description']) ?></p>
                  <span class="tool-card-link">Coming Soon</span>
                </div>
              <?php endif; ?>
            <?php endforeach; ?>
          </div>
        </section>
      <?php endforeach; ?>
</main>
<?php include 'common/bottom.php'; ?>
