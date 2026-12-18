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
  writeBatch,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';
import { clearCache, normalizeCvEntry, normalizeProfile, normalizeWork } from './api.js';
import { DEFAULT_PROFILE, SEED_CV, SEED_WORKS, sanitizeLabeledLinksText } from './config.js';
import { handleFirestoreError, initFirebase, OperationType } from './firebase.js';

function buildSafeId(prefix, rawId) {
  const cleaned = String(rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned ? cleaned.slice(0, 128) : `${prefix}_${Date.now()}`;
}

export async function loadPrivateWorks() {
  const { db } = await initFirebase();
  try {
    const q = query(collection(db, 'works'), where('is_private', '==', true), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => normalizeWork(d.data(), d.id))
      .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'works');
  }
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
  const payload = {
    tanggal: String(raw.tanggal || new Date().toISOString().slice(0, 10)).slice(0, 20),
    judul: String(raw.judul || '').trim().slice(0, 300),
    kategori: String(raw.kategori || '').trim().slice(0, 120),
    deskripsi: String(raw.deskripsi || '').trim().slice(0, 30000),
    link_file: String(raw.link_file || '').trim().slice(0, 4000),
    link_demo: sanitizeLabeledLinksText(String(raw.link_demo || '')).slice(0, 2000),
    tipe_media: String(raw.tipe_media || 'article').trim(),
    is_recruiter_pick: Boolean(raw.is_recruiter_pick),
    is_private: Boolean(raw.is_private),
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
  const allowedKeys = Object.keys(DEFAULT_PROFILE).concat(['cv_drive_url']);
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

export async function seedInitialDataToFirestore() {
  const { db } = await initFirebase();
  const batch = writeBatch(db);

  batch.set(doc(db, 'site_profile', 'main'), {
    ...DEFAULT_PROFILE,
    cv_drive_url: '',
    updatedAt: serverTimestamp(),
  });

  for (const w of SEED_WORKS) {
    const id = buildSafeId('work', w.id);
    batch.set(doc(db, 'works', id), {
      tanggal: w.tanggal,
      judul: w.judul,
      kategori: w.kategori,
      deskripsi: w.deskripsi || '',
      link_file: w.link_file || '',
      link_demo: w.link_demo || '',
      tipe_media: w.tipe_media,
      is_recruiter_pick: Boolean(w.is_recruiter_pick),
      is_private: Boolean(w.is_private),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (let i = 0; i < SEED_CV.length; i++) {
    const c = SEED_CV[i];
    const id = buildSafeId('cv', c.id);
    batch.set(doc(db, 'cv_entries', id), {
      tipe: c.tipe,
      institusi_perusahaan:
        c.institusi_perusahaan || c.sekolah_kampus || c.perusahaan_penyelenggara || c.kategori_skill || '',
      gelar_posisi: c.gelar_posisi || c.jurusan || c.daftar_skill || '',
      periode_tahun: c.periode_tahun || c.tahun || '',
      ipk: c.ipk || '',
      prestasi: c.prestasi || '',
      deskripsi_singkat: c.deskripsi_singkat || '',
      sort_order: i + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    clearCache();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
  }
}
