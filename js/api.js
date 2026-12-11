import { CONFIG, DEFAULT_PROFILE, SEED_CV, SEED_WORKS, sanitizeImageUrl, sanitizeUrl } from './config.js';

function normalizeWork(raw) {
  return {
    id: String(raw.id || raw.ID || `work_${Date.now()}`),
    tanggal: String(raw.tanggal || raw.Tanggal || new Date().toISOString().slice(0, 10)).slice(0, 10),
    judul: String(raw.judul || raw.Judul || 'Tanpa Judul').trim(),
    kategori: String(raw.kategori || raw.Kategori || 'Writing').trim(),
    deskripsi: String(raw.deskripsi || raw.Deskripsi || '').trim(),
    link_file: String(raw.link_file || raw.Link_File || '').trim(),
    link_demo: sanitizeUrl(String(raw.link_demo || raw.Link_Demo || '')),
    tipe_media: String(raw.tipe_media || raw.Tipe_Media || 'article').trim(),
    is_recruiter_pick:
      raw.is_recruiter_pick === true || String(raw.is_recruiter_pick).toUpperCase() === 'TRUE',
    is_private: raw.is_private === true || String(raw.is_private).toUpperCase() === 'TRUE',
  };
}

function normalizeProfile(raw) {
  const merged = { ...DEFAULT_PROFILE };
  if (raw && typeof raw === 'object') {
    for (const key of Object.keys(DEFAULT_PROFILE)) {
      if (typeof raw[key] === 'string' && raw[key].trim()) {
        merged[key] = raw[key].trim();
      }
    }
  }
  if (merged.avatar_url === './src/assets/images/avatar_creative_builder_1796955380242.jpg') {
    merged.avatar_url = DEFAULT_PROFILE.avatar_url;
  }
  merged.avatar_url = sanitizeImageUrl(merged.avatar_url) || DEFAULT_PROFILE.avatar_url;
  return merged;
}

function normalizeCvEntry(raw) {
  const tipeRaw = String(raw.tipe || raw.Tipe || '').trim();
  return {
    id: String(raw.id || raw.ID || `cv_${Date.now()}`),
    tipe: tipeRaw || 'Pengalaman Kerja',
    institusi_perusahaan: String(raw.institusi_perusahaan || raw.Institusi_Perusahaan || '').trim(),
    gelar_posisi: String(raw.gelar_posisi || raw.Gelar_Posisi || '').trim(),
    periode_tahun: String(raw.periode_tahun || raw.Periode_Tahun || '').trim(),
    deskripsi_singkat: String(raw.deskripsi_singkat || raw.Deskripsi_Singkat || '').trim(),
  };
}

function filterPublicOnly(items) {
  return items.filter((item) => !item.is_private);
}

function sortWorksDesc(items) {
  return [...items].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
}

export function getApiUrl() {
  try {
    const customUrl = localStorage.getItem(CONFIG.CACHE_KEYS.GAS_URL);
    if (customUrl && sanitizeUrl(customUrl)) return sanitizeUrl(customUrl);
  } catch {
    // Abaikan error localStorage
  }
  return sanitizeUrl(CONFIG.GAS_API_URL);
}

export function getCachedWorks() {
  try {
    const raw = localStorage.getItem(CONFIG.CACHE_KEYS.WORKS);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sortWorksDesc(filterPublicOnly(parsed.map(normalizeWork))) : null;
  } catch {
    return null;
  }
}

