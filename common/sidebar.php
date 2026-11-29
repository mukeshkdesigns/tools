<?php
// Load registry if not already loaded (when included from pages that already loaded it)
if (!isset($categories) || !isset($tools)) {
    require_once __DIR__ . '/../data/tools_registry.php';
}
$isHomePage = !empty($isHome);
?>
<!-- ============ LEFT SIDEBAR (COL 1 — Live3D Structure) ============ -->
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-brand">
        <a href="/tools" class="sidebar-brand-link">
          <img src="/tools/assets/logos/mkd-tools-logo.webp" alt="Mukesh K Designs Tools Logo" class="brand-logo-img" width="144" height="36">
        </a>
        <button type="button" class="sidebar-collapse-btn" id="sidebar-collapse-btn" aria-label="Collapse sidebar" title="Collapse sidebar">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <button type="button" class="sidebar-close-btn" id="sidebar-close-btn" aria-label="Close navigation">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div class="sidebar-search">
        <div class="sidebar-search-wrap">
          <span class="search-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </span>
          <input type="text" id="sidebar-search" placeholder="Search tools..." autocomplete="off" aria-label="Search tools">
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="Tools navigation">
        <a href="/tools" class="sidebar-home-link <?= $isHomePage ? 'active' : '' ?>">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>
          <span>All Tools</span>
        </a>

        <?php foreach ($categories as $_sidebarCatSlug => $_sidebarCat): ?>
          <?php $_catTools = getToolsByCategory($_sidebarCatSlug, $tools); ?>
          <div class="nav-category open">
            <div class="nav-category-header">
              <a href="/tools/<?= htmlspecialchars($_sidebarCatSlug) ?>" class="nav-category-title">
                <?= $_sidebarCat['icon'] ?>
                <span><?= htmlspecialchars($_sidebarCat['name']) ?></span>
              </a>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="nav-category-chevron"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </div>
            <div class="nav-category-list">
              <?php foreach ($_catTools as $_t): ?>
                <?php if ($_t['status'] === 'live'): ?>
                  <?php $_toolHref = strpos($_t['url'], '/') === 0 ? $_t['url'] : '/tools/' . ltrim($_t['url'], '/'); ?>
                  <a href="<?= htmlspecialchars($_toolHref) ?>" class="nav-tool-link">
                    <span><?= htmlspecialchars($_t['name']) ?></span>
                  </a>
                <?php else: ?>
                  <a href="#" class="nav-tool-link" onclick="return false;" aria-disabled="true">
                    <span><?= htmlspecialchars($_t['name']) ?></span>
                    <span class="tool-badge coming-soon">Soon</span>
                  </a>
                <?php endif; ?>
              <?php endforeach; ?>
            </div>
          </div>
        <?php endforeach; ?>
      </nav>

      <div class="sidebar-footer-note">
        <span>Mukesh K Designs</span>
        <a href="https://mukeshkdesigns.com" target="_blank" rel="noopener">Portfolio &rarr;</a>
      </div>
    </aside>
