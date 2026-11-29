<?php
require_once __DIR__ . '/../config.php';
requireAdmin();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Add Category — Mukesh K Designs Tools Admin</title>
  <meta name="robots" content="noindex, nofollow">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/admin.css">
</head>
<body>
  <div class="topbar">
    <div class="topbar-left">
      <a href="index.php">Categories</a>
      <span class="topbar-separator">/</span>
      <span class="topbar-current">Add Category</span>
    </div>
  </div>
  <div class="container" style="padding-bottom: 5rem;">
    <div class="section">
      <div class="section-header"><h2>📂 Category Details</h2></div>
      <div class="fields">
        <div class="field"><label>Category Name</label><input type="text" id="name" placeholder="e.g. Design Tools"></div>
        <div class="field" style="display:none;"><label>Slug (auto-generated)</label><input type="text" id="slug" placeholder="auto-generated" readonly style="opacity:0.5;cursor:not-allowed;"></div>
        <div class="field full"><label>Subtitle</label><input type="text" id="subtitle" placeholder="Short description for the category"></div>
        <div class="field full"><label>SEO Title</label><input type="text" id="seo_title" placeholder="Category Title — Mukesh K Designs Tools"></div>
        <div class="field full"><label>Meta Description</label><textarea rows="2" id="meta_description" placeholder="Describe this category for search engines..."></textarea></div>
        <div class="field full"><label>Description (shown on cards)</label><textarea rows="2" id="description" placeholder="Description shown on homepage cards"></textarea></div>
        <div class="field full"><label>Icon (SVG HTML)</label><textarea rows="2" id="icon" placeholder="Paste SVG icon HTML here" style="font-family:var(--font-mono);font-size:0.75rem;"></textarea></div>
      </div>
    </div>
  </div>
  <div class="save-bar">
    <a href="index.php" class="btn btn-ghost">Cancel</a>
    <button class="btn btn-save" onclick="saveCategory()" id="save-btn">💾 Create Category</button>
  </div>
  <div class="toast" id="toast"></div>
  <script>
    document.getElementById('name').addEventListener('input', function() {
      document.getElementById('slug').value = this.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    });

    async function saveCategory() {
      const slug = document.getElementById('slug').value;
      if (!slug) { showToast('Please enter a category name', 'error'); return; }

      const btn = document.getElementById('save-btn');
      btn.textContent = '⏳ Saving...'; btn.style.pointerEvents = 'none';

      const res = await fetch('../api/categories.php', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          action: 'save', slug,
          name: document.getElementById('name').value,
          subtitle: document.getElementById('subtitle').value,
          seo_title: document.getElementById('seo_title').value,
          meta_description: document.getElementById('meta_description').value,
          description: document.getElementById('description').value,
          icon: document.getElementById('icon').value,
        })
      });
      const json = await res.json();
      if (json.success) { showToast('Category created!', 'success'); setTimeout(() => window.location.href = 'index.php', 1000); }
      else { showToast(json.error, 'error'); btn.textContent = '💾 Create Category'; btn.style.pointerEvents = ''; }
    }

    function showToast(msg, type) { const t = document.getElementById('toast'); t.textContent = msg; t.className = `toast ${type} show`; setTimeout(() => t.classList.remove('show'), 3000); }
  </script>
</body>
</html>
