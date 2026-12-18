import { extractAllCategories, getCachedWorks } from './api.js';
import { loadPrivateWorks } from './firestore-crud.js';
import {
  clearSecuritySessionFlags,
  isAuthorizedAdmin,
  isPrivateViewer,
  logOutAdmin,
  markVaultStep1Unlocked,
  signInPrivateGuest,
  signInWithGoogle,
  subscribeAuth,
} from './firebase.js';
import { openDetailModal } from './modal.js';
import { renderPortfolioDropdown, renderWorksGrid, wirePortfolioDropdown } from './render.js';
import { initThemeToggle } from './theme.js';

let privateWorks = [];

function wireMobileMenu() {
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (mobileBtn && mobileNav && mobileBtn.dataset.dgMobBound !== '1') {
    mobileBtn.dataset.dgMobBound = '1';
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileNav.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
    });
  }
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

function showGate(errorMsg = '', allowSwitchAccount = false) {
  clearSecuritySessionFlags();
  privateWorks = [];
  document.getElementById('private-content')?.classList.add('hidden');
  document.getElementById('private-gate')?.classList.remove('hidden');
  document.getElementById('open-backoffice-btn')?.classList.add('hidden');

  const errEl = document.getElementById('private-login-error');
  if (errEl) {
    errEl.textContent = errorMsg;
    errEl.classList.toggle('hidden', !errorMsg);
  }
  document
    .getElementById('private-switch-account-btn')
    ?.classList.toggle('hidden', !allowSwitchAccount);
}

async function loadAndShowPrivate(isOwner = false) {
  try {
    privateWorks = await loadPrivateWorks();
    document.getElementById('private-gate')?.classList.add('hidden');
    document.getElementById('private-content')?.classList.remove('hidden');
    document.getElementById('open-backoffice-btn')?.classList.toggle('hidden', !isOwner);
    const badgeEl = document.getElementById('private-access-badge');
    if (badgeEl) {
      badgeEl.textContent = isOwner
        ? 'Arsip Privat Terverifikasi (Mode Pemilik)'
        : 'Arsip Privat Terverifikasi (Akses Tamu)';
    }
    populateCategoryOptions();
    renderPrivateList();
  } catch (err) {
    showGate(`Gagal memuat catatan privat: ${err.message}`, true);
  }
}

async function init() {
  initThemeToggle();
  wireMobileMenu();
  wirePortfolioDropdown();
  renderPortfolioDropdown(extractAllCategories(getCachedWorks() || []));

  document.getElementById('private-password-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('private-login-error');
    const pwdInput = document.getElementById('private-password-input');
    const submitBtn = document.getElementById('private-password-submit');
    const password = pwdInput?.value || '';
    errEl?.classList.add('hidden');
    if (!password) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Memeriksa...';
    }
    try {
      await signInPrivateGuest(password);
      if (pwdInput) pwdInput.value = '';
    } catch (err) {
      const code = err?.code || '';
      let msg = err?.message || 'Gagal membuka halaman privat.';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        msg = 'Password salah. Periksa kembali password dari pemilik.';
      } else if (code === 'auth/user-not-found') {
        msg = 'Akun akses tamu belum dibuat di Firebase Console Authentication (tamu@fellix.id).';
      } else if (code === 'auth/operation-not-allowed') {
        msg = 'Provider Email/Password belum diaktifkan di Firebase Console Authentication.';
      } else if (code === 'auth/too-many-requests') {
        msg = 'Terlalu banyak percobaan gagal. Coba beberapa menit lagi.';
      }
      if (errEl) {
        errEl.textContent = msg;
        errEl.classList.remove('hidden');
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Buka Halaman Privat';
      }
    }
  });

  document.getElementById('private-google-btn')?.addEventListener('click', async () => {
    const errEl = document.getElementById('private-login-error');
    errEl?.classList.add('hidden');
    try {
      await signInWithGoogle();
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message || 'Gagal masuk dengan Google.';
        errEl.classList.remove('hidden');
      }
    }
  });

  const handleSignOut = () => logOutAdmin().catch(() => {});
  document.getElementById('private-lock-btn')?.addEventListener('click', handleSignOut);
  document.getElementById('private-switch-account-btn')?.addEventListener('click', handleSignOut);
  document.getElementById('private-refresh-btn')?.addEventListener('click', async () => {
    await loadAndShowPrivate(
      !document.getElementById('open-backoffice-btn')?.classList.contains('hidden')
    );
  });
  document.getElementById('private-search-input')?.addEventListener('input', renderPrivateList);
  document.getElementById('private-category-select')?.addEventListener('change', renderPrivateList);

  document.getElementById('open-backoffice-btn')?.addEventListener('click', () => {
    window.location.href = './studio-9f4k2m.html';
  });

  try {
    await subscribeAuth(async (user) => {
      if (!user) {
        showGate('', false);
        return;
      }
      if (!isPrivateViewer(user)) {
        showGate(`Akun ${user.email || ''} tidak memiliki izin melihat halaman privat.`, true);
        return;
      }
      const isOwner = isAuthorizedAdmin(user);
      if (isOwner) {
        markVaultStep1Unlocked(user.uid);
      } else {
        clearSecuritySessionFlags();
      }
      await loadAndShowPrivate(isOwner);
    });
  } catch (err) {
    showGate(err.message, false);
  }
}

document.addEventListener('DOMContentLoaded', init);
