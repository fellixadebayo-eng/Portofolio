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
import { getGroupEmail, getPasswordGroups } from './museum.js';

export const ADMIN_EMAIL = 'fellixadebayo@gmail.com';
export const GUEST_VIEWER_EMAIL = 'tamu@fellix.id';
export const TIER_EMAILS = {
  password: 'tamu@fellix.id',
  rekan: 'rekan@fellix.id',
  keluarga: 'keluarga@fellix.id',
};
export const DRIVE_METADATA_SCOPE = 'https://www.googleapis.com/auth/drive.metadata.readonly';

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
// In-memory only OAuth access token (never saved to localStorage/sessionStorage)
let cachedDriveAccessToken = null;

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

export function getAccessTier(user) {
  if (isAuthorizedAdmin(user)) return 'personal';
  const email = String(user?.email || '').trim().toLowerCase();
  if (!email) return 'public';
  for (const g of getPasswordGroups()) {
    if (email === String(g.email || '').trim().toLowerCase()) return g.id;
  }
  for (const [tier, mappedEmail] of Object.entries(TIER_EMAILS)) {
    if (email === mappedEmail) return tier;
  }
  return 'public';
}

export function isPrivateViewer(user) {
  return getAccessTier(user) !== 'public';
}

export function canUserReadTier(userTier, itemVisibility) {
  if (itemVisibility === 'public') return true;
  if (userTier === 'personal') return true;
  return userTier === itemVisibility;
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

export function getDriveAccessToken() {
  return cachedDriveAccessToken;
}

export function clearDriveAccessToken() {
  cachedDriveAccessToken = null;
}

export async function requestDriveAccessToken() {
  const { auth } = await initFirebase();
  const driveProvider = new GoogleAuthProvider();
  driveProvider.addScope(DRIVE_METADATA_SCOPE);
  driveProvider.setCustomParameters({ prompt: 'consent select_account' });

  const result = auth.currentUser && isAuthorizedAdmin(auth.currentUser)
    ? await reauthenticateWithPopup(auth.currentUser, driveProvider)
    : await signInWithPopup(auth, driveProvider);

  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken) {
    throw new Error('Token akses Google Drive tidak diterima. Silakan coba lagi.');
  }
  cachedDriveAccessToken = credential.accessToken;
  return cachedDriveAccessToken;
}

export async function signInWithGoogle() {
  const { auth, googleProvider } = await initFirebase();
  return signInWithPopup(auth, googleProvider);
}

export async function signInForAccessTier(tier, password) {
  const key = String(tier || '').trim().toLowerCase();
  const mappedEmail = getGroupEmail(key) || TIER_EMAILS[key];
  if (!mappedEmail) {
    throw new Error('Tingkat akses password tidak dikenal.');
  }
  const { auth } = await initFirebase();
  return signInWithEmailAndPassword(auth, mappedEmail, String(password || ''));
}

export async function signInPrivateGuest(password) {
  return signInForAccessTier('password', password);
}

export async function reauthenticateAdmin() {
  const { auth, googleProvider } = await initFirebase();
  if (!auth.currentUser) {
    return signInWithPopup(auth, googleProvider);
  }
  return reauthenticateWithPopup(auth.currentUser, googleProvider);
}

export async function logOutAdmin() {
  clearDriveAccessToken();
  clearSecuritySessionFlags();
  const { auth } = await initFirebase();
  return signOut(auth);
}

export async function subscribeAuth(callback) {
  const { auth } = await initFirebase();
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedDriveAccessToken = null;
    }
    callback(user);
  });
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
