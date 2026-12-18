import { extractAllCategories } from './api.js';
import { uploadImageToCloudinary } from './cloudinary.js';
import {
  deleteCvFromFirestore,
  deleteWorkFromFirestore,
  importJsonBundleToFirestore,
  loadAdminBundle,
  saveCvToFirestore,
  saveProfileToFirestore,
  saveWorkToFirestore,
  seedInitialDataToFirestore,
} from './firestore-crud.js';
import {
  isAuthorizedAdmin,
  logOutAdmin,
  signInWithGoogle,
  subscribeAuth,
} from './firebase.js';
import {
  addLinkRow,
  readWorkLinks,
  renderAdminCvList,
  renderAdminWorksList,
  renderWorkImagePreview,
  setWorkLinks,
  updateCvFormLabels,
} from './admin-ui.js';
import { initThemeToggle } from './theme.js';

const $ = (id) => document.getElementById(id);
let state = { works: [], cv: [], profile: {} };

function setStatus(msg, isError = false) {
  const el = $('admin-status');
  if (!el) return;
  el.textContent = msg;
  el.className = `text-xs ${isError ? 'text-red-600 dark:text-red-400' : 'text-[#57534e] dark:text-[#a8a29e]'}`;
}

function showGate(viewName, email = '') {
  $('admin-auth-loading')?.classList.toggle('hidden', viewName !== 'loading');
  $('admin-auth-gate')?.classList.toggle('hidden', viewName !== 'login');
  $('admin-unauthorized')?.classList.toggle('hidden', viewName !== 'unauthorized');
  $('admin-dashboard')?.classList.toggle('hidden', viewName !== 'dashboard');
  $('admin-logout-btn')?.classList.toggle('hidden', viewName !== 'dashboard');

  const emailEl = $('admin-user-email');
  if (emailEl) emailEl.textContent = viewName === 'dashboard' ? email : '';
  const unauthEl = $('unauthorized-email');
  if (unauthEl && viewName === 'unauthorized') unauthEl.textContent = email || '(tanpa email)';
}

function renderDashboardLists() {
  const datalist = $('w-cat-list');
  if (datalist) {
    datalist.innerHTML = '';
    for (const c of extractAllCategories(state.works)) {
      const opt = document.createElement('option');
      opt.value = c;
      datalist.appendChild(opt);
    }
  }

  renderAdminWorksList(state.works, async (id) => {
    setStatus('Menghapus karya dari Firestore...');
    await deleteWorkFromFirestore(id);
    await refreshDashboard();
  });

  renderAdminCvList(state.cv, async (id) => {
    setStatus('Menghapus entri CV dari Firestore...');
    await deleteCvFromFirestore(id);
    await refreshDashboard();
  });

  document.querySelectorAll('[data-pkey]').forEach((el) => {
    let val = state.profile[el.dataset.pkey] || '';
    if (el.dataset.pkey === 'about_card_2_desc' && val.includes('|') && !val.includes('\n')) {
      val = val
        .split(/\s*\|\s*/)
        .filter(Boolean)
        .map((item) => `- ${item}`)
        .join('\n');
    }
    el.value = val;
  });
}

async function refreshDashboard() {
  setStatus('Memuat data dari Cloud Firestore...');
  try {
    const bundle = await loadAdminBundle();
    state = { works: bundle.works, cv: bundle.cvEntries, profile: bundle.profile };
    renderDashboardLists();
    setStatus(
      bundle.isSeeded
        ? `Terhubung ke Cloud Firestore (${state.works.length} karya, ${state.cv.length} entri CV).`
        : 'Firestore masih kosong. Klik "Isi Data Awal ke Firestore" untuk memindahkan data bawaan.'
    );
  } catch (err) {
    setStatus(`Gagal memuat Firestore: ${err.message}`, true);
  }
}

