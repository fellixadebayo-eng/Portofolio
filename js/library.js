import { formatDateID, sanitizeUrl } from './config.js';
import { formatFileSize, getFriendlyFileType } from './drive.js';
import { canUserReadTier, getAccessTier, logOutAdmin, subscribeAuth } from './firebase.js';
import { loadWorksCatalog, loadWorksForTier } from './firestore-crud.js';
import { loadLibraryCatalog, loadLibraryItemsForTier } from './library-crud.js';
import { openDetailModal } from './modal.js';
import { getVisibilityLabel, isPasswordTier } from './museum.js';
import { initThemeToggle } from './theme.js';
import { openUnlockModal } from './unlock-modal.js';

const $ = (id) => document.getElementById(id);

const LOCK_ICON =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path stroke-linecap="round" d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>';

let currentTier = 'public';
let driveItems = [];
let noteItems = [];
let activeFolder = '__all__';
let pendingOpenItemId = null;

function setError(message = '') {
  const box = $('lib-error-box');
  if (!box) return;
  if (!message) {
    box.classList.add('hidden');
    box.textContent = '';
    return;
  }
  box.textContent = message;
  box.classList.remove('hidden');
}

function updateAccessHeader(tier) {
  const labelEl = $('lib-access-label');
  const logoutBtn = $('lib-logout-btn');

  if (tier === 'public') {
    if (labelEl) labelEl.textContent = '';
    logoutBtn?.classList.add('hidden');
  } else {
    if (labelEl) labelEl.textContent = `Akses ${getVisibilityLabel(tier)} aktif`;
    logoutBtn?.classList.remove('hidden');
  }
}

function getCombinedEntries() {
  const mappedNotes = noteItems.map((w) => {
    const locked = Boolean(w.isLockedStub) || !canUserReadTier(currentTier, w.visibility);
    return {
      kind: 'note',
      id: w.id,
      title: w.judul,
      folderPath: w.subCategory ? `Catatan / ${w.subCategory}` : 'Catatan & Tulisan',
      fileType: 'Catatan',
      modifiedDate: w.tanggal || '',
      sizeLabel: '',
      visibility: w.visibility || (w.is_private ? 'password' : 'public'),
      locked,
      rawWork: w,
    };
  });

  const mappedDrive = driveItems.map((d) => {
    const safeUrl = sanitizeUrl(d.webViewLink || '');
    const locked = !canUserReadTier(currentTier, d.visibility) || !safeUrl;
    return {
      kind: 'drive',
      id: d.id,
      title: d.name,
      folderPath: d.folderPath || 'Perpustakaan',
      fileType: getFriendlyFileType(d.mimeType),
      modifiedDate: (d.modifiedTime || '').slice(0, 10),
      sizeLabel: formatFileSize(d.sizeBytes),
      visibility: d.visibility || 'public',
      locked,
      webViewLink: safeUrl,
    };
  });

  return [...mappedNotes, ...mappedDrive].sort((a, b) => {
    const fCmp = a.folderPath.localeCompare(b.folderPath);
    return fCmp !== 0 ? fCmp : a.title.localeCompare(b.title);
  });
}

