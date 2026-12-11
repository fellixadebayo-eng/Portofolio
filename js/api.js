import {
  CONFIG,
  DEFAULT_PROFILE,
  SEED_CV,
  SEED_WORKS,
  sanitizeImageUrl,
  sanitizeLabeledLinksText,
  sanitizeUrl,
} from './config.js';

export function normalizeWork(raw) {
  return {
    id: String(raw.id || raw.ID || `work_${Date.now()}`),
    tanggal: String(raw.tanggal || raw.Tanggal || new Date().toISOString().slice(0, 10)).slice(0, 10),
    judul: String(raw.judul || raw.Judul || 'Tanpa Judul').trim(),
    kategori: String(raw.kategori || raw.Kategori || 'Writing').trim(),
    deskripsi: String(raw.deskripsi || raw.Deskripsi || '').trim(),
    link_file: String(raw.link_file || raw.Link_File || '').trim(),
    link_demo: sanitizeLabeledLinksText(String(raw.link_demo || raw.Link_Demo || '')),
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

function isTrainingType(tipe) {
  return /pelatihan|sertifikasi|course|kursus|bootcamp/i.test(tipe || '');
}

function normalizeCvEntry(raw) {
  const tipe = String(raw.tipe || raw.Tipe || '').trim() || 'Pengalaman Kerja';
  const inst = String(
    raw.sekolah_kampus ||
      raw.perusahaan_penyelenggara ||
      raw.kategori_skill ||
      raw.institusi_perusahaan ||
      raw.Institusi_Perusahaan ||
      ''
  ).trim();
  const role = String(
    raw.jurusan || raw.daftar_skill || raw.gelar_posisi || raw.Gelar_Posisi || ''
  ).trim();
  const period = String(raw.tahun || raw.periode_tahun || raw.Periode_Tahun || '').trim();
  const desc = String(raw.deskripsi_singkat || raw.Deskripsi_Singkat || '').trim();
  const ipk = String(raw.ipk || raw.IPK || '').trim();
  const prestasi = String(raw.prestasi || raw.Prestasi || (tipe === 'Pendidikan' ? desc : '')).trim();
  const isEdu = tipe === 'Pendidikan';
  const isTrain = isTrainingType(tipe);
  const isSkill = /^skills?$/i.test(tipe);

  return {
    id: String(raw.id || raw.ID || `cv_${Date.now()}`),
    tipe,
    institusi_perusahaan: inst,
    gelar_posisi: role,
    periode_tahun: period,
    deskripsi_singkat: desc,
    sekolah_kampus: isEdu ? inst : '',
    jurusan: isEdu ? role : '',
    ipk,
    prestasi,
    perusahaan_penyelenggara: isTrain ? inst : '',
    tahun: isTrain ? period : '',
    kategori_skill: isSkill ? inst : '',
    daftar_skill: isSkill ? role || desc : '',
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
 * Jika sudah pernah dimuat sebelumnya, langsung kembalikan data backend yang tersimpan di cache
 * agar halaman tidak pernah kosong dan tidak fallback ke dummy, lalu perbarui di latar belakang.
 */
export async function loadWorks({ forceRefresh = false, onBackgroundUpdate = null } = {}) {
  const apiUrl = getApiUrl();

  if (!apiUrl) {
    const seeded = sortWorksDesc(filterPublicOnly(SEED_WORKS.map(normalizeWork)));
    const profile = normalizeProfile(DEFAULT_PROFILE);
    const cvEntries = SEED_CV.map(normalizeCvEntry);
    saveCache(seeded, profile, cvEntries, '');
    return { items: seeded, profile, cvEntries, cvDriveUrl: '', source: 'local' };
  }

  const cachedWorks = !forceRefresh ? getCachedWorks() : null;
  const cachedProfile = !forceRefresh ? getCachedProfile() : null;
  const cachedCv = !forceRefresh ? getCachedCvEntries() : null;
  const cachedCvUrl = !forceRefresh ? getCachedCvUrl() : '';

  const fetchRemote = async () => {
    const url = `${apiUrl}${apiUrl.includes('?') ? '&' : '?'}action=list&_t=${Date.now()}`;
    const res = await fetch(url, { method: 'GET', redirect: 'follow', cache: 'no-store' });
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
  };

  if (cachedWorks !== null && cachedProfile !== null) {
    const fallbackCv = cachedCv || [];
    fetchRemote()
      .then((fresh) => {
        const changed =
          JSON.stringify(fresh.items) !== JSON.stringify(cachedWorks) ||
          JSON.stringify(fresh.profile) !== JSON.stringify(cachedProfile) ||
          JSON.stringify(fresh.cvEntries) !== JSON.stringify(fallbackCv) ||
          fresh.cvDriveUrl !== cachedCvUrl;
        if (onBackgroundUpdate && changed) {
          onBackgroundUpdate(fresh.items, fresh.profile, fresh.cvEntries, fresh.cvDriveUrl);
        }
      })
      .catch((err) => {
        console.warn('Pembaruan latar belakang dilewati:', err.message);
      });

    return {
      items: cachedWorks,
      profile: cachedProfile,
      cvEntries: fallbackCv,
      cvDriveUrl: cachedCvUrl,
      source: 'cache',
    };
  }

  const fresh = await fetchRemote();
  return { ...fresh, source: 'remote' };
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
