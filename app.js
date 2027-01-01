(() => {
  'use strict';

  const STORAGE_THEME_KEY = 'portal-theme';
  const ICON_PATHS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>',
    chart: '<path d="M3 3v18h18"></path><path d="m19 9-5 5-4-4-3 3"></path>',
    gamepad: '<line x1="6" y1="12" x2="10" y2="12"></line><line x1="8" y1="10" x2="8" y2="14"></line><line x1="15" y1="13" x2="15.01" y2="13"></line><line x1="18" y1="11" x2="18.01" y2="11"></line><rect x="2" y="6" width="20" height="12" rx="4"></rect>',
    note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line>',
    clock: '<circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline>'
  };

  const els = {
    countText: document.getElementById('app-count-text'),
    themeToggle: document.getElementById('theme-toggle'),
    controls: document.getElementById('controls'),
    searchInput: document.getElementById('search-input'),
    categoryList: document.getElementById('category-list'),
    grid: document.getElementById('apps-grid'),
    emptyState: document.getElementById('empty-state'),
    noResults: document.getElementById('no-results'),
    errorState: document.getElementById('error-state'),
    resetFilters: document.getElementById('reset-filters')
  };

  let allApps = [];
  let activeCategory = 'Todas';
  let searchQuery = '';

  function getEffectiveTheme() {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function toggleTheme() {
    const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, next);
    } catch (_) {}
  }

  function createIconSvg(iconName) {
    const key = Object.prototype.hasOwnProperty.call(ICON_PATHS, iconName) ? iconName : 'grid';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    // Static trusted SVG path strings defined in ICON_PATHS.
    svg.innerHTML = ICON_PATHS[key];
    return svg;
  }

  function isSafeHref(rawUrl) {
    if (typeof rawUrl !== 'string') return false;
    const trimmed = rawUrl.trim();
    if (trimmed.startsWith('./') || trimmed.startsWith('/')) return true;
    try {
      const parsed = new URL(trimmed, window.location.origin);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T12:00:00');
    if (Number.isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat('es-AR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(date);
  }

  function renderCategories() {
    const categories = ['Todas', ...new Set(allApps.map((app) => app.category).filter(Boolean))];
    els.categoryList.replaceChildren();
    if (categories.length <= 2) return;

    for (const cat of categories) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'category-chip';
      btn.textContent = cat;
      btn.setAttribute('aria-pressed', String(cat === activeCategory));
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderCategories();
        renderApps();
      });
      els.categoryList.appendChild(btn);
    }
  }

  function renderApps() {
    const query = searchQuery.trim().toLowerCase();
    const filtered = allApps.filter((app) => {
      const matchesCat = activeCategory === 'Todas' || app.category === activeCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      const haystack = `${app.name || ''} ${app.description || ''} ${app.category || ''}`.toLowerCase();
      return haystack.includes(query);
    });

    els.grid.replaceChildren();
    els.emptyState.hidden = true;
    els.noResults.hidden = true;
    els.errorState.hidden = true;

    if (allApps.length === 0) {
      els.controls.hidden = true;
      els.emptyState.hidden = false;
      return;
    }

    els.controls.hidden = false;

    if (filtered.length === 0) {
      els.noResults.hidden = false;
      return;
    }

    for (const app of filtered) {
      const href = isSafeHref(app.url) ? app.url : `./apps/${encodeURIComponent(app.slug || '')}/`;
      const card = document.createElement('a');
      card.className = 'app-card';
      card.href = href;

      const top = document.createElement('div');
      top.className = 'app-card-top';

      const iconWrap = document.createElement('div');
      iconWrap.className = 'app-icon';
      iconWrap.appendChild(createIconSvg(app.icon));
      top.appendChild(iconWrap);

      if (app.category) {
        const tag = document.createElement('span');
        tag.className = 'app-tag';
        tag.textContent = app.category;
        top.appendChild(tag);
      }

      const title = document.createElement('h3');
      title.className = 'app-title';
      title.textContent = app.name || app.slug || 'Aplicación';

      const desc = document.createElement('p');
      desc.className = 'app-description';
      desc.textContent = app.description || 'Aplicación web alojada en este portal.';

      const footer = document.createElement('div');
      footer.className = 'app-card-footer';

      const dateSpan = document.createElement('span');
      dateSpan.textContent = formatDate(app.addedAt);

      const openSpan = document.createElement('span');
      openSpan.className = 'app-open';
      openSpan.textContent = 'Abrir →';

      footer.append(dateSpan, openSpan);
      card.append(top, title, desc, footer);
      els.grid.appendChild(card);
    }
  }

  function updateBadge(count) {
    if (count === 0) {
      els.countText.textContent = 'En línea · 0 apps';
    } else if (count === 1) {
      els.countText.textContent = '1 app publicada';
    } else {
      els.countText.textContent = `${count} apps publicadas`;
    }
  }

  async function init() {
    els.themeToggle.addEventListener('click', toggleTheme);
    els.searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderApps();
    });
    els.resetFilters.addEventListener('click', () => {
      activeCategory = 'Todas';
      searchQuery = '';
      els.searchInput.value = '';
      renderCategories();
      renderApps();
    });

    try {
      const response = await fetch('./apps.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      allApps = Array.isArray(data) ? data : [];
      updateBadge(allApps.length);
      renderCategories();
      renderApps();
    } catch (_) {
      els.countText.textContent = 'En línea';
      els.errorState.hidden = false;
    }
  }

  init();
})();
