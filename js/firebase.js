import {
  getApp,
  getApps,
  initializeApp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  doc,
  getDocFromServer,
  getFirestore,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

export const ADMIN_EMAIL = 'fellixadebayo@gmail.com';
export const GUEST_VIEWER_EMAIL = 'tamu@fellix.id';

/**
 * TEMPELKAN firebaseConfig PROJECT FIREBASE SPARK PRIBADI ANDA DI SINI
 * saat website di-deploy ke GitHub Pages (https://fellixadebayo-eng.github.io).
 * Biarkan nilai placeholder di bawah ini jika masih memakai firebase-applet-config.json bawaan pratinjau.
 */
export const MANUAL_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDF-qoQNidNXdVXg9i2KnoTY7VYGTr-ygU',
  authDomain: 'portfolio-51bd1.firebaseapp.com',
  projectId: 'portfolio-51bd1',
  storageBucket: 'portfolio-51bd1.firebasestorage.app',
  messagingSenderId: '793670215518',
  appId: '1:793670215518:web:baf6b0a62b2621957e91cf',
  firestoreDatabaseId: '(default)',
};

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

let initPromise = null;
let cachedServices = null;
let connectionTested = false;

function hasManualFirebaseConfig() {
  return (
    typeof MANUAL_FIREBASE_CONFIG.apiKey === 'string' &&
    MANUAL_FIREBASE_CONFIG.apiKey.trim() !== '' &&
    !MANUAL_FIREBASE_CONFIG.apiKey.startsWith('TEMPEL_') &&
    typeof MANUAL_FIREBASE_CONFIG.projectId === 'string' &&
    !MANUAL_FIREBASE_CONFIG.projectId.startsWith('TEMPEL_')
  );
}

async function resolveFirebaseConfig() {
  if (hasManualFirebaseConfig()) {
    return MANUAL_FIREBASE_CONFIG;
  }
  const res = await fetch('./firebase-applet-config.json', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(
      'Konfigurasi Firebase belum diisi. Lengkapi MANUAL_FIREBASE_CONFIG di js/firebase.js.'
    );
  }
  return res.json();
}

async function testConnection(db) {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Koneksi Firestore gagal (offline). Periksa konfigurasi Firebase Anda.');
    }
  }
}

export async function initFirebase() {
  if (cachedServices) return cachedServices;
  if (!initPromise) {
    initPromise = (async () => {
      const cfg = await resolveFirebaseConfig();
      const app = getApps().length ? getApp() : initializeApp(cfg);
      const auth = getAuth(app);
      const db = cfg.firestoreDatabaseId
        ? getFirestore(app, cfg.firestoreDatabaseId)
        : getFirestore(app);
      const googleProvider = new GoogleAuthProvider();
      googleProvider.setCustomParameters({ prompt: 'select_account' });

      if (typeof window !== 'undefined') {
        testConnection(db);
      }

      cachedServices = { app, auth, db, googleProvider, config: cfg };
      return cachedServices;
    })();
  }
  return initPromise;
}

export function isAuthorizedAdmin(user) {
  return Boolean(
    user &&
      user.emailVerified &&
      String(user.email || '').trim().toLowerCase() === ADMIN_EMAIL
  );
}

export function isPrivateViewer(user) {
  if (isAuthorizedAdmin(user)) return true;
  return Boolean(
    user &&
      String(user.email || '').trim().toLowerCase() === GUEST_VIEWER_EMAIL
  );
}

const VAULT_STEP1_KEY = 'dg_vault_step1_uid';
const BACKOFFICE_STEP2_KEY = 'dg_backoffice_step2_uid';

export function markVaultStep1Unlocked(uid) {
  try {
    if (uid) sessionStorage.setItem(VAULT_STEP1_KEY, String(uid));
  } catch {}
}

export function hasVaultStep1Unlocked(uid) {
  try {
    return Boolean(uid) && sessionStorage.getItem(VAULT_STEP1_KEY) === String(uid);
  } catch {
    return false;
  }
}

export function markBackofficeStep2Unlocked(uid) {
  try {
    if (uid) sessionStorage.setItem(BACKOFFICE_STEP2_KEY, String(uid));
  } catch {}
}

export function hasBackofficeStep2Unlocked(uid) {
  try {
    return Boolean(uid) && sessionStorage.getItem(BACKOFFICE_STEP2_KEY) === String(uid);
  } catch {
    return false;
  }
}

export function clearSecuritySessionFlags() {
  try {
    sessionStorage.removeItem(VAULT_STEP1_KEY);
    sessionStorage.removeItem(BACKOFFICE_STEP2_KEY);
  } catch {}
}

export async function signInWithGoogle() {
  const { auth, googleProvider } = await initFirebase();
  return signInWithPopup(auth, googleProvider);
}

export async function signInPrivateGuest(password) {
  const { auth } = await initFirebase();
  return signInWithEmailAndPassword(auth, GUEST_VIEWER_EMAIL, String(password || ''));
}

export async function reauthenticateAdmin() {
  const { auth, googleProvider } = await initFirebase();
  if (!auth.currentUser) {
    return signInWithPopup(auth, googleProvider);
  }
  return reauthenticateWithPopup(auth.currentUser, googleProvider);
}

export async function logOutAdmin() {
  clearSecuritySessionFlags();
  const { auth } = await initFirebase();
  return signOut(auth);
}

export async function subscribeAuth(callback) {
  const { auth } = await initFirebase();
  return onAuthStateChanged(auth, callback);
}

export function handleFirestoreError(error, operationType, path) {
  const currentUser = cachedServices?.auth?.currentUser || null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid || null,
      email: currentUser?.email || null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId || null,
      providerInfo: (currentUser?.providerData || []).map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })),
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
