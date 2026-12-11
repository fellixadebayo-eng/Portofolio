import { getApiUrl, normalizeWork } from './api.js';
import { openDetailModal } from './modal.js';
import { renderWorksGrid } from './render.js';
import { initThemeToggle } from './theme.js';

let privateToken = '';
let privateWorks = [];

function wireDropdownAndMobileMenu() {
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileNav.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
    });
  }

  const dropBtn = document.getElementById('header-dropdown-btn');
  const dropMenu = document.getElementById('header-dropdown-menu');
  const dropWrap = document.getElementById('header-access-dropdown');
  if (dropBtn && dropMenu && dropWrap) {
    const closeMenu = () => {
      dropMenu.classList.add('hidden');
      dropBtn.setAttribute('aria-expanded', 'false');
    };
    dropBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = dropMenu.classList.contains('hidden');
      dropMenu.classList.toggle('hidden', !willOpen);
      dropBtn.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (e) => {
      if (!dropWrap.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }
}

async function callPrivateApi(payload) {
  const apiUrl = getApiUrl();
  if (!apiUrl) {
    throw new Error('URL Google Apps Script belum dikonfigurasi.');
  }
  const res = await fetch(apiUrl, {
    method: 'POST',
    redirect: 'follow',
    cache: 'no-store',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Gagal menghubungi server (${res.status}).`);
  const json = await res.json();
  if (json.status !== 'success') {
    throw new Error(json.message || 'Autentikasi gagal.');
  }
  return json;
}

function populateCategoryOptions() {
  const select = document.getElementById('private-category-select');
  if (!select) return;
  const currentVal = select.value;
  const categories = Array.from(new Set(privateWorks.map((w) => w.kategori).filter(Boolean)));
  select.innerHTML = '';
  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = 'Semua Kategori';
  select.appendChild(allOpt);
  for (const cat of categories) {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  }
  if (categories.includes(currentVal)) select.value = currentVal;
}

function renderPrivateList() {
  const query = (document.getElementById('private-search-input')?.value || '').trim().toLowerCase();
  const cat = document.getElementById('private-category-select')?.value || 'all';

  const filtered = privateWorks.filter((w) => {
    if (cat !== 'all' && w.kategori !== cat) return false;
    if (query) {
      const hay = `${w.judul} ${w.kategori} ${w.deskripsi}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const countEl = document.getElementById('private-result-count');
  if (countEl) {
    countEl.textContent = `Menampilkan ${filtered.length} dari ${privateWorks.length} entri privat`;
  }

  renderWorksGrid(document.getElementById('private-works-list'), filtered, openDetailModal);
}

function lockPrivateView() {
  privateToken = '';
  privateWorks = [];
  const pwdInput = document.getElementById('private-password-input');
  if (pwdInput) pwdInput.value = '';
  document.getElementById('private-content')?.classList.add('hidden');
  document.getElementById('private-gate')?.classList.remove('hidden');
}

function unlockPrivateView(token, rows) {
  privateToken = token;
  privateWorks = (Array.isArray(rows) ? rows : [])
    .map(normalizeWork)
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
  document.getElementById('private-gate')?.classList.add('hidden');
  document.getElementById('private-content')?.classList.remove('hidden');
  populateCategoryOptions();
  renderPrivateList();
}

function init() {
  initThemeToggle();
  wireDropdownAndMobileMenu();

  const form = document.getElementById('private-login-form');
  const pwdInput = document.getElementById('private-password-input');
  const errEl = document.getElementById('private-login-error');
  const submitBtn = document.getElementById('private-submit-btn');

  if (form && pwdInput && errEl && submitBtn) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = pwdInput.value.trim();
      if (!password) return;
      errEl.classList.add('hidden');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Memverifikasi...';
      try {
        const res = await callPrivateApi({ action: 'private_login', password });
        unlockPrivateView(res.token, res.data);
      } catch (err) {
        errEl.textContent = err.message || 'Kata sandi salah.';
        errEl.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Buka Catatan Privat';
      }
    });
  }

  document.getElementById('private-lock-btn')?.addEventListener('click', lockPrivateView);
  document.getElementById('private-refresh-btn')?.addEventListener('click', async () => {
    if (!privateToken) return lockPrivateView();
    try {
      const res = await callPrivateApi({ action: 'private_list', token: privateToken });
      unlockPrivateView(privateToken, res.data);
    } catch {
      lockPrivateView();
    }
  });
  document.getElementById('private-search-input')?.addEventListener('input', renderPrivateList);
  document.getElementById('private-category-select')?.addEventListener('change', renderPrivateList);
}

document.addEventListener('DOMContentLoaded', init);
