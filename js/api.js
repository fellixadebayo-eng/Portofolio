import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';
import {
  CONFIG,
  DEFAULT_PROFILE,
  SEED_CV,
  SEED_WORKS,
  sanitizeImageUrl,
  sanitizeLabeledLinksText,
  sanitizeUrl,
} from './config.js';
import {
  handleFirestoreError,
  initFirebase,
  OperationType,
} from './firebase.js';
import { inferLegacySubCategory, MUSEUM_ROOMS, normalizeVisibility, resolveMuseumRoom } from './museum.js';

export function normalizeWork(raw, docId = '') {
  const rawCategory = String(raw.kategori || raw.Kategori || 'Perpustakaan').trim();
  const room = resolveMuseumRoom(rawCategory);
  const subCategory = inferLegacySubCategory(rawCategory, raw.subCategory || raw.sub_category || raw.tag);
  const isPrivate = raw.is_private === true || String(raw.is_private).toUpperCase() === 'TRUE';
  return {
    id: String(docId || raw.id || raw.ID || `work_${Date.now()}`),
    tanggal: String(raw.tanggal || raw.Tanggal || new Date().toISOString().slice(0, 10)).slice(0, 10),
    judul: String(raw.judul || raw.Judul || 'Tanpa Judul').trim(),
    kategori: room,
    subCategory,
    deskripsi: String(raw.deskripsi || raw.Deskripsi || '').trim(),
    link_file: String(raw.link_file || raw.Link_File || '').trim(),
    link_demo: sanitizeLabeledLinksText(String(raw.link_demo || raw.Link_Demo || '')),
    tipe_media: String(raw.tipe_media || raw.Tipe_Media || 'article').trim(),
    is_recruiter_pick:
      raw.is_recruiter_pick === true || String(raw.is_recruiter_pick).toUpperCase() === 'TRUE',
    is_private: isPrivate,
    visibility: normalizeVisibility(raw.visibility, isPrivate),
  };
}

export function normalizeProfile(raw) {
  const merged = { ...DEFAULT_PROFILE, cv_drive_url: '', drive_library_folder_id: '' };
  if (raw && typeof raw === 'object') {
    for (const key of Object.keys(merged)) {
      if (typeof raw[key] === 'string' && raw[key].trim()) {
        merged[key] = raw[key].trim();
      }
    }
  }
  merged.avatar_url = sanitizeImageUrl(merged.avatar_url, { isThumbnail: true }) || DEFAULT_PROFILE.avatar_url;
  merged.cv_drive_url = sanitizeUrl(merged.cv_drive_url || '');
  return merged;
}

function isTrainingType(tipe) {
  return /pelatihan|sertifikasi|course|kursus|bootcamp/i.test(tipe || '');
}

