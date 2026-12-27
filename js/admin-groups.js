import {
  deleteAccessGroupFromFirestore,
  generateFirestoreRulesSnippet,
  loadAccessGroups,
  saveAccessGroupToFirestore,
  slugifyGroupId,
} from './access-groups.js';
import { getAllVisibilityTiers, getPasswordGroups } from './museum.js';

const $ = (id) => document.getElementById(id);

let initialized = false;
let emailTouched = false;
let onGroupsChangedCallback = null;

function setGroupStatus(msg, isError = false) {
  const el = $('groups-status');
  if (!el) return;
  el.textContent = msg;
  el.className = `text-xs ${isError ? 'text-red-600 dark:text-red-400' : 'text-[#525252] dark:text-[#a3a3a3]'}`;
}

function showFirebaseReminder(actionLabel, targetEmail, groups) {
  const box = $('groups-firebase-alert');
  const title = $('groups-alert-title');
  const body = $('groups-alert-body');
  const code = $('groups-rules-snippet');
  if (!box || !title || !body || !code) return;

  title.textContent = actionLabel;
  body.textContent = targetEmail
    ? `Tidak perlu edit firestore.rules lagi! Cukup buka Firebase Console → Authentication → Users lalu tambah/hapus akun "${targetEmail}" dengan password pilihan Anda.`
    : 'Daftar akun kelompok tamu yang terhubung dengan aturan Firestore otomatis:';
  code.textContent = generateFirestoreRulesSnippet(groups);
  box.classList.remove('hidden');
}

export function syncVisibilitySelectOptions() {
  const tiers = getAllVisibilityTiers();

  const workSel = $('w-visibility');
  if (workSel) {
    const prev = workSel.value || 'public';
    workSel.innerHTML = '';
    for (const t of tiers) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent =
        t.id === 'public'
          ? 'Umum (Terbuka)'
          : t.id === 'personal'
            ? 'Personal (Pemilik)'
            : `${t.label} (Password ${t.label})`;
      workSel.appendChild(opt);
    }
    workSel.value = tiers.some((t) => t.id === prev) ? prev : 'public';
  }

  const bulkSel = $('lib-bulk-tier');
  if (bulkSel) {
    const prev = bulkSel.value || 'public';
    bulkSel.innerHTML = '';
    for (const t of tiers) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.label;
      bulkSel.appendChild(opt);
    }
    bulkSel.value = tiers.some((t) => t.id === prev) ? prev : 'public';
  }
}

function attachArmedDelete(btn, onConfirm) {
  btn.onclick = async () => {
    if (btn.dataset.armed !== '1') {
      btn.dataset.armed = '1';
      btn.textContent = 'Yakin?';
      setTimeout(() => {
        btn.dataset.armed = '';
        btn.textContent = 'Hapus';
      }, 3000);
      return;
    }
    btn.disabled = true;
    await onConfirm();
  };
}

function renderGroupsList() {
  const listEl = $('groups-list');
  if (!listEl) return;
  const groups = getPasswordGroups();
  listEl.innerHTML = '';

  if (groups.length === 0) {
    const p = document.createElement('p');
    p.className = 'text-xs text-[#737373] dark:text-[#a3a3a3]';
    p.textContent = 'Belum ada kelompok tamu.';
    listEl.appendChild(p);
    return;
  }

  for (const g of groups) {
    const row = document.createElement('div');
    row.className =
      'flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#ffffff] dark:bg-[#161614]';

    const info = document.createElement('div');
    info.className = 'min-w-0';

    const nameEl = document.createElement('p');
    nameEl.className = 'text-xs sm:text-sm font-medium text-[#111111] dark:text-[#f5f5f4] truncate';
    nameEl.textContent = g.label;

    const emailEl = document.createElement('p');
    emailEl.className = 'text-[11px] font-mono-tabular text-[#737373] dark:text-[#a3a3a3] truncate';
    emailEl.textContent = `${g.id} · ${g.email}`;

    info.append(nameEl, emailEl);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = 'Hapus';
    delBtn.className =
      'px-2.5 py-1 text-xs rounded-lg border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400 shrink-0';
    attachArmedDelete(delBtn, async () => {
      try {
        await deleteAccessGroupFromFirestore(g.id);
        const remaining = await loadAccessGroups();
        renderGroupsList();
        syncVisibilitySelectOptions();
        if (typeof onGroupsChangedCallback === 'function') onGroupsChangedCallback();
        setGroupStatus(`Kelompok "${g.label}" dihapus. Jangan lupa perbarui Firebase Auth & firestore.rules.`);
        showFirebaseReminder(`Kelompok "${g.label}" dihapus — perbarui Firebase`, g.email, remaining);
      } catch (err) {
        setGroupStatus(`Gagal menghapus kelompok: ${err.message}`, true);
      }
    });

    row.append(info, delBtn);
    listEl.appendChild(row);
  }
}

export async function refreshAdminAccessGroups() {
  await loadAccessGroups();
  renderGroupsList();
  syncVisibilitySelectOptions();
}

export function initAdminGroupsSection(onGroupsChanged) {
  onGroupsChangedCallback = onGroupsChanged;
  if (initialized) return;
  initialized = true;

  const labelInput = $('group-label-input');
  const emailInput = $('group-email-input');
  const form = $('group-add-form');

  labelInput?.addEventListener('input', () => {
    if (emailTouched || !emailInput) return;
    const slug = slugifyGroupId(labelInput.value);
    emailInput.value = slug ? `${slug}@fellix.id` : '';
  });

  emailInput?.addEventListener('input', () => {
    emailTouched = emailInput.value.trim().length > 0;
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const label = (labelInput?.value || '').trim();
    const email = (emailInput?.value || '').trim().toLowerCase();
    if (!label || !email) return;

    const btn = $('group-add-btn');
    if (btn) btn.disabled = true;
    try {
      const saved = await saveAccessGroupToFirestore({ label, email });
      const updated = await loadAccessGroups();
      if (labelInput) labelInput.value = '';
      if (emailInput) emailInput.value = '';
      emailTouched = false;
      renderGroupsList();
      syncVisibilitySelectOptions();
      if (typeof onGroupsChangedCallback === 'function') onGroupsChangedCallback();
      setGroupStatus(`Kelompok "${saved.label}" ditambahkan. Ikuti pengingat Firebase di bawah agar aktif penuh.`);
      showFirebaseReminder(`Kelompok "${saved.label}" ditambahkan — wajib atur di Firebase`, saved.email, updated);
    } catch (err) {
      setGroupStatus(err.message || 'Gagal menambah kelompok tamu.', true);
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  $('groups-toggle-rules-btn')?.addEventListener('click', () => {
    const box = $('groups-firebase-alert');
    if (!box) return;
    if (!box.classList.contains('hidden')) {
      box.classList.add('hidden');
      return;
    }
    showFirebaseReminder('Panduan Aturan Firebase (firestore.rules)', '', getPasswordGroups());
  });

  $('groups-copy-rules-btn')?.addEventListener('click', async () => {
    const code = $('groups-rules-snippet')?.textContent || '';
    const btn = $('groups-copy-rules-btn');
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      if (btn) {
        btn.textContent = 'Tersalin';
        setTimeout(() => {
          btn.textContent = 'Salin Snippet Rules';
        }, 2000);
      }
    } catch {
      setGroupStatus('Gagal menyalin otomatis. Pilih teks snippet secara manual.', true);
    }
  });
}
