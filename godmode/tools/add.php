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
  <title>Add Tool — Mukesh K Designs Tools Admin</title>
  <meta name="robots" content="noindex, nofollow">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link href="https://cdn.quilljs.com/1.3.6/quill.snow.css" rel="stylesheet">
  <link rel="stylesheet" href="../assets/admin.css">
  <style>
    .nav-tabs { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; border-bottom: 1px solid var(--border); padding-bottom: 0px; }
    .nav-tab { padding: 0.75rem 1.25rem; background: transparent; border: none; color: var(--text-muted); font-size: 0.9rem; font-weight: 600; cursor: pointer; border-bottom: 2px solid transparent; transition: all 0.2s; }
    .nav-tab:hover { color: var(--text-primary); }
    .nav-tab.active { color: var(--accent-hover); border-bottom-color: var(--accent); }
    .tab-content { display: none; }
    .tab-content.active { display: block; }
    /* Quill Overrides for Dark Mode */
    .ql-toolbar.ql-snow, .ql-container.ql-snow { border-color: rgba(99,102,241,0.2); }
    .ql-toolbar.ql-snow { background: rgba(15,23,42,0.8); border-top-left-radius: 8px; border-top-right-radius: 8px; }
    .ql-container.ql-snow { background: rgba(15,23,42,0.4); border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; font-family: var(--font-body); font-size: 0.95rem; min-height: 300px; color: var(--text-primary); }
    .ql-snow .ql-stroke { stroke: var(--text-secondary); }
    .ql-snow .ql-fill, .ql-snow .ql-stroke.ql-fill { fill: var(--text-secondary); }
    .ql-snow.ql-toolbar button:hover .ql-stroke, .ql-snow .ql-toolbar button.ql-active .ql-stroke, .ql-snow.ql-toolbar button:hover .ql-fill, .ql-snow .ql-toolbar button.ql-active .ql-fill { stroke: var(--accent); fill: var(--accent); }
    .ql-editor p { margin-bottom: 1rem; }
  </style>
