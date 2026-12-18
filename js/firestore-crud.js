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

function normalizeIsoDate(rawDate) {
  const str = String(rawDate || '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  if (str) {
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }
  return new Date().toISOString().slice(0, 10);
}

export async function seedInitialDataToFirestore() {
  const { db } = await initFirebase();
  const [existingWorksSnap, existingCvSnap] = await Promise.all([
    getDocs(query(collection(db, 'works'), limit(400))),
    getDocs(query(collection(db, 'cv_entries'), limit(200))),
  ]);
  const existingWorkIds = new Set(existingWorksSnap.docs.map((d) => d.id));
  const existingCvIds = new Set(existingCvSnap.docs.map((d) => d.id));

  const batch = writeBatch(db);

  batch.set(doc(db, 'site_profile', 'main'), {
    ...DEFAULT_PROFILE,
    cv_drive_url: '',
    updatedAt: serverTimestamp(),
  });

  for (const w of SEED_WORKS) {
    const id = buildSafeId('work', w.id);
    const ref = doc(db, 'works', id);
    const payload = {
      tanggal: normalizeIsoDate(w.tanggal),
      judul: String(w.judul || 'Tanpa Judul').slice(0, 300),
      kategori: String(w.kategori || 'Writing').slice(0, 120),
      deskripsi: String(w.deskripsi || '').slice(0, 30000),
      link_file: String(w.link_file || '').slice(0, 4000),
      link_demo: String(w.link_demo || '').slice(0, 2000),
      tipe_media: w.tipe_media || 'article',
      is_recruiter_pick: Boolean(w.is_recruiter_pick),
      is_private: Boolean(w.is_private),
      updatedAt: serverTimestamp(),
    };
    if (existingWorkIds.has(id)) {
      batch.update(ref, payload);
    } else {
      batch.set(ref, { ...payload, createdAt: serverTimestamp() });
    }
  }

  for (let i = 0; i < SEED_CV.length; i++) {
    const c = SEED_CV[i];
    const id = buildSafeId('cv', c.id);
    const ref = doc(db, 'cv_entries', id);
    const payload = {
      tipe: c.tipe,
      institusi_perusahaan:
        c.institusi_perusahaan || c.sekolah_kampus || c.perusahaan_penyelenggara || c.kategori_skill || '',
      gelar_posisi: c.gelar_posisi || c.jurusan || c.daftar_skill || '',
      periode_tahun: c.periode_tahun || c.tahun || '',
      ipk: c.ipk || '',
      prestasi: c.prestasi || '',
      deskripsi_singkat: c.deskripsi_singkat || '',
      sort_order: i + 1,
      updatedAt: serverTimestamp(),
    };
    if (existingCvIds.has(id)) {
      batch.update(ref, payload);
    } else {
      batch.set(ref, { ...payload, createdAt: serverTimestamp() });
    }
  }

  try {
    await batch.commit();
    clearCache();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
  }
}

