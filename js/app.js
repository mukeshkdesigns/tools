/* ============================================================
   Mukesh K Designs Tools — Core Application JavaScript
   Handles: Theme Toggle, Sidebar, Search, Navigation, FAQ, Utilities
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initSidebar();
  initSidebarToggle();
  initSearch();
  initFAQ();
  initCopyButtons();
  setActiveNav();
});

/* ---- TypePair Light/Dark Theme Toggle ---- */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      try { localStorage.setItem('mkd-tools-theme', 'light'); } catch (e) {}
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      try { localStorage.setItem('mkd-tools-theme', 'dark'); } catch (e) {}
    }
  });
}

/* ---- Sidebar Category Toggle ---- */
function initSidebar() {
  const categoryHeaders = document.querySelectorAll('.nav-category-header');
  categoryHeaders.forEach(header => {
    header.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const category = header.parentElement;
      category.classList.toggle('open');
    });
  });
}

/* ---- Sidebar Collapse & Mobile Drawer ---- */
function initSidebarToggle() {
  const hamburger = document.getElementById('hamburger-btn') || document.querySelector('.hamburger-btn');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const wrapper = document.querySelector('.page-wrapper');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');

  if (!wrapper || !sidebar) return;

  function closeMobileSidebar() {
    sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  function toggleSidebar() {
    const isMobile = window.innerWidth <= 1024;
    if (isMobile) {
      if (sidebar.classList.contains('open')) {
        closeMobileSidebar();
      } else {
        sidebar.classList.add('open');
        if (overlay) overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    } else {
      wrapper.classList.toggle('sidebar-collapsed');
      try {
        localStorage.setItem('sidebar-collapsed', wrapper.classList.contains('sidebar-collapsed'));
      } catch (e) {}
    }
  }

  if (hamburger) hamburger.addEventListener('click', toggleSidebar);
  if (collapseBtn) collapseBtn.addEventListener('click', toggleSidebar);

  // Clicking search icon while collapsed expands sidebar and focuses search input
  const searchTrigger = document.getElementById('sidebar-search-trigger');
  const searchInput = document.getElementById('sidebar-search');
  if (searchTrigger && searchInput) {
    searchTrigger.addEventListener('click', () => {
      if (window.innerWidth > 1024 && wrapper.classList.contains('sidebar-collapsed')) {
        wrapper.classList.remove('sidebar-collapsed');
        try { localStorage.setItem('sidebar-collapsed', 'false'); } catch (e) {}
        setTimeout(() => searchInput.focus(), 180);
      }
    });
  }

  const closeBtn = document.getElementById('sidebar-close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeMobileSidebar);
  }

  if (overlay) {
    overlay.addEventListener('click', closeMobileSidebar);
  }

  sidebar.querySelectorAll('.nav-tool-link, .sidebar-home-link, .nav-category-title').forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 1024 && link.getAttribute('href') !== '#') {
        closeMobileSidebar();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) {
      closeMobileSidebar();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && sidebar.classList.contains('open')) {
      closeMobileSidebar();
    }
  });

  window.addEventListener('pageshow', () => {
    closeMobileSidebar();
  });
}

/* ---- Sidebar Search Filter ---- */
function initSearch() {
  const searchInput = document.getElementById('sidebar-search');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const toolLinks = document.querySelectorAll('.nav-tool-link');

    toolLinks.forEach(link => {
      const name = link.textContent.toLowerCase();
      const match = name.includes(query);
      link.style.display = match ? '' : 'none';
    });

    document.querySelectorAll('.nav-category').forEach(cat => {
      const links = Array.from(cat.querySelectorAll('.nav-tool-link'));
      const anyVisible = links.some(l => l.style.display !== 'none');
      if (!anyVisible && links.length > 0) {
        cat.style.display = 'none';
      } else {
        cat.style.display = '';
        if (query) cat.classList.add('open');
      }
    });
  });
}

/* ---- FAQ Accordion ---- */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    if (!question) return;

    question.addEventListener('click', () => {
      faqItems.forEach(other => {
        if (other !== item) other.classList.remove('open');
      });
      item.classList.toggle('open');
    });
  });
}

/* ---- Copy to Clipboard ---- */
function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-copy');
      const target = document.getElementById(targetId);
      if (!target) return;

      const text = target.textContent || target.value;
      copyToClipboard(text, btn);
    });
  });
}

function copyToClipboard(text, buttonEl) {
  navigator.clipboard.writeText(text).then(() => {
    if (buttonEl) {
      const original = buttonEl.textContent;
      buttonEl.textContent = '✓ Copied!';
      buttonEl.classList.add('copied');
      setTimeout(() => {
        buttonEl.textContent = original;
        buttonEl.classList.remove('copied');
      }, 1500);
    }
  }).catch(() => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);

    if (buttonEl) {
      const original = buttonEl.textContent;
      buttonEl.textContent = '✓ Copied!';
      buttonEl.classList.add('copied');
      setTimeout(() => {
        buttonEl.textContent = original;
        buttonEl.classList.remove('copied');
      }, 1500);
    }
  });
}

/* ---- Active Navigation ---- */
function setActiveNav() {
  const currentPath = window.location.pathname.replace(/\/+$/, '');
  document.querySelectorAll('.nav-tool-link').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const cleanHref = href.replace('.html', '').replace(/\/+$/, '');
    if (currentPath === cleanHref || (cleanHref !== '/tools' && currentPath.endsWith(cleanHref))) {
      link.classList.add('active');
      const category = link.closest('.nav-category');
      if (category) category.classList.add('open');
    }
  });
}

/* ---- Utility: Quick copy any text ---- */
function quickCopy(text, element) {
  copyToClipboard(text, element);
}
