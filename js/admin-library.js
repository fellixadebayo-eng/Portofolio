import { formatDateID, sanitizeUrl } from './config.js';
import {
  extractDriveFolderId,
  fetchDriveFolderTree,
  formatFileSize,
  getFriendlyFileType,
} from './drive.js';
import {
  clearDriveAccessToken,
  getDriveAccessToken,
  requestDriveAccessToken,
} from './firebase.js';
import {
  deleteLibraryItemFromFirestore,
  loadAllLibraryItemsAdmin,
  saveDriveFolderSetting,
  saveLibraryItemToFirestore,
  updateLibraryCategory,
  updateLibraryVisibility,
} from './library-crud.js';
import {
  deleteLibraryCategory,
  getLibraryCategories,
  loadLibraryCategories,
  saveLibraryCategory,
} from './library-categories.js';
import { getAllVisibilityTiers } from './museum.js';

const $ = (id) => document.getElementById(id);

let libraryItems = [];
let initialized = false;
let isScanning = false;

function setLibStatus(msg, isError = false) {
  const el = $('lib-status');
  if (!el) return;
  el.textContent = msg;
  el.className = `text-xs ${isError ? 'text-red-600 dark:text-red-400' : 'text-[#525252] dark:text-[#a3a3a3]'}`;
}

