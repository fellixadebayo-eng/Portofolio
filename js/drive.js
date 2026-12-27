import { sanitizeUrl } from './config.js';

const FOLDER_MIME = 'application/vnd.google-apps.folder';
const MAX_FOLDERS = 60;
const MAX_FILES = 600;

export function extractDriveFolderId(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  if (/^[a-zA-Z0-9_-]{15,80}$/.test(raw)) return raw;

  const foldersMatch = raw.match(/\/folders\/([a-zA-Z0-9_-]{15,80})/);
  if (foldersMatch) return foldersMatch[1];

  const idMatch = raw.match(/[?&]id=([a-zA-Z0-9_-]{15,80})/);
  if (idMatch) return idMatch[1];

  return '';
}

function formatSafeDriveLink(file) {
  const candidate = file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`;
  return sanitizeUrl(candidate) || `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view`;
}

export function getFriendlyFileType(mimeType) {
  const m = String(mimeType || '').toLowerCase();
  if (m === 'application/vnd.google-apps.document') return 'Google Docs';
  if (m === 'application/vnd.google-apps.spreadsheet') return 'Google Sheets';
  if (m === 'application/vnd.google-apps.presentation') return 'Google Slides';
  if (m === 'application/vnd.google-apps.form') return 'Google Forms';
  if (m === 'application/pdf') return 'PDF';
  if (m.startsWith('image/')) return 'Gambar';
  if (m.startsWith('video/')) return 'Video';
  if (m.startsWith('audio/')) return 'Audio';
  if (m.includes('wordprocessingml') || m.includes('msword')) return 'Word';
  if (m.includes('spreadsheetml') || m.includes('excel')) return 'Excel';
  if (m.includes('presentationml') || m.includes('powerpoint')) return 'PowerPoint';
  if (m.includes('text/')) return 'Teks';
  if (m.includes('zip') || m.includes('rar')) return 'Arsip';
  return 'Dokumen';
}

export function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (!n || n <= 0) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

async function driveApiFetch(url, accessToken) {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (res.status === 401) {
    const err = new Error('Sesi akses Google Drive berakhir. Klik Perbarui Izin Google Drive lagi.');
    err.code = 'DRIVE_UNAUTHORIZED';
    throw err;
  }
  if (!res.ok) {
    let reason = '';
    let apiMessage = '';
    try {
      const body = await res.json();
      apiMessage = String(body?.error?.message || '').trim();
      reason = String(
        body?.error?.errors?.[0]?.reason ||
          body?.error?.details?.[0]?.reason ||
          body?.error?.status ||
          ''
      ).trim();
    } catch {
      // Ignore non-JSON error body
    }

    if (res.status === 403) {
      const lower = `${reason} ${apiMessage}`.toLowerCase();
      if (lower.includes('accessnotconfigured') || lower.includes('service_disabled') || lower.includes('has not been used in project')) {
        const err = new Error(
          'Google Drive API belum diaktifkan di Google Cloud project Firebase Anda (portfolio-51bd1). Aktifkan "Google Drive API" di Google Cloud Console lalu coba lagi.'
        );
        err.code = 'DRIVE_API_DISABLED';
        throw err;
      }
      if (lower.includes('insufficientpermissions') || lower.includes('insufficient_scope') || lower.includes('insufficient authentication scopes')) {
        const err = new Error(
          'Izin baca daftar file Google Drive tidak diberikan saat login. Klik "Perbarui Izin Google Drive" dan pastikan kotak centang Google Drive diizinkan.'
        );
        err.code = 'DRIVE_SCOPE_MISSING';
        throw err;
      }
      const detail = apiMessage ? ` (${apiMessage})` : '';
      const err = new Error(
        `Izin membaca folder Google Drive ditolak${detail}. Pastikan akun Google yang terhubung memiliki akses ke folder tersebut.`
      );
      err.code = 'DRIVE_FORBIDDEN';
      throw err;
    }

    const err = new Error(
      `Gagal membaca Google Drive (HTTP ${res.status})${apiMessage ? `: ${apiMessage}` : '.'}`
    );
    throw err;
  }
  return res.json();
}

async function listChildrenOfFolder(folderId, accessToken) {
  const safeId = String(folderId).replace(/[^a-zA-Z0-9_-]/g, '');
  const q = encodeURIComponent(`'${safeId}' in parents and trashed = false`);
  const fields = encodeURIComponent(
    'nextPageToken,files(id,name,mimeType,webViewLink,modifiedTime,size,description)'
  );
  const all = [];
  let pageToken = '';

  do {
    const tokenParam = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '';
    const url =
      `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=100` +
      `&supportsAllDrives=true&includeItemsFromAllDrives=true&fields=${fields}${tokenParam}`;
    const data = await driveApiFetch(url, accessToken);
    if (Array.isArray(data.files)) {
      all.push(...data.files);
    }
    pageToken = data.nextPageToken || '';
  } while (pageToken && all.length < MAX_FILES);

  return all;
}

export async function fetchDriveFolderTree(rootFolderInput, accessToken, onProgress = null) {
  const rootId = extractDriveFolderId(rootFolderInput);
  if (!rootId) {
    throw new Error('ID atau tautan folder Google Drive tidak valid.');
  }
  if (!accessToken) {
    const err = new Error('Hubungkan Google Drive terlebih dahulu.');
    err.code = 'DRIVE_UNAUTHORIZED';
    throw err;
  }

  let rootName = 'Perpustakaan';
  try {
    const meta = await driveApiFetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(rootId)}?supportsAllDrives=true&fields=id,name,mimeType`,
      accessToken
    );
    if (meta.mimeType !== FOLDER_MIME) {
      throw new Error('Tautan yang dimasukkan bukan folder Google Drive.');
    }
    if (meta.name) rootName = String(meta.name).trim();
  } catch (err) {
    if (
      err.code === 'DRIVE_UNAUTHORIZED' ||
      err.code === 'DRIVE_FORBIDDEN' ||
      err.code === 'DRIVE_API_DISABLED' ||
      err.code === 'DRIVE_SCOPE_MISSING'
    ) {
      throw err;
    }
    if (String(err.message || '').includes('bukan folder')) throw err;
  }

  const queue = [{ id: rootId, path: rootName }];
  const visited = new Set([rootId]);
  const files = [];
  let scannedFolders = 0;

  while (queue.length > 0 && scannedFolders < MAX_FOLDERS && files.length < MAX_FILES) {
    const current = queue.shift();
    scannedFolders += 1;
    if (typeof onProgress === 'function') {
      onProgress({ scannedFolders, foundFiles: files.length, currentPath: current.path });
    }

    const children = await listChildrenOfFolder(current.id, accessToken);
    for (const entry of children) {
      if (!entry || !entry.id) continue;
      if (entry.mimeType === FOLDER_MIME) {
        if (!visited.has(entry.id) && visited.size < MAX_FOLDERS) {
          visited.add(entry.id);
          const subName = String(entry.name || 'Subfolder').trim();
          queue.push({ id: entry.id, path: `${current.path} / ${subName}` });
        }
      } else {
        files.push({
          driveFileId: String(entry.id),
          name: String(entry.name || 'Tanpa Nama').trim().slice(0, 300),
          mimeType: String(entry.mimeType || 'application/octet-stream').slice(0, 160),
          folderPath: current.path.slice(0, 500),
          rootFolderId: rootId.slice(0, 128),
          webViewLink: formatSafeDriveLink(entry).slice(0, 1000),
          modifiedTime: String(entry.modifiedTime || '').slice(0, 40),
          sizeBytes: Math.max(0, Number(entry.size || 0) || 0),
          description: String(entry.description || '').trim().slice(0, 1000),
        });
        if (files.length >= MAX_FILES) break;
      }
    }
  }

  return {
    rootFolderId: rootId,
    rootName,
    scannedFolders,
    files: files.sort((a, b) => {
      const folderCmp = a.folderPath.localeCompare(b.folderPath);
      return folderCmp !== 0 ? folderCmp : a.name.localeCompare(b.name);
    }),
  };
}
