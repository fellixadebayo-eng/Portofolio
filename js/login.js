import {
  clearSecuritySessionFlags,
  getAccessTier,
  isAuthorizedAdmin,
  logOutAdmin,
  markVaultStep1Unlocked,
  signInPrivateGuest,
  signInWithGoogle,
  subscribeAuth,
} from './firebase.js';
import { loadWorksForTier } from './firestore-crud.js';
import { openDetailModal } from './modal.js';
import { renderWorksGrid } from './render.js';
import { initThemeToggle } from './theme.js';

const $ = (id) => document.getElementById(id);

function showView(viewName) {
  $('login-loading')?.classList.toggle('hidden', viewName !== 'loading');
  $('login-form-view')?.classList.toggle('hidden', viewName !== 'login');
  $('login-unauthorized-view')?.classList.toggle('hidden', viewName !== 'unauthorized');
  $('login-active-view')?.classList.toggle('hidden', viewName !== 'active');
}

function showError(message = '') {
  const errEl = $('login-error');
  if (!errEl) return;
  if (!message) {
    errEl.classList.add('hidden');
    errEl.textContent = '';
    return;
  }
  errEl.textContent = message;
  errEl.classList.remove('hidden');
}

async function renderAuthorizedWorks(tier) {
  const countEl = $('active-works-count');
  const gridEl = $('active-works-grid');
  if (countEl) countEl.textContent = 'Memuat arsip...';

  try {
    const items = await loadWorksForTier(tier);
    const restricted = items.filter((w) => w.visibility !== 'public' || w.is_private);
    if (countEl) {
      countEl.textContent = `${restricted.length} item terbatas dapat diakses`;
    }
    renderWorksGrid(gridEl, restricted, openDetailModal);
  } catch (err) {
    if (countEl) {
      countEl.textContent = 'Belum dapat memuat arsip terbatas (periksa aturan Firestore).';
    }
    renderWorksGrid(gridEl, [], openDetailModal);
  }
}

async function handleSignedInUser(user) {
  if (!user) {
    clearSecuritySessionFlags();
    showView('login');
    return;
  }

  const tier = getAccessTier(user);
  if (tier === 'public') {
    const emailEl = $('login-unauth-email');
    if (emailEl) emailEl.textContent = user.email || '(tanpa email)';
    showView('unauthorized');
    return;
  }

  const isOwner = isAuthorizedAdmin(user);
  if (isOwner) {
    markVaultStep1Unlocked(user.uid);
  }
  const tierName = tier === 'password' ? 'Tamu' : tier === 'rekan' ? 'Rekan' : tier === 'keluarga' ? 'Keluarga' : 'Personal';

  $('active-tier-kicker').textContent = isOwner ? 'Tingkat Akses · Personal (Pemilik)' : `Tingkat Akses · ${tierName}`;
  $('active-tier-title').textContent = isOwner ? 'Akses Personal Aktif' : `Akses ${tierName} Aktif`;
  $('active-tier-desc').textContent = isOwner
    ? `Masuk sebagai ${user.email}. Anda dapat membuka seluruh dokumen dan Ruang Pengelola.`
    : `Anda dapat membuka seluruh dokumen dan catatan bertanda Umum maupun ${tierName}.`;
  $('active-admin-link')?.classList.toggle('hidden', !isOwner);

  showView('active');
  await renderAuthorizedWorks(tier);
}

function init() {
  initThemeToggle();

  const pwForm = $('login-password-form');
  const pwInput = $('login-password-input');
  const pwBtn = $('login-password-btn');
  const googleBtn = $('login-google-btn');

  if (pwForm) {
    pwForm.onsubmit = async (e) => {
      e.preventDefault();
      showError('');
      const password = pwInput?.value || '';
      if (!password) return;
      if (pwBtn) pwBtn.disabled = true;
      try {
        await signInPrivateGuest(password);
        if (pwInput) pwInput.value = '';
      } catch (err) {
        const code = err?.code || '';
        if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
          showError('Password tidak sesuai. Silakan periksa kembali.');
        } else if (code === 'auth/too-many-requests') {
          showError('Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.');
        } else {
          showError(err?.message || 'Gagal masuk dengan password.');
        }
      } finally {
        if (pwBtn) pwBtn.disabled = false;
      }
    };
  }

  if (googleBtn) {
    googleBtn.onclick = async () => {
      showError('');
      try {
        const cred = await signInWithGoogle();
        if (isAuthorizedAdmin(cred?.user)) {
          markVaultStep1Unlocked(cred.user.uid);
        }
      } catch (err) {
        if (err?.code !== 'auth/popup-closed-by-user') {
          showError(err?.message || 'Gagal masuk dengan akun Google.');
        }
      }
    };
  }

  const handleLogout = () => logOutAdmin().catch(() => {});
  $('active-logout-btn')?.addEventListener('click', handleLogout);
  $('login-unauth-logout-btn')?.addEventListener('click', handleLogout);

  subscribeAuth(handleSignedInUser).catch((err) => {
    showView('login');
    showError(err?.message || 'Gagal memuat layanan autentikasi.');
  });
}

document.addEventListener('DOMContentLoaded', init);