function wireDashboardEvents() {
  document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll('.admin-tab-btn').forEach((b) => {
        const active = b === btn;
        b.className = active
          ? 'admin-tab-btn px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#141413] text-[#faf9f6] dark:bg-[#f4f3ee] dark:text-[#141413]'
          : 'admin-tab-btn px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] text-[#57534e] dark:text-[#a8a29e]';
      });
      document.querySelectorAll('.admin-panel').forEach((panel) => {
        panel.classList.toggle('hidden', panel.id !== `tab-${btn.dataset.tab}`);
      });
    };
  });

  $('w-add-link').onclick = () => addLinkRow('Instagram', '');
  $('w-link-file').addEventListener('input', renderWorkImagePreview);
  $('cv-tipe').addEventListener('change', updateCvFormLabels);

  $('w-cloud-upload').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setStatus(`Mengunggah ${files.length} gambar ke Cloudinary...`);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const res = await uploadImageToCloudinary(file);
        uploadedUrls.push(res.url);
      }
      const prev = ($('w-link-file').value || '').trim();
      $('w-link-file').value = [prev, ...uploadedUrls].filter(Boolean).join('\n');
      renderWorkImagePreview();
      setStatus(`${uploadedUrls.length} gambar berhasil diunggah ke Cloudinary.`);
    } catch (err) {
      setStatus(err.message, true);
    } finally {
      e.target.value = '';
    }
  });

  $('p-avatar-upload').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus('Mengunggah foto profil ke Cloudinary...');
    try {
      const res = await uploadImageToCloudinary(file);
      $('p-avatar').value = res.url;
      setStatus('Foto profil berhasil diunggah. Klik "Simpan Semua Profil" untuk menyimpan.');
    } catch (err) {
      setStatus(err.message, true);
    } finally {
      e.target.value = '';
    }
  });

  $('work-form').onsubmit = async (e) => {
    e.preventDefault();
    setStatus('Menyimpan karya ke Cloud Firestore...');
    try {
      await saveWorkToFirestore({
        id: $('w-id').value,
        judul: $('w-judul').value,
        tanggal: $('w-tanggal').value,
        tipe_media: $('w-media').value,
        kategori: $('w-kategori').value,
        deskripsi: $('w-deskripsi').value,
        link_file: $('w-link-file').value,
        link_demo: readWorkLinks(),
        is_recruiter_pick: $('w-pick').checked,
        is_private: $('w-priv').checked,
      });
      $('work-form').reset();
      $('w-id').value = '';
      setWorkLinks('');
      renderWorkImagePreview();
      await refreshDashboard();
    } catch (err) {
      setStatus(`Gagal menyimpan karya: ${err.message}`, true);
    }
  };

  $('w-reset').onclick = () => {
    $('work-form').reset();
    $('w-id').value = '';
    setWorkLinks('');
    renderWorkImagePreview();
  };

  $('cv-form').onsubmit = async (e) => {
    e.preventDefault();
    setStatus('Menyimpan entri CV ke Cloud Firestore...');
    try {
      await saveCvToFirestore({
        id: $('cv-id').value,
        tipe: $('cv-tipe').value,
        institusi_perusahaan: $('cv-inst').value,
        gelar_posisi: $('cv-role').value,
        periode_tahun: $('cv-period').value,
        ipk: $('cv-ipk').value,
        prestasi: $('cv-prestasi').value,
        deskripsi_singkat: $('cv-desc').value,
      });
      $('cv-form').reset();
      $('cv-id').value = '';
      updateCvFormLabels();
      await refreshDashboard();
    } catch (err) {
      setStatus(`Gagal menyimpan CV: ${err.message}`, true);
    }
  };

  $('cv-reset').onclick = () => {
    $('cv-form').reset();
    $('cv-id').value = '';
    updateCvFormLabels();
  };

  $('tab-profile').onsubmit = async (e) => {
    e.preventDefault();
    setStatus('Menyimpan profil ke Cloud Firestore...');
    try {
      const payload = {};
      document.querySelectorAll('[data-pkey]').forEach((el) => {
        payload[el.dataset.pkey] = el.value;
      });
      await saveProfileToFirestore(payload);
      await refreshDashboard();
    } catch (err) {
      setStatus(`Gagal menyimpan profil: ${err.message}`, true);
    }
  };

  $('seed-firestore-btn').onclick = async () => {
    const seedBtn = $('seed-firestore-btn');
    if (seedBtn.dataset.armed !== '1') {
      seedBtn.dataset.armed = '1';
      seedBtn.textContent = 'Klik Lagi untuk Konfirmasi Migrasi';
      setTimeout(() => {
        seedBtn.dataset.armed = '';
        seedBtn.textContent = 'Isi Data Awal ke Firestore';
      }, 3500);
      return;
    }
    seedBtn.dataset.armed = '';
    seedBtn.textContent = 'Isi Data Awal ke Firestore';
    setStatus('Menulis data awal ke Cloud Firestore...');
    try {
      await seedInitialDataToFirestore();
      await refreshDashboard();
    } catch (err) {
      setStatus(`Gagal mengisi data awal: ${err.message}`, true);
    }
  };

  $('toggle-import-btn').onclick = () => $('import-json-panel')?.classList.toggle('hidden');
  $('close-import-btn').onclick = () => $('import-json-panel')?.classList.add('hidden');
  $('run-import-btn').onclick = async () => {
    const raw = ($('import-json-input')?.value || '').trim();
    if (!raw) return setStatus('Tempel teks JSON terlebih dahulu.', true);
    setStatus('Mengimpor data ke Cloud Firestore...');
    try {
      const summary = await importJsonBundleToFirestore(raw);
      $('import-json-input').value = '';
      $('import-json-panel')?.classList.add('hidden');
      await refreshDashboard();
      setStatus(
        `Impor selesai: ${summary.works} karya, ${summary.cv} entri CV${summary.profile ? ', dan profil' : ''} berhasil masuk ke Firestore.`
      );
    } catch (err) {
      setStatus(`Gagal impor JSON: ${err.message}`, true);
    }
  };
}

async function init() {
  initThemeToggle();
  setWorkLinks('');
  updateCvFormLabels();
  wireDashboardEvents();

  $('google-login-btn').onclick = async () => {
    const errEl = $('admin-login-error');
    errEl?.classList.add('hidden');
    try {
      await signInWithGoogle();
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message || 'Gagal masuk dengan Google.';
        errEl.classList.remove('hidden');
      }
    }
  };

  const handleSignOut = () => logOutAdmin().catch(() => {});
  $('admin-logout-btn').onclick = handleSignOut;
  $('unauthorized-logout-btn').onclick = handleSignOut;

  try {
    await subscribeAuth(async (user) => {
      if (!user) return showGate('login');
      if (!isAuthorizedAdmin(user)) return showGate('unauthorized', user.email || '');
      showGate('dashboard', user.email || '');
      await refreshDashboard();
    });
  } catch (err) {
    showGate('login');
    const errEl = $('admin-login-error');
    if (errEl) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  }
}

document.addEventListener('DOMContentLoaded', init);
