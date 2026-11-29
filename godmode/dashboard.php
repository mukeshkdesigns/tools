<?php
/**
 * Mukesh K Designs Tools — Admin Dashboard (Godmode)
 */
require_once __DIR__ . '/config.php';
requireAdmin();
require_once __DIR__ . '/../data/tools_registry.php';

// Dynamic stats
$totalTools = count(array_filter($tools, fn($t) => $t['status'] === 'live'));
$totalCategories = count($categories);
$totalComingSoon = count(array_filter($tools, fn($t) => $t['status'] === 'soon'));

$dataDir = realpath(__DIR__ . '/../data');
$colorNamesFile = $dataDir . '/color-names.json';
$colorNames = file_exists($colorNamesFile) ? json_decode(file_get_contents($colorNamesFile), true) : [];
$totalColors = is_array($colorNames) ? count($colorNames) : 0;
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dashboard — Mukesh K Designs Tools Admin</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

    :root {
      --bg: #0a0f1a;
      --bg-card: #111827;
      --bg-card-hover: #1a2234;
      --accent: #6366f1;
      --accent-hover: #818cf8;
      --accent-gradient: linear-gradient(135deg, #6366f1, #8b5cf6);
      --accent-glow: rgba(99, 102, 241, 0.35);
      --text-primary: #f1f5f9;
      --text-secondary: #94a3b8;
      --text-muted: #64748b;
      --border: rgba(99, 102, 241, 0.1);
      --success: #10b981;
      --warning: #f59e0b;
      --error: #ef4444;
      --info: #3b82f6;
      --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }

    html, body {
      height: 100%;
      font-family: var(--font-body);
      background: var(--bg);
      color: var(--text-primary);
      -webkit-font-smoothing: antialiased;
    }

    /* ---- Top Bar ---- */
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 2rem;
      background: rgba(17, 24, 39, 0.8);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .topbar-brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .topbar-brand-icon {
      width: 36px;
      height: 36px;
      background: var(--accent-gradient);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
    }

    .topbar-brand h1 {
      font-size: 1.1rem;
      font-weight: 700;
    }

    .topbar-brand span {
      font-size: 0.7rem;
      color: var(--text-muted);
      font-family: var(--font-mono);
      background: rgba(99, 102, 241, 0.1);
      padding: 2px 8px;
      border-radius: 4px;
      margin-left: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .topbar-user {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: var(--text-secondary);
    }

    .topbar-user .avatar {
      width: 32px;
      height: 32px;
      background: var(--accent-gradient);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: 700;
      color: white;
    }

    .btn-logout {
      padding: 0.45rem 1rem;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: 8px;
      color: #fca5a5;
      font-size: 0.8rem;
      font-weight: 600;
      font-family: var(--font-body);
      cursor: pointer;
      transition: all 0.2s;
      text-decoration: none;
    }

    .btn-logout:hover {
      background: rgba(239, 68, 68, 0.2);
      border-color: rgba(239, 68, 68, 0.4);
      color: #fecaca;
    }

    /* ---- Main Content ---- */
    .dashboard {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .dashboard-header {
      margin-bottom: 2rem;
    }

    .dashboard-header h2 {
      font-size: 1.75rem;
      font-weight: 800;
      background: linear-gradient(135deg, #e2e8f0, #f8fafc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .dashboard-header p {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin-top: 0.25rem;
    }

    /* ---- Stats Grid ---- */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 1.5rem;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
      text-decoration: none;
      color: inherit;
      display: block;
    }

    .stat-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      border-radius: 14px 14px 0 0;
    }

    .stat-card:nth-child(1)::before { background: var(--accent-gradient); }
    .stat-card:nth-child(2)::before { background: linear-gradient(135deg, #10b981, #34d399); }
    .stat-card:nth-child(3)::before { background: linear-gradient(135deg, #f59e0b, #fbbf24); }
    .stat-card:nth-child(4)::before { background: linear-gradient(135deg, #3b82f6, #60a5fa); }

    .stat-card:hover {
      border-color: rgba(99, 102, 241, 0.25);
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
    }

    .stat-card-icon {
      font-size: 1.75rem;
      margin-bottom: 0.75rem;
    }

    .stat-card-value {
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--text-primary);
      font-family: var(--font-mono);
    }

    .stat-card-label {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      font-weight: 600;
    }

    /* ---- Quick Actions ---- */
    .section-title {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2rem;
    }

    .action-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 1.5rem;
      cursor: pointer;
      transition: all 0.3s ease;
      text-decoration: none;
      color: inherit;
      display: flex;
      align-items: flex-start;
      gap: 1rem;
    }

    .action-card:hover {
      border-color: var(--accent);
      background: var(--bg-card-hover);
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3), 0 0 20px rgba(99, 102, 241, 0.08);
    }

    .action-card-icon {
      width: 48px;
      height: 48px;
      background: rgba(99, 102, 241, 0.1);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.3rem;
      flex-shrink: 0;
    }

    .action-card-content h3 {
      font-size: 0.95rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }

    .action-card-content p {
      font-size: 0.8rem;
      color: var(--text-muted);
      line-height: 1.5;
    }

    .action-badge {
      font-size: 0.65rem;
      padding: 2px 8px;
      border-radius: 999px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .action-badge.soon {
      background: rgba(245, 158, 11, 0.1);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.2);
    }

    .action-badge.live {
      background: rgba(16, 185, 129, 0.1);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.2);
    }

    /* ---- Tools List ---- */
    .cat-row { display: flex; align-items: center; justify-content: space-between; background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; transition: all 0.2s; }
    .cat-row:hover { border-color: rgba(99,102,241,0.25); }
    .cat-info { display: flex; align-items: center; gap: 0.75rem; flex: 1; min-width: 0; }
    .cat-details h3 { font-size: 0.95rem; font-weight: 700; display: flex; align-items: center; gap: 0.5rem; }
    .cat-details p { font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; }
    .cat-meta { display: flex; align-items: center; gap: 0.75rem; flex-shrink: 0; }
    .slug { font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted); background: rgba(99,102,241,0.08); padding: 2px 8px; border-radius: 4px; }
    .badge { font-size: 0.65rem; padding: 2px 8px; border-radius: 999px; font-weight: 600; text-transform: uppercase; }
    .badge.live { background: rgba(16,185,129,0.1); color: #34d399; border: 1px solid rgba(16,185,129,0.2); }
    .badge.soon { background: rgba(245,158,11,0.1); color: #fbbf24; border: 1px solid rgba(245,158,11,0.2); }
    
    .btn-icon { width: 34px; height: 34px; border: 1px solid var(--border); background: transparent; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; color: var(--text-muted); font-size: 0.9rem; text-decoration: none; }
    .btn-icon:hover { border-color: var(--accent); color: var(--accent-hover); background: rgba(99,102,241,0.08); }
    .btn-icon.danger:hover { border-color: var(--error); color: #fca5a5; background: rgba(239,68,68,0.08); }
    
    .empty-state { text-align: center; color: var(--text-muted); padding: 4rem 2rem; }
    .empty-state p { margin-top: 0.5rem; font-size: 0.9rem; }
    
    .toast { position: fixed; bottom: 2rem; right: 2rem; padding: 1rem 1.5rem; background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; color: white; font-size: 0.9rem; box-shadow: 0 10px 25px rgba(0,0,0,0.5); transform: translateY(100px); opacity: 0; transition: all 0.3s ease; z-index: 1000; }
    .toast.show { transform: translateY(0); opacity: 1; }
    .toast.success { border-color: var(--success); }
    .toast.error { border-color: var(--error); }

    /* ---- Session Info ---- */
    .session-info {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 1.5rem;
      margin-top: 2rem;
    }

    .session-info h3 {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--text-secondary);
      margin-bottom: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .session-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem 0;
      border-bottom: 1px solid rgba(99, 102, 241, 0.05);
      font-size: 0.85rem;
    }

    .session-row:last-child { border-bottom: none; }

    .session-row .label { color: var(--text-muted); }
    .session-row .value {
      color: var(--text-secondary);
      font-family: var(--font-mono);
      font-size: 0.8rem;
    }

    /* ---- Responsive ---- */
    @media (max-width: 768px) {
      .dashboard { padding: 1rem; }
      .topbar { padding: 0.75rem 1rem; }
      .dashboard-header h2 { font-size: 1.4rem; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .actions-grid { grid-template-columns: 1fr; }
    }

    @media (max-width: 480px) {
      .stats-grid { grid-template-columns: 1fr; }
      .topbar-brand span { display: none; }
    }

    /* Entry animation */
    .animate-in {
      animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body>

  <!-- Top Bar -->
  <div class="topbar">
    <div class="topbar-brand">
      <img src="../assets/logos/mkd-tools-logo.png" alt="Mukesh K Designs Tools Logo" style="width: 32px; height: 32px; object-fit: contain; margin-right: 0.5rem; border-radius: var(--radius-sm);">
      <h1>Mukesh K Designs Tools</h1>
      <span>Admin</span>
    </div>
    <div class="topbar-actions">
      <div class="topbar-user">
        <div class="avatar">MK</div>
        <span><?php echo htmlspecialchars($_SESSION['admin_username'] ?? 'Admin'); ?></span>
      </div>
      <a href="logout" class="btn-logout">Sign Out</a>
    </div>
  </div>

  <!-- Dashboard -->
  <div class="dashboard">
    <div class="dashboard-header animate-in">
      <h2>Welcome back 👋</h2>
      <p>Manage your tools, content, and SEO settings from here.</p>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <a href="tools/index" class="stat-card animate-in" style="animation-delay: 0.05s;">
        <div class="stat-card-icon">🔧</div>
        <div class="stat-card-value"><?= $totalTools ?></div>
        <div class="stat-card-label">Live Tools</div>
      </a>
      <a href="categories/index" class="stat-card animate-in" style="animation-delay: 0.1s;">
        <div class="stat-card-icon">📂</div>
        <div class="stat-card-value"><?= $totalCategories ?></div>
        <div class="stat-card-label">Categories</div>
      </a>
      <div class="stat-card animate-in" style="animation-delay: 0.15s;">
        <div class="stat-card-icon">🎨</div>
        <div class="stat-card-value"><?= number_format($totalColors) ?></div>
        <div class="stat-card-label">Color Names</div>
      </div>
      <div class="stat-card animate-in" style="animation-delay: 0.2s;">
        <div class="stat-card-icon">⏳</div>
        <div class="stat-card-value"><?= $totalComingSoon ?></div>
        <div class="stat-card-label">Coming Soon</div>
      </div>
    </div>

    <!-- Manage Tools List -->
    <div class="section-header animate-in" style="animation-delay: 0.25s; display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
      <h3 class="section-title" style="margin-bottom: 0;">⚡ Manage Tools</h3>
      <a href="tools/add" class="btn btn-primary" style="background: var(--accent); color: white; padding: 0.5rem 1rem; border-radius: 8px; text-decoration: none; font-size: 0.85rem; font-weight: 600;">+ Add Tools</a>
    </div>
    <div class="container animate-in" id="list" style="animation-delay: 0.3s;"></div>
    
    <div style="text-align: center; margin-top: 1rem;" class="animate-in" style="animation-delay: 0.35s;">
      <a href="tools/index" class="btn btn-secondary" style="background: transparent; border: 1px solid var(--border); color: var(--text-secondary); padding: 0.5rem 1.25rem; border-radius: 8px; text-decoration: none; font-size: 0.85rem; font-weight: 600; display: inline-block;">View All Tools →</a>
    </div>

    <div class="toast" id="toast"></div>

    <!-- Session Info -->
    <div class="session-info animate-in" style="animation-delay: 0.5s;">
      <h3>🔐 Session Info</h3>
      <div class="session-row">
        <span class="label">Logged in as</span>
        <span class="value"><?php echo htmlspecialchars($_SESSION['admin_username'] ?? 'admin'); ?></span>
      </div>
      <div class="session-row">
        <span class="label">Session started</span>
        <span class="value"><?php echo date('d M Y, h:i A', $_SESSION['admin_last_activity'] ?? time()); ?></span>
      </div>
      <div class="session-row">
        <span class="label">Session timeout</span>
        <span class="value">30 minutes</span>
      </div>
      <div class="session-row">
        <span class="label">Server</span>
        <span class="value"><?php echo $_SERVER['SERVER_NAME'] ?? 'localhost'; ?></span>
      </div>
    </div>
  </div>

  <script>
    const categoriesData = <?= json_encode($categories) ?>;

    async function load() {
      const res = await fetch('api/tools.php');
      const json = await res.json();
      let tools = (json.data || []).reverse();
      
      // Limit to latest 5 tools on dashboard
      tools = tools.slice(0, 5);

      const el = document.getElementById('list');

      if (tools.length === 0) {
        el.innerHTML = '<div class="empty-state"><p style="font-size:2rem;">🔧</p><p>No tools yet.</p></div>';
        return;
      }

      el.innerHTML = tools.map((tool, idx) => {
        const catName = categoriesData[tool.category]?.name || tool.category;
        return `
          <div class="cat-row">
            <div class="cat-info">
              <div class="cat-details">
                <h3>${esc(tool.name || 'Untitled')} <span class="badge ${tool.status}">${tool.status}</span></h3>
                <p>${esc(tool.description || '')}</p>
              </div>
            </div>
            <div class="cat-meta">
              <span class="slug" title="Category">${esc(catName)}</span>
              <span class="slug">${esc(tool.url || tool.id)}</span>
              <a href="tools/edit?id=${tool.id}" class="btn-icon" title="Edit">✏️</a>
              <button class="btn-icon danger" onclick="del('${tool.id}','${esc(tool.name)}')" title="Delete">🗑️</button>
            </div>
          </div>`;
      }).join('');
    }

    function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

    async function del(id, name) {
      if (!confirm(`Delete tool "${name}"? This will also remove its content.`)) return;
      const res = await fetch('api/tools.php', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({action:'delete',id}) });
      const json = await res.json();
      showToast(json.success ? 'Deleted' : json.error, json.success ? 'success' : 'error');
      if (json.success) load();
    }

    function showToast(msg, type) { const t = document.getElementById('toast'); t.textContent = msg; t.className = `toast ${type} show`; setTimeout(() => t.classList.remove('show'), 3000); }
    load();
  </script>
</body>
</html>
