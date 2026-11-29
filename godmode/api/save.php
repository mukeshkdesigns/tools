<?php
/**
 * Mukesh K Designs Tools — Godmode Save API
 * Receives form data and writes updated JSON content
 */
require_once __DIR__ . '/../config.php';
requireAdmin();

// Base data directory
$dataDir = realpath(__DIR__ . '/../../data') . '/';

$toolSlug = preg_replace('/[^a-z0-9\-]/', '', $_POST['tool'] ?? '');
if (empty($toolSlug)) {
    die('No tool specified.');
}

$filePath = $dataDir . 'content/' . $toolSlug . '.json';
if (!file_exists($filePath)) {
    die('Content file not found.');
}

// Load existing content
$content = json_decode(file_get_contents($filePath), true);
if (!$content) {
    die('Failed to parse content file.');
}

// ---- Update Meta ----
$content['meta']['title'] = $_POST['meta_title'] ?? $content['meta']['title'];
$content['meta']['description'] = $_POST['meta_description'] ?? $content['meta']['description'];
$content['meta']['keywords'] = $_POST['meta_keywords'] ?? $content['meta']['keywords'];
$content['meta']['canonical'] = $_POST['meta_canonical'] ?? $content['meta']['canonical'];

// ---- Update Page Header ----
$content['page']['heading'] = $_POST['page_heading'] ?? $content['page']['heading'];
$content['page']['tagline'] = $_POST['page_tagline'] ?? $content['page']['tagline'];

// ---- Update FAQs ----
$questions = $_POST['faq_question'] ?? [];
$answers = $_POST['faq_answer'] ?? [];
$faqs = [];
for ($i = 0; $i < count($questions); $i++) {
    $q = trim($questions[$i] ?? '');
    $a = trim($answers[$i] ?? '');
    if (!empty($q)) {
        $faqs[] = [
            'question' => $q,
            'answer' => $a
        ];
    }
}
$content['faqs'] = $faqs;

// ---- Update SEO Content Sections ----
// We preserve existing sections but update their content from the form
$headings = $_POST['seo_heading'] ?? [];
$seoSections = [];
for ($i = 0; $i < count($headings); $i++) {
    $section = [
        'heading' => trim($headings[$i])
    ];
    
    // Get paragraphs for this section
    $paras = $_POST['seo_para_' . $i] ?? [];
    if (!empty($paras)) {
        $section['paragraphs'] = array_map('trim', $paras);
    }
    
    // Get list items for this section
    $items = $_POST['seo_items_' . $i] ?? [];
    if (!empty($items)) {
        $listType = $_POST['seo_list_type_' . $i] ?? 'unordered-list';
        $section['type'] = $listType;
        $section['items'] = array_map('trim', $items);
        
        // If this section also had paragraphs from original, keep introductory text
        if (!empty($content['seoContent'][$i]['paragraphs']) && empty($paras)) {
            $section['paragraphs'] = $content['seoContent'][$i]['paragraphs'];
        }
    }
    
    if (!empty($section['heading'])) {
        $seoSections[] = $section;
    }
}
if (!empty($seoSections)) {
    $content['seoContent'] = $seoSections;
}

// ---- Update Color Facts ----
$colorFamilies = array_keys($content['colorFacts'] ?? []);
foreach ($colorFamilies as $family) {
    $psych = $_POST['fact_psychology_' . $family] ?? null;
    $hist = $_POST['fact_history_' . $family] ?? null;
    $design = $_POST['fact_inDesign_' . $family] ?? null;
    $fun = $_POST['fact_fun_' . $family] ?? null;
    
    if ($psych !== null) $content['colorFacts'][$family]['psychology'] = trim($psych);
    if ($hist !== null) $content['colorFacts'][$family]['history'] = trim($hist);
    if ($design !== null) $content['colorFacts'][$family]['inDesign'] = trim($design);
    if ($fun !== null) {
        $content['colorFacts'][$family]['funFacts'] = array_values(array_filter(array_map('trim', $fun)));
    }
}

// ---- Save ----
$json = json_encode($content, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

// Create backup first
$backupDir = $dataDir . 'content/backups/';
if (!is_dir($backupDir)) {
    mkdir($backupDir, 0755, true);
}
copy($filePath, $backupDir . $toolSlug . '_' . date('Y-m-d_His') . '.json');

// Write new content
if (file_put_contents($filePath, $json) === false) {
    die('Failed to write content file. Check directory permissions.');
}

// Redirect back with success
header('Location: /tools/godmode/dashboard?tool=' . urlencode($toolSlug) . '&saved=1');
exit;