</head>
<body>
  <div class="topbar">
    <div class="topbar-left">
      <a href="index.php">Tools</a>
      <span class="topbar-separator">/</span>
      <span class="topbar-current">Add Tool</span>
    </div>
  </div>
  
  <div class="container" style="padding-bottom: 5rem;">
    <div class="nav-tabs">
      <button class="nav-tab active" onclick="switchTab('tab-basic')">Basic Info</button>
      <button class="nav-tab" onclick="switchTab('tab-seo')">SEO & Content</button>
      <button class="nav-tab" onclick="switchTab('tab-faqs')">FAQs</button>
    </div>

    <!-- Basic Info Tab -->
    <div id="tab-basic" class="tab-content active">
      <div class="section">
        <div class="section-header"><h2>🔧 Tool Details</h2></div>
        <div class="fields">
          <div class="field"><label>Tool Name</label><input type="text" id="name" placeholder="e.g. Color Picker"></div>
          <div class="field" style="display: none;"><label>Internal ID (URL formatting)</label><input type="text" id="tool_id" placeholder="auto-generated" readonly style="opacity:0.5;cursor:not-allowed;"></div>
          <div class="field full"><label>Description (Card & Tool Page)</label><textarea rows="2" id="description" placeholder="Brief description to show on the card and under the tool title"></textarea></div>
          <div class="field"><label>URL Slug</label><input type="text" id="url" placeholder="e.g. color-picker"></div>
          <div class="field">
            <label>Category</label>
            <select id="category">
              <?php foreach ($categories as $slug => $cat): ?>
                <option value="<?= htmlspecialchars($slug) ?>"><?= htmlspecialchars($cat['name']) ?></option>
              <?php endforeach; ?>
            </select>
          </div>
          <div class="field">
            <label>Status</label>
            <select id="status">
              <option value="live">🟢 Live</option>
              <option value="soon" selected>🟡 Coming Soon</option>
            </select>
          </div>
          <div class="field"><label>Added Date</label><input type="date" id="added_date"></div>
        </div>
      </div>
      <div class="section">
        <div class="section-header"><h2>📰 Page Content (Rich Text)</h2></div>
        <div class="field full">
          <div id="editor-container"></div>
        </div>
      </div>
    </div>

    <!-- SEO & Content Tab -->
    <div id="tab-seo" class="tab-content">
      <div class="section">
        <div class="section-header"><h2>🔍 SEO Meta Tags</h2></div>
        <div class="fields">
          <div class="field full"><label>SEO Title</label><input type="text" id="meta_title" placeholder="Tool Name — Free Online Tool | Mukesh K Designs Tools"></div>
          <div class="field full"><label>Meta Description</label><textarea rows="2" id="meta_description"></textarea></div>
        </div>
      </div>
    </div>

    <!-- FAQs Tab -->
    <div id="tab-faqs" class="tab-content">
      <div class="section">
        <div class="section-header"><h2>❓ FAQs</h2><button class="btn btn-ghost" onclick="addFaq()">+ Add FAQ</button></div>
        <div id="faq-list"></div>
        <button class="btn-add-inline" onclick="addFaq()" style="margin-top:1rem;">+ Add FAQ Item</button>
      </div>
    </div>
  </div>

  <div class="save-bar">
    <a href="index.php" class="btn btn-ghost">Cancel</a>
    <button class="btn btn-save" onclick="saveTool()" id="save-btn">💾 Create Tool</button>
  </div>
  <div class="toast" id="toast"></div>

  <script src="https://cdn.quilljs.com/1.3.6/quill.min.js"></script>
  <script>
    let contentData = { faqs: [] };
    
    // Initialize Quill Editor
    const quill = new Quill('#editor-container', {
      theme: 'snow',
      modules: {
        toolbar: [
          [{ 'header': [2, 3, 4, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ 'list': 'ordered'}, { 'list': 'bullet' }],
          ['link', 'blockquote', 'code-block'],
          ['clean']
        ]
      }
    });

    document.getElementById('name').addEventListener('input', function() {
      const slug = this.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      document.getElementById('tool_id').value = slug;
      if(!document.getElementById('url').dataset.touched) {
        document.getElementById('url').value = slug;
      }
    });

    document.getElementById('url').addEventListener('input', function() {
      this.dataset.touched = "true";
    });

    function switchTab(tabId) {
      document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      event.target.classList.add('active');
      document.getElementById(tabId).classList.add('active');
    }

    // FAQs
    let faqQuills = [];

    function addFaq() {
      collectData();
      contentData.faqs.push({ question: '', answer: '' });
      renderFaqs();
    }
    function removeFaq(idx) {
      if(!confirm('Remove this FAQ?')) return;
      collectData();
      contentData.faqs.splice(idx, 1);
      renderFaqs();
    }
    function renderFaqs() {
      faqQuills = [];
      const list = document.getElementById('faq-list');
      list.innerHTML = '';

      contentData.faqs.forEach((faq, i) => {
        const div = document.createElement('div');
        div.className = 'repeatable-item';
        div.innerHTML = `
          <span class="item-num">Q${i+1}</span>
          <button class="item-remove" onclick="removeFaq(${i})">✕</button>
          <div class="field" style="margin-bottom:0.5rem;"><label>Question</label><input type="text" class="faq-q" value="${esc(faq.question)}"></div>
          <div class="field"><label>Answer</label>
            <div id="faq-editor-${i}" style="background: rgba(15,23,42,0.4); border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; min-height: 150px; color: var(--text-primary); font-family: var(--font-body); font-size: 0.95rem;">${faq.answer || ''}</div>
          </div>
        `;
        list.appendChild(div);

        const q = new Quill(`#faq-editor-${i}`, {
          theme: 'snow',
          modules: {
            toolbar: [
              ['bold', 'italic', 'underline', 'link', 'clean']
            ]
          }
        });
        faqQuills.push(q);
      });
    }

    function collectData() {
      // Collect FAQs
      const qs = document.querySelectorAll('.faq-q');
      contentData.faqs = Array.from(qs).map((q, i) => {
        let text = faqQuills[i].root.innerHTML;
        if (text === '<p><br></p>') text = '';
        return { question: q.value, answer: text };
      });
      
      // Get Rich Text from main Quill
      contentData.seoContent = quill.root.innerHTML;
    }

    function esc(s) { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }
    function showToast(msg, type) { const t = document.getElementById('toast'); t.textContent = msg; t.className = `toast ${type} show`; setTimeout(() => t.classList.remove('show'), 3000); }

    async function saveTool() {
      const id = document.getElementById('tool_id').value;
      if (!id) { showToast('Tool requires a name to generate ID', 'error'); return; }
      
      collectData();
      const btn = document.getElementById('save-btn');
      btn.textContent = '⏳ Saving...'; btn.style.pointerEvents = 'none';

      // 1. Save Basic Info
      const req1 = fetch('../api/tools', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          action: 'save', id,
          name: document.getElementById('name').value,
          url: document.getElementById('url').value,
          category: document.getElementById('category').value,
          status: document.getElementById('status').value,
          description: document.getElementById('description').value,
          added_date: document.getElementById('added_date').value || null
        })
      });

      // 2. Save Content Info
      const req2 = fetch('../api/content_v2', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          slug: id,
          meta: {
            title: document.getElementById('meta_title').value,
            description: document.getElementById('meta_description').value
          },
          page: {
            tagline: document.getElementById('description').value,
          },
          seoContent: contentData.seoContent,
          faqs: contentData.faqs
        })
      });

      try {
        const [res1, res2] = await Promise.all([req1, req2]);
        const j1 = await res1.json(), j2 = await res2.json();
        
        if (j1.success && j2.success) {
          showToast('Tool created successfully!', 'success');
          setTimeout(() => window.location.href = 'index.php', 1000);
        } else {
          showToast(j1.error || j2.error, 'error');
          btn.textContent = '💾 Create Tool'; btn.style.pointerEvents = '';
        }
      } catch (e) {
        showToast('Network error', 'error');
        btn.textContent = '💾 Create Tool'; btn.style.pointerEvents = '';
      }
    }
  </script>
</body>
</html>
