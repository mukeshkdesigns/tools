<?php
/**
 * Mukesh K Designs Tools — Color Name API Proxy
 * Proxies requests to colornames.org to avoid CORS issues
 * 
 * Usage: /tools/api/color-name.php?hex=FF0000
 * Returns: {"hexCode":"ff0000","name":"Red"}
 */

// Set CORS headers for our own domain
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=86400'); // Cache for 24 hours

// Validate hex input
$hex = isset($_GET['hex']) ? $_GET['hex'] : '';
$hex = preg_replace('/[^0-9A-Fa-f]/', '', $hex); // Strip non-hex chars

if (strlen($hex) !== 6 && strlen($hex) !== 3) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid hex code. Provide 3 or 6 hex characters.']);
    exit;
}

// Expand 3-char hex to 6-char
if (strlen($hex) === 3) {
    $hex = $hex[0].$hex[0].$hex[1].$hex[1].$hex[2].$hex[2];
}

$hex = strtolower($hex);

// Fetch from colornames.org
$url = 'https://colornames.org/search/json/?hex=' . $hex;

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5); // 5 second timeout
curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
curl_setopt($ch, CURLOPT_USERAGENT, 'MKD-Tools/1.0');

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

if ($error || $httpCode !== 200) {
    // Fallback: return a basic response
    http_response_code(502);
    echo json_encode([
        'hexCode' => $hex,
        'name' => 'Unknown',
        'error' => 'Could not reach colornames.org',
        'source' => 'error'
    ]);
    exit;
}

// Forward the response
echo $response;