function syncDriveConnectButton() {
  const btn = $('admin-drive-connect-btn');
  const label = $('admin-drive-connect-label');
  const badge = $('admin-drive-conn-state');
  const connected = Boolean(getDriveAccessToken());
  if (label) {
    label.textContent = connected ? 'Perbarui Izin Google Drive' : 'Hubungkan Google Drive';
  }
  if (badge) {
    badge.textContent = connected ? 'Drive terhubung (sesi ini)' : 'Belum terhubung di sesi ini';
  }
  if (btn) btn.setAttribute('aria-pressed', String(connected));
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

function getUniqueFolders() {
  const set = new Set();
  for (const item of libraryItems) {
    if (item.folderPath) set.add(item.folderPath);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

function renderFolderFilterOptions() {
  const sel = $('lib-folder-filter');
  if (!sel) return;
  const current = sel.value || '__all__';
  const folders = getUniqueFolders();
  sel.innerHTML = '';

  const allOpt = document.createElement('option');
  allOpt.value = '__all__';
  allOpt.textContent = `Semua Folder (${folders.length})`;
  sel.appendChild(allOpt);

  for (const folder of folders) {
    const o = document.createElement('option');
    o.value = folder;
    o.textContent = folder;
    sel.appendChild(o);
  }

  sel.value = folders.includes(current) ? current : '__all__';
}

function createVisibilitySelect(currentValue, onChange) {
  const sel = document.createElement('select');
  sel.className =
    'px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#ffffff] dark:bg-[#141414] border border-[#d4d4d4] dark:border-[#333333] text-[#111111] dark:text-[#f5f5f4] outline-none focus:border-[#111111] dark:focus:border-[#f5f5f4]';
  for (const tier of getAllVisibilityTiers()) {
    const opt = document.createElement('option');
    opt.value = tier.id;
    opt.textContent = tier.label;
    sel.appendChild(opt);
  }
  sel.value = currentValue || 'personal';
  sel.onchange = () => onChange(sel.value, sel);
  return sel;
}

function createCategorySelect(currentCategory, onChange) {
  const sel = document.createElement('select');
  sel.className =
    'px-2.5 py-1.5 text-xs rounded-lg bg-[#ffffff] dark:bg-[#141414] border border-[#e5e2dc] dark:border-[#2a2a26] text-[#111111] dark:text-[#f5f5f4] outline-none focus:border-[#111111] dark:focus:border-[#f5f5f4]';
  const cats = getLibraryCategories();
  const list = currentCategory && !cats.includes(currentCategory) ? [...cats, currentCategory] : cats;
  for (const cat of list) {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    sel.appendChild(opt);
  }
  sel.value = currentCategory || 'Umum';
  sel.onchange = () => onChange(sel.value, sel);
  return sel;
}

function renderLibraryCategoriesManager() {
  const wrap = $('lib-cats-list');
  const bulkCat = $('lib-bulk-cat');
  const cats = getLibraryCategories();

  if (bulkCat) {
    const prev = bulkCat.value || cats[0] || 'Umum';
    bulkCat.innerHTML = '';
    for (const c of cats) {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      bulkCat.appendChild(opt);
    }
    bulkCat.value = cats.includes(prev) ? prev : cats[0] || 'Umum';
  }

  if (!wrap) return;
  wrap.innerHTML = '';
  for (const cat of cats) {
    const item = document.createElement('div');
    item.className =
      'inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#ffffff] dark:bg-[#161614] text-xs';
    const label = document.createElement('span');
    label.textContent = cat;
    item.appendChild(label);
    if (cat !== 'Umum') {
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.textContent = '×';
      rm.title = `Hapus kategori ${cat}`;
      rm.className = 'text-[#737373] hover:text-red-600 dark:hover:text-red-400';
      rm.onclick = async () => {
        try {
          await deleteLibraryCategory(cat);
          renderLibraryCategoriesManager();
          renderLibraryAdminList();
          setLibStatus(`Kategori "${cat}" dihapus.`);
        } catch (err) {
          setLibStatus(`Gagal menghapus kategori: ${err.message}`, true);
        }
      };
      item.appendChild(rm);
    }
    wrap.appendChild(item);
  }
}

function renderLibraryAdminList() {
  const listEl = $('lib-items-list');
  const countEl = $('lib-admin-count');
  const bulkWrap = $('lib-bulk-wrap');
  if (!listEl) return;

  const query = ($('lib-search-input')?.value || '').trim().toLowerCase();
  const folder = $('lib-folder-filter')?.value || '__all__';

  const filtered = libraryItems.filter((item) => {
    if (folder !== '__all__' && item.folderPath !== folder) return false;
    if (query) {
      const hay = `${item.name} ${item.folderPath} ${getFriendlyFileType(item.mimeType)}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (countEl) countEl.textContent = `${filtered.length} / ${libraryItems.length} file`;
  if (bulkWrap) bulkWrap.classList.toggle('hidden', filtered.length === 0 || folder === '__all__');

  listEl.innerHTML = '';
  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'py-8 text-center text-xs text-[#737373] dark:text-[#a3a3a3]';
    empty.textContent =
      libraryItems.length === 0
        ? 'Belum ada dokumen yang dipindai. Hubungkan Google Drive, tempel link folder induk, lalu klik Pindai Semua Sub-Folder.'
        : 'Tidak ada file yang cocok dengan filter.';
    listEl.appendChild(empty);
    return;
  }

  for (const item of filtered) {
    const row = document.createElement('div');
    row.className =
      'p-3 rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#ffffff] dark:bg-[#161614] flex flex-col sm:flex-row sm:items-center justify-between gap-3';

    const info = document.createElement('div');
    info.className = 'min-w-0 flex-1 space-y-0.5';

    const title = document.createElement('p');
    title.className = 'text-sm font-medium text-[#111111] dark:text-[#f5f5f4] truncate';
    title.textContent = item.name;

    const metaParts = [getFriendlyFileType(item.mimeType), item.folderPath];
    if (item.modifiedTime) metaParts.push(formatDateID(item.modifiedTime.slice(0, 10)));
    const sizeText = formatFileSize(item.sizeBytes);
    if (sizeText) metaParts.push(sizeText);

    const meta = document.createElement('p');
    meta.className = 'text-xs text-[#737373] dark:text-[#a3a3a3] truncate';
    meta.textContent = metaParts.join(' · ');

    info.append(title, meta);

    const controls = document.createElement('div');
    controls.className = 'flex flex-wrap items-center gap-2 shrink-0';

    const catSel = createCategorySelect(item.category, async (nextCat, selEl) => {
      selEl.disabled = true;
      try {
        await updateLibraryCategory(item.id, nextCat);
        item.category = nextCat;
        setLibStatus(`Kategori "${item.name}" diubah ke ${nextCat}.`);
      } catch (err) {
        selEl.value = item.category || 'Umum';
        setLibStatus(`Gagal memperbarui kategori: ${err.message}`, true);
      } finally {
        selEl.disabled = false;
      }
    });
    catSel.setAttribute('aria-label', `Kategori untuk ${item.name}`);
    controls.appendChild(catSel);

    const visSel = createVisibilitySelect(item.visibility, async (nextTier, selEl) => {
      selEl.disabled = true;
      try {
        await updateLibraryVisibility(item.id, nextTier);
        item.visibility = nextTier;
        setLibStatus(`Akses "${item.name}" diperbarui ke ${nextTier}.`);
      } catch (err) {
        selEl.value = item.visibility;
        setLibStatus(`Gagal memperbarui akses: ${err.message}`, true);
      } finally {
        selEl.disabled = false;
      }
    });
    visSel.setAttribute('aria-label', `Tingkat akses untuk ${item.name}`);
    controls.appendChild(visSel);

    const safeHref = sanitizeUrl(item.webViewLink || '');
    if (safeHref && safeHref.startsWith('https://')) {
      const link = document.createElement('a');
      link.href = safeHref;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Buka';
      link.className =
        'px-2.5 py-1.5 text-xs rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] hover:border-[#111111] dark:hover:border-[#f5f5f4]';
      controls.appendChild(link);
    }

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = 'Hapus';
    delBtn.className =
      'px-2.5 py-1.5 text-xs rounded-lg border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400';
    attachArmedDelete(delBtn, async () => {
      try {
        await deleteLibraryItemFromFirestore(item.id);
        libraryItems = libraryItems.filter((x) => x.id !== item.id);
        renderFolderFilterOptions();
        renderLibraryAdminList();
        setLibStatus(`"${item.name}" dihapus dari daftar Perpustakaan (file asli di Drive tetap aman).`);
      } catch (err) {
        setLibStatus(`Gagal menghapus: ${err.message}`, true);
      }
    });
    controls.appendChild(delBtn);

    row.append(info, controls);
    listEl.appendChild(row);
  }
}

export function rerenderAdminLibraryList() {
  renderLibraryAdminList();
}

export async function refreshAdminLibraryList() {
  try {
    await loadLibraryCategories();
    libraryItems = await loadAllLibraryItemsAdmin();
    renderLibraryCategoriesManager();
    renderFolderFilterOptions();
    renderLibraryAdminList();
  } catch (err) {
    setLibStatus(`Gagal memuat daftar Perpustakaan: ${err.message}`, true);
  }
}

export function syncAdminLibraryProfile(profile) {
  const input = $('lib-folder-input');
  if (input && profile && typeof profile.drive_library_folder_id === 'string' && !input.value.trim()) {
    input.value = profile.drive_library_folder_id;
  }
}

async function handleScanDrive() {
  if (isScanning) return;
  const folderInput = $('lib-folder-input');
  const rawFolder = (folderInput?.value || '').trim();
  const rootId = extractDriveFolderId(rawFolder);
  if (!rootId) {
    setLibStatus('Masukkan link atau ID folder Google Drive yang valid.', true);
    return;
  }

  let token = getDriveAccessToken();
  if (!token) {
    setLibStatus('Hubungkan Google Drive terlebih dahulu sebelum memindai folder.', true);
    return;
  }

  isScanning = true;
  const scanBtn = $('lib-scan-btn');
  if (scanBtn) scanBtn.disabled = true;

  try {
    setLibStatus('Memindai folder induk dan seluruh sub-folder...');
    const result = await fetchDriveFolderTree(rootId, token, ({ scannedFolders, foundFiles, currentPath }) => {
      setLibStatus(`Memindai (${scannedFolders} folder, ${foundFiles} file): ${currentPath}`);
    });

    await saveDriveFolderSetting(result.rootFolderId).catch(() => {});

    const existingMap = new Map(libraryItems.map((item) => [item.driveFileId, item]));
    let added = 0;
    let updated = 0;

    for (let i = 0; i < result.files.length; i += 1) {
      const f = result.files[i];
      const existing = existingMap.get(f.driveFileId);
      const visibility = existing ? existing.visibility : 'personal';
      const category = existing ? existing.category || 'Umum' : 'Umum';
      await saveLibraryItemToFirestore({
        ...f,
        visibility,
        category,
      });
      if (existing) updated += 1;
      else added += 1;
      if ((i + 1) % 10 === 0 || i + 1 === result.files.length) {
        setLibStatus(`Menyimpan ke Firestore (${i + 1}/${result.files.length})...`);
      }
    }

    await refreshAdminLibraryList();
    setLibStatus(
      `Selesai memindai ${result.scannedFolders} folder: ${added} file baru (default Personal), ${updated} file diperbarui.`
    );
  } catch (err) {
    if (err.code === 'DRIVE_UNAUTHORIZED') {
      clearDriveAccessToken();
      syncDriveConnectButton();
    }
    setLibStatus(err.message || 'Gagal memindai folder Google Drive.', true);
  } finally {
    isScanning = false;
    if (scanBtn) scanBtn.disabled = false;
  }
}

async function handleBulkFolderVisibility() {
  const folder = $('lib-folder-filter')?.value || '__all__';
  const targetTier = $('lib-bulk-tier')?.value || 'personal';
  if (folder === '__all__') return;

  const targets = libraryItems.filter((x) => x.folderPath === folder);
  if (!targets.length) return;

  setLibStatus(`Mengubah ${targets.length} file di "${folder}" menjadi ${targetTier}...`);
  try {
    for (const item of targets) {
      await updateLibraryVisibility(item.id, targetTier);
      item.visibility = targetTier;
    }
    renderLibraryAdminList();
    setLibStatus(`Semua file di "${folder}" (${targets.length} file) diperbarui ke ${targetTier}.`);
  } catch (err) {
    setLibStatus(`Gagal memperbarui massal: ${err.message}`, true);
  }
}

export function initAdminLibraryTab() {
  if (initialized) {
    syncDriveConnectButton();
    return;
  }
  initialized = true;
  syncDriveConnectButton();

  $('admin-drive-connect-btn')?.addEventListener('click', async () => {
    try {
      setLibStatus('Membuka izin Google Drive (baca metadata saja)...');
      await requestDriveAccessToken();
      syncDriveConnectButton();
      setLibStatus('Google Drive terhubung. Anda dapat memindai folder sekarang.');
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setLibStatus(err?.message || 'Gagal menghubungkan Google Drive.', true);
      }
    }
  });

  $('lib-scan-btn')?.addEventListener('click', handleScanDrive);
  $('lib-search-input')?.addEventListener('input', renderLibraryAdminList);
  $('lib-folder-filter')?.addEventListener('change', renderLibraryAdminList);
  $('lib-bulk-apply-btn')?.addEventListener('click', handleBulkFolderVisibility);

  $('lib-bulk-cat-btn')?.addEventListener('click', async () => {
    const folder = $('lib-folder-filter')?.value || '__all__';
    const targetCat = $('lib-bulk-cat')?.value || 'Umum';
    if (folder === '__all__') return;
    const targets = libraryItems.filter((x) => x.folderPath === folder);
    if (!targets.length) return;
    setLibStatus(`Mengubah kategori ${targets.length} file di "${folder}" ke ${targetCat}...`);
    try {
      for (const item of targets) {
        await updateLibraryCategory(item.id, targetCat);
        item.category = targetCat;
      }
      renderLibraryAdminList();
      setLibStatus(`Kategori ${targets.length} file di "${folder}" diperbarui ke ${targetCat}.`);
    } catch (err) {
      setLibStatus(`Gagal memperbarui kategori massal: ${err.message}`, true);
    }
  });

  $('lib-cat-add-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = $('lib-cat-input');
    const name = (inp?.value || '').trim();
    if (!name) return;
    try {
      await saveLibraryCategory(name);
      if (inp) inp.value = '';
      renderLibraryCategoriesManager();
      renderLibraryAdminList();
      setLibStatus(`Kategori "${name}" ditambahkan.`);
    } catch (err) {
      setLibStatus(`Gagal menambah kategori: ${err.message}`, true);
    }
  });
}
