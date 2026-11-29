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
  <title>Tools — Mukesh K Designs Tools Admin</title>
  <meta name="robots" content="noindex, nofollow">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/admin.css">
  <style>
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
  </style>
</head>
<body>
  <div class="topbar">
    <div class="topbar-left">
      <a href="../dashboard">Dashboard</a>
      <span class="topbar-separator">/</span>
      <span class="topbar-current">Tools</span>
    </div>
    <a href="add" class="btn btn-primary">+ Add Tool</a>
  </div>
  <div class="container" id="list"></div>
  <div class="toast" id="toast"></div>
  <script>
    const categoriesData = <?= json_encode($categories) ?>;

    async function load() {
      const res = await fetch('../api/tools.php');
      const json = await res.json();
      const tools = (json.data || []).reverse();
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
              <a href="edit?id=${tool.id}" class="btn-icon" title="Edit">✏️</a>
              <button class="btn-icon danger" onclick="del('${tool.id}','${esc(tool.name)}')" title="Delete">🗑️</button>
            </div>
          </div>`;
      }).join('');
    }

    function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

    async function del(id, name) {
      if (!confirm(`Delete tool "${name}"? This will also remove its content.`)) return;
      const res = await fetch('../api/tools.php', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({action:'delete',id}) });
      const json = await res.json();
      showToast(json.success ? 'Deleted' : json.error, json.success ? 'success' : 'error');
      if (json.success) load();
    }

    function showToast(msg, type) { const t = document.getElementById('toast'); t.textContent = msg; t.className = `toast ${type} show`; setTimeout(() => t.classList.remove('show'), 3000); }
    load();
  </script>
</body>
</html>
