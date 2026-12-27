import { extractAllCategories, loadWorks } from './api.js';
import { CONFIG } from './config.js';
import { openDetailModal } from './modal.js';
import {
  renderCategoryNav,
  renderPortfolioDropdown,
  renderProfile,
  renderRecruiterCvSection,
  renderShowcaseList,
  renderStats,
  renderWorksGrid,
  wirePortfolioDropdown,
} from './render.js';
import { initThemeToggle } from './theme.js';
import { loadAccessGroups } from './access-groups.js';
import { getRoomDescription, getRoomSubtitle, isPasswordTier, resolveMuseumRoom } from './museum.js';
import { getAccessTier, subscribeAuth } from './firebase.js';
import { loadWorksCatalog, loadWorksForTier } from './firestore-crud.js';
import { openUnlockModal } from './unlock-modal.js';

let allWorks = [];
let lockedCatalogWorks = [];
let unlockedTierWorks = [];
let currentAccessTier = 'public';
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
  if (!btn || !nav || btn.dataset.dgMobBound === '1') return;
  btn.dataset.dgMobBound = '1';

  btn.addEventListener('click', () => {
    const isHidden = nav.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', String(!isHidden));
  });
}

function wirePrivateEntry() {
  if (getPageKind() !== 'index') return;

  const triggerEl = document.querySelector('footer [data-profile="footer_text"]');
  if (triggerEl) {
    let tapCount = 0;
    let tapTimer = null;
    triggerEl.addEventListener('click', () => {
      tapCount += 1;
      clearTimeout(tapTimer);
      if (tapCount >= 3) {
        tapCount = 0;
        window.location.href = './login.html';
        return;
      }
      tapTimer = setTimeout(() => {
        tapCount = 0;
      }, 1500);
    });
  }

  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      window.location.href = './login.html';
    }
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
  syncHeroBioToggle();

  if (pageKind === 'showcase') {
    renderShowcaseView();
    return;
  }

  const searchInput = document.getElementById('live-search-input');
  const mediaSelect = document.getElementById('media-filter-select');
  const query = (searchInput?.value || '').trim().toLowerCase();
  const mediaType = mediaSelect?.value || 'all';
  const activeCat = pageKind === 'category' ? getQueryCategory() : '';
  const activeRoom = activeCat ? resolveMuseumRoom(activeCat) : '';

  const mergedMap = new Map();
  for (const w of allWorks) {
    if (w.kategori !== 'Perpustakaan') mergedMap.set(w.id, w);
  }
  for (const stub of lockedCatalogWorks) {
    if (stub.kategori !== 'Perpustakaan' && !mergedMap.has(stub.id)) {
      mergedMap.set(stub.id, stub);
    }
  }
  for (const uw of unlockedTierWorks) {
    if (uw.kategori !== 'Perpustakaan') {
      mergedMap.set(uw.id, uw);
    }
  }
  const portfolioWorks = Array.from(mergedMap.values()).sort((a, b) =>
    (b.tanggal || '').localeCompare(a.tanggal || '')
  );

  renderPortfolioDropdown(categories, activeRoom);
  renderStats({ works: portfolioWorks, categories, source: currentSource });
  renderCategoryNav(
    document.getElementById('dynamic-category-nav'),
    categories,
    portfolioWorks,
    activeRoom
  );

  if (pageKind === 'category') {
    updateCategoryHeader(activeRoom);
  }

  const filtered = portfolioWorks.filter((work) => {
    if (activeRoom && work.kategori !== activeRoom) {
      return false;
    }
    if (mediaType !== 'all' && work.tipe_media !== mediaType) {
      return false;
    }
    if (query) {
      const hay = `${work.judul} ${work.kategori} ${work.subCategory || ''} ${work.deskripsi}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const countEl = document.getElementById('works-result-count');
  if (countEl) {
    countEl.textContent = activeRoom
      ? `${filtered.length} karya di ruangan ${activeRoom}`
      : `${filtered.length} karya di seluruh portofolio`;
  }

  const handleOpenWork = (work) => {
    if (work.isLockedStub) {
      openUnlockModal({
        title: work.judul,
        visibility: work.visibility,
        onUnlocked: async (tier) => {
          currentAccessTier = tier;
          await loadLockedAndUnlockedWorks(tier);
          applyFiltersAndRender();
          const refreshed = unlockedTierWorks.find((x) => x.id === work.id);
          if (refreshed) openDetailModal(refreshed);
        },
      });
      return;
    }
    openDetailModal(work);
  };

  renderWorksGrid(document.getElementById('works-grid'), filtered, handleOpenWork);
}

function updateCategoryHeader(activeCat) {
  const titleEl = document.getElementById('category-page-title');
  const descEl = document.getElementById('category-page-desc');
  const sepEl = document.getElementById('breadcrumb-cat-sep');
  const crumbEl = document.getElementById('breadcrumb-cat-name');

  const siteLabel = currentProfile?.site_name || 'Portofolio';

  if (!activeCat) {
    if (titleEl) titleEl.textContent = 'Semua Ruangan';
    if (descEl) {
      descEl.textContent =
        'Jelajahi seluruh proyek, desain, dan arsip kegiatan dari ketiga ruangan portofolio.';
    }
    sepEl?.classList.add('hidden');
    crumbEl?.classList.add('hidden');
    document.title = `Semua Ruangan — ${siteLabel}`;
    return;
  }

  const subtitle = getRoomSubtitle(activeCat);
  if (titleEl) titleEl.textContent = subtitle ? `${activeCat} — ${subtitle}` : activeCat;
  if (descEl) {
    descEl.textContent =
      getRoomDescription(activeCat) ||
      CONFIG.CATEGORY_DESCRIPTIONS[activeCat] ||
      `Kumpulan karya, dokumentasi, dan catatan pada ruangan ${activeCat}.`;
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

function syncHeroBioToggle() {
  const bioEl = document.querySelector('[data-profile="hero_bio"]');
  const toggleBtn = document.getElementById('hero-bio-toggle');
  if (!bioEl || !toggleBtn) return;

  const text = (bioEl.textContent || '').trim();
  const isLong = text.length > 165 || text.includes('\n');
  toggleBtn.classList.toggle('is-visible', isLong);

  if (toggleBtn.dataset.dgBioBound !== '1') {
    toggleBtn.dataset.dgBioBound = '1';
    toggleBtn.addEventListener('click', () => {
      const clamped = bioEl.classList.toggle('dg-bio-clamped');
      toggleBtn.textContent = clamped ? 'Selengkapnya' : 'Ringkas';
      toggleBtn.setAttribute('aria-expanded', String(!clamped));
    });
  }
}

function init() {
  initThemeToggle();
  wireMobileMenu();
  wirePortfolioDropdown();
  renderPortfolioDropdown(CONFIG.DEFAULT_CATEGORIES, getPageKind() === 'category' ? getQueryCategory() : '');
  wirePrivateEntry();
  registerServiceWorker();
  syncHeroBioToggle();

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

  if (getPageKind() !== 'showcase') {
    loadAccessGroups()
      .catch(() => {})
      .finally(() => {
        subscribeAuth(async (user) => {
          currentAccessTier = getAccessTier(user);
          await loadLockedAndUnlockedWorks(currentAccessTier);
          applyFiltersAndRender();
        }).catch(() => {});
      });
  }
}

async function loadLockedAndUnlockedWorks(tier) {
  try {
    lockedCatalogWorks = await loadWorksCatalog();
  } catch {
    lockedCatalogWorks = [];
  }
  try {
    if (tier === 'personal' || isPasswordTier(tier)) {
      unlockedTierWorks = await loadWorksForTier(tier);
    } else {
      unlockedTierWorks = [];
    }
  } catch {
    unlockedTierWorks = [];
  }
}

document.addEventListener('DOMContentLoaded', init);
