import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';
import { handleFirestoreError, initFirebase, OperationType } from './firebase.js';

export const DEFAULT_LIBRARY_CATEGORIES = ['Umum', 'Catatan', 'Kuliah', 'Referensi'];

let cachedCategories = [...DEFAULT_LIBRARY_CATEGORIES];

export function slugifyCategoryId(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

export function getLibraryCategories() {
  return [...cachedCategories];
}

export async function loadLibraryCategories() {
  const { db } = await initFirebase();
  try {
    const snap = await getDocs(query(collection(db, 'library_categories'), limit(80)));
    if (snap.empty) {
      cachedCategories = [...DEFAULT_LIBRARY_CATEGORIES];
      return getLibraryCategories();
    }
    const list = snap.docs
      .map((d) => String(d.data()?.name || '').trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
    cachedCategories = list.length > 0 ? Array.from(new Set(list)) : [...DEFAULT_LIBRARY_CATEGORIES];
    return getLibraryCategories();
  } catch {
    return getLibraryCategories();
  }
}

export async function saveLibraryCategory(name) {
  const { db } = await initFirebase();
  const cleanName = String(name || '').trim().slice(0, 80);
  const id = slugifyCategoryId(cleanName);
  if (!id || id.length < 2) {
    throw new Error('Nama kategori minimal 2 karakter.');
  }
  try {
    await setDoc(doc(db, 'library_categories', id), {
      id,
      name: cleanName,
      updatedAt: serverTimestamp(),
    });
    if (!cachedCategories.includes(cleanName)) {
      cachedCategories = [...cachedCategories, cleanName].sort((a, b) => a.localeCompare(b));
    }
    return { id, name: cleanName };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `library_categories/${id}`);
  }
}

export async function deleteLibraryCategory(name) {
  const { db } = await initFirebase();
  const id = slugifyCategoryId(name);
  if (!id) throw new Error('Kategori tidak valid.');
  try {
    await deleteDoc(doc(db, 'library_categories', id));
    cachedCategories = cachedCategories.filter((c) => slugifyCategoryId(c) !== id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `library_categories/${id}`);
  }
}
