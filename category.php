<?php
/**
 * Category Page — Shows all tools in a specific category
 */
require_once __DIR__ . '/data/tools_registry.php';
require_once __DIR__ . '/common/tool-cards.php';

// Get category slug from query param
$categorySlug = $_GET['id'] ?? '';

// Validate category exists
if (!isset($categories[$categorySlug])) {
    http_response_code(404);
    $pageTitle = 'Category Not Found | Mukesh K Designs Tools';
    $isHome = false;
    $breadcrumbs = [['name' => 'Home', 'url' => '/tools']];
    include 'common/header.php';
    echo '<div class="tool-header"><h1>Category Not Found</h1>
        <p class="tool-tagline">The category you are looking for does not exist.</p></div>
    <main class="main-content" style="grid-area: main;">
        <div style="text-align:center;"><a href="/tools" class="btn btn-primary" style="display:inline-flex;align-items:center;gap:0.4rem;"><svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg> Back to Home</a></div>
    </main>';
    include 'common/bottom.php';
    exit;
}

$cat = $categories[$categorySlug];
$categoryTools = array_values(getLiveToolsByCategory($categorySlug, $tools));
$categoryDirTools = getLiveDirectoryByCategory($categorySlug, $directoryTools);
$subGroups = groupCategoryItemsBySubcategory($categorySlug, $categories, $tools, $directoryTools);
$liveCount = count($categoryTools) + count($categoryDirTools);

$pageTitle = $cat['name'] . ' — Tools & Curated Directory | Mukesh K Designs Tools';
$metaDescription = $cat['description'];
$toolName = $cat['name'];
$isHome = false;
$moduleCss = 'category';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
];
include 'common/header.php';
?>
<!-- Category Header (Left-aligned Title + Right Banner Ad) -->
<section class="tool-header has-ad">
    <div class="tool-header-text">
        <h1><?= htmlspecialchars($cat['name']) ?></h1>
        <p class="tool-tagline"><?= htmlspecialchars($cat['description']) ?></p>
        <span class="mkd-badge" style="margin-top: 1rem;">
            <?= $liveCount ?> tool<?= $liveCount !== 1 ? 's' : '' ?> across <?= count($subGroups) ?> subcategor<?= count($subGroups) === 1 ? 'y' : 'ies' ?>
        </span>
    </div>
    <?php include __DIR__ . '/common/tool-header-ad.php'; ?>
</section>

<main class="main-content" style="grid-area: main;">
    <?php if (!empty($subGroups)): ?>
    <!-- Subcategory Pill Selector (toools.design style) -->
    <div class="subcat-pills-wrap" id="subcat-filter-pills" role="group" aria-label="Filter by subcategory">
        <button type="button" class="subcat-pill is-active" data-subcat="all">
            All <span class="subcat-pill-count"><?= $liveCount ?></span>
        </button>
        <?php foreach ($subGroups as $_sg): ?>
            <?php $_sgCount = count($_sg['builtin']) + count($_sg['directory']); ?>
            <button type="button" class="subcat-pill" data-subcat="<?= htmlspecialchars($_sg['id']) ?>">
                <?= htmlspecialchars($_sg['name']) ?> <span class="subcat-pill-count"><?= $_sgCount ?></span>
            </button>
        <?php endforeach; ?>
    </div>
    <?php endif; ?>

    <!-- Pricing / Access Filter Bar -->
    <div class="dir-filter-bar" id="dir-filter-bar">
        <div class="dir-filter-pills" role="group" aria-label="Filter tools by access type">
            <button type="button" class="dir-filter-pill is-active" data-filter="all">All</button>
            <?php if (!empty($categoryTools)): ?>
                <button type="button" class="dir-filter-pill" data-filter="builtin">Built-in Free</button>
            <?php endif; ?>
            <?php if (!empty($categoryDirTools)): ?>
                <button type="button" class="dir-filter-pill" data-filter="free">Free</button>
                <button type="button" class="dir-filter-pill" data-filter="open-source">Open Source</button>
                <button type="button" class="dir-filter-pill" data-filter="freemium">Freemium</button>
                <button type="button" class="dir-filter-pill" data-filter="paid">Paid</button>
            <?php endif; ?>
        </div>
        <input type="search" id="dir-inline-search" class="dir-search-input" placeholder="Search within <?= htmlspecialchars($cat['name']) ?>..." aria-label="Filter category tools">
    </div>
    <p id="dir-empty-filter-msg" class="dir-empty-notice" style="display: none;">No tools match your selected filters or search term.</p>

    <!-- Subcategory Grouped Grids -->
    <?php foreach ($subGroups as $_sg): ?>
    <section class="dir-category-section subcat-section" id="subcat-<?= htmlspecialchars($_sg['id']) ?>" data-subcat="<?= htmlspecialchars($_sg['id']) ?>">
        <div class="subcat-section-head">
            <h2 class="subcat-heading"><?= htmlspecialchars($_sg['name']) ?></h2>
            <?php if (!empty($_sg['description'])): ?>
                <p class="subcat-desc"><?= htmlspecialchars($_sg['description']) ?></p>
            <?php endif; ?>
        </div>
        <div class="tools-grid">
            <?php foreach ($_sg['builtin'] as $tool) { renderBuiltinToolCard($tool); } ?>
            <?php foreach ($_sg['directory'] as $dirItem) { renderDirectoryToolCard($dirItem); } ?>
        </div>
    </section>
    <?php endforeach; ?>

    <?php include __DIR__ . '/common/right-sidebar.php'; ?>
</main>
<?php include 'common/bottom.php'; ?>
