import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';
import { clearCache, normalizeCvEntry, normalizeProfile, normalizeWork } from './api.js';
import { DEFAULT_PROFILE, sanitizeLabeledLinksText } from './config.js';
import { handleFirestoreError, initFirebase, OperationType } from './firebase.js';
import { isPasswordTier, normalizeVisibility, resolveMuseumRoom } from './museum.js';

function buildSafeId(prefix, rawId) {
  const cleaned = String(rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned ? cleaned.slice(0, 128) : `${prefix}_${Date.now()}`;
}

async function syncWorkCatalog(id, data) {
  const { db } = await initFirebase();
  const catRef = doc(db, 'works_catalog', id);
  if (!data || !isPasswordTier(data.visibility)) {
    await deleteDoc(catRef).catch(() => {});
    return;
  }
  await setDoc(catRef, {
    judul: String(data.judul || 'Tanpa Judul').trim().slice(0, 300),
    tanggal: String(data.tanggal || new Date().toISOString().slice(0, 10)).slice(0, 20),
    kategori: resolveMuseumRoom(data.kategori),
    subCategory: String(data.subCategory || '').trim().slice(0, 80),
    tipe_media: String(data.tipe_media || 'article').trim(),
    visibility: data.visibility,
    updatedAt: serverTimestamp(),
  });
}

export async function loadWorksCatalog() {
  const { db } = await initFirebase();
  try {
    const snap = await getDocs(query(collection(db, 'works_catalog'), limit(200)));
    return snap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        judul: String(raw.judul || 'Tanpa Judul').trim(),
        tanggal: String(raw.tanggal || '').slice(0, 10),
        kategori: resolveMuseumRoom(raw.kategori),
        subCategory: String(raw.subCategory || '').trim(),
        tipe_media: String(raw.tipe_media || 'article').trim(),
        visibility: normalizeVisibility(raw.visibility, true),
        deskripsi: '',
        link_file: '',
        link_demo: '',
        is_private: true,
        isLockedStub: true,
      };
    });
  } catch (err) {
    if (
      err?.code === 'permission-denied' ||
      String(err?.message || '').includes('Missing or insufficient permissions')
    ) {
      console.warn('Katalog terkunci (works_catalog) belum dapat dibaca — pastikan firestore.rules terbaru sudah diterbitkan.');
      return [];
    }
    handleFirestoreError(err, OperationType.LIST, 'works_catalog');
    return [];
  }
}

export async function loadWorksForTier(tier) {
  const { db } = await initFirebase();
  try {
    let q;
    if (tier === 'personal') {
      q = query(collection(db, 'works'), limit(250));
    } else if (isPasswordTier(tier)) {
      q = query(collection(db, 'works'), where('visibility', '==', tier), limit(200));
    } else {
      q = query(collection(db, 'works'), where('is_private', '==', false), limit(200));
    }
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => normalizeWork(d.data(), d.id))
      .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'works');
    return [];
  }
}

export async function loadPrivateWorks() {
  return loadWorksForTier('password');
}

export async function loadAdminBundle() {
  const { db } = await initFirebase();
  let profileDoc = null;
  let worksSnap = null;
  let cvSnap = null;

  try {
    profileDoc = await getDoc(doc(db, 'site_profile', 'main'));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'site_profile/main');
  }
  try {
    worksSnap = await getDocs(query(collection(db, 'works'), limit(300)));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'works');
  }
  try {
    cvSnap = await getDocs(query(collection(db, 'cv_entries'), limit(150)));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'cv_entries');
  }

  const profile = normalizeProfile(
    profileDoc && profileDoc.exists() ? profileDoc.data() : DEFAULT_PROFILE
  );
  const works = (worksSnap?.docs || [])
    .map((d) => normalizeWork(d.data(), d.id))
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
  const cvEntries = (cvSnap?.docs || []).map((d) => normalizeCvEntry(d.data(), d.id));
  return {
    profile,
    works,
    cvEntries,
    isSeeded: Boolean(profileDoc?.exists() || works.length || cvEntries.length),
  };
}

export async function saveWorkToFirestore(raw) {
  const { db } = await initFirebase();
  const isNew = !String(raw.id || '').trim();
  const id = buildSafeId('work', raw.id);
  const visibility = normalizeVisibility(raw.visibility, Boolean(raw.is_private));
  const payload = {
    tanggal: String(raw.tanggal || new Date().toISOString().slice(0, 10)).slice(0, 20),
    judul: String(raw.judul || '').trim().slice(0, 300),
    kategori: resolveMuseumRoom(raw.kategori),
    subCategory: String(raw.subCategory || '').trim().slice(0, 80),
    deskripsi: String(raw.deskripsi || '').trim().slice(0, 30000),
    link_file: String(raw.link_file || '').trim().slice(0, 4000),
    link_demo: sanitizeLabeledLinksText(String(raw.link_demo || '')).slice(0, 2000),
    tipe_media: String(raw.tipe_media || 'article').trim(),
    visibility,
    is_recruiter_pick: Boolean(raw.is_recruiter_pick),
    is_private: visibility !== 'public',
    updatedAt: serverTimestamp(),
  };

  const ref = doc(db, 'works', id);
  try {
    if (isNew) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    } else {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      }
    }
    await syncWorkCatalog(id, payload);
    clearCache();
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `works/${id}`);
  }
}

export async function deleteWorkFromFirestore(id) {
  const { db } = await initFirebase();
  const safeId = buildSafeId('work', id);
  try {
    await deleteDoc(doc(db, 'works', safeId));
    await deleteDoc(doc(db, 'works_catalog', safeId)).catch(() => {});
    clearCache();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `works/${safeId}`);
  }
}

export async function saveCvToFirestore(raw) {
  const { db } = await initFirebase();
  const isNew = !String(raw.id || '').trim();
  const id = buildSafeId('cv', raw.id);
  const payload = {
    tipe: String(raw.tipe || 'Pengalaman Kerja').trim(),
    institusi_perusahaan: String(raw.institusi_perusahaan || '').trim().slice(0, 300),
    gelar_posisi: String(raw.gelar_posisi || '').trim().slice(0, 500),
    periode_tahun: String(raw.periode_tahun || '').trim().slice(0, 160),
    ipk: String(raw.ipk || '').trim().slice(0, 60),
    prestasi: String(raw.prestasi || '').trim().slice(0, 4000),
    deskripsi_singkat: String(raw.deskripsi_singkat || '').trim().slice(0, 8000),
    updatedAt: serverTimestamp(),
  };

  const ref = doc(db, 'cv_entries', id);
  try {
    if (isNew) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    } else {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      }
    }
    clearCache();
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `cv_entries/${id}`);
  }
}

export async function deleteCvFromFirestore(id) {
  const { db } = await initFirebase();
  const safeId = buildSafeId('cv', id);
  try {
    await deleteDoc(doc(db, 'cv_entries', safeId));
    clearCache();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `cv_entries/${safeId}`);
  }
}

export async function saveProfileToFirestore(raw) {
  const { db } = await initFirebase();
  const allowedKeys = Object.keys(DEFAULT_PROFILE).concat(['cv_drive_url', 'drive_library_folder_id']);
  const payload = { updatedAt: serverTimestamp() };
  for (const key of allowedKeys) {
    if (typeof raw[key] === 'string') {
      payload[key] = raw[key].trim();
    } else {
      payload[key] = String(DEFAULT_PROFILE[key] || '');
    }
  }
  try {
    await setDoc(doc(db, 'site_profile', 'main'), payload);
    clearCache();
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'site_profile/main');
  }
}
