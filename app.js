const inventory = typeof BOOKS_INVENTORY !== 'undefined' ? BOOKS_INVENTORY : [];

let siteStrings = null;
let activeFormat = 'all';
let searchQuery = '';

function getByPath(obj, path) {
  if (!obj || !path) return undefined;
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
}

function applyStrings(strings) {
  if (!strings) return;
  siteStrings = strings;

  if (strings.meta?.pageTitle) {
    document.title = strings.meta.pageTitle;
  }

  if (strings.meta?.faviconUrl) {
    const faviconEl = document.getElementById('siteFavicon');
    if (faviconEl) faviconEl.setAttribute('href', strings.meta.faviconUrl);
  }

  document.querySelectorAll('[data-str]').forEach((el) => {
    const val = getByPath(strings, el.dataset.str);
    if (typeof val === 'string') el.textContent = val;
  });

  document.querySelectorAll('[data-html]').forEach((el) => {
    const val = getByPath(strings, el.dataset.html);
    if (typeof val === 'string') el.innerHTML = val;
  });

  document.querySelectorAll('[data-icon]').forEach((el) => {
    const val = getByPath(strings, el.dataset.icon);
    if (typeof val === 'string') {
      const preserved = Array.from(el.classList).filter((cls) => !cls.startsWith('fa-'));
      el.className = [...preserved, ...val.trim().split(/\s+/)].join(' ');
    }
  });

  document.querySelectorAll('[data-src]').forEach((el) => {
    const val = getByPath(strings, el.dataset.src);
    if (typeof val === 'string') el.setAttribute('src', val);
  });

  document.querySelectorAll('[data-alt]').forEach((el) => {
    const val = getByPath(strings, el.dataset.alt);
    if (typeof val === 'string') el.setAttribute('alt', val);
  });

  document.querySelectorAll('[data-href]').forEach((el) => {
    const val = getByPath(strings, el.dataset.href);
    if (typeof val === 'string') el.setAttribute('href', val);
  });

  document.querySelectorAll('[data-placeholder]').forEach((el) => {
    const val = getByPath(strings, el.dataset.placeholder);
    if (typeof val === 'string') el.setAttribute('placeholder', val);
  });

  document.querySelectorAll('[data-aria-label]').forEach((el) => {
    const val = getByPath(strings, el.dataset.ariaLabel);
    if (typeof val === 'string') el.setAttribute('aria-label', val);
  });

  renderNav(strings.nav || []);
  renderHeroBadges(strings.hero?.formatBadges || []);
  renderFormats(strings.formats?.items || []);
  renderAuthorLinks(strings.author?.links || []);
  renderFooterLinks(strings.footer?.links || []);
}

function resolveNavHref(href) {
  if (!href) return '#';
  const isDetailPage = Boolean(document.getElementById('bookDetailRoot'));
  if (isDetailPage && href.startsWith('#')) {
    return `index.html${href}`;
  }
  return href;
}

function renderNav(navItems) {
  const desktopNav = document.getElementById('desktopNav');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!desktopNav && !mobileMenu) return;

  const html = navItems
    .map((item) => `<a href="${resolveNavHref(item.href)}" class="hover:text-amberpress-700 transition">${item.label}</a>`)
    .join('');

  if (desktopNav) desktopNav.innerHTML = html;
  if (mobileMenu) {
    mobileMenu.innerHTML = navItems
      .map((item) => `<a href="${resolveNavHref(item.href)}" class="block py-1.5 text-ink-800 hover:text-amberpress-700">${item.label}</a>`)
      .join('');
  }
}

function renderHeroBadges(badges) {
  const container = document.getElementById('heroFormatBadges');
  if (!container) return;

  container.innerHTML = badges
    .map(
      (b) => `
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white border border-parchment-200 text-xs font-medium text-ink-800">
        <i class="${b.icon} text-amberpress-600"></i>
        ${b.label}
      </span>`
    )
    .join('');
}

function renderFormats(items) {
  const container = document.getElementById('formatsGrid');
  if (!container) return;

  container.innerHTML = items
    .map(
      (item) => `
      <article class="rounded-2xl bg-white border border-parchment-200 p-6 space-y-3 shadow-sm">
        <div class="w-10 h-10 rounded-xl bg-parchment-100 flex items-center justify-center text-amberpress-700">
          <i class="${item.icon}"></i>
        </div>
        <h3 class="font-serif text-xl font-bold text-ink-900">${item.title}</h3>
        <p class="text-sm text-ink-700 leading-relaxed">${item.description}</p>
      </article>`
    )
    .join('');
}

function renderAuthorLinks(links) {
  const container = document.getElementById('authorLinks');
  if (!container) return;

  container.innerHTML = links
    .map(
      (link) => `
      <a href="${link.href}" target="_blank" rel="noopener noreferrer"
         class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ink-900 text-parchment-50 text-sm font-medium hover:bg-amberpress-700 transition">
        <i class="${link.icon}"></i>
        ${link.label}
      </a>`
    )
    .join('');
}

