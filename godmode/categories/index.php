<?php
require_once __DIR__ . '/../config.php';
requireAdmin();
require_once __DIR__ . '/../../data/tools_registry.php';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Categories — Mukesh K Designs Tools Admin</title>
  <meta name="robots" content="noindex, nofollow">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    :root { --bg: #0a0f1a; --bg-card: #111827; --accent: #6366f1; --accent-hover: #818cf8; --accent-gradient: linear-gradient(135deg, #6366f1, #8b5cf6); --text-primary: #f1f5f9; --text-secondary: #94a3b8; --text-muted: #64748b; --border: rgba(99,102,241,0.1); --success: #10b981; --error: #ef4444; --font-body: 'Inter', sans-serif; --font-mono: 'JetBrains Mono', monospace; }
    html, body { min-height: 100%; font-family: var(--font-body); background: var(--bg); color: var(--text-primary); -webkit-font-smoothing: antialiased; }

    .topbar { display: flex; align-items: center; justify-content: space-between; padding: 1rem 2rem; background: rgba(17,24,39,0.8); backdrop-filter: blur(16px); border-bottom: 1px solid var(--border); position: sticky; top: 0; z-index: 100; }
    .topbar-left { display: flex; align-items: center; gap: 1rem; }
    .topbar-left a { color: var(--text-muted); text-decoration: none; font-size: 0.85rem; transition: color 0.2s; }
    .topbar-left a:hover { color: var(--accent-hover); }
    .topbar-left h1 { font-size: 1.1rem; font-weight: 700; }
    .container { max-width: 900px; margin: 0 auto; padding: 2rem; }

    .toast { position: fixed; top: 80px; right: 20px; padding: 0.85rem 1.25rem; border-radius: 10px; font-size: 0.85rem; font-weight: 600; z-index: 999; transform: translateX(120%); transition: transform 0.3s ease; }
    .toast.show { transform: translateX(0); }
    .toast.success { background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3); color: #6ee7b7; }
    .toast.error { background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3); color: #fca5a5; }

    .cat-row { display: flex; align-items: center; justify-content: space-between; background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; transition: all 0.2s; }
    .cat-row:hover { border-color: rgba(99,102,241,0.25); }
    .cat-info { display: flex; align-items: center; gap: 0.75rem; flex: 1; min-width: 0; }
    .cat-icon { width: 40px; height: 40px; background: rgba(99,102,241,0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 1.1rem; }
    .cat-details h3 { font-size: 0.95rem; font-weight: 700; }
    .cat-details p { font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; }
    .cat-meta { display: flex; align-items: center; gap: 0.75rem; flex-shrink: 0; }
    .slug { font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-muted); background: rgba(99,102,241,0.08); padding: 2px 8px; border-radius: 4px; }
    .badge-count { font-size: 0.7rem; padding: 2px 8px; border-radius: 999px; background: rgba(99,102,241,0.1); color: var(--accent-hover); font-weight: 600; }

    .btn { padding: 0.55rem 1.1rem; border: none; border-radius: 8px; font-size: 0.8rem; font-weight: 600; font-family: var(--font-body); cursor: pointer; transition: all 0.2s; text-decoration: none; display: inline-flex; align-items: center; gap: 0.3rem; }
    .btn-primary { background: var(--accent-gradient); color: white; }
    .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 15px rgba(99,102,241,0.3); }
    .btn-icon { width: 34px; height: 34px; border: 1px solid var(--border); background: transparent; border-radius: 8px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; color: var(--text-muted); font-size: 0.9rem; text-decoration: none; }
    .btn-icon:hover { border-color: var(--accent); color: var(--accent-hover); background: rgba(99,102,241,0.08); }
    .btn-icon.danger:hover { border-color: var(--error); color: #fca5a5; background: rgba(239,68,68,0.08); }

    .empty-state { text-align: center; color: var(--text-muted); padding: 4rem 2rem; }
    .empty-state p { margin-top: 0.5rem; font-size: 0.9rem; }

    @media (max-width: 768px) { .container { padding: 1rem; } .topbar { padding: 0.75rem 1rem; } .cat-details p { display: none; } .slug { display: none; } }
  </style>
</head>
<body>
  <div class="topbar">
    <div class="topbar-left">
      <a href="../dashboard">Dashboard</a>
      <span class="topbar-separator">/</span>
      <span class="topbar-current">Categories</span>
    </div>
    <a href="add" class="btn btn-primary">+ Add Category</a>
  </div>
  <div class="container" id="list"></div>
  <div class="toast" id="toast"></div>
  <script>
    const toolsData = <?= json_encode($tools) ?>;
    function countTools(slug) { return toolsData.filter(t => t.category === slug).length; }

    async function load() {
      const res = await fetch('../api/categories.php');
      const json = await res.json();
      const cats = json.data || {};
      const slugs = Object.keys(cats);
      const el = document.getElementById('list');

      if (slugs.length === 0) {
        el.innerHTML = '<div class="empty-state"><p style="font-size:2rem;">📂</p><p>No categories yet.</p></div>';
        return;
      }

      el.innerHTML = slugs.map(slug => {
        const cat = cats[slug];
        return `
          <div class="cat-row" id="row-${slug}">
            <div class="cat-info">
              <div class="cat-icon">${cat.icon || '📁'}</div>
              <div class="cat-details">
                <h3>${esc(cat.name || 'Untitled')}</h3>
                <p>${esc(cat.subtitle || cat.description || '')}</p>
              </div>
            </div>
            <div class="cat-meta">
              <span class="slug">${slug}</span>
              <span class="badge-count">${countTools(slug)} tools</span>
              <a href="edit?slug=${slug}" class="btn-icon" title="Edit">✏️</a>
              <button class="btn-icon danger" onclick="del('${slug}','${esc(cat.name)}')" title="Delete">🗑️</button>
            </div>
          </div>`;
      }).join('');
    }

    function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

    async function del(slug, name) {
      const tc = countTools(slug);
      if (tc > 0) { showToast(`Cannot delete — ${tc} tool(s) still assigned.`, 'error'); return; }
      if (!confirm(`Delete "${name}"?`)) return;
      const res = await fetch('../api/categories.php', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({action:'delete',slug}) });
      const json = await res.json();
      showToast(json.success ? 'Deleted' : json.error, json.success ? 'success' : 'error');
      if (json.success) load();
    }

    function showToast(msg, type) { const t = document.getElementById('toast'); t.textContent = msg; t.className = `toast ${type} show`; setTimeout(() => t.classList.remove('show'), 3000); }
    load();
  </script>
</body>
</html>
