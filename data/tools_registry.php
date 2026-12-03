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

// Load curated external directory tools from JSON
$directoryFile = $dataDir . '/directory.json';
$directoryTools = file_exists($directoryFile)
    ? (json_decode(file_get_contents($directoryFile), true) ?: [])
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
 * Filter live curated external directory tools by category
 */
function getLiveDirectoryByCategory(string $categorySlug, array $directoryTools): array {
    return array_values(array_filter(
        $directoryTools,
        fn($t) => ($t['category'] ?? '') === $categorySlug && ($t['status'] ?? '') === 'live'
    ));
}

/**
 * Find a single directory listing by id/slug
 */
function getDirectoryToolById(string $slug, array $directoryTools): ?array {
    foreach ($directoryTools as $item) {
        if (($item['id'] ?? '') === $slug && ($item['status'] ?? '') === 'live') {
            return $item;
        }
    }
    return null;
}

/**
 * Load SEO content & FAQs JSON for a directory listing
 */
function getDirectoryToolContent(string $slug): array {
    $file = __DIR__ . '/content/directory/' . $slug . '.json';
    if (file_exists($file)) {
        $data = json_decode(file_get_contents($file), true);
        return is_array($data) ? $data : [];
    }
    return [];
}

/**
 * Total count of live tools (built-in + directory) in a category
 */
function countAllLiveInCategory(string $categorySlug, array $tools, array $directoryTools): int {
    return countLiveTools($categorySlug, $tools) + count(getLiveDirectoryByCategory($categorySlug, $directoryTools));
}

/**
 * Group a category's live built-in tools & curated listings into ordered subcategories
 */
function groupCategoryItemsBySubcategory(string $categorySlug, array $categories, array $tools, array $directoryTools): array {
    $subDefs = $categories[$categorySlug]['subcategories'] ?? [];
    $buckets = [];
    foreach ($subDefs as $def) {
        if (!empty($def['id'])) {
            $buckets[$def['id']] = [
                'id' => $def['id'],
                'name' => $def['name'] ?? $def['id'],
                'description' => $def['description'] ?? '',
                'builtin' => [],
                'directory' => [],
            ];
        }
    }

    foreach (getLiveToolsByCategory($categorySlug, $tools) as $t) {
        $subId = $t['subcategory'] ?? 'other';
        if (!isset($buckets[$subId])) {
            $buckets[$subId] = [
                'id' => $subId,
                'name' => $subId === 'other' ? 'Built-in Browser Tools' : ucwords(str_replace('-', ' ', $subId)),
                'description' => 'Free browser-based tools built directly on this site.',
                'builtin' => [],
                'directory' => [],
            ];
        }
        $buckets[$subId]['builtin'][] = $t;
    }

    foreach (getLiveDirectoryByCategory($categorySlug, $directoryTools) as $d) {
        $subId = $d['subcategory'] ?? 'other';
        if (!isset($buckets[$subId])) {
            $buckets[$subId] = [
                'id' => $subId,
                'name' => $subId === 'other' ? 'More Resources' : ucwords(str_replace('-', ' ', $subId)),
                'description' => 'Curated external websites and tools in this category.',
                'builtin' => [],
                'directory' => [],
            ];
        }
        $buckets[$subId]['directory'][] = $d;
    }

    return array_values(array_filter(
        $buckets,
        fn($b) => !empty($b['builtin']) || !empty($b['directory'])
    ));
}

/**
 * Extract clean display host from external website URL
 */
function getDomainFromUrl(string $url): string {
    $host = parse_url($url, PHP_URL_HOST) ?: '';
    return preg_replace('/^www\./i', '', $host);
}

/**
 * Append referral tracking param (?ref=mukeshkdesigns) to external tool URLs
 * without overwriting custom affiliate/tracking parameters if already set.
 */
function getOutboundToolUrl(string $url, string $ref = 'mukeshkdesigns'): string {
    $url = trim($url);
    if ($url === '' || $url === '#' || !preg_match('#^https?://#i', $url)) {
        return $url;
    }

    $parts = parse_url($url);
    if ($parts === false) {
        return $url;
    }

    $queryParams = [];
    if (!empty($parts['query'])) {
        parse_str($parts['query'], $queryParams);
        foreach (['ref', 'via', 'aff', 'utm_source', 'r'] as $existingKey) {
            if (isset($queryParams[$existingKey])) {
                return $url;
            }
        }
    }

    $fragment = isset($parts['fragment']) ? '#' . $parts['fragment'] : '';
    $base = preg_replace('/#.*$/', '', $url);
    $sep = str_contains($base, '?') ? '&' : '?';

    return $base . $sep . 'ref=' . rawurlencode($ref) . $fragment;
}

/**
 * Format pricing slug into readable label
 */
function formatPricingLabel(string $pricing): string {
    return match (strtolower($pricing)) {
        'open-source' => 'Open Source',
        'freemium'    => 'Freemium',
        'paid'        => 'Paid',
        default       => 'Free',
    };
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
