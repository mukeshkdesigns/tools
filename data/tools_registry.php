<?php
/**
 * ============================================================
 * Mukesh K Designs Tools — Central Tool Registry
 * ============================================================
 * 
 * This is the SINGLE SOURCE OF TRUTH for all tools and categories.
 * Data is loaded from JSON files (editable via admin panel).
 * 
 * It will automatically appear in:
 *   - Homepage tool grids
 *   - Sidebar navigation
 *   - Category pages
 *   - "Recently Added" widget
 *   - Category counts
 */

$dataDir = __DIR__;

// Load categories from JSON
$categoriesFile = $dataDir . '/categories.json';
$categories = file_exists($categoriesFile) 
    ? json_decode(file_get_contents($categoriesFile), true) 
    : [];

// Load tools from JSON
$toolsFile = $dataDir . '/tools.json';
$tools = file_exists($toolsFile) 
    ? json_decode(file_get_contents($toolsFile), true) 
    : [];

// ── Helper Functions ─────────────────────────────

/**
 * Get tools filtered by category slug
 */
function getToolsByCategory(string $categorySlug, array $tools): array {
    return array_filter($tools, fn($t) => $t['category'] === $categorySlug);
}

/**
 * Get only live tools for a category
 */
function getLiveToolsByCategory(string $categorySlug, array $tools): array {
    return array_filter($tools, fn($t) => $t['category'] === $categorySlug && $t['status'] === 'live');
}

/**
 * Count live tools in a category
 */
function countLiveTools(string $categorySlug, array $tools): int {
    return count(getLiveToolsByCategory($categorySlug, $tools));
}

/**
 * Get recently added tools (live only), sorted newest first
 */
function getRecentlyAdded(array $tools, int $limit = 5): array {
    $live = array_filter($tools, fn($t) => $t['status'] === 'live' && $t['added_date'] !== null);
    usort($live, fn($a, $b) => strtotime($b['added_date']) - strtotime($a['added_date']));
    return array_slice($live, 0, $limit);
}

/**
 * Load content JSON for a tool
 */
function getToolContent(string $toolSlug): array {
    $file = __DIR__ . '/content/' . $toolSlug . '.json';
    if (file_exists($file)) {
        $data = json_decode(file_get_contents($file), true);
        return is_array($data) ? $data : [];
    }
    return [];
}

/**
 * Append filemtime-based version query string for automatic cache busting
 */
function assetUrl(string $webPath): string {
    $cleanPath = parse_url($webPath, PHP_URL_PATH) ?: $webPath;
    $relPath = preg_replace('#^/?tools/#', '', $cleanPath);
    $diskPath = dirname(__DIR__) . '/' . ltrim($relPath, '/');
    $ver = file_exists($diskPath) ? (string) filemtime($diskPath) : '1';
    $normalized = strpos($cleanPath, '/') === 0 ? $cleanPath : '/tools/' . ltrim($cleanPath, '/');
    return $normalized . '?v=' . $ver;
}
