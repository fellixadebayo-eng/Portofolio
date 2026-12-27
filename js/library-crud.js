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
import { sanitizeUrl } from './config.js';
import { handleFirestoreError, initFirebase, OperationType } from './firebase.js';
import { isPasswordTier, normalizeVisibility } from './museum.js';

function buildSafeDocId(rawId) {
  const cleaned = String(rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned.slice(0, 128);
}

export function normalizeLibraryItem(raw, docId = '') {
  const driveFileId = String(raw.driveFileId || docId || '').trim();
  return {
    id: buildSafeDocId(docId || driveFileId),
    driveFileId,
    name: String(raw.name || 'Tanpa Nama').trim(),
    mimeType: String(raw.mimeType || 'application/octet-stream').trim(),
    folderPath: String(raw.folderPath || 'Perpustakaan').trim(),
    rootFolderId: String(raw.rootFolderId || '').trim(),
    webViewLink: sanitizeUrl(String(raw.webViewLink || '')) || '',
    modifiedTime: String(raw.modifiedTime || '').trim(),
    sizeBytes: Math.max(0, Number(raw.sizeBytes || 0) || 0),
    visibility: normalizeVisibility(raw.visibility, true),
    description: String(raw.description || '').trim(),
  };
}

async function syncLibraryCatalog(id, data) {
  const { db } = await initFirebase();
  const catalogRef = doc(db, 'library_catalog', id);
  if (!data || data.visibility === 'personal') {
    await deleteDoc(catalogRef).catch(() => {});
    return;
  }
  await setDoc(catalogRef, {
    driveFileId: id,
    name: String(data.name || 'Tanpa Nama').trim().slice(0, 300),
    mimeType: String(data.mimeType || 'application/octet-stream').trim().slice(0, 160),
    folderPath: String(data.folderPath || 'Perpustakaan').trim().slice(0, 500),
    modifiedTime: String(data.modifiedTime || '').trim().slice(0, 40),
    sizeBytes: Math.max(0, Number(data.sizeBytes || 0) || 0),
    visibility: data.visibility,
    updatedAt: serverTimestamp(),
  });
}

export async function loadLibraryCatalog() {
  const { db } = await initFirebase();
  try {
    const q = query(collection(db, 'library_catalog'), limit(500));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const raw = d.data();
      return {
        id: buildSafeDocId(d.id || raw.driveFileId),
        driveFileId: String(raw.driveFileId || d.id || '').trim(),
        name: String(raw.name || 'Tanpa Nama').trim(),
        mimeType: String(raw.mimeType || 'application/octet-stream').trim(),
        folderPath: String(raw.folderPath || 'Perpustakaan').trim(),
        modifiedTime: String(raw.modifiedTime || '').trim(),
        sizeBytes: Math.max(0, Number(raw.sizeBytes || 0) || 0),
        visibility: normalizeVisibility(raw.visibility, true),
        webViewLink: '',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'library_catalog');
    return [];
  }
}

export async function loadLibraryItemsForTier(tier) {
  const { db } = await initFirebase();
  try {
    let q;
    if (tier === 'personal') {
      q = query(collection(db, 'library_items'), limit(500));
    } else if (isPasswordTier(tier)) {
      q = query(
        collection(db, 'library_items'),
        where('visibility', 'in', ['public', tier]),
        limit(400)
      );
    } else {
      q = query(collection(db, 'library_items'), where('visibility', '==', 'public'), limit(300));
    }
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => normalizeLibraryItem(d.data(), d.id))
      .sort((a, b) => {
        const fCmp = a.folderPath.localeCompare(b.folderPath);
        return fCmp !== 0 ? fCmp : a.name.localeCompare(b.name);
      });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'library_items');
    return [];
  }
}

export async function loadAllLibraryItemsAdmin() {
  return loadLibraryItemsForTier('personal');
}

export async function saveLibraryItemToFirestore(raw) {
  const { db } = await initFirebase();
  const id = buildSafeDocId(raw.id || raw.driveFileId);
  if (!id) throw new Error('ID dokumen Google Drive tidak valid.');

  const safeLink = sanitizeUrl(String(raw.webViewLink || ''));
  if (!safeLink || !safeLink.startsWith('https://')) {
    throw new Error('Tautan dokumen tidak valid.');
  }

  const visibility = normalizeVisibility(raw.visibility, true);
  const payload = {
    driveFileId: id,
    name: String(raw.name || 'Tanpa Nama').trim().slice(0, 300),
    mimeType: String(raw.mimeType || 'application/octet-stream').trim().slice(0, 160),
    folderPath: String(raw.folderPath || 'Perpustakaan').trim().slice(0, 500),
    rootFolderId: String(raw.rootFolderId || '').trim().slice(0, 128),
    webViewLink: safeLink.slice(0, 1000),
    modifiedTime: String(raw.modifiedTime || '').trim().slice(0, 40),
    sizeBytes: Math.max(0, Number(raw.sizeBytes || 0) || 0),
    visibility,
    description: String(raw.description || '').trim().slice(0, 1000),
    updatedAt: serverTimestamp(),
  };

  const ref = doc(db, 'library_items', id);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const updatePayload = { ...payload };
      delete updatePayload.driveFileId;
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    await syncLibraryCatalog(id, payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `library_items/${id}`);
  }
}

export async function updateLibraryVisibility(id, visibility) {
  const { db } = await initFirebase();
  const safeId = buildSafeDocId(id);
  const cleanTier = normalizeVisibility(visibility, true);
  try {
    const ref = doc(db, 'library_items', safeId);
    await updateDoc(ref, {
      visibility: cleanTier,
      updatedAt: serverTimestamp(),
    });
    if (cleanTier === 'personal') {
      await deleteDoc(doc(db, 'library_catalog', safeId)).catch(() => {});
    } else {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await syncLibraryCatalog(safeId, { ...snap.data(), visibility: cleanTier });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `library_items/${safeId}`);
  }
}

export async function deleteLibraryItemFromFirestore(id) {
  const { db } = await initFirebase();
  const safeId = buildSafeDocId(id);
  try {
    await deleteDoc(doc(db, 'library_items', safeId));
    await deleteDoc(doc(db, 'library_catalog', safeId)).catch(() => {});
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `library_items/${safeId}`);
  }
}

export async function saveDriveFolderSetting(folderId) {
  const { db } = await initFirebase();
  try {
    await updateDoc(doc(db, 'site_profile', 'main'), {
      drive_library_folder_id: String(folderId || '').trim().slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, 'site_profile/main');
  }
}
