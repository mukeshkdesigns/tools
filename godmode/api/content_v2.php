<?php
/**
 * Content API V2 — Robust version for saving SEO content and FAQs
 */
require_once __DIR__ . '/../config.php';
requireAdmin();

header('Content-Type: application/json');

$contentDir = realpath(__DIR__ . '/../../data') . '/content';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $slug = $_GET['slug'] ?? $_GET['id'] ?? '';
    if (empty($slug)) {
        echo json_encode(['success' => false, 'error' => 'ID/Slug is required']);
        exit;
    }
    $file = $contentDir . '/' . basename($slug) . '.json';
    if (file_exists($file)) {
        echo json_encode(['success' => true, 'data' => json_decode(file_get_contents($file), true)]);
    } else {
        echo json_encode(['success' => true, 'data' => ['meta' => [], 'page' => [], 'seoContent' => [], 'faqs' => []]]);
    }
    exit;
}

if ($method === 'POST') {
    $rawInput = file_get_contents('php://input');
    $input = json_decode($rawInput, true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        echo json_encode(['success' => false, 'error' => 'V2_JSON_ERROR: ' . json_last_error_msg()]);
        exit;
    }

    // Support both 'slug' and 'id' keys
    $slug = $input['slug'] ?? $input['id'] ?? '';
    
    if (empty($slug)) {
        echo json_encode(['success' => false, 'error' => 'V2_SLUG_MISSING_ERROR']);
        exit;
    }

    $file = $contentDir . '/' . basename($slug) . '.json';
    
    // Load existing data for merging
    $existing = [];
    if (file_exists($file)) {
        $existing = json_decode(file_get_contents($file), true) ?: [];
    }

    // Merge incoming data with existing data
    $data = $existing;
    
    // Update 'meta' block
    if (!isset($data['meta'])) $data['meta'] = [];
    $inputMeta = $input['meta'] ?? [];
    foreach ($inputMeta as $key => $val) {
        $data['meta'][$key] = $val;
    }

    // Update 'page' block
    if (!isset($data['page'])) $data['page'] = [];
    $inputPage = $input['page'] ?? [];
    foreach ($inputPage as $key => $val) {
        $data['page'][$key] = $val;
    }

    // Update arrays (these are entirely replaced by the form usually)
    if (isset($input['seoContent'])) $data['seoContent'] = $input['seoContent'];
    if (isset($input['faqs'])) $data['faqs'] = $input['faqs'];

    // Backup before save
    $backupDir = $contentDir . '/backups';
    if (!is_dir($backupDir)) mkdir($backupDir, 0755, true);
    if (file_exists($file)) {
        copy($file, $backupDir . '/' . basename($slug) . '_' . date('Ymd_His') . '.json');
    }

    if (file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) === false) {
        echo json_encode(['success' => false, 'error' => 'V2_WRITE_ERROR: Could not save file']);
        exit;
    }

    echo json_encode(['success' => true, 'message' => 'V2 Content saved successfully']);
    exit;
}

echo json_encode(['success' => false, 'error' => 'Invalid request']);
