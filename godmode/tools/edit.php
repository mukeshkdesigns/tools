<?php
require_once __DIR__ . '/../config.php';
requireAdmin();
require_once __DIR__ . '/../../data/tools_registry.php';

$toolId = $_GET['id'] ?? '';
$tool = null;
foreach ($tools as $t) {
    if ($t['id'] === $toolId) { $tool = $t; break; }
}
if (!$tool) { header('Location: /tools/godmode/tools/index'); exit; }

$contentFile = realpath(__DIR__ . '/../../data/content') . '/' . basename($toolId) . '.json';
$content = file_exists($contentFile) ? json_decode(file_get_contents($contentFile), true) : [];
// Handle legacy structured content or new rich text snippet
$contentSeo = "";
if (isset($content['seoContent'])) {
    if (is_array($content['seoContent'])) {
        foreach ($content['seoContent'] as $block) {
            $contentSeo .= "<h2>" . htmlspecialchars($block['heading'] ?? '') . "</h2>";
            if (($block['type'] ?? 'paragraphs') === 'paragraphs') {
                foreach ($block['paragraphs'] ?? [] as $p) {
                    $contentSeo .= "<p>" . $p . "</p>";
                }
            } else if (($block['type'] ?? '') === 'ordered-list') {
                $contentSeo .= "<ol>";
                foreach ($block['items'] ?? [] as $i) { $contentSeo .= "<li>" . $i . "</li>"; }
                $contentSeo .= "</ol>";
            } else if (($block['type'] ?? '') === 'unordered-list') {
                $contentSeo .= "<ul>";
                foreach ($block['items'] ?? [] as $i) { $contentSeo .= "<li>" . $i . "</li>"; }
                $contentSeo .= "</ul>";
            }
        }
    } else {
        $contentSeo = $content['seoContent'];
    }
}
$contentFaqs = isset($content['faqs']) && is_array($content['faqs']) ? $content['faqs'] : [];
$contentMeta = $content['meta'] ?? [];
$contentPage = $content['page'] ?? [];
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Edit <?= htmlspecialchars($tool['name']) ?> — Mukesh K Designs Tools Admin</title>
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
      <a href="index">Tools</a>
      <span class="topbar-separator">/</span>
      <span class="topbar-current">Edit: <?= htmlspecialchars($tool['name']) ?></span>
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
          <div class="field"><label>Tool Name</label><input type="text" id="name" value="<?= htmlspecialchars($tool['name'] ?? '') ?>"></div>
          <div class="field" style="display: none;"><label>Internal ID (read-only)</label><input type="text" id="tool_id" value="<?= htmlspecialchars($tool['id'] ?? $toolId) ?>" readonly style="opacity:0.5;cursor:not-allowed;"></div>
          <div class="field full"><label>Description (Card & Tool Page)</label><textarea rows="2" id="description"><?= htmlspecialchars($tool['description'] ?? '') ?></textarea></div>
          <div class="field"><label>URL Slug</label><input type="text" id="url" value="<?= htmlspecialchars($tool['url'] ?? '') ?>"></div>
          <div class="field">
            <label>Category</label>
            <select id="category">
              <?php foreach ($categories as $slug => $cat): ?>
                <option value="<?= htmlspecialchars($slug) ?>" <?= ($tool['category'] ?? '') === $slug ? 'selected' : '' ?>><?= htmlspecialchars($cat['name']) ?></option>
              <?php endforeach; ?>
            </select>
          </div>
          <div class="field">
            <label>Status</label>
            <select id="status">
              <option value="live" <?= ($tool['status'] ?? '') === 'live' ? 'selected' : '' ?>>🟢 Live</option>
              <option value="soon" <?= ($tool['status'] ?? '') === 'soon' ? 'selected' : '' ?>>🟡 Coming Soon</option>
            </select>
          </div>
          <div class="field"><label>Added Date</label><input type="date" id="added_date" value="<?= htmlspecialchars($tool['added_date'] ?? '') ?>"></div>
        </div>
      </div>
      <div class="section">
        <div class="section-header"><h2>📰 Page Content (Rich Text)</h2></div>
        <div class="field full">
          <div id="editor-container"><?= $contentSeo ?></div>
        </div>
      </div>
    </div>

    <!-- SEO & Content Tab -->
    <div id="tab-seo" class="tab-content">
      <div class="section">
        <div class="section-header"><h2>🔍 SEO Meta Tags</h2></div>
        <div class="fields">
          <div class="field full"><label>SEO Title</label><input type="text" id="meta_title" value="<?= htmlspecialchars($contentMeta['title'] ?? '') ?>"></div>
          <div class="field full"><label>Meta Description</label><textarea rows="2" id="meta_description"><?= htmlspecialchars($contentMeta['description'] ?? '') ?></textarea></div>
          <div class="field"><label>Search Rating Value (Stars)</label><input type="text" id="meta_rating_value" value="<?= htmlspecialchars($contentMeta['ratingValue'] ?? '4.8') ?>"></div>
          <div class="field"><label>Search Rating Count (Reviews)</label><input type="text" id="meta_rating_count" value="<?= htmlspecialchars($contentMeta['ratingCount'] ?? '124') ?>"></div>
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

  <script>
    const CURRENT_TOOL_ID = <?= json_encode($tool['id'] ?? $toolId) ?>;
  </script>
  <div class="save-bar">
    <a href="index" class="btn btn-ghost">Cancel</a>
    <button class="btn btn-save" onclick="saveTool()" id="save-btn">💾 Save Changes</button>
  </div>
  <div class="toast" id="toast"></div>

  <script src="https://cdn.quilljs.com/1.3.6/quill.min.js"></script>
  <script>
    // Load initial data for JS renderer
    let contentData = {
      faqs: <?= json_encode($contentFaqs) ?>
    };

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

    function moveFaqUp(idx) {
      if (idx === 0) return;
      collectData();
      const temp = contentData.faqs[idx - 1];
      contentData.faqs[idx - 1] = contentData.faqs[idx];
      contentData.faqs[idx] = temp;
      renderFaqs();
    }

    function moveFaqDown(idx) {
      if (idx === contentData.faqs.length - 1) return;
      collectData();
      const temp = contentData.faqs[idx + 1];
      contentData.faqs[idx + 1] = contentData.faqs[idx];
      contentData.faqs[idx] = temp;
      renderFaqs();
    }

    function renderFaqs() {
      faqQuills = [];
      const list = document.getElementById('faq-list');
      list.innerHTML = '';

      contentData.faqs.forEach((faq, i) => {
        const div = document.createElement('div');
        div.className = 'repeatable-item';
        div.style.position = 'relative';
        
        let moveButtons = `
          <button class="btn btn-ghost" style="position: absolute; right: 80px; top: 15px; padding: 4px 8px; font-size: 14px;" onclick="moveFaqUp(${i})" ${i === 0 ? 'disabled style="opacity: 0.3;"' : ''}>⬆️</button>
          <button class="btn btn-ghost" style="position: absolute; right: 40px; top: 15px; padding: 4px 8px; font-size: 14px;" onclick="moveFaqDown(${i})" ${i === contentData.faqs.length - 1 ? 'disabled style="opacity: 0.3;"' : ''}>⬇️</button>
        `;

        div.innerHTML = `
          <span class="item-num">Q${i+1}</span>
          ${moveButtons}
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
      const qs = document.querySelectorAll('.faq-q');
      contentData.faqs = Array.from(qs).map((q, i) => {
        let text = faqQuills[i].root.innerHTML;
        if (text === '<p><br></p>') text = '';
        return { question: q.value, answer: text };
      });

      if (typeof quill !== 'undefined') {
        contentData.seoContent = quill.root.innerHTML;
      }
    }

    function esc(s) { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }
    function showToast(msg, type) { const t = document.getElementById('toast'); t.textContent = msg; t.className = `toast ${type} show`; setTimeout(() => t.classList.remove('show'), 3000); }

    async function saveTool() {
      collectData();
      const btn = document.getElementById('save-btn');
      btn.textContent = '⏳ Saving...'; btn.style.pointerEvents = 'none';

      if (!CURRENT_TOOL_ID) { 
        console.error('Tool ID is missing');
        showToast('Critical Error: Tool ID missing', 'error'); 
        return; 
      }

      const req1 = fetch('../api/tools', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          action: 'save', id: CURRENT_TOOL_ID,
          name: document.getElementById('name').value,
          url: document.getElementById('url').value,
          category: document.getElementById('category').value,
          status: document.getElementById('status').value,
          description: document.getElementById('description').value,
          added_date: document.getElementById('added_date').value || null
        })
      });

      const req2 = fetch('../api/content_v2', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          slug: CURRENT_TOOL_ID,
          meta: {
            title: document.getElementById('meta_title').value,
            description: document.getElementById('meta_description').value,
            ratingValue: document.getElementById('meta_rating_value').value,
            ratingCount: document.getElementById('meta_rating_count').value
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
        
        // Detailed error reporting for non-200 responses
        if (!res1.ok || !res2.ok) {
          const t1 = await res1.text(), t2 = await res2.text();
          console.error('API Error:', t1, t2);
          showToast(`Server Error: ${res1.status} / ${res2.status}`, 'error');
          btn.textContent = '💾 Save Changes'; btn.style.pointerEvents = '';
          return;
        }

        const j1 = await res1.json(), j2 = await res2.json();
        
        if (j1.success && j2.success) {
          showToast('Changes saved!', 'success');
        } else {
          showToast(j1.error || j2.error || 'Unknown API error', 'error');
        }
      } catch (e) {
        console.error('Fetch/Parsing Error:', e);
        showToast('Error: ' + e.message, 'error');
      }
      btn.textContent = '💾 Save Changes'; btn.style.pointerEvents = '';
    }

    // Init
    window.addEventListener('DOMContentLoaded', () => {
      if (typeof renderFaqs === 'function') renderFaqs();
    });
  </script>
</body>
</html>