function renderFooterLinks(links) {
  const container = document.getElementById('footerLinks');
  if (!container) return;

  container.innerHTML = links
    .map((link) => `<a href="${link.href}" class="hover:text-amberpress-500 transition">${link.label}</a>`)
    .join('');
}

function renderBooks(formatFilter = activeFormat, query = searchQuery) {
  const grid = document.getElementById('booksGrid');
  const emptyMsg = document.getElementById('emptyCatalogMsg');
  if (!grid) return;

  const q = query.trim().toLowerCase();
  const filtered = inventory.filter((book) => {
    const matchesFormat = formatFilter === 'all' || (Array.isArray(book.formats) && book.formats.includes(formatFilter));
    const matchesText =
      !q ||
      book.title.toLowerCase().includes(q) ||
      (book.subtitle && book.subtitle.toLowerCase().includes(q)) ||
      (book.genre && book.genre.toLowerCase().includes(q));
    return matchesFormat && matchesText;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    emptyMsg?.classList.remove('hidden');
    return;
  }

  emptyMsg?.classList.add('hidden');
  const viewDetailsLabel = siteStrings?.catalog?.cardLabels?.viewDetails || '';
  const reviewsSuffix = siteStrings?.catalog?.cardLabels?.reviewsSuffix || '';

  grid.innerHTML = filtered
    .map((book) => {
      const badgesHtml = (book.formats || [])
        .map((fmt) => `<span class="px-2 py-0.5 rounded bg-parchment-100 text-ink-800 text-[11px] font-medium uppercase">${fmt}</span>`)
        .join('');

      return `
        <article class="group rounded-2xl bg-white border border-parchment-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
          <a href="${book.detailUrl || `book-detail.html?id=${encodeURIComponent(book.id)}`}" class="block bg-parchment-100 p-6 flex justify-center">
            <div class="book-3d-wrap">
              <img src="${book.coverUrl}" alt="${book.title}" class="book-cover w-36 aspect-[2/3] object-cover rounded-r-sm shadow-md group-hover:scale-[1.02] transition" />
            </div>
          </a>
          <div class="p-5 flex-1 flex flex-col justify-between space-y-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-semibold text-amberpress-700">${book.genre || ''}</span>
                <span class="text-ink-700">${book.rating || ''} ★ (${book.reviews || 0} ${reviewsSuffix})</span>
              </div>
              <h3 class="font-serif text-xl font-bold text-ink-900">${book.title}</h3>
              ${book.subtitle ? `<p class="text-xs text-ink-700">${book.subtitle}</p>` : ''}
              <p class="text-sm text-ink-700 line-clamp-3">${book.synopsis || ''}</p>
              <div class="flex flex-wrap gap-1.5 pt-1">${badgesHtml}</div>
            </div>
            <div class="pt-3 border-t border-parchment-200 flex items-center justify-between">
              <span class="text-sm font-semibold text-ink-900">${book.priceRange || ''}</span>
              <a href="${book.detailUrl || `book-detail.html?id=${encodeURIComponent(book.id)}`}" class="inline-flex items-center gap-1.5 text-sm font-semibold text-amberpress-700 hover:text-ink-900">
                ${viewDetailsLabel} <i class="fa-solid fa-arrow-right text-xs"></i>
              </a>
            </div>
          </div>
        </article>`;
    })
    .join('');
}

function initFormatFilters() {
  const container = document.getElementById('formatFilters');
  if (!container) return;

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.format-tab');
    if (!btn) return;
    activeFormat = btn.dataset.format || 'all';

    container.querySelectorAll('.format-tab').forEach((tab) => {
      const isActive = tab === btn;
      tab.classList.toggle('active', isActive);
      tab.classList.toggle('bg-ink-900', isActive);
      tab.classList.toggle('text-parchment-50', isActive);
      tab.classList.toggle('bg-parchment-100', !isActive);
      tab.classList.toggle('text-ink-800', !isActive);
    });

    renderBooks(activeFormat, searchQuery);
  });
}

function initSearch() {
  const input = document.getElementById('bookSearch');
  if (!input) return;

  input.addEventListener('input', (e) => {
    searchQuery = e.target.value || '';
    renderBooks(activeFormat, searchQuery);
  });
}

function initMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    menu.classList.toggle('hidden');
  });

  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) menu.classList.add('hidden');
  });
}