export async function importJsonBundleToFirestore(rawJson) {
  const { db } = await initFirebase();
  const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Format JSON tidak valid.');
  }

  const worksArr = Array.isArray(parsed.data)
    ? parsed.data
    : Array.isArray(parsed.works)
      ? parsed.works
      : [];
  const cvArr = Array.isArray(parsed.cv_entries)
    ? parsed.cv_entries
    : Array.isArray(parsed.cvEntries)
      ? parsed.cvEntries
      : [];
  const rawProf = parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : null;

  if (!rawProf && worksArr.length === 0 && cvArr.length === 0) {
    throw new Error('JSON tidak berisi data profile, karya, ataupun cv_entries.');
  }

  const [existingWorksSnap, existingCvSnap] = await Promise.all([
    getDocs(query(collection(db, 'works'), limit(400))),
    getDocs(query(collection(db, 'cv_entries'), limit(200))),
  ]);
  const existingWorkIds = new Set(existingWorksSnap.docs.map((d) => d.id));
  const existingCvIds = new Set(existingCvSnap.docs.map((d) => d.id));

  const ops = [];
  if (rawProf) {
    const allowedKeys = Object.keys(DEFAULT_PROFILE).concat(['cv_drive_url']);
    const profilePayload = { updatedAt: serverTimestamp() };
    for (const k of allowedKeys) {
      const val = rawProf[k] ?? (k === 'cv_drive_url' ? parsed.cv_drive_url : undefined);
      const trimmed = typeof val === 'string' ? val.trim() : '';
      profilePayload[k] = trimmed || String(DEFAULT_PROFILE[k] || '');
    }
    profilePayload.site_name = (profilePayload.site_name || DEFAULT_PROFILE.site_name).slice(0, 120);
    profilePayload.hero_headline = (profilePayload.hero_headline || DEFAULT_PROFILE.hero_headline).slice(0, 300);
    ops.push({ type: 'set', ref: doc(db, 'site_profile', 'main'), data: profilePayload });
  }

  for (let i = 0; i < worksArr.length; i++) {
    const n = normalizeWork(worksArr[i], worksArr[i].id || worksArr[i].ID || `imp_w_${i + 1}`);
    const id = buildSafeId('work', n.id);
    const exists = existingWorkIds.has(id);
    existingWorkIds.add(id);
    const baseData = {
      tanggal: normalizeIsoDate(n.tanggal),
      judul: (n.judul || 'Tanpa Judul').slice(0, 300),
      kategori: (n.kategori || 'Writing').slice(0, 120),
      deskripsi: (n.deskripsi || '').slice(0, 30000),
      link_file: (n.link_file || '').slice(0, 4000),
      link_demo: (n.link_demo || '').slice(0, 2000),
      tipe_media: ['image', 'gallery', 'app_demo', 'document', 'article'].includes(n.tipe_media)
        ? n.tipe_media
        : 'article',
      is_recruiter_pick: Boolean(n.is_recruiter_pick),
      is_private: Boolean(n.is_private),
      updatedAt: serverTimestamp(),
    };
    ops.push({
      type: exists ? 'update' : 'set',
      ref: doc(db, 'works', id),
      data: exists ? baseData : { ...baseData, createdAt: serverTimestamp() },
    });
  }

  const validCvTypes = new Set([
    'Pengalaman Kerja',
    'Pengalaman Organisasi',
    'Pendidikan',
    'Sertifikasi',
    'Pelatihan',
    'Course',
    'Skills',
  ]);
  for (let i = 0; i < cvArr.length; i++) {
    const c = normalizeCvEntry(cvArr[i], cvArr[i].id || cvArr[i].ID || `imp_cv_${i + 1}`);
    const id = buildSafeId('cv', c.id);
    const exists = existingCvIds.has(id);
    existingCvIds.add(id);
    const tipe = validCvTypes.has(c.tipe) ? c.tipe : 'Pengalaman Kerja';
    const baseData = {
      tipe,
      institusi_perusahaan: (c.institusi_perusahaan || 'Tanpa Nama').slice(0, 300),
      gelar_posisi: (c.gelar_posisi || '').slice(0, 500),
      periode_tahun: (c.periode_tahun || '').slice(0, 160),
      ipk: (c.ipk || '').slice(0, 60),
      prestasi: (c.prestasi || '').slice(0, 4000),
      deskripsi_singkat: (c.deskripsi_singkat || '').slice(0, 8000),
      sort_order: i + 1,
      updatedAt: serverTimestamp(),
    };
    ops.push({
      type: exists ? 'update' : 'set',
      ref: doc(db, 'cv_entries', id),
      data: exists ? baseData : { ...baseData, createdAt: serverTimestamp() },
    });
  }

  try {
    for (let i = 0; i < ops.length; i += 400) {
      const batch = writeBatch(db);
      for (const op of ops.slice(i, i + 400)) {
        if (op.type === 'update') {
          batch.update(op.ref, op.data);
        } else {
          batch.set(op.ref, op.data);
        }
      }
      await batch.commit();
    }
    clearCache();
    return { works: worksArr.length, cv: cvArr.length, profile: Boolean(rawProf) };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch_import');
  }
}
