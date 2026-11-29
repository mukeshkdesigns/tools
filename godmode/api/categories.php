<?php
/**
 * Categories API — CRUD operations for categories
 */
require_once __DIR__ . '/../config.php';
requireAdmin();

header('Content-Type: application/json');

$dataFile = realpath(__DIR__ . '/../../data') . '/categories.json';

function loadCategories($file) {
    return file_exists($file) ? json_decode(file_get_contents($file), true) : [];
}

function saveCategories($file, $data) {
    return file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    echo json_encode(['success' => true, 'data' => loadCategories($dataFile)]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? 'save';
    $categories = loadCategories($dataFile);

    if ($action === 'save') {
        $slug = $input['slug'] ?? '';
        if (empty($slug)) {
            echo json_encode(['success' => false, 'error' => 'Category slug is required (Received: ' . json_encode($slug) . ')']);
            exit;
        }
        // Merge with existing category data if it exists
        $existing = $categories[$slug] ?? [];
        $categories[$slug] = array_merge($existing, [
            'name'             => $input['name'] ?? ($existing['name'] ?? ''),
            'slug'             => $slug,
            'seo_title'        => $input['seo_title'] ?? ($existing['seo_title'] ?? ''),
            'subtitle'         => $input['subtitle'] ?? ($existing['subtitle'] ?? ''),
            'meta_description' => $input['meta_description'] ?? ($existing['meta_description'] ?? ''),
            'description'      => $input['description'] ?? ($existing['description'] ?? ''),
            'icon'             => $input['icon'] ?? ($existing['icon'] ?? ''),
        ]);

        if (saveCategories($dataFile, $categories) === false) {
            echo json_encode(['success' => false, 'error' => 'Failed to write categories database.']);
            exit;
        }
        echo json_encode(['success' => true, 'message' => 'Category saved']);
        exit;
    }

    if ($action === 'delete') {
        $slug = $input['slug'] ?? '';
        if (isset($categories[$slug])) {
            unset($categories[$slug]);
            saveCategories($dataFile, $categories);
            echo json_encode(['success' => true, 'message' => 'Category deleted']);
        } else {
            echo json_encode(['success' => false, 'error' => 'Category not found']);
        }
        exit;
    }
}

echo json_encode(['success' => false, 'error' => 'Invalid request']);