export function normalizeCvEntry(raw, docId = '') {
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
    id: String(docId || raw.id || raw.ID || `cv_${Date.now()}`),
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

export function getCachedWorks() {
  try {
    const raw = localStorage.getItem(CONFIG.CACHE_KEYS.WORKS);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sortWorksDesc(filterPublicOnly(parsed.map((x) => normalizeWork(x)))) : null;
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
    return Array.isArray(parsed) ? parsed.map((x) => normalizeCvEntry(x)) : null;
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
    const normalized = sortWorksDesc(filterPublicOnly(items.map((x) => normalizeWork(x))));
    localStorage.setItem(CONFIG.CACHE_KEYS.WORKS, JSON.stringify(normalized));
    localStorage.setItem(CONFIG.CACHE_KEYS.TIMESTAMP, String(Date.now()));
    if (profile) {
      localStorage.setItem(CONFIG.CACHE_KEYS.PROFILE, JSON.stringify(normalizeProfile(profile)));
    }
    if (Array.isArray(cvEntries)) {
      localStorage.setItem(CONFIG.CACHE_KEYS.CV, JSON.stringify(cvEntries.map((x) => normalizeCvEntry(x))));
    }
    if (typeof cvDriveUrl === 'string') {
      localStorage.setItem(
        CONFIG.CACHE_KEYS.SETTINGS,
        JSON.stringify({ cv_drive_url: sanitizeUrl(cvDriveUrl) })
      );
    }
  } catch {
    // Abaikan jika localStorage penuh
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

async function fetchPublicFromFirestore() {
  const { db } = await initFirebase();

  let profileDoc = null;
  try {
    profileDoc = await getDoc(doc(db, 'site_profile', 'main'));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'site_profile/main');
  }

  let worksSnap = null;
  try {
    const worksQuery = query(collection(db, 'works'), where('is_private', '==', false), limit(150));
    worksSnap = await getDocs(worksQuery);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'works');
  }

  let cvSnap = null;
  try {
    const cvQuery = query(collection(db, 'cv_entries'), limit(100));
    cvSnap = await getDocs(cvQuery);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'cv_entries');
  }

  const hasRemoteProfile = Boolean(profileDoc && profileDoc.exists());
  const remoteWorks = worksSnap ? worksSnap.docs.map((d) => normalizeWork(d.data(), d.id)) : [];
  const remoteCv = cvSnap ? cvSnap.docs.map((d) => normalizeCvEntry(d.data(), d.id)) : [];

  if (!hasRemoteProfile && remoteWorks.length === 0 && remoteCv.length === 0) {
    const seededWorks = sortWorksDesc(filterPublicOnly(SEED_WORKS.map((x) => normalizeWork(x))));
    const seededProfile = normalizeProfile(DEFAULT_PROFILE);
    const seededCv = SEED_CV.map((x) => normalizeCvEntry(x));
    saveCache(seededWorks, seededProfile, seededCv, '');
    return {
      items: seededWorks,
      profile: seededProfile,
      cvEntries: seededCv,
      cvDriveUrl: '',
      source: 'local',
    };
  }

  const rawProfileData = hasRemoteProfile ? profileDoc.data() : {};
  const profile = normalizeProfile(rawProfileData);
  const cvDriveUrl = profile.cv_drive_url || '';
  const items = sortWorksDesc(filterPublicOnly(remoteWorks));
  const cvEntries = remoteCv.length > 0 ? remoteCv : SEED_CV.map((x) => normalizeCvEntry(x));

  saveCache(items, profile, cvEntries, cvDriveUrl);
  return { items, profile, cvEntries, cvDriveUrl, source: 'remote' };
}

export async function loadWorks({ forceRefresh = false, onBackgroundUpdate = null } = {}) {
  const cachedWorks = !forceRefresh ? getCachedWorks() : null;
  const cachedProfile = !forceRefresh ? getCachedProfile() : null;
  const cachedCv = !forceRefresh ? getCachedCvEntries() : null;
  const cachedCvUrl = !forceRefresh ? getCachedCvUrl() : '';

  if (cachedWorks !== null && cachedProfile !== null) {
    const fallbackCv = cachedCv || [];
    fetchPublicFromFirestore()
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
        console.warn('Pembaruan Firestore latar belakang dilewati:', err.message);
      });

    return {
      items: cachedWorks,
      profile: cachedProfile,
      cvEntries: fallbackCv,
      cvDriveUrl: cachedCvUrl,
      source: 'cache',
    };
  }

  try {
    return await fetchPublicFromFirestore();
  } catch (err) {
    console.warn('Memakai data bawaan karena Firestore belum siap:', err.message);
    const seededWorks = sortWorksDesc(filterPublicOnly(SEED_WORKS.map((x) => normalizeWork(x))));
    const seededProfile = normalizeProfile(DEFAULT_PROFILE);
    const seededCv = SEED_CV.map((x) => normalizeCvEntry(x));
    return {
      items: seededWorks,
      profile: seededProfile,
      cvEntries: seededCv,
      cvDriveUrl: '',
      source: 'local',
    };
  }
}

export function extractAllCategories() {
  return MUSEUM_ROOMS.map((r) => r.id);
}
