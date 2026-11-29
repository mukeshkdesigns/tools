<?php
require_once __DIR__ . '/../config.php';
requireAdmin();

$slug = $_GET['slug'] ?? '';
$categoriesFile = realpath(__DIR__ . '/../../data') . '/categories.json';
$categories = file_exists($categoriesFile) ? json_decode(file_get_contents($categoriesFile), true) : [];
$cat = $categories[$slug] ?? null;
if (!$cat) { header('Location: /tools/godmode/categories/index'); exit; }
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Edit <?= htmlspecialchars($cat['name']) ?> — Mukesh K Designs Tools Admin</title>
  <meta name="robots" content="noindex, nofollow">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/admin.css">
</head>
<body>
  <div class="topbar">
    <div class="topbar-left">
      <a href="index">Categories</a>
      <span class="topbar-separator">/</span>
      <span class="topbar-current">Edit: <?= htmlspecialchars($cat['name']) ?></span>
    </div>
  </div>
  <div class="container" style="padding-bottom: 5rem;">
    <div class="section">
      <div class="section-header"><h2>📂 Category Details</h2></div>
      <div class="fields">
        <div class="field"><label>Category Name</label><input type="text" id="name" value="<?= htmlspecialchars($cat['name'] ?? '') ?>"></div>
        <div class="field" style="display:none;"><label>Slug (read-only)</label><input type="text" id="slug" value="<?= htmlspecialchars($slug) ?>" readonly style="opacity:0.5;cursor:not-allowed;"></div>
        <div class="field full"><label>Subtitle</label><input type="text" id="subtitle" value="<?= htmlspecialchars($cat['subtitle'] ?? '') ?>"></div>
        <div class="field full"><label>SEO Title</label><input type="text" id="seo_title" value="<?= htmlspecialchars($cat['seo_title'] ?? '') ?>"></div>
        <div class="field full"><label>Meta Description</label><textarea rows="2" id="meta_description"><?= htmlspecialchars($cat['meta_description'] ?? '') ?></textarea></div>
        <div class="field full"><label>Description (shown on cards)</label><textarea rows="2" id="description"><?= htmlspecialchars($cat['description'] ?? '') ?></textarea></div>
        <div class="field full"><label>Icon (SVG HTML)</label><textarea rows="2" id="icon" style="font-family:var(--font-mono);font-size:0.75rem;"><?= htmlspecialchars($cat['icon'] ?? '') ?></textarea></div>
      </div>
    </div>
  </div>
  <div class="save-bar">
    <a href="index" class="btn btn-ghost">Cancel</a>
    <button class="btn btn-save" onclick="saveCategory()" id="save-btn">💾 Save Changes</button>
  </div>
  <div class="toast" id="toast"></div>
  <script>
    const SLUG = '<?= htmlspecialchars($slug) ?>';

    async function saveCategory() {
      const btn = document.getElementById('save-btn');
      btn.textContent = '⏳ Saving...'; btn.style.pointerEvents = 'none';

      const res = await fetch('../api/categories.php', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          action: 'save', slug: SLUG,
          name: document.getElementById('name').value,
          subtitle: document.getElementById('subtitle').value,
          seo_title: document.getElementById('seo_title').value,
          meta_description: document.getElementById('meta_description').value,
          description: document.getElementById('description').value,
          icon: document.getElementById('icon').value,
        })
      });
      const json = await res.json();
      showToast(json.success ? 'Saved!' : json.error, json.success ? 'success' : 'error');
      btn.textContent = '💾 Save Changes'; btn.style.pointerEvents = '';
    }

    function showToast(msg, type) { const t = document.getElementById('toast'); t.textContent = msg; t.className = `toast ${type} show`; setTimeout(() => t.classList.remove('show'), 3000); }
  </script>
</body>
</html>
