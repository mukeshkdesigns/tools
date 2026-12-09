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
 * Enrich any external directory tool's content dynamically using registry metadata
 * so new or minimal directory entries automatically get full comparison tables,
 * pricing/platform specs, internal links, and synced FAQ schema without duplicating HTML/JSON.
 */
function enrichDirectoryToolContent(
    array $dirItem,
    array $content,
    array $allDirTools,
    array $categories,
    array $builtinTools
): array {
    $name = $dirItem['name'] ?? 'This tool';
    $slug = $dirItem['id'] ?? '';
    $catSlug = $dirItem['category'] ?? '';
    $subSlug = $dirItem['subcategory'] ?? '';
    $catName = $categories[$catSlug]['name'] ?? 'Design Tools';
    $pricingLabel = formatPricingLabel($dirItem['pricing'] ?? 'free');
    $pricingLower = strtolower($pricingLabel);
    $tagline = trim((string)($dirItem['tagline'] ?? ''));
    $platforms = !empty($dirItem['platforms']) && is_array($dirItem['platforms']) ? $dirItem['platforms'] : ['Web'];
    $platformStr = implode(', ', $platforms);
    $tags = !empty($dirItem['tags']) && is_array($dirItem['tags']) ? $dirItem['tags'] : [];
    $domain = getDomainFromUrl((string)($dirItem['website_url'] ?? ''));

    // 1. Default SEO meta tags when missing
    $content['meta'] = is_array($content['meta'] ?? null) ? $content['meta'] : [];
    if (empty($content['meta']['title'])) {
        $content['meta']['title'] = "{$name} Review — Pricing, Features & Alternatives | Mukesh K Designs Tools";
    }
    if (empty($content['meta']['description'])) {
        $descBase = $tagline !== '' ? rtrim($tagline, '.') . '.' : "{$name} tool review and alternatives.";
        $content['meta']['description'] = mb_substr("{$name}: {$descBase} Pricing ({$pricingLabel}), platforms ({$platformStr}), and alternatives.", 0, 158);
    }

    // 2. Collect real sibling tools in same category (preferring same subcategory first)
    $peersSameSub = [];
    $peersSameCat = [];
    foreach ($allDirTools as $peer) {
        if (($peer['status'] ?? '') !== 'live' || ($peer['id'] ?? '') === $slug) continue;
        if (($peer['category'] ?? '') === $catSlug) {
            if (($peer['subcategory'] ?? '') === $subSlug) {
                $peersSameSub[] = $peer;
            } else {
                $peersSameCat[] = $peer;
            }
        }
    }
    $alternatives = array_slice(array_merge($peersSameSub, $peersSameCat), 0, 4);

    // Resolve related built-in free tools on this site
    $linkedBuiltins = [];
    foreach (($dirItem['related_builtin'] ?? []) as $btSlug) {
        foreach ($builtinTools as $bt) {
            if (($bt['id'] ?? '') === $btSlug && ($bt['status'] ?? '') === 'live') {
                $linkedBuiltins[] = $bt;
                break;
            }
        }
    }

    // 3. Merge custom seoContent with auto-generated structured SEO sections (skip duplicates)
    $seoSections = is_array($content['seoContent'] ?? null) ? $content['seoContent'] : [];
    $headingBlob = strtolower(implode(' | ', array_map(fn($s) => (string)($s['heading'] ?? ''), $seoSections)));

    if (empty($seoSections)) {
        $creatorName = trim((string)($dirItem['creator'] ?? ''));
        $creatorClause = ($creatorName !== '' && strcasecmp($creatorName, $name) !== 0)
            ? " developed by {$creatorName}"
            : '';
        $domainClause = $domain !== '' ? " Available at <strong>{$domain}</strong>," : '';
        $seoSections[] = [
            'heading' => "What Is {$name}?",
            'paragraphs' => [
                "<strong>{$name}</strong> is a {$pricingLower} {$catName} solution{$creatorClause}. " . htmlspecialchars($tagline),
                "{$domainClause} {$name} runs on <strong>" . htmlspecialchars($platformStr) . "</strong>" . (!empty($tags) ? ' and focuses on ' . htmlspecialchars(implode(', ', $tags)) : '') . '.'
            ]
        ];
    }

    if (!preg_match('/pricing|platform|spec|plan/', $headingBlob)) {
        $specItems = [];
        $pricingSummary = !empty($content['pricingNote'])
            ? htmlspecialchars($content['pricingNote'])
            : htmlspecialchars("{$name} follows a {$pricingLabel} pricing model.");
        $specItems[] = "<li><strong>Pricing Model:</strong> {$pricingSummary}</li>";
        $specItems[] = '<li><strong>Supported Platforms:</strong> ' . htmlspecialchars($platformStr) . '</li>';
        $specItems[] = '<li><strong>Category:</strong> <a href="/tools/' . htmlspecialchars($catSlug) . '">' . htmlspecialchars($catName) . '</a></li>';
        if (!empty($tags)) {
            $specItems[] = '<li><strong>Core Focus:</strong> ' . htmlspecialchars(implode(', ', $tags)) . '</li>';
        }
        $seoSections[] = [
            'heading' => "{$name} Pricing & Compatibility Summary",
            'paragraphs' => ['<ul>' . implode('', $specItems) . '</ul>']
        ];
    }

    if ((!empty($alternatives) || !empty($linkedBuiltins)) && !preg_match('/alternative|compar|similar|vs\b/', $headingBlob)) {
        $rowsHtml = '';
        foreach ($linkedBuiltins as $bt) {
            $btUrl = strpos($bt['url'], '/') === 0 ? $bt['url'] : '/tools/' . ltrim($bt['url'], '/');
            $rowsHtml .= '<tr><td><a href="' . htmlspecialchars($btUrl) . '">' . htmlspecialchars($bt['name']) . '</a> (Built-in)</td>'
                . '<td>Free (Browser)</td>'
                . '<td>Web</td>'
                . '<td>' . htmlspecialchars($bt['description'] ?? '') . '</td></tr>';
        }
        foreach ($alternatives as $alt) {
            $altPricing = formatPricingLabel($alt['pricing'] ?? 'free');
            $altPlats = !empty($alt['platforms']) ? implode(', ', array_slice($alt['platforms'], 0, 3)) : 'Web';
            $rowsHtml .= '<tr><td><a href="/tools/' . htmlspecialchars($alt['id']) . '">' . htmlspecialchars($alt['name']) . '</a></td>'
                . '<td>' . htmlspecialchars($altPricing) . '</td>'
                . '<td>' . htmlspecialchars($altPlats) . '</td>'
                . '<td>' . htmlspecialchars($alt['tagline'] ?? '') . '</td></tr>';
        }
        $tableHtml = '<table><thead><tr><th>Tool</th><th>Pricing</th><th>Platforms</th><th>Best For</th></tr></thead><tbody>' . $rowsHtml . '</tbody></table>';
        $seoSections[] = [
            'heading' => "Best {$name} Alternatives",
            'paragraphs' => [
                "Looking for tools similar to {$name} in <a href=\"/tools/" . htmlspecialchars($catSlug) . '">' . htmlspecialchars($catName) . '</a>? Compare pricing and platforms below:',
                $tableHtml
            ]
        ];
    }

    $content['seoContent'] = $seoSections;

    // 4. Merge custom FAQs with missing data-backed FAQs (auto-synced to FAQPage schema)
    $faqs = is_array($content['faqs'] ?? null) ? $content['faqs'] : [];
    $faqText = strtolower(implode(' | ', array_map(fn($f) => (string)($f['question'] ?? ($f['q'] ?? '')), $faqs)));

    if (!preg_match('/free|price|pricing|cost|paid/', $faqText)) {
        $ans = !empty($content['pricingNote'])
            ? htmlspecialchars($content['pricingNote'])
            : htmlspecialchars("{$name} is listed as {$pricingLabel}. Check its official site for the latest plan details.");
        $faqs[] = [
            'question' => "Is {$name} free or paid?",
            'answer' => "<p>{$ans}</p>"
        ];
    }

    if (!preg_match('/platform|mac|windows|browser|web|os|device/', $faqText)) {
        $faqs[] = [
            'question' => "What platforms does {$name} support?",
            'answer' => '<p>' . htmlspecialchars("{$name} supports {$platformStr}.") . '</p>'
        ];
    }

    if ((!empty($alternatives) || !empty($linkedBuiltins)) && !preg_match('/alternative|similar|instead|replace/', $faqText)) {
        $altNames = array_map(fn($a) => $a['name'], array_slice($alternatives, 0, 3));
        if (!empty($linkedBuiltins)) {
            array_unshift($altNames, $linkedBuiltins[0]['name']);
        }
        $altListStr = implode(', ', $altNames);
        $faqs[] = [
            'question' => "What are the best alternatives to {$name}?",
            'answer' => '<p>' . htmlspecialchars("Popular alternatives in {$catName} include {$altListStr}.") . '</p>'
        ];
    }

    $content['faqs'] = $faqs;
    return $content;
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
