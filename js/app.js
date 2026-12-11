import { extractAllCategories, loadWorks } from './api.js';
import { CONFIG } from './config.js';
import { openDetailModal } from './modal.js';
import {
  renderCategoryNav,
  renderProfile,
  renderRecruiterCvSection,
  renderShowcaseList,
  renderStats,
  renderWorksGrid,
} from './render.js';
import { initThemeToggle } from './theme.js';

let allWorks = [];
let currentProfile = null;
let currentCvEntries = [];
let currentCvDriveUrl = '';
let currentSource = 'local';

function getPageKind() {
  const path = window.location.pathname;
  if (path.endsWith('category.html')) return 'category';
  if (path.endsWith('showcase.html')) return 'showcase';
  return 'index';
}

function getQueryCategory() {
  const params = new URLSearchParams(window.location.search);
  return (params.get('cat') || '').trim();
}

function wireMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const nav = document.getElementById('mobile-nav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const isHidden = nav.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', String(!isHidden));
  });
}

function wireHeaderDropdown() {
  const btn = document.getElementById('header-dropdown-btn');
  const menu = document.getElementById('header-dropdown-menu');
  const wrap = document.getElementById('header-access-dropdown');
  if (!btn || !menu || !wrap) return;

  const closeMenu = () => {
    menu.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = menu.classList.contains('hidden');
    menu.classList.toggle('hidden', !willOpen);
    btn.setAttribute('aria-expanded', String(willOpen));
  });

  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) closeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Abaikan jika browser atau pratinjau sandbox membatasi Service Worker
    });
  }
}

function applyFiltersAndRender() {
  const pageKind = getPageKind();
  const categories = extractAllCategories(allWorks);

  renderProfile(currentProfile);

  if (pageKind === 'showcase') {
    renderShowcaseView();
    return;
  }

  const searchInput = document.getElementById('live-search-input');
  const mediaSelect = document.getElementById('media-filter-select');
  const query = (searchInput?.value || '').trim().toLowerCase();
  const mediaType = mediaSelect?.value || 'all';
  const activeCat = pageKind === 'category' ? getQueryCategory() : '';

  renderStats({ works: allWorks, categories, source: currentSource });
  renderCategoryNav(
    document.getElementById('dynamic-category-nav'),
    categories,
    allWorks,
    activeCat
  );

  if (pageKind === 'category') {
    updateCategoryHeader(activeCat);
  }

  const filtered = allWorks.filter((work) => {
    if (activeCat && work.kategori.toLowerCase() !== activeCat.toLowerCase()) {
      return false;
    }
    if (mediaType !== 'all' && work.tipe_media !== mediaType) {
      return false;
    }
    if (query) {
      const hay = `${work.judul} ${work.kategori} ${work.deskripsi}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const countEl = document.getElementById('works-result-count');
  if (countEl) {
    countEl.textContent = `Menampilkan ${filtered.length} dari ${allWorks.length} entri`;
  }

  renderWorksGrid(document.getElementById('works-grid'), filtered, openDetailModal);
}

function updateCategoryHeader(activeCat) {
  const titleEl = document.getElementById('category-page-title');
  const descEl = document.getElementById('category-page-desc');
  const sepEl = document.getElementById('breadcrumb-cat-sep');
  const crumbEl = document.getElementById('breadcrumb-cat-name');

  const siteLabel = currentProfile?.site_name || 'Portofolio';

  if (!activeCat) {
    if (titleEl) titleEl.textContent = 'Semua Kategori';
    if (descEl) {
      descEl.textContent =
        'Jelajahi seluruh proyek, dokumen, dan catatan terbuka dari semua kategori Digital Museum.';
    }
    sepEl?.classList.add('hidden');
    crumbEl?.classList.add('hidden');
    document.title = `Kategori Karya — ${siteLabel}`;
    return;
  }

  if (titleEl) titleEl.textContent = activeCat;
  if (descEl) {
    descEl.textContent =
      CONFIG.CATEGORY_DESCRIPTIONS[activeCat] ||
      `Kumpulan karya, dokumentasi, dan catatan pada topik ${activeCat}.`;
  }
  if (sepEl && crumbEl) {
    sepEl.classList.remove('hidden');
    crumbEl.classList.remove('hidden');
    crumbEl.textContent = activeCat;
  }
  document.title = `${activeCat} — ${siteLabel}`;
}

function renderShowcaseView() {
  const picks = allWorks.filter((w) => w.is_recruiter_pick);

  const countEl = document.getElementById('showcase-count');
  if (countEl) {
    countEl.textContent = `${picks.length} karya unggulan siap ditinjau`;
  }

  renderShowcaseList(document.getElementById('showcase-list'), picks, openDetailModal);
  renderRecruiterCvSection(currentCvEntries, currentCvDriveUrl);
}

async function refreshWorks(forceRefresh = false) {
  try {
    const result = await loadWorks({
      forceRefresh,
      onBackgroundUpdate: (freshItems, freshProfile, freshCv, freshCvUrl) => {
        allWorks = freshItems;
        if (freshProfile) currentProfile = freshProfile;
        if (Array.isArray(freshCv)) currentCvEntries = freshCv;
        if (typeof freshCvUrl === 'string') currentCvDriveUrl = freshCvUrl;
        currentSource = 'remote';
        applyFiltersAndRender();
      },
    });
    allWorks = result.items;
    if (result.profile) currentProfile = result.profile;
    if (Array.isArray(result.cvEntries)) currentCvEntries = result.cvEntries;
    if (typeof result.cvDriveUrl === 'string') currentCvDriveUrl = result.cvDriveUrl;
    currentSource = result.source;
    applyFiltersAndRender();
  } catch (err) {
    const countEl = document.getElementById('works-result-count') || document.getElementById('showcase-count');
    if (countEl) {
      countEl.textContent = `Gagal memuat data: ${err.message}`;
    }
  } finally {
    document.documentElement.classList.remove('dg-hydrating');
  }
}

function init() {
  initThemeToggle();
  wireMobileMenu();
  wireHeaderDropdown();
  registerServiceWorker();

  const searchInput = document.getElementById('live-search-input');
  const mediaSelect = document.getElementById('media-filter-select');
  const refreshBtn = document.getElementById('refresh-data-btn');

  if (searchInput) {
    searchInput.addEventListener('input', applyFiltersAndRender);
  }
  if (mediaSelect) {
    mediaSelect.addEventListener('change', applyFiltersAndRender);
  }
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => refreshWorks(true));
  }

  refreshWorks(false);
}

document.addEventListener('DOMContentLoaded', init);
