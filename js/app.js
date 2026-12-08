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
  initCustomSelects();
  initToolSwitchers();
  setActiveNav();
  initDirectoryFilters();
});

/* ---- Light/Dark Theme Toggle ---- */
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
      const searchText = (cat.dataset.search || cat.querySelector('.nav-cat-label')?.textContent || '').toLowerCase();
      if (links.length === 0) {
        cat.style.display = (!query || searchText.includes(query)) ? '' : 'none';
        return;
      }
      const anyVisible = links.some(l => l.style.display !== 'none');
      if (!anyVisible && (!query || !searchText.includes(query))) {
        cat.style.display = 'none';
      } else {
        cat.style.display = '';
        if (query) {
          cat.classList.add('open');
          if (!anyVisible && searchText.includes(query)) {
            links.forEach(l => { l.style.display = ''; });
          }
        }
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
  document.querySelectorAll('.nav-tool-link, .nav-category-direct, .sidebar-home-link').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const cleanHref = href.replace('.html', '').replace(/\/+$/, '');
    const isExactMatch = currentPath === cleanHref;
    const isNestedToolMatch = cleanHref !== '/tools' && !link.classList.contains('sidebar-home-link') && currentPath.endsWith(cleanHref);
    if (isExactMatch || isNestedToolMatch) {
      link.classList.add('active');
      const category = link.closest('.nav-category');
      if (category) category.classList.add('open');
    }
  });
}

