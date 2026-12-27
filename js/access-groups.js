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
import { DEFAULT_PASSWORD_GROUPS, registerAccessGroups } from './museum.js';

export function slugifyGroupId(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

export async function loadAccessGroups() {
  const { db } = await initFirebase();
  try {
    const snap = await getDocs(query(collection(db, 'access_groups'), limit(50)));
    if (snap.empty) {
      return registerAccessGroups(DEFAULT_PASSWORD_GROUPS);
    }
    const groups = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id || '').trim().toLowerCase(),
          label: String(data.label || d.id || '').trim(),
          email: String(data.email || '').trim().toLowerCase(),
        };
      })
      .filter((g) => g.id && g.label && g.email)
      .sort((a, b) => a.label.localeCompare(b.label));
    return registerAccessGroups(groups);
  } catch {
    return registerAccessGroups(DEFAULT_PASSWORD_GROUPS);
  }
}

export async function saveAccessGroupToFirestore({ id, label, email }) {
  const { db } = await initFirebase();
  const safeId = slugifyGroupId(id || label);
  const cleanLabel = String(label || '').trim().slice(0, 60);
  const cleanEmail = String(email || '').trim().toLowerCase().slice(0, 160);

  if (!safeId || safeId.length < 2) {
    throw new Error('Nama kelompok minimal 2 karakter huruf/angka.');
  }
  if (safeId === 'public' || safeId === 'personal') {
    throw new Error('Nama "public" atau "personal" sudah dipakai sistem.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Format email akun Auth tidak valid.');
  }

  try {
    await setDoc(doc(db, 'access_groups', safeId), {
      id: safeId,
      label: cleanLabel,
      email: cleanEmail,
      updatedAt: serverTimestamp(),
    });
    return { id: safeId, label: cleanLabel, email: cleanEmail };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `access_groups/${safeId}`);
  }
}

export async function deleteAccessGroupFromFirestore(id) {
  const { db } = await initFirebase();
  const safeId = slugifyGroupId(id);
  if (!safeId) throw new Error('ID kelompok tidak valid.');
  try {
    await deleteDoc(doc(db, 'access_groups', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `access_groups/${safeId}`);
  }
}

export function generateFirestoreRulesSnippet(groups) {
  const list = Array.isArray(groups) && groups.length > 0 ? groups : DEFAULT_PASSWORD_GROUPS;
  const accounts = list.map((g) => `- ${g.label}: ${g.email}`).join('\n');
  return [
    'Aturan Firestore sudah membaca koleksi access_groups secara otomatis.',
    'Anda TIDAK perlu mengubah firestore.rules lagi setiap kali menambah/menghapus tamu.',
    '',
    'Cukup kelola akun Email/Password berikut di Firebase Console → Authentication → Users:',
    accounts,
  ].join('\n');
}
