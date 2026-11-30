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
        <div style="text-align:center;"><a href="/tools" class="btn btn-primary" style="display:inline-flex;">&larr; Back to Home</a></div>
    </main>';
    include 'common/bottom.php';
    exit;
}

$cat = $categories[$categorySlug];
$categoryTools = getToolsByCategory($categorySlug, $tools);
$liveCount = countLiveTools($categorySlug, $tools);

$pageTitle = $cat['name'] . ' — Free Online Tools | Mukesh K Designs Tools';
$toolName = $cat['name'];
$isHome = false;
$moduleCss = 'category';
$breadcrumbs = [
    ['name' => 'Home', 'url' => '/tools'],
];
include 'common/header.php';
?>
<!-- Category Header (Left-aligned TypePair style + Right Banner Ad) -->
<section class="tool-header has-ad">
    <div class="tool-header-text">
        <h1><?= htmlspecialchars($cat['name']) ?></h1>
        <p class="tool-tagline"><?= htmlspecialchars($cat['description']) ?></p>
        <span class="typepair-badge" style="margin-top: 1rem;">
            <?= $liveCount ?> tool<?= $liveCount !== 1 ? 's' : '' ?> available
            <?php $soonCount = count($categoryTools) - $liveCount; if ($soonCount > 0): ?>
                &middot; <?= $soonCount ?> coming soon
            <?php endif; ?>
        </span>
    </div>
    <?php include __DIR__ . '/common/tool-header-ad.php'; ?>
</section>

<main class="main-content" style="grid-area: main;">
    <!-- Tools Grid -->
    <section>
        <div class="tools-grid">
            <?php foreach ($categoryTools as $tool): ?>
                <?php if ($tool['status'] === 'live'): ?>
                    <?php $tUrl = strpos($tool['url'], '/') === 0 ? $tool['url'] : '/tools/' . ltrim($tool['url'], '/'); ?>
                    <a href="<?= htmlspecialchars($tUrl) ?>" class="tool-card animate-in" id="tool-<?= htmlspecialchars($tool['id']) ?>">
                        <h3><?= htmlspecialchars($tool['name']) ?></h3>
                        <p><?= htmlspecialchars($tool['description']) ?></p>
                        <span class="tool-card-link">Use Tool &rarr;</span>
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

    <?php include __DIR__ . '/common/right-sidebar.php'; ?>
</main>
<?php include 'common/bottom.php'; ?>
