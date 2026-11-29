<?php
/**
 * Mukesh K Designs Tools — Admin Login (Godmode)
 */
require_once __DIR__ . '/config.php';

// If already logged in, redirect to dashboard
if (isAdminLoggedIn()) {
    header('Location: dashboard');
    exit;
}

$error = '';
$shake = false;

// Handle login form submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($username === ADMIN_USERNAME && password_verify($password, ADMIN_PASSWORD_HASH)) {
        // Login success
        $_SESSION['admin_logged_in'] = true;
        $_SESSION['admin_last_activity'] = time();
        $_SESSION['admin_username'] = $username;
        header('Location: /tools/godmode/dashboard');
        exit;
    } else {
        $error = 'Invalid credentials. Access denied.';
        $shake = true;
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Login — Mukesh K Designs Tools</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    /* ---- Reset ---- */
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

    :root {
      --bg-deep: #070b14;
      --bg-card: rgba(15, 23, 42, 0.7);
      --accent: #6366f1;
      --accent-hover: #818cf8;
      --accent-glow: rgba(99, 102, 241, 0.4);
      --text-primary: #f1f5f9;
      --text-secondary: #94a3b8;
      --text-muted: #64748b;
      --border: rgba(99, 102, 241, 0.15);
      --error: #ef4444;
      --error-bg: rgba(239, 68, 68, 0.1);
      --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }

    html, body {
      height: 100%;
      font-family: var(--font-body);
      background: var(--bg-deep);
      color: var(--text-primary);
      -webkit-font-smoothing: antialiased;
      overflow: hidden;
    }

    /* ---- Animated Background ---- */
    .bg-scene {
      position: fixed;
      inset: 0;
      z-index: 0;
      overflow: hidden;
    }

    .bg-scene::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: 
        radial-gradient(ellipse 600px 600px at 20% 30%, rgba(99, 102, 241, 0.08) 0%, transparent 70%),
        radial-gradient(ellipse 500px 500px at 80% 70%, rgba(139, 92, 246, 0.06) 0%, transparent 70%),
        radial-gradient(ellipse 400px 400px at 50% 50%, rgba(59, 130, 246, 0.04) 0%, transparent 70%);
      animation: bgDrift 20s ease-in-out infinite alternate;
    }

    @keyframes bgDrift {
      0% { transform: translate(0, 0) rotate(0deg); }
      100% { transform: translate(-30px, -20px) rotate(3deg); }
    }

    /* Floating particles */
    .particle {
      position: absolute;
      border-radius: 50%;
      background: rgba(99, 102, 241, 0.15);
      animation: float linear infinite;
      pointer-events: none;
    }

    @keyframes float {
      0% { transform: translateY(100vh) scale(0); opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { transform: translateY(-10vh) scale(1); opacity: 0; }
    }

    /* Grid lines */
    .grid-lines {
      position: absolute;
      inset: 0;
      background-image: 
        linear-gradient(rgba(99, 102, 241, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(99, 102, 241, 0.03) 1px, transparent 1px);
      background-size: 60px 60px;
      mask-image: radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 80%);
    }

    /* ---- Login Container ---- */
    .login-wrapper {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 2rem;
    }

    .login-card {
      width: 100%;
      max-width: 420px;
      background: var(--bg-card);
      backdrop-filter: blur(24px) saturate(1.5);
      -webkit-backdrop-filter: blur(24px) saturate(1.5);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 3rem 2.5rem;
      box-shadow: 
        0 0 80px rgba(99, 102, 241, 0.06),
        0 25px 50px -12px rgba(0, 0, 0, 0.5);
      animation: cardEntry 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    @keyframes cardEntry {
      from {
        opacity: 0;
        transform: translateY(30px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .login-card.shake {
      animation: cardEntry 0.6s cubic-bezier(0.16, 1, 0.3, 1) both, shakeX 0.5s 0.1s ease-in-out;
    }

    @keyframes shakeX {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-12px); }
      40% { transform: translateX(10px); }
      60% { transform: translateX(-6px); }
      80% { transform: translateX(4px); }
    }

    /* ---- Logo ---- */
    .login-logo {
      text-align: center;
      margin-bottom: 2rem;
    }

    .login-logo-icon {
      width: 56px;
      height: 56px;
      margin: 0 auto 1rem;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.6rem;
      box-shadow: 0 0 30px var(--accent-glow);
      animation: logoPulse 3s ease-in-out infinite;
    }

    @keyframes logoPulse {
      0%, 100% { box-shadow: 0 0 20px rgba(99, 102, 241, 0.3); }
      50% { box-shadow: 0 0 40px rgba(99, 102, 241, 0.5); }
    }

    .login-logo h1 {
      font-size: 1.5rem;
      font-weight: 800;
      background: linear-gradient(135deg, #e2e8f0, #f8fafc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: -0.02em;
    }

    .login-logo p {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
      font-family: var(--font-mono);
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }

    /* ---- Form ---- */
    .login-form { margin-top: 0.5rem; }

    .form-field {
      margin-bottom: 1.25rem;
      position: relative;
    }

    .form-field label {
      display: block;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .input-wrapper {
      position: relative;
    }

    .input-wrapper .icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 1rem;
      opacity: 0.5;
      pointer-events: none;
      transition: opacity 0.2s;
    }

    .input-wrapper input {
      width: 100%;
      padding: 0.85rem 1rem 0.85rem 2.75rem;
      background: rgba(15, 23, 42, 0.6);
      border: 1.5px solid rgba(99, 102, 241, 0.12);
      border-radius: 10px;
      color: var(--text-primary);
      font-size: 0.95rem;
      font-family: var(--font-body);
      transition: all 0.25s ease;
      outline: none;
    }

    .input-wrapper input::placeholder {
      color: var(--text-muted);
    }

    .input-wrapper input:focus {
      border-color: var(--accent);
      background: rgba(15, 23, 42, 0.8);
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12), 0 0 20px rgba(99, 102, 241, 0.06);
    }

    .input-wrapper input:focus + .icon,
    .input-wrapper input:not(:placeholder-shown) + .icon {
      opacity: 1;
    }

    /* Password toggle */
    .toggle-password {
      position: absolute;
      right: 14px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 1rem;
      padding: 4px;
      transition: color 0.2s;
    }

    .toggle-password:hover { color: var(--accent-hover); }

    /* ---- Error Message ---- */
    .error-msg {
      background: var(--error-bg);
      border: 1px solid rgba(239, 68, 68, 0.2);
      color: #fca5a5;
      padding: 0.75rem 1rem;
      border-radius: 10px;
      font-size: 0.85rem;
      margin-bottom: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* ---- Submit Button ---- */
    .login-btn {
      width: 100%;
      padding: 0.9rem;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 0.95rem;
      font-weight: 700;
      font-family: var(--font-body);
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
      letter-spacing: 0.02em;
    }

    .login-btn::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(255,255,255,0.15), transparent);
      opacity: 0;
      transition: opacity 0.3s;
    }

    .login-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(99, 102, 241, 0.35), 0 0 40px rgba(99, 102, 241, 0.15);
    }

    .login-btn:hover::before { opacity: 1; }

    .login-btn:active {
      transform: translateY(0);
      box-shadow: 0 2px 10px rgba(99, 102, 241, 0.2);
    }

    /* ---- Footer ---- */
    .login-footer {
      text-align: center;
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(99, 102, 241, 0.08);
    }

    .login-footer a {
      color: var(--text-muted);
      font-size: 0.8rem;
      text-decoration: none;
      transition: color 0.2s;
    }

    .login-footer a:hover { color: var(--accent-hover); }

    /* ---- Responsive ---- */
    @media (max-width: 480px) {
      .login-card {
        padding: 2rem 1.5rem;
        border-radius: 16px;
      }
      .login-logo h1 { font-size: 1.3rem; }
    }
  </style>
</head>
<body>

  <!-- Animated Background -->
  <div class="bg-scene">
    <div class="grid-lines"></div>
  </div>

  <!-- Login -->
  <div class="login-wrapper">
    <div class="login-card<?php echo $shake ? ' shake' : ''; ?>" id="login-card">
      <div class="login-logo">
        <img src="../assets/logos/mkd-tools-logo.png" alt="Mukesh K Designs Tools Logo" style="width: 64px; height: 64px; object-fit: contain; margin-bottom: 24px; border-radius: var(--radius-md);">
        <h1>Mukesh K Designs Tools</h1>
        <p>Admin Console</p>
      </div>

      <?php if ($error): ?>
        <div class="error-msg">
          <span>⚠️</span>
          <span><?php echo htmlspecialchars($error); ?></span>
        </div>
      <?php endif; ?>

      <form class="login-form" method="POST" action="" autocomplete="off">
        <div class="form-field">
          <label for="username">Username</label>
          <div class="input-wrapper">
            <input 
              type="text" 
              id="username" 
              name="username" 
              placeholder="Enter username"
              value="<?php echo htmlspecialchars($_POST['username'] ?? ''); ?>"
              required 
              autofocus
            >
            <span class="icon">👤</span>
          </div>
        </div>

        <div class="form-field">
          <label for="password">Password</label>
          <div class="input-wrapper">
            <input 
              type="password" 
              id="password" 
              name="password" 
              placeholder="Enter password"
              required
            >
            <span class="icon">🔒</span>
            <button type="button" class="toggle-password" onclick="togglePassword()" id="toggle-btn" aria-label="Toggle password visibility">
              👁️
            </button>
          </div>
        </div>

        <button type="submit" class="login-btn" id="login-btn">
          Sign In →
        </button>
      </form>

      <div class="login-footer">
        <a href="/tools">← Back to Mukesh K Designs Tools</a>
      </div>
    </div>
  </div>

  <script>
    // Toggle password visibility
    function togglePassword() {
      const input = document.getElementById('password');
      const btn = document.getElementById('toggle-btn');
      if (input.type === 'password') {
        input.type = 'text';
        btn.textContent = '🙈';
      } else {
        input.type = 'password';
        btn.textContent = '👁️';
      }
    }

    // Generate floating particles
    (function createParticles() {
      const scene = document.querySelector('.bg-scene');
      for (let i = 0; i < 20; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 4 + 2;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = Math.random() * 100 + '%';
        p.style.animationDuration = (Math.random() * 15 + 10) + 's';
        p.style.animationDelay = (Math.random() * 10) + 's';
        scene.appendChild(p);
      }
    })();

    // Button loading state on submit
    document.querySelector('.login-form').addEventListener('submit', function() {
      const btn = document.getElementById('login-btn');
      btn.textContent = 'Authenticating...';
      btn.style.pointerEvents = 'none';
      btn.style.opacity = '0.7';
    });
  </script>
</body>
</html>