function renderBookDetail() {
  const detailRoot = document.getElementById('bookDetailRoot');
  if (!detailRoot) return;

  const detailStrings = siteStrings?.bookDetail || {};
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const book = inventory.find((b) => b.id === id) || inventory[0];
  if (!book) {
    detailRoot.innerHTML = `<p class="text-center py-12 text-ink-700">${detailStrings.notFoundText || ''}</p>`;
    return;
  }

  if (siteStrings?.meta?.pageTitle) {
    document.title = `${book.title} — ${siteStrings.meta.pageTitle}`;
  }

  const editions = book.editions || {};
  const editionKeys = Object.keys(editions);
  const defaultKey = editionKeys[0] || 'ebook';

  const tabsHtml = editionKeys
    .map(
      (key, idx) => `
      <button type="button" data-edition="${key}"
        class="edition-tab px-4 py-2 rounded-lg text-sm font-medium border transition ${
          idx === 0
            ? 'bg-ink-900 text-parchment-50 border-ink-900'
            : 'bg-white text-ink-800 border-parchment-200 hover:bg-parchment-100'
        }">
        ${editions[key].label || key}
      </button>`
    )
    .join('');

  detailRoot.innerHTML = `
    <div class="grid lg:grid-cols-12 gap-10 items-start">
      <div class="lg:col-span-4 flex justify-center bg-parchment-100 border border-parchment-200 rounded-2xl p-8">
        <div class="book-3d-wrap">
          <img src="${book.coverUrl}" alt="${book.title}" class="book-cover w-56 aspect-[2/3] object-cover rounded-r-md shadow-xl" />
        </div>
      </div>

      <div class="lg:col-span-8 space-y-6">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span class="px-2.5 py-1 rounded-full bg-parchment-100 text-amberpress-700">${book.genre || ''}</span>
            ${book.badge ? `<span class="px-2.5 py-1 rounded-full bg-ink-900 text-parchment-50">${book.badge}</span>` : ''}
            <span class="text-ink-700">${book.rating || ''} ★ (${book.reviews || 0} ${siteStrings?.catalog?.cardLabels?.reviewsSuffix || ''})</span>
          </div>
          <h1 class="font-serif text-3xl sm:text-5xl font-bold text-ink-900">${book.title}</h1>
          ${book.subtitle ? `<p class="text-lg text-ink-700 italic">${book.subtitle}</p>` : ''}
        </div>

        <p class="text-base text-ink-700 leading-relaxed">${book.synopsis || ''}</p>

        ${editionKeys.length ? `
          <div class="space-y-4 pt-2">
            <p class="text-xs font-bold uppercase tracking-widest text-ink-700">${detailStrings.selectEditionLabel || ''}</p>
            <div id="editionTabs" class="flex flex-wrap gap-2">${tabsHtml}</div>
            <div id="editionPanel" class="rounded-2xl bg-white border border-parchment-200 p-5 space-y-4"></div>
          </div>
        ` : ''}

        ${book.sampleExcerpt ? `
          <blockquote class="rounded-2xl bg-parchment-100 border-l-4 border-amberpress-600 p-6 space-y-2">
            <p class="text-xs font-bold uppercase tracking-widest text-amberpress-700">${detailStrings.sampleExcerptLabel || ''}</p>
            <p class="font-serif italic text-ink-900 leading-relaxed">"${book.sampleExcerpt}"</p>
          </blockquote>
        ` : ''}
      </div>
    </div>`;

  const renderEditionPanel = (key) => {
    const ed = editions[key];
    const panel = document.getElementById('editionPanel');
    if (!ed || !panel) return;

    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-sm font-semibold text-ink-900">${ed.label}</p>
          <p class="text-2xl font-bold text-amberpress-700">${ed.price || book.priceRange || ''}</p>
        </div>
        <a href="${ed.amazonUrl || '#'}" target="_blank" rel="noopener noreferrer"
           class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amberpress-600 text-white text-sm font-semibold hover:bg-amberpress-700 transition">
          <i class="${detailStrings.buyButtonIcon || 'fa-brands fa-amazon'}"></i> ${detailStrings.buyButtonText || ''}
        </a>
      </div>
      <dl class="grid sm:grid-cols-3 gap-4 pt-3 border-t border-parchment-200 text-sm">
        <div><dt class="text-ink-700/70 text-xs">${ed.identifierLabel || detailStrings.identifierFallbackLabel || ''}</dt><dd class="font-mono font-medium text-ink-900">${ed.identifier || '—'}</dd></div>
        <div><dt class="text-ink-700/70 text-xs">${detailStrings.pagesLabel || ''}</dt><dd class="font-medium text-ink-900">${ed.pageCount || '—'}</dd></div>
        <div><dt class="text-ink-700/70 text-xs">${detailStrings.trimLabel || ''}</dt><dd class="font-medium text-ink-900">${ed.trimSize || '—'}</dd></div>
      </dl>`;
  };

  if (editionKeys.length) {
    renderEditionPanel(defaultKey);
    document.getElementById('editionTabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.edition-tab');
      if (!btn) return;
      const key = btn.dataset.edition;
      document.querySelectorAll('.edition-tab').forEach((tab) => {
        const active = tab === btn;
        tab.className = `edition-tab px-4 py-2 rounded-lg text-sm font-medium border transition ${
          active
            ? 'bg-ink-900 text-parchment-50 border-ink-900'
            : 'bg-white text-ink-800 border-parchment-200 hover:bg-parchment-100'
        }`;
      });
      renderEditionPanel(key);
    });
  }
}

async function loadStrings() {
  try {
    const res = await fetch(`data/strings.json?v=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      applyStrings(data);
    }
  } catch (err) {
    console.warn('Could not load data/strings.json.', err);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  initMobileMenu();
  initFormatFilters();
  initSearch();
  await loadStrings();
  renderBooks(activeFormat, searchQuery);
  renderBookDetail();
});
