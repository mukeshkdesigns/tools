<?php
/**
 * Category Page — Shows all tools in a specific category
 */
require_once __DIR__ . '/data/tools_registry.php';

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
$categoryTools = getLiveToolsByCategory($categorySlug, $tools);
$liveCount = count($categoryTools);

$pageTitle = $cat['name'] . ' — Free Online Tools | Mukesh K Designs Tools';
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
            <?= $liveCount ?> tool<?= $liveCount !== 1 ? 's' : '' ?> available
        </span>
    </div>
    <?php include __DIR__ . '/common/tool-header-ad.php'; ?>
</section>

<main class="main-content" style="grid-area: main;">
    <!-- Tools Grid -->
    <section>
        <div class="tools-grid">
            <?php foreach ($categoryTools as $tool): ?>
                <?php $tUrl = strpos($tool['url'], '/') === 0 ? $tool['url'] : '/tools/' . ltrim($tool['url'], '/'); ?>
                <a href="<?= htmlspecialchars($tUrl) ?>" class="tool-card animate-in" id="tool-<?= htmlspecialchars($tool['id']) ?>">
                    <h3><?= htmlspecialchars($tool['name']) ?></h3>
                    <p><?= htmlspecialchars($tool['description']) ?></p>
                    <span class="tool-card-link">Use Tool <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></span>
                </a>
            <?php endforeach; ?>
        </div>
    </section>

    <?php include __DIR__ . '/common/right-sidebar.php'; ?>
</main>
<?php include 'common/bottom.php'; ?>
