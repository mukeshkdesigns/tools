<?php
/**
 * router.php
 * This script handles requests for tools and static pages that have been moved to the /modules/ directory.
 * It prevents 404 errors by mapping clean URLs (e.g., /tools/color-name-generator) to their actual internal paths.
 */

require_once __DIR__ . '/data/tools_registry.php';

// Get the requested ID from the URL (provided by .htaccess)
$id = $_GET['id'] ?? '';

if (empty($id)) {
    // If no ID, fallback to index
    include __DIR__ . '/index.php';
    exit;
}

// 0. Check if it's the Curated Directory Hub or Detail Page
if ($id === 'directory') {
    $directorySlug = $_GET['item'] ?? '';
    if (!empty($directorySlug)) {
        include __DIR__ . '/modules/directory/detail.php';
    } else {
        include __DIR__ . '/modules/directory/index.php';
    }
    exit;
}

// 1. Check if it's a Static/Policy Page
$staticPages = ['about-us', 'contact-us', 'privacy-policy', 'terms-of-service'];
if (in_array($id, $staticPages)) {
    $filePath = __DIR__ . "/modules/pages/{$id}.php";
    if (file_exists($filePath)) {
        include $filePath;
        exit;
    }
}

// 2. Check if it's a Tool
$toolFound = false;
$toolCategory = '';

foreach ($tools as $t) {
    if ($t['id'] === $id || $t['url'] === $id) {
        $toolFound = true;
        $toolCategory = $t['category'];
        break;
    }
}

if ($toolFound) {
    $filePath = __DIR__ . "/modules/{$toolCategory}/{$id}.php";
    if (file_exists($filePath)) {
        include $filePath;
        exit;
    }
}

// 3. Check if it's a Category Page
if (array_key_exists($id, $categories)) {
    // Include category.php and let it handle the category rendering
    include __DIR__ . '/category.php';
    exit;
}

// 4. If nothing matched, send a 404
http_response_code(404);
echo "404 Not Found - The requested tool or page does not exist.";
exit;
