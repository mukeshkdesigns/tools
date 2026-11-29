<?php
/**
 * Tools API — CRUD operations for tools
 */
require_once __DIR__ . '/../config.php';
requireAdmin();

header('Content-Type: application/json');

$dataFile = realpath(__DIR__ . '/../../data') . '/tools.json';

function loadTools($file) {
    return file_exists($file) ? json_decode(file_get_contents($file), true) : [];
}

function saveTools($file, $data) {
    return file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    echo json_encode(['success' => true, 'data' => loadTools($dataFile)]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? 'save';
    $tools = loadTools($dataFile);

    if ($action === 'save') {
        $id = $input['id'] ?? '';
        if (empty($id)) {
            echo json_encode(['success' => false, 'error' => 'Tool ID is required']);
            exit;
        }

        $toolData = [
            'id'          => $id,
            'name'        => $input['name'] ?? '',
            'description' => $input['description'] ?? '',
            'category'    => $input['category'] ?? '',
            'url'         => $input['url'] ?? '#',
            'status'      => $input['status'] ?? 'soon',
            'added_date'  => $input['added_date'] ?? null,
        ];

        // Find and update existing, or add new
        $found = false;
        foreach ($tools as $i => $t) {
            if ($t['id'] === $id) {
                $tools[$i] = $toolData;
                $found = true;
                break;
            }
        }
        if (!$found) {
            $tools[] = $toolData;
        }

        if (saveTools($dataFile, $tools) === false) {
            echo json_encode(['success' => false, 'error' => 'Failed to write tools database. Check permissions.']);
            exit;
        }
        echo json_encode(['success' => true, 'message' => 'Tool saved']);
        exit;
    }

    if ($action === 'delete') {
        $id = $input['id'] ?? '';
        $tools = array_values(array_filter($tools, fn($t) => $t['id'] !== $id));
        saveTools($dataFile, $tools);
        echo json_encode(['success' => true, 'message' => 'Tool deleted']);
        exit;
    }
}

echo json_encode(['success' => false, 'error' => 'Invalid request']);
