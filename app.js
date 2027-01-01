let UI_STRINGS = {};

const FORMAT_LABELS = {
    ebook: { label: 'Kindle', icon: 'fa-tablet-screen-button', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
    paperback: { label: 'Paperback', icon: 'fa-book-open', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    hardcover: { label: 'Hardcover', icon: 'fa-book', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
};

// Helper to resolve nested JSON paths like "hero.badgeText"
function getNestedValue(obj, path) {
    return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ''), obj);
}

// Populate all data-* attributes from strings.json
function applyStrings(strings) {
    document.querySelectorAll('[data-str]').forEach(el => {
        el.textContent = getNestedValue(strings, el.dataset.str);
    });
    document.querySelectorAll('[data-html]').forEach(el => {
        el.innerHTML = getNestedValue(strings, el.dataset.html);
    });
    document.querySelectorAll('[data-icon]').forEach(el => {
        const iconCls = getNestedValue(strings, el.dataset.icon);
        el.className = `${iconCls} ${el.className}`.trim();
    });
    document.querySelectorAll('[data-src]').forEach(el => {
        el.src = getNestedValue(strings, el.dataset.src);
    });
    document.querySelectorAll('[data-alt]').forEach(el => {
        el.alt = getNestedValue(strings, el.dataset.alt);
    });
    document.querySelectorAll('[data-href]').forEach(el => {
        el.href = getNestedValue(strings, el.dataset.href);
    });
    document.querySelectorAll('[data-placeholder]').forEach(el => {
        el.placeholder = getNestedValue(strings, el.dataset.placeholder);
    });

    // Render Navigation Links (Desktop & Mobile)
    const desktopNav = document.getElementById('desktopNav');
    const mobileMenu = document.getElementById('mobileMenu');
    if (strings.nav) {
        desktopNav.innerHTML = strings.nav.map(item =>
            `<a href="${item.href}" class="hover:text-amberpress-600 transition">${item.label}</a>`
        ).join('');

        mobileMenu.innerHTML = strings.nav.map(item =>
            `<a href="${item.href}" class="block py-2 text-slate-700 hover:text-amberpress-600">${item.label}</a>`
        ).join('') + `
            <a href="${strings.brand.amazonCtaUrl}" target="_blank" rel="noopener"
               class="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-lg bg-ink-900 text-white text-xs font-semibold">
                <i class="${strings.brand.amazonCtaIcon}"></i> ${strings.brand.amazonCtaText}
            </a>`;
    }

    // Render Hero Format Badges
    const heroBadges = document.getElementById('heroFormatBadges');
    if (strings.hero?.formatBadges) {
        heroBadges.innerHTML = strings.hero.formatBadges.map(b =>
            `<span class="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg">
                <i class="${b.icon}"></i> ${b.label}
            </span>`
        ).join('');
    }

    // Render Formats Grid
    const formatsGrid = document.getElementById('formatsGrid');
    if (strings.formats?.items) {
        formatsGrid.innerHTML = strings.formats.items.map(f =>
            `<div class="p-6 rounded-2xl bg-parchment-50 border border-parchment-200">
                <div class="w-11 h-11 rounded-xl ${f.iconClass} flex items-center justify-center text-lg mb-4">
                    <i class="${f.icon}"></i>
                </div>
                <h3 class="font-serif text-lg font-bold text-ink-900">${f.title}</h3>
                <p class="text-slate-600 text-xs mt-2 leading-relaxed">${f.description}</p>
            </div>`
        ).join('');
    }

    // Render Author Links
    const authorLinks = document.getElementById('authorLinks');
    if (strings.author?.links) {
        authorLinks.innerHTML = strings.author.links.map(link =>
            `<a href="${link.url}" target="_blank" rel="noopener"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-xl ${link.btnClass} text-xs font-semibold transition">
                <i class="${link.icon}"></i>
                <span>${link.label}</span>
            </a>`
        ).join('');
    }

    // Render Footer Links
    const footerLinks = document.getElementById('footerLinks');
    if (strings.footer?.links) {
        footerLinks.innerHTML = strings.footer.links.map(link =>
            `<a href="${link.href}" class="hover:text-white transition">${link.label}</a>`
        ).join('');
    }
}

// Render Book Catalog Grid
function renderBooks(formatFilter = 'all', searchQuery = '') {
    const booksGrid = document.getElementById('booksGrid');
    const inventory = typeof BOOKS_INVENTORY !== 'undefined' ? BOOKS_INVENTORY : [];
    const query = searchQuery.toLowerCase().trim();

    const filtered = inventory.filter(book => {
        const matchesFormat = formatFilter === 'all' || book.formats.includes(formatFilter);
        const matchesQuery = !query ||
            book.title.toLowerCase().includes(query) ||
            book.genre.toLowerCase().includes(query) ||
            book.subtitle.toLowerCase().includes(query);
        return matchesFormat && matchesQuery;
    });

    if (filtered.length === 0) {
        const emptyText = UI_STRINGS.catalog?.emptyMessage || 'No books matched your search.';
        booksGrid.innerHTML = `
            <div class="col-span-full text-center py-12 bg-white rounded-2xl border border-parchment-200">
                <i class="fa-solid fa-book-open text-3xl text-slate-300 mb-2"></i>
                <p class="text-slate-600 font-medium text-sm">${emptyText}</p>
            </div>`;
        return;
    }

    const editionsLabel = UI_STRINGS.catalog?.cardLabels?.editionsFrom || 'Editions From';
    const detailsBtnLabel = UI_STRINGS.catalog?.cardLabels?.detailsBtn || 'Book Details';

    booksGrid.innerHTML = filtered.map(book => `
        <article class="bg-white rounded-2xl border border-parchment-200 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition book-card">
            <div>
                <div class="relative bg-parchment-100 pt-7 pb-6 px-6 flex justify-center border-b border-parchment-200/70">
                    ${book.badge ? `<span class="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-ink-900 text-amber-300 text-[10px] font-bold uppercase tracking-wider shadow-sm">${book.badge}</span>` : ''}
                    <div class="book-cover-wrap">
                        <a href="${book.detailUrl}" class="block w-36 aspect-[2/3] rounded-r-md overflow-hidden book-cover bg-slate-800">
                            <img src="${book.coverUrl}" alt="${book.title}" class="w-full h-full object-cover">
                        </a>
                    </div>
                </div>

                <div class="p-6 pb-4">
                    <div class="flex items-center justify-between text-xs mb-2">
                        <span class="font-semibold text-amberpress-600">${book.genre}</span>
                        <span class="text-slate-500 flex items-center gap-1">
                            <i class="fa-solid fa-star text-amber-400"></i>
                            <strong class="text-ink-900">${book.rating}</strong> (${book.reviews})
                        </span>
                    </div>

                    <a href="${book.detailUrl}" class="block group">
                        <h3 class="font-serif text-xl font-bold text-ink-900 group-hover:text-amberpress-600 transition">${book.title}</h3>
                    </a>
                    <p class="text-xs font-medium text-slate-500 mt-0.5">${book.subtitle}</p>
                    <p class="text-xs text-slate-600 mt-3 leading-relaxed line-clamp-3">${book.synopsis}</p>

                    <div class="flex flex-wrap gap-1.5 mt-4">
                        ${book.formats.map(fmt => {
        const f = FORMAT_LABELS[fmt];
        return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium ${f.cls}">
                                <i class="fa-solid ${f.icon} text-[10px]"></i> ${f.label}
                            </span>`;
    }).join('')}
                    </div>
                </div>
            </div>

            <div class="px-6 py-4 bg-parchment-50/70 border-t border-parchment-200/70 flex items-center justify-between">
                <div>
                    <span class="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">${editionsLabel}</span>
                    <span class="text-sm font-bold text-ink-900">${book.priceRange}</span>
                </div>
                <a href="${book.detailUrl}" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ink-900 hover:bg-amberpress-600 text-white text-xs font-semibold transition">
                    <span>${detailsBtnLabel}</span>
                    <i class="fa-solid fa-arrow-right text-[11px]"></i>
                </a>
            </div>
        </article>
    `).join('');
}

// Initialize Page
async function init() {
    try {
        const response = await fetch('data/strings.json');
        UI_STRINGS = await response.json();
        applyStrings(UI_STRINGS);
    } catch (err) {
        console.error('Could not load data/strings.json. Ensure you are running via a web server or GitHub Pages.', err);
    }

    renderBooks('all');

    // Filter Buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    const bookSearch = document.getElementById('bookSearch');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => {
                b.classList.remove('active', 'bg-white', 'text-ink-900', 'shadow-sm');
                b.classList.add('text-slate-600');
            });
            btn.classList.add('active', 'bg-white', 'text-ink-900', 'shadow-sm');
            btn.classList.remove('text-slate-600');
            renderBooks(btn.dataset.filter, bookSearch.value);
        });
    });
    bookSearch.addEventListener('input', (e) => {
        const activeFormat = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
        renderBooks(activeFormat, e.target.value);
    });
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
        document.getElementById('mobileMenu').classList.toggle('hidden');
    });
}
document.addEventListener('DOMContentLoaded', init); 