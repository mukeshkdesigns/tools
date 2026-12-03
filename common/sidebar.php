<?php
// Load registry if not already loaded (when included from pages that already loaded it)
if (!isset($categories) || !isset($tools)) {
    require_once __DIR__ . '/../data/tools_registry.php';
}
$isHomePage = !empty($isHome);
$_activeCatSlug = $categorySlug ?? ($toolData['category'] ?? ($catSlug ?? ''));
?>
<!-- ============ LEFT SIDEBAR (COL 1 — Collapsible Icon Rail) ============ -->
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-brand">
        <a href="/tools" class="sidebar-brand-link" title="Mukesh K Designs Tools">
          <img src="/tools/assets/logos/mkd-tools-logo.webp" alt="Mukesh K Designs Tools Logo" class="brand-logo-img brand-logo-full" width="144" height="36">
          <img src="/tools/assets/logos/m-icon.png" alt="Mukesh K Designs" class="brand-logo-img brand-icon-mini" width="28" height="28">
        </a>
        <button type="button" class="sidebar-collapse-btn" id="sidebar-collapse-btn" aria-label="Toggle sidebar" title="Collapse / Expand sidebar">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <button type="button" class="sidebar-close-btn" id="sidebar-close-btn" aria-label="Close navigation">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div class="sidebar-search">
        <div class="sidebar-search-wrap" id="sidebar-search-trigger" title="Search tools">
          <span class="search-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </span>
          <input type="text" id="sidebar-search" placeholder="Search tools..." autocomplete="off" aria-label="Search tools">
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="Tools navigation">
        <a href="/tools" class="sidebar-home-link <?= $isHomePage ? 'active' : '' ?>" title="All Tools">
          <span class="nav-tool-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>
          </span>
          <span class="nav-tool-label">All Tools</span>
        </a>

        <?php foreach ($categories as $_sidebarCatSlug => $_sidebarCat): ?>
          <?php
            $_catTools = getLiveToolsByCategory($_sidebarCatSlug, $tools);
            $_catDirTools = isset($directoryTools) ? getLiveDirectoryByCategory($_sidebarCatSlug, $directoryTools) : [];
            $_totalCatCount = count($_catTools) + count($_catDirTools);
            if ($_totalCatCount === 0) continue;
            $_searchNames = [$_sidebarCat['name']];
            foreach ($_catTools as $_ct) { $_searchNames[] = $_ct['name']; }
            foreach ($_catDirTools as $_dt) { $_searchNames[] = $_dt['name']; }
            $_isCatActive = ($_activeCatSlug === $_sidebarCatSlug);
          ?>
          <div class="nav-category" data-search="<?= htmlspecialchars(strtolower(implode(' ', $_searchNames))) ?>">
            <a href="/tools/<?= htmlspecialchars($_sidebarCatSlug) ?>" class="nav-category-header nav-category-direct <?= $_isCatActive ? 'active' : '' ?>" title="<?= htmlspecialchars($_sidebarCat['name']) ?>">
              <span class="nav-category-title">
                <?= $_sidebarCat['icon'] ?>
                <span class="nav-cat-label"><?= htmlspecialchars($_sidebarCat['name']) ?></span>
              </span>
              <span class="nav-cat-count"><?= $_totalCatCount ?></span>
            </a>
          </div>
        <?php endforeach; ?>
      </nav>
    </aside>