function renderFolderTabs(entries) {
  const nav = $('lib-folder-tabs');
  if (!nav) return;
  nav.innerHTML = '';

  const folderSet = new Set();
  for (const item of entries) {
    if (item.folderPath) folderSet.add(item.folderPath);
  }
  const folders = Array.from(folderSet).sort((a, b) => a.localeCompare(b));

  if (activeFolder !== '__all__' && !folderSet.has(activeFolder)) {
    activeFolder = '__all__';
  }

  const tabs = [{ key: '__all__', label: 'Semua Folder' }].concat(
    folders.map((folder) => ({ key: folder, label: folder }))
  );

  for (const tab of tabs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dg-cat-link whitespace-nowrap shrink-0 ${activeFolder === tab.key ? 'is-active' : ''}`;
    btn.textContent = tab.label;
    btn.onclick = () => {
      activeFolder = tab.key;
      renderFolderTabs(entries);
      renderList(entries);
    };
    nav.appendChild(btn);
  }
}

function triggerUnlockForItem(item) {
  pendingOpenItemId = item.id;
  openUnlockModal({
    title: item.title,
    visibility: item.visibility,
    onUnlocked: async (unlockedTier) => {
      currentTier = unlockedTier;
      updateAccessHeader(currentTier);
      await loadLibraryData(currentTier);
    },
  });
}

function renderList(entries) {
  const listEl = $('lib-content-list');
  const countEl = $('lib-result-count');
  if (!listEl) return;

  const query = ($('lib-search-input')?.value || '').trim().toLowerCase();
  const filtered = entries.filter((item) => {
    if (activeFolder !== '__all__' && item.folderPath !== activeFolder) return false;
    if (query) {
      const hay = `${item.title} ${item.folderPath} ${item.fileType}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (countEl) {
    countEl.textContent = `${filtered.length} item`;
  }

  listEl.innerHTML = '';
  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'py-16 px-6 text-center';
    const title = document.createElement('p');
    title.className = 'font-editorial text-xl text-[#111111] dark:text-[#f5f5f4]';
    title.textContent =
      entries.length === 0 ? 'Belum ada dokumen di Perpustakaan.' : 'Tidak ada hasil yang cocok.';
    const sub = document.createElement('p');
    sub.className = 'mt-2 text-sm text-[#525252] dark:text-[#a3a3a3]';
    sub.textContent =
      entries.length === 0
        ? 'Dokumen yang ditambahkan pemilik akan muncul di sini sesuai hak aksesnya.'
        : 'Coba pilih folder lain atau ubah kata kunci pencarian.';
    empty.append(title, sub);
    listEl.appendChild(empty);
    return;
  }

  for (const item of filtered) {
    const row = document.createElement('article');
    row.className =
      'py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group transition-colors';

    const left = document.createElement('div');
    left.className = 'min-w-0 flex-1 space-y-1';

    const meta = document.createElement('div');
    meta.className =
      'flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#737373] dark:text-[#a3a3a3]';

    const typeSpan = document.createElement('span');
    typeSpan.className = 'font-medium text-[#111111] dark:text-[#f5f5f4]';
    typeSpan.textContent = item.fileType;
    meta.appendChild(typeSpan);

    const sep1 = document.createElement('span');
    sep1.setAttribute('aria-hidden', 'true');
    sep1.textContent = '·';
    const folderSpan = document.createElement('span');
    folderSpan.textContent = item.folderPath;
    meta.append(sep1, folderSpan);

    if (item.modifiedDate) {
      const sep2 = document.createElement('span');
      sep2.setAttribute('aria-hidden', 'true');
      sep2.textContent = '·';
      const dateEl = document.createElement('time');
      dateEl.className = 'font-mono-tabular';
      dateEl.textContent = formatDateID(item.modifiedDate);
      meta.append(sep2, dateEl);
    }

    if (item.sizeLabel) {
      const sep3 = document.createElement('span');
      sep3.setAttribute('aria-hidden', 'true');
      sep3.textContent = '·';
      const sizeSpan = document.createElement('span');
      sizeSpan.className = 'font-mono-tabular';
      sizeSpan.textContent = item.sizeLabel;
      meta.append(sep3, sizeSpan);
    }

    if (item.visibility !== 'public') {
      const sep4 = document.createElement('span');
      sep4.setAttribute('aria-hidden', 'true');
      sep4.textContent = '·';
      const visSpan = document.createElement('span');
      visSpan.className =
        'inline-flex items-center gap-1 uppercase tracking-wider text-[11px] font-medium text-[#525252] dark:text-[#a3a3a3]';
      if (item.locked) {
        visSpan.innerHTML = LOCK_ICON;
      }
      const visText = document.createElement('span');
      visText.textContent = item.locked
        ? `Terkunci (${getVisibilityLabel(item.visibility)})`
        : getVisibilityLabel(item.visibility);
      visSpan.appendChild(visText);
      meta.append(sep4, visSpan);
    }

    const handleOpen = () => {
      if (item.locked) {
        triggerUnlockForItem(item);
        return;
      }
      if (item.kind === 'note' && item.rawWork) {
        openDetailModal(item.rawWork);
      }
    };

    if (!item.locked && item.kind === 'drive' && item.webViewLink && item.webViewLink.startsWith('https://')) {
      const titleLink = document.createElement('a');
      titleLink.href = item.webViewLink;
      titleLink.target = '_blank';
      titleLink.rel = 'noopener noreferrer';
      titleLink.className =
        'block max-w-full text-left text-base sm:text-[17px] font-semibold text-[#111111] dark:text-[#f5f5f4] truncate hover:underline underline-offset-4';
      titleLink.textContent = item.title;
      left.append(meta, titleLink);
    } else {
      const titleWrap = document.createElement('button');
      titleWrap.type = 'button';
      titleWrap.className =
        'block max-w-full text-left text-base sm:text-[17px] font-semibold text-[#111111] dark:text-[#f5f5f4] truncate hover:underline underline-offset-4';
      titleWrap.textContent = item.title;
      titleWrap.onclick = handleOpen;
      left.append(meta, titleWrap);
    }

    const actionWrap = document.createElement('div');
    actionWrap.className = 'shrink-0';

    if (item.locked) {
      const unlockBtn = document.createElement('button');
      unlockBtn.type = 'button';
      unlockBtn.className =
        'inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#d4d4d4] dark:border-[#333333] text-[#525252] dark:text-[#a3a3a3] hover:text-[#111111] dark:hover:text-[#f5f5f4] hover:border-[#111111] dark:hover:border-[#f5f5f4] transition-colors whitespace-nowrap';
      unlockBtn.innerHTML = LOCK_ICON;
      const btnText = document.createElement('span');
      btnText.textContent = 'Buka Kunci';
      unlockBtn.appendChild(btnText);
      unlockBtn.onclick = handleOpen;
      actionWrap.appendChild(unlockBtn);
    } else if (item.kind === 'note' && item.rawWork) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'inline-flex items-center px-3.5 py-2 text-xs font-medium rounded-lg border border-[#111111] dark:border-[#f5f5f4] text-[#111111] dark:text-[#f5f5f4] hover:bg-[#111111] hover:text-white dark:hover:bg-[#f5f5f4] dark:hover:text-[#111111] transition-colors whitespace-nowrap';
      btn.textContent = 'Baca Catatan →';
      btn.onclick = handleOpen;
      actionWrap.appendChild(btn);
    } else if (item.webViewLink && item.webViewLink.startsWith('https://')) {
      const link = document.createElement('a');
      link.href = item.webViewLink;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className =
        'inline-flex items-center px-3.5 py-2 text-xs font-medium rounded-lg border border-[#111111] dark:border-[#f5f5f4] text-[#111111] dark:text-[#f5f5f4] hover:bg-[#111111] hover:text-white dark:hover:bg-[#f5f5f4] dark:hover:text-[#111111] transition-colors whitespace-nowrap';
      link.textContent = 'Buka →';
      actionWrap.appendChild(link);
    }

    row.append(left, actionWrap);
    listEl.appendChild(row);
  }
}