/* ---- Custom Styled Dropdowns ---- */
function initCustomSelects(root = document) {
  const selects = Array.from(root.querySelectorAll('select')).filter(
    sel => !sel.multiple && !sel.classList.contains('no-custom-select') && !sel.closest('.mkd-select')
  );
  if (selects.length === 0) return;

  if (!window.__mkdSelectGlobalsBound) {
    window.__mkdSelectGlobalsBound = true;
    document.addEventListener('click', (e) => {
      document.querySelectorAll('.mkd-select.is-open').forEach(openEl => {
        if (!openEl.contains(e.target) && typeof openEl.__closeMkdSelect === 'function') {
          openEl.__closeMkdSelect(false);
        }
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.mkd-select.is-open').forEach(openEl => {
          if (typeof openEl.__closeMkdSelect === 'function') {
            openEl.__closeMkdSelect(true);
          }
        });
      }
    });
  }

  const nativeValueProp = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');

  selects.forEach(select => {
    const wrapper = document.createElement('div');
    wrapper.className = 'mkd-select';

    const parent = select.parentNode;
    parent.insertBefore(wrapper, select);
    wrapper.appendChild(select);

    select.classList.add('mkd-native-select');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'mkd-select-trigger';
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    if (select.disabled) trigger.disabled = true;

    const labelSpan = document.createElement('span');
    labelSpan.className = 'mkd-select-label';
    trigger.appendChild(labelSpan);

    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.setAttribute('viewBox', '0 0 24 24');
    chevron.setAttribute('fill', 'none');
    chevron.setAttribute('stroke', 'currentColor');
    chevron.setAttribute('stroke-width', '2.2');
    chevron.setAttribute('stroke-linecap', 'round');
    chevron.setAttribute('stroke-linejoin', 'round');
    chevron.setAttribute('aria-hidden', 'true');
    chevron.classList.add('mkd-select-chevron');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', '6 9 12 15 18 9');
    chevron.appendChild(poly);
    trigger.appendChild(chevron);

    const menu = document.createElement('div');
    menu.className = 'mkd-select-menu';
    menu.setAttribute('role', 'listbox');
    const menuId = (select.id ? select.id : 'select-' + Math.random().toString(36).slice(2, 8)) + '-listbox';
    menu.id = menuId;
    trigger.setAttribute('aria-controls', menuId);

    const optionButtons = [];
    let focusedIdx = -1;

    function buildOptions() {
      menu.innerHTML = '';
      optionButtons.length = 0;
      Array.from(select.options).forEach((opt, idx) => {
        const optBtn = document.createElement('button');
        optBtn.type = 'button';
        optBtn.className = 'mkd-select-option';
        optBtn.setAttribute('role', 'option');
        optBtn.dataset.value = opt.value;
        optBtn.dataset.index = String(idx);
        if (opt.disabled) optBtn.disabled = true;

        const textSpan = document.createElement('span');
        textSpan.className = 'mkd-select-option-text';
        textSpan.textContent = opt.textContent;
        optBtn.appendChild(textSpan);

        const checkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        checkSvg.setAttribute('viewBox', '0 0 24 24');
        checkSvg.setAttribute('fill', 'none');
        checkSvg.setAttribute('stroke', 'currentColor');
        checkSvg.setAttribute('stroke-width', '2.4');
        checkSvg.setAttribute('stroke-linecap', 'round');
        checkSvg.setAttribute('stroke-linejoin', 'round');
        checkSvg.setAttribute('aria-hidden', 'true');
        checkSvg.classList.add('mkd-select-check');
        const checkPoly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        checkPoly.setAttribute('points', '20 6 9 17 4 12');
        checkSvg.appendChild(checkPoly);
        optBtn.appendChild(checkSvg);

        optBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (opt.disabled) return;
          chooseOption(idx);
        });

        menu.appendChild(optBtn);
        optionButtons.push(optBtn);
      });
    }

    menu.addEventListener('mousemove', () => {
      if (focusedIdx !== -1) setFocused(-1);
    });
    menu.addEventListener('mouseleave', () => {
      if (focusedIdx !== -1) setFocused(-1);
    });

    function setFocused(idx) {
      focusedIdx = idx;
      optionButtons.forEach((btn, i) => {
        btn.classList.toggle('is-focused', i === idx);
      });
    }

    function syncFromNative() {
      const currentVal = select.value;
      const selectedOpt = select.options[select.selectedIndex] || select.options[0];
      labelSpan.textContent = selectedOpt ? selectedOpt.textContent : '';
      optionButtons.forEach((btn, idx) => {
        const isSel = idx === select.selectedIndex || (select.selectedIndex === -1 && btn.dataset.value === currentVal);
        btn.classList.toggle('is-selected', isSel);
        btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
      });
      trigger.disabled = !!select.disabled;
    }

    function updateDropdownDirection() {
      const rect = trigger.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const needed = Math.min(optionButtons.length * 44 + 24, 240);
      wrapper.classList.toggle('is-open-up', spaceBelow < needed && spaceAbove > spaceBelow);
    }

    function openMenu(viaKeyboard = false) {
      if (select.disabled) return;
      document.querySelectorAll('.mkd-select.is-open').forEach(other => {
        if (other !== wrapper && typeof other.__closeMkdSelect === 'function') {
          other.__closeMkdSelect(false);
        }
      });
      syncFromNative();
      updateDropdownDirection();
      wrapper.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      const startIdx = select.selectedIndex >= 0 ? select.selectedIndex : 0;
      if (viaKeyboard) {
        setFocused(startIdx);
        if (optionButtons[startIdx]) {
          optionButtons[startIdx].scrollIntoView({ block: 'nearest' });
        }
      } else {
        setFocused(-1);
      }
    }

    function closeMenu(returnFocus) {
      if (!wrapper.classList.contains('is-open')) return;
      wrapper.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      setFocused(-1);
      if (returnFocus) trigger.focus();
    }

    wrapper.__closeMkdSelect = closeMenu;

    function chooseOption(idx) {
      const targetOpt = select.options[idx];
      if (!targetOpt || targetOpt.disabled) return;
      const changed = select.selectedIndex !== idx;
      if (nativeValueProp && nativeValueProp.set) {
        nativeValueProp.set.call(select, targetOpt.value);
      } else {
        select.selectedIndex = idx;
      }
      syncFromNative();
      closeMenu(true);
      if (changed) {
        select.dispatchEvent(new Event('change', { bubbles: true }));
        select.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }

    function moveFocus(step) {
      if (optionButtons.length === 0) return;
      let next = focusedIdx;
      for (let count = 0; count < optionButtons.length; count++) {
        next = (next + step + optionButtons.length) % optionButtons.length;
        if (!optionButtons[next].disabled) {
          setFocused(next);
          optionButtons[next].scrollIntoView({ block: 'nearest' });
          break;
        }
      }
    }

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (wrapper.classList.contains('is-open')) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    trigger.addEventListener('keydown', (e) => {
      const isOpen = wrapper.classList.contains('is-open');
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isOpen) openMenu(true);
        else moveFocus(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isOpen) openMenu(true);
        else moveFocus(-1);
      } else if (e.key === 'Home' && isOpen) {
        e.preventDefault();
        setFocused(-1);
        moveFocus(1);
      } else if (e.key === 'End' && isOpen) {
        e.preventDefault();
        setFocused(optionButtons.length);
        moveFocus(-1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!isOpen) {
          openMenu(true);
        } else if (focusedIdx >= 0) {
          chooseOption(focusedIdx);
        } else {
          closeMenu(false);
        }
      } else if (e.key === 'Tab' && isOpen) {
        closeMenu(false);
      }
    });

    if (select.id) {
      document.querySelectorAll(`label[for="${select.id}"]`).forEach(lbl => {
        lbl.addEventListener('click', (e) => {
          e.preventDefault();
          trigger.focus();
          openMenu();
        });
      });
    }

    if (nativeValueProp && nativeValueProp.get && nativeValueProp.set) {
      Object.defineProperty(select, 'value', {
        get() { return nativeValueProp.get.call(this); },
        set(val) {
          nativeValueProp.set.call(this, val);
          syncFromNative();
        },
        configurable: true
      });
    }

    select.addEventListener('change', syncFromNative);

    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);

    buildOptions();
    syncFromNative();

    select.__refreshCustomSelect = () => {
      buildOptions();
      syncFromNative();
    };
  });
}

window.initCustomSelects = initCustomSelects;
window.refreshCustomSelect = function (select) {
  if (select && typeof select.__refreshCustomSelect === 'function') {
    select.__refreshCustomSelect();
  }
};

