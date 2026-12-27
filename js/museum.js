export const MUSEUM_ROOMS = [
  {
    id: 'Teknologi',
    name: 'Teknologi',
    subtitle: 'Web & In-App',
    description: 'Proyek web, aplikasi, eksperimen kode, dan sistem antarmuka digital.',
    legacyAliases: ['web developer', 'in-app developer', 'teknologi', 'web & in-app'],
  },
  {
    id: 'Galeri',
    name: 'Galeri',
    subtitle: 'Desain & Visual',
    description: 'Identitas visual, sistem desain, tipografi, dan dokumentasi visual.',
    legacyAliases: ['design', 'desain', 'galeri', 'desain & visual'],
  },
  {
    id: 'Arsip',
    name: 'Arsip',
    subtitle: 'Kepanitiaan & Organisasi',
    description: 'Rekam jejak kepanitiaan, koordinasi komunitas, dan pengalaman organisasi.',
    legacyAliases: [
      'kepanitiaan dan organisasi',
      'kepanitiaan & organisasi',
      'organisasi',
      'arsip',
    ],
  },
];

export const PERPUSTAKAAN_ROOM = {
  id: 'Perpustakaan',
  name: 'Perpustakaan',
  subtitle: 'Dokumen & Catatan',
  description: 'Kumpulan dokumen Google Drive, tulisan, dan catatan terbuka maupun terbatas.',
  legacyAliases: ['writing', 'tulisan', 'perpustakaan', 'tulisan & catatan', 'dokumen & catatan'],
};

const ALL_ROOMS = [...MUSEUM_ROOMS, PERPUSTAKAAN_ROOM];
const ROOM_MAP = new Map(ALL_ROOMS.map((r) => [r.id.toLowerCase(), r]));

const LEGACY_SUBCATEGORY_MAP = {
  'web developer': 'Web Developer',
  'in-app developer': 'In-App Developer',
};

export const PASSWORD_TIERS = ['password', 'rekan', 'keluarga'];

export const VISIBILITY_TIERS = [
  { id: 'public', label: 'Umum', description: 'Terbuka untuk siapa saja tanpa password' },
  { id: 'password', label: 'Tamu', description: 'Terkunci — Password Tamu (tamu@fellix.id)' },
  { id: 'rekan', label: 'Rekan', description: 'Terkunci — Password Rekan (rekan@fellix.id)' },
  { id: 'keluarga', label: 'Keluarga', description: 'Terkunci — Password Keluarga (keluarga@fellix.id)' },
  { id: 'personal', label: 'Personal', description: 'Tersembunyi — khusus akun Google pemilik' },
];

export function isPasswordTier(visibility) {
  return PASSWORD_TIERS.includes(String(visibility || '').trim().toLowerCase());
}

export function normalizeVisibility(rawVisibility, legacyIsPrivate = false) {
  const v = String(rawVisibility || '').trim().toLowerCase();
  if (v === 'public' || v === 'personal' || PASSWORD_TIERS.includes(v)) return v;
  return legacyIsPrivate ? 'password' : 'public';
}

export function getVisibilityLabel(visibility) {
  const found = VISIBILITY_TIERS.find((t) => t.id === visibility);
  return found ? found.label : 'Umum';
}

export function getMuseumRoom(nameOrId) {
  const key = String(nameOrId || '').trim().toLowerCase();
  if (!key) return null;
  if (ROOM_MAP.has(key)) return ROOM_MAP.get(key);
  for (const room of ALL_ROOMS) {
    if (room.legacyAliases.includes(key)) return room;
  }
  return null;
}

export function resolveMuseumRoom(rawCategory) {
  const key = String(rawCategory || '').trim().toLowerCase();
  const exact = getMuseumRoom(key);
  if (exact) return exact.id;

  if (/web|app|code|dev|software|teknologi|sistem/.test(key)) return 'Teknologi';
  if (/design|desain|visual|foto|ui|ux|branding|poster/.test(key)) return 'Galeri';
  if (/panitia|organisasi|event|komunitas|arsip|leadership/.test(key)) return 'Arsip';
  return 'Perpustakaan';
}

export function inferLegacySubCategory(rawCategory, explicitSubCategory) {
  const cleanSub = String(explicitSubCategory || '').trim();
  if (cleanSub) return cleanSub.slice(0, 80);

  const key = String(rawCategory || '').trim().toLowerCase();
  if (!key) return '';
  if (LEGACY_SUBCATEGORY_MAP[key]) return LEGACY_SUBCATEGORY_MAP[key];

  if (!getMuseumRoom(key)) {
    return String(rawCategory).trim().slice(0, 80);
  }
  return '';
}

export function getRoomSubtitle(nameOrId) {
  const room = getMuseumRoom(nameOrId);
  return room ? room.subtitle : '';
}

export function getRoomDescription(nameOrId) {
  const room = getMuseumRoom(nameOrId);
  return room ? room.description : '';
}
