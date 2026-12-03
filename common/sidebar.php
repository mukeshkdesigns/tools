<?php
// Load registry if not already loaded (when included from pages that already loaded it)
if (!isset($categories) || !isset($tools)) {
    require_once __DIR__ . '/../data/tools_registry.php';
}
$isHomePage = !empty($isHome);

// Dedicated icons per tool slug for expanded + icon-only collapsed sidebar
$toolIcons = [
    'color-name-generator' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>',
    'color-combination-generator' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r="2.5"></circle><circle cx="17.5" cy="14.5" r="2.5"></circle><circle cx="8.5" cy="14.5" r="2.5"></circle><path d="M12 2a10 10 0 1 0 10 10"></path></svg>',
    'color-palette-generator' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line></svg>',
    'gradient-generator' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 3v18"></path><path d="M12 8l5-3"></path><path d="M12 13l6-3"></path><path d="M12 18l4-2"></path></svg>',
    'utm-link-builder' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>',
    'youtube-thumbnail-downloader' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"></rect><polygon points="10 9 15 12 10 15 10 9"></polygon></svg>',
    'meta-tag-generator' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
    'jitter-watermark-remover' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>',
    'json-to-mp4-converter' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>',
    'json-to-gif-converter' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>',
    'lottie-json-optimizer' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>',
    'lottie-to-webm-converter' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"></rect><polygon points="10 8.5 16 12 10 15.5 10 8.5"></polygon></svg>',
    'lottie-to-apng-converter' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><path d="M9 12h6"></path><path d="M12 9v6"></path></svg>',
    'lottie-json-inspector' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
];
$defaultToolIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle></svg>';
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

        <a href="/tools/directory" class="sidebar-home-link" title="Tools Directory">
          <span class="nav-tool-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
          </span>
          <span class="nav-tool-label">Tools Directory</span>
        </a>

        <?php foreach ($categories as $_sidebarCatSlug => $_sidebarCat): ?>
          <?php
            $_catTools = getLiveToolsByCategory($_sidebarCatSlug, $tools);
            $_catDirCount = isset($directoryTools) ? count(getLiveDirectoryByCategory($_sidebarCatSlug, $directoryTools)) : 0;
            $_totalCatCount = count($_catTools) + $_catDirCount;
            if ($_totalCatCount === 0) continue;
          ?>
          <?php if (!empty($_catTools)): ?>
          <div class="nav-category open">
            <div class="nav-category-header" title="<?= htmlspecialchars($_sidebarCat['name']) ?>">
              <a href="/tools/<?= htmlspecialchars($_sidebarCatSlug) ?>" class="nav-category-title">
                <?= $_sidebarCat['icon'] ?>
                <span class="nav-cat-label"><?= htmlspecialchars($_sidebarCat['name']) ?></span>
              </a>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="nav-category-chevron"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </div>
            <div class="nav-category-list">
              <?php foreach ($_catTools as $_t): ?>
                <?php $_tIcon = $toolIcons[$_t['id']] ?? $defaultToolIcon; ?>
                <?php $_toolHref = strpos($_t['url'], '/') === 0 ? $_t['url'] : '/tools/' . ltrim($_t['url'], '/'); ?>
                <a href="<?= htmlspecialchars($_toolHref) ?>" class="nav-tool-link" title="<?= htmlspecialchars($_t['name']) ?>">
                  <span class="nav-tool-icon"><?= $_tIcon ?></span>
                  <span class="nav-tool-label"><?= htmlspecialchars($_t['name']) ?></span>
                </a>
              <?php endforeach; ?>
            </div>
          </div>
          <?php else: ?>
          <div class="nav-category">
            <a href="/tools/<?= htmlspecialchars($_sidebarCatSlug) ?>" class="nav-category-header nav-category-direct" title="<?= htmlspecialchars($_sidebarCat['name']) ?>">
              <span class="nav-category-title">
                <?= $_sidebarCat['icon'] ?>
                <span class="nav-cat-label"><?= htmlspecialchars($_sidebarCat['name']) ?></span>
              </span>
              <span class="nav-cat-count"><?= $_totalCatCount ?></span>
            </a>
          </div>
          <?php endif; ?>
        <?php endforeach; ?>
      </nav>
    </aside>