export function getCachedProfile() {
  try {
    const raw = localStorage.getItem(CONFIG.CACHE_KEYS.PROFILE);
    return raw ? normalizeProfile(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function getCachedCvEntries() {
  try {
    const raw = localStorage.getItem(CONFIG.CACHE_KEYS.CV);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeCvEntry) : null;
  } catch {
    return null;
  }
}

export function getCachedCvUrl() {
  try {
    const raw = localStorage.getItem(CONFIG.CACHE_KEYS.SETTINGS);
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    return sanitizeUrl(String((parsed && parsed.cv_drive_url) || ''));
  } catch {
    return '';
  }
}

export function saveCache(items, profile = null, cvEntries = null, cvDriveUrl = null) {
  try {
    const normalized = sortWorksDesc(filterPublicOnly(items.map(normalizeWork)));
    localStorage.setItem(CONFIG.CACHE_KEYS.WORKS, JSON.stringify(normalized));
    localStorage.setItem(CONFIG.CACHE_KEYS.TIMESTAMP, String(Date.now()));
    if (profile) {
      localStorage.setItem(CONFIG.CACHE_KEYS.PROFILE, JSON.stringify(normalizeProfile(profile)));
    }
    if (Array.isArray(cvEntries)) {
      localStorage.setItem(CONFIG.CACHE_KEYS.CV, JSON.stringify(cvEntries.map(normalizeCvEntry)));
    }
    if (typeof cvDriveUrl === 'string') {
      localStorage.setItem(
        CONFIG.CACHE_KEYS.SETTINGS,
        JSON.stringify({ cv_drive_url: sanitizeUrl(cvDriveUrl) })
      );
    }
  } catch {
    // Kapasitas localStorage penuh
  }
}

export function clearCache() {
  try {
    localStorage.removeItem(CONFIG.CACHE_KEYS.WORKS);
    localStorage.removeItem(CONFIG.CACHE_KEYS.PROFILE);
    localStorage.removeItem(CONFIG.CACHE_KEYS.CV);
    localStorage.removeItem(CONFIG.CACHE_KEYS.SETTINGS);
    localStorage.removeItem(CONFIG.CACHE_KEYS.TIMESTAMP);
  } catch {
    // Abaikan
  }
}

/**
 * Mengambil karya publik, profil situs, Profil_CV, dan cv_drive_url dengan pola Network-First.
 * Data terbaru dari Google Apps Script langsung dimuat agar perubahan Backoffice langsung tampil,
 * sementara localStorage dipakai sebagai cadangan cepat saat offline atau koneksi melambat.
 */
export async function loadWorks({ forceRefresh = false } = {}) {
  const apiUrl = getApiUrl();

  if (!apiUrl) {
    const seeded = sortWorksDesc(filterPublicOnly(SEED_WORKS.map(normalizeWork)));
    const profile = normalizeProfile(DEFAULT_PROFILE);
    const cvEntries = SEED_CV.map(normalizeCvEntry);
    saveCache(seeded, profile, cvEntries, '');
    return { items: seeded, profile, cvEntries, cvDriveUrl: '', source: 'local' };
  }

  const fetchRemote = async () => {
    const url = `${apiUrl}${apiUrl.includes('?') ? '&' : '?'}action=list&_t=${Date.now()}`;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 5000) : null;
    try {
      const res = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        cache: 'no-store',
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) throw new Error(`Gagal memuat data (${res.status})`);
      const json = await res.json();
      if (json.status !== 'success' || !Array.isArray(json.data)) {
        throw new Error(json.message || 'Format respons backend tidak sesuai.');
      }
      const freshWorks = sortWorksDesc(filterPublicOnly(json.data.map(normalizeWork)));
      const freshProfile = normalizeProfile(json.profile);
      const freshCv = Array.isArray(json.cv_entries) ? json.cv_entries.map(normalizeCvEntry) : [];
      const freshCvUrl = sanitizeUrl(String(json.cv_drive_url || ''));
      saveCache(freshWorks, freshProfile, freshCv, freshCvUrl);
      return { items: freshWorks, profile: freshProfile, cvEntries: freshCv, cvDriveUrl: freshCvUrl };
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  };

  try {
    const fresh = await fetchRemote();
    return { ...fresh, source: 'remote' };
  } catch (err) {
    if (!forceRefresh) {
      const cachedWorks = getCachedWorks();
      const cachedProfile = getCachedProfile();
      const cachedCv = getCachedCvEntries();
      const cachedCvUrl = getCachedCvUrl();
      if (cachedWorks && cachedProfile) {
        console.warn('Menggunakan cache lokal sementara:', err.message);
        return {
          items: cachedWorks,
          profile: cachedProfile,
          cvEntries: cachedCv || [],
          cvDriveUrl: cachedCvUrl,
          source: 'cache',
        };
      }
    }
    throw err;
  }
}

export function extractAllCategories(items) {
  const set = new Set(CONFIG.DEFAULT_CATEGORIES);
  for (const item of items || []) {
    if (item.kategori && item.kategori.trim()) {
      set.add(item.kategori.trim());
    }
  }
  return Array.from(set);
}
