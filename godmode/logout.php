<?php
/**
 * Mukesh K Designs Tools — Admin Logout
 */
require_once __DIR__ . '/config.php';

// Destroy session
session_unset();
session_destroy();

// Redirect to login
header('Location: /tools/godmode/index');
exit;
