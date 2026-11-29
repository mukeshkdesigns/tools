<?php
/**
 * Content API — Save SEO content and FAQs for a tool
 */
require_once __DIR__ . '/../config.php';
requireAdmin();

header('Content-Type: application/json');

$contentDir = realpath(__DIR__ . '/../../data') . '/content';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $slug = $_GET['slug'] ?? '';
    if (empty($slug)) {
        echo json_encode(['success' => false, 'error' => 'Slug is required']);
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
        echo json_encode(['success' => false, 'error' => 'Invalid JSON input: ' . json_last_error_msg()]);
        exit;
    }


    // Robust Identification
    $slug = $input['slug'] ?? $input['id'] ?? '';
    
    if (empty($slug)) {
        echo json_encode(['success' => false, 'error' => 'API_CONTENT_ERROR: Slug missing (Received keys: ' . implode(',', array_keys($input)) . ')']);
        exit;
    }

    $file = $contentDir . '/' . basename($slug) . '.json';
    
    $data = [
        'meta'       => $input['meta'] ?? [],
        'page'       => $input['page'] ?? [],
        'seoContent' => $input['seoContent'] ?? [],
        'faqs'       => $input['faqs'] ?? [],
    ];

    // Preserve colorFacts if they exist
    if (file_exists($file)) {
        $rawExisting = file_get_contents($file);
        $existing = json_decode($rawExisting, true);
        if (is_array($existing) && isset($existing['colorFacts'])) {
            $data['colorFacts'] = $existing['colorFacts'];
        }
    }

    file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    echo json_encode(['success' => true, 'message' => 'Content saved']);
    exit;
}

echo json_encode(['success' => false, 'error' => 'Invalid request']);