async function loadDriveEntries(tier) {
  const map = new Map();

  // 1. Always load metadata-only catalog (contains non-personal entries, NO secret URLs)
  try {
    const catalog = await loadLibraryCatalog();
    for (const c of catalog) {
      map.set(c.id, c);
    }
  } catch {
    // Catalog rules might not be deployed yet — fall through gracefully
  }

  // 2. Load real URLs strictly for items the user is authorized to read
  const unlocked = await loadLibraryItemsForTier(tier);
  for (const item of unlocked) {
    map.set(item.id, item);
  }

  return Array.from(map.values());
}

async function loadNoteEntries(tier) {
  const map = new Map();

  if (tier === 'personal') {
    const all = await loadWorksForTier('personal');
    for (const w of all) {
      if (w.kategori === 'Perpustakaan') map.set(w.id, w);
    }
    return Array.from(map.values());
  }

  // 1. Load metadata-only locked note catalog (NO body/links)
  try {
    const catalog = await loadWorksCatalog();
    for (const c of catalog) {
      if (c.kategori === 'Perpustakaan') map.set(c.id, c);
    }
  } catch {
    // Ignore if catalog rules aren't deployed yet
  }

  // 2. Load public notes
  const publicWorks = await loadWorksForTier('public');
  for (const w of publicWorks) {
    if (w.kategori === 'Perpustakaan') map.set(w.id, w);
  }

  // 3. Load unlocked password-tier notes
  if (isPasswordTier(tier)) {
    const tierWorks = await loadWorksForTier(tier);
    for (const w of tierWorks) {
      if (w.kategori === 'Perpustakaan') map.set(w.id, w);
    }
  }

  return Array.from(map.values());
}

async function loadLibraryData(tier) {
  setError('');
  const countEl = $('lib-result-count');
  if (countEl) countEl.textContent = 'Memuat dokumen...';

  const errors = [];
  try {
    driveItems = await loadDriveEntries(tier);
  } catch {
    driveItems = [];
    errors.push('Daftar dokumen Google Drive belum dapat dimuat (pastikan aturan Firestore terbaru sudah diterapkan).');
  }

  try {
    noteItems = await loadNoteEntries(tier);
  } catch {
    noteItems = [];
    errors.push('Catatan tertulis belum dapat dimuat.');
  }

  if (errors.length > 0) setError(errors.join(' '));

  const combined = getCombinedEntries();
  renderFolderTabs(combined);
  renderList(combined);

  if (pendingOpenItemId) {
    const target = combined.find((x) => x.id === pendingOpenItemId);
    pendingOpenItemId = null;
    if (target && !target.locked) {
      if (target.kind === 'note' && target.rawWork) {
        openDetailModal(target.rawWork);
      }
    }
  }
}

function init() {
  initThemeToggle();

  const searchInput = $('lib-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', () => renderList(getCombinedEntries()));
  }

  const logoutBtn = $('lib-logout-btn');
  if (logoutBtn) {
    logoutBtn.onclick = () => logOutAdmin().catch(() => {});
  }

  subscribeAuth(async (user) => {
    currentTier = getAccessTier(user);
    updateAccessHeader(currentTier);
    await loadLibraryData(currentTier);
  }).catch(() => {
    currentTier = 'public';
    updateAccessHeader('public');
    setError('Gagal menginisialisasi koneksi ke database.');
  });
}

document.addEventListener('DOMContentLoaded', init);