/* ---- Related Tool Switcher Dropdowns ---- */
function initToolSwitchers() {
  document.querySelectorAll('select[data-tool-switcher]').forEach(select => {
    select.addEventListener('change', () => {
      const targetUrl = select.value;
      if (!targetUrl) return;
      const currentPath = window.location.pathname.replace(/\/+$/, '');
      if (targetUrl.replace(/\/+$/, '') !== currentPath) {
        window.location.href = targetUrl;
      }
    });
  });
}

/* ---- Reusable Inline Progress Button Controller ---- */
function createButtonProgress(button, options = {}) {
  if (!button) {
    return {
      setDefaultText() {},
      start() {},
      update() {},
      reset() {},
      error() {}
    };
  }

  let defaultText = options.defaultText || button.textContent.trim();
  const errorEl = options.errorEl || null;

  button.classList.add('btn-progress');

  let fillEl = button.querySelector('.btn-progress-fill');
  let labelEl = button.querySelector('.btn-progress-label');

  if (!fillEl || !labelEl) {
    const initialText = button.textContent.trim() || defaultText;
    button.textContent = '';

    fillEl = document.createElement('span');
    fillEl.className = 'btn-progress-fill';
    fillEl.setAttribute('aria-hidden', 'true');

    labelEl = document.createElement('span');
    labelEl.className = 'btn-progress-label';
    labelEl.textContent = initialText;

    button.appendChild(fillEl);
    button.appendChild(labelEl);
  }

  function clearError() {
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  }

  return {
    setDefaultText(text) {
      defaultText = text;
      if (!button.classList.contains('is-converting')) {
        labelEl.textContent = text;
      }
    },
    start(initialText) {
      clearError();
      button.disabled = true;
      button.classList.add('is-converting');
      fillEl.style.width = '0%';
      if (initialText !== undefined) {
        labelEl.textContent = initialText;
      }
    },
    update(pct, msg) {
      clearError();
      const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
      button.disabled = true;
      button.classList.add('is-converting');
      fillEl.style.width = clamped + '%';
      if (msg !== undefined) {
        labelEl.textContent = msg;
      }
    },
    reset() {
      fillEl.style.width = '0%';
      button.classList.remove('is-converting');
      button.disabled = false;
      labelEl.textContent = defaultText;
    },
    error(msg) {
      this.reset();
      if (errorEl) {
        errorEl.textContent = 'Error: ' + msg;
        errorEl.style.display = 'block';
      }
    }
  };
}

window.createButtonProgress = createButtonProgress;

/* ---- Utility: Quick copy any text ---- */
function quickCopy(text, element) {
  copyToClipboard(text, element);
}

/* ---- Directory & Unified Grid Filter Pills + Instant Search ---- */
function initDirectoryFilters() {
  const bar = document.getElementById('dir-filter-bar');
  const subcatWrap = document.getElementById('subcat-filter-pills');
  if (!bar && !subcatWrap) return;

  const pills = bar ? Array.from(bar.querySelectorAll('.dir-filter-pill')) : [];
  const subcatPills = subcatWrap ? Array.from(subcatWrap.querySelectorAll('.subcat-pill')) : [];
  const searchInput = document.getElementById('dir-inline-search');
  const cards = Array.from(document.querySelectorAll('.tools-grid .tool-card'));
  const sections = Array.from(document.querySelectorAll('.dir-category-section'));
  const emptyMsg = document.getElementById('dir-empty-filter-msg');

  let activeFilter = 'all';
  let activeSubcat = 'all';

  function applyFilter() {
    const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
    let visibleCount = 0;

    cards.forEach(card => {
      const kind = card.dataset.kind || 'builtin';
      const pricing = card.dataset.pricing || 'free';
      const subcat = card.dataset.subcat || 'other';
      const blob = card.dataset.search || card.textContent.toLowerCase();

      let matchesFilter = true;
      if (activeFilter === 'builtin') {
        matchesFilter = kind === 'builtin';
      } else if (activeFilter !== 'all') {
        matchesFilter = pricing === activeFilter;
      }

      const matchesSubcat = activeSubcat === 'all' || subcat === activeSubcat;
      const matchesSearch = !query || blob.includes(query);
      const show = matchesFilter && matchesSubcat && matchesSearch;
      card.style.display = show ? '' : 'none';
      if (show) visibleCount++;
    });

    sections.forEach(sec => {
      const secSubcat = sec.dataset.subcat;
      const matchesSubcatSec = !secSubcat || activeSubcat === 'all' || secSubcat === activeSubcat;
      const anyCardVisible = Array.from(sec.querySelectorAll('.tool-card')).some(c => c.style.display !== 'none');
      sec.style.display = (matchesSubcatSec && anyCardVisible) ? '' : 'none';
    });

    if (emptyMsg) {
      emptyMsg.style.display = visibleCount === 0 ? '' : 'none';
    }
  }

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      activeFilter = pill.dataset.filter || 'all';
      pills.forEach(p => p.classList.toggle('is-active', p === pill));
      applyFilter();
    });
  });

  subcatPills.forEach(pill => {
    pill.addEventListener('click', () => {
      activeSubcat = pill.dataset.subcat || 'all';
      subcatPills.forEach(p => p.classList.toggle('is-active', p === pill));
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilter);
  }
}
