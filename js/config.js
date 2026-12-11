export const CONFIG = {
  // Tempel URL Web App Google Apps Script Anda di sini sebelum deploy ke GitHub Pages,
  // atau atur langsung melalui tab Pengaturan di Panel Pengelola (Admin).
  GAS_API_URL: 'https://script.google.com/macros/s/AKfycbw6BZMSEIxDw6LMpXMDdqz8K868SabkyIWpP2grsfl_xKcR44S1RsUTzqtGFo95nuYB/exec',

  DEFAULT_CATEGORIES: [
    'Web Developer',
    'In-App Developer',
    'Design',
    'Kepanitiaan dan Organisasi',
    'Writing',
  ],

  CATEGORY_DESCRIPTIONS: {
    'Web Developer':
      'Arsitektur aplikasi web, integrasi API, optimasi performa, dan sistem antarmuka modern.',
    'In-App Developer':
      'Pengembangan aplikasi mobile, utilitas internal perusahaan, serta alur kerja otomasi produk.',
    Design:
      'Sistem desain, tipografi editorial, identitas visual, dan studi pengalaman pengguna.',
    'Kepanitiaan dan Organisasi':
      'Kepemimpinan acara, manajemen tim lintas divisi, dan dokumentasi program komunitas.',
    Writing:
      'Esai teknis, catatan pembelajaran Digital Garden, dan rangkuman riset terbuka.',
  },

  MEDIA_TYPE_LABELS: {
    image: 'Galeri Visual',
    gallery: 'Galeri Multi-Foto',
    app_demo: 'Aplikasi & Demo',
    document: 'Dokumen & PDF',
    article: 'Tulisan & Catatan',
  },

  CACHE_KEYS: {
    WORKS: 'dg_works_cache_v1',
    PROFILE: 'dg_profile_cache_v1',
    CV: 'dg_cv_cache_v1',
    SETTINGS: 'dg_settings_cache_v1',
    TIMESTAMP: 'dg_works_cache_ts_v1',
    GAS_URL: 'dg_gas_api_url_v1',
    THEME: 'dg_theme',
    DEMO_WORKS: 'dg_demo_works_v1',
    LOCAL_PIN_HASH: 'dg_local_pin_hash_v1',
  },

  CACHE_TTL_MS: 5 * 60 * 1000,
};

export const DEFAULT_PROFILE = {
  site_name: 'Fellix Adebayo',
  hero_kicker: 'Digital Garden & Arsip Karya',
  hero_headline: 'Merawat ide menjadi sistem web, antarmuka, dan catatan terbuka.',
  hero_bio:
    'Ruang dokumentasi hidup tempat saya menyimpan proyek pengembangan web, aplikasi internal, eksplorasi desain visual, pengalaman organisasi, serta esai teknis yang terus bertumbuh seiring waktu.',
  avatar_url: './src/assets/images/avatar_fellix_adebayo.png',
  about_title: 'Tentang Taman Digital Ini',
  about_desc:
    'Dibangun tanpa dependensi framework berat agar tetap cepat, mudah dirawat, dan dapat diakses langsung sebagai situs statis di GitHub Pages dengan Google Sheets dan Google Drive sebagai repositori konten pribadi.',
  about_card_1_title: '01. Fokus Rekayasa & Desain',
  about_card_1_desc:
    'Menjembatani arsitektur kode yang bersih dengan tipografi editorial yang nyaman dibaca di berbagai ukuran layar.',
  about_card_2_title: '02. Kurasi Khusus Rekruter',
  about_card_2_desc:
    'Setiap karya unggulan ditandai secara selektif dan dirangkum dalam halaman Recruiter Showcase yang siap dibagikan.',
  showcase_kicker: 'Ringkasan Kurasi Untuk Rekruter',
  showcase_title: 'Karya Pilihan & Dampak Utama',
  showcase_desc:
    'Halaman ringkas ini menghimpun proyek pilihan lintas disiplin tanpa perlu menelusuri seluruh arsip situs. Klik setiap entri untuk melihat dokumentasi, tautan demo, atau pratinjau dokumen.',
  footer_text: 'Fellix Adebayo — Digital Garden & Portofolio Pribadi',
};

export const SEED_CV = [
  {
    id: 'cv_exp_01',
    tipe: 'Pengalaman Kerja',
    institusi_perusahaan: 'Studio Produk Digital Nusantara',
    gelar_posisi: 'Frontend & Product Engineer',
    periode_tahun: '2024 – Sekarang',
    deskripsi_singkat:
      'Merancang antarmuka aplikasi web berkinerja tinggi, sistem desain lintas tim, serta alur kerja internal berbasis API ringan.',
  },
  {
    id: 'cv_exp_02',
    tipe: 'Pengalaman Kerja',
    institusi_perusahaan: 'Inisiatif Teknologi Kampus',
    gelar_posisi: 'Web Developer & Koordinator Teknis',
    periode_tahun: '2023 – 2024',
    deskripsi_singkat:
      'Mengelola portal acara tahunan dan mengotomasi pendataan peserta menggunakan integrasi Google Workspace.',
  },
  {
    id: 'cv_edu_01',
    tipe: 'Pendidikan',
    institusi_perusahaan: 'Universitas Teknologi Indonesia',
    gelar_posisi: 'S1 Teknik Informatika',
    periode_tahun: '2021 – 2025',
    deskripsi_singkat:
      'Fokus pada rekayasa perangkat lunak web, interaksi manusia-komputer, dan arsitektur sistem informasi terbuka.',
  },
  {
    id: 'cv_edu_02',
    tipe: 'Pendidikan',
    institusi_perusahaan: 'SMA Negeri 1 Unggulan',
    gelar_posisi: 'Jurusan Matematika & Ilmu Pengetahuan Alam',
    periode_tahun: '2018 – 2021',
    deskripsi_singkat:
      'Aktif di klub pemrograman dan riset ilmiah remaja tingkat regional.',
  },
  {
    id: 'cv_trn_01',
    tipe: 'Pelatihan & Sertifikasi',
    institusi_perusahaan: 'Program Pengembangan Cloud & Web Modern',
    gelar_posisi: 'Sertifikasi Full-Stack Web & Otomasi API',
    periode_tahun: '2024',
    deskripsi_singkat:
      'Menyelesaikan kurikulum arsitektur aplikasi web statis, pengelolaan REST API, dan optimasi aksesibilitas.',
  },
  {
    id: 'cv_trn_02',
    tipe: 'Pelatihan & Sertifikasi',
    institusi_perusahaan: 'Lokakarya Desain Sistem & Tipografi',
    gelar_posisi: 'Pelatihan UI Architecture & Editorial Grid',
    periode_tahun: '2023',
    deskripsi_singkat:
      'Pendalaman sistem desain modular, hirarki tipografi, dan standar kontras WCAG AA.',
  },
];

export const SEED_WORKS = [
  {
    id: 'work_2026_01',
    tanggal: '2026-11-18',
    judul: 'Sistem Arsip & Manajemen Pengetahuan Editorial',
    kategori: 'Web Developer',
    deskripsi:
      'Membangun platform arsip riset dan publikasi berbasis web dengan arsitektur statis, caching lokal instan, dan pemuatan gambar adaptif.\n\n## Tantangan Utama\nBanyak tim editorial kesulitan mengelola ratusan dokumen proyek karena sistem CMS konvensional terasa lambat dan mahal biaya perawatannya.\n\n## Pendekatan Solusi\n- Memisahkan lapisan antarmuka statis agar dapat di-host gratis dengan latensi rendah.\n- Memanfaatkan Google Sheets sebagai basis data terstruktur dan Google Drive untuk aset media.\n- Menerapkan strategi stale-while-revalidate pada localStorage sehingga halaman terbuka dalam hitungan milidetik.\n\n## Dampak Terukur\nWaktu muat awal berkurang hingga 72% dibanding sistem sebelumnya dan memudahkan tim non-teknis memperbarui konten langsung dari browser.',
    link_file: './src/assets/images/work_web_platform_1796955380367.jpg',
    link_demo: 'https://github.com',
    tipe_media: 'app_demo',
    is_recruiter_pick: true,
  },
  {
    id: 'work_2026_02',
    tanggal: '2026-10-29',
    judul: 'Aplikasi Pelacakan Tugas Lapangan & Sinkronisasi Offline',
    kategori: 'In-App Developer',
    deskripsi:
      'Merancang aplikasi pendamping operasional internal untuk pencatatan inspeksi lapangan dengan antarmuka minimalis berfokus pada satu tangan.\n\n## Fitur Inti\n- Antrean sinkronisasi otomatis saat perangkat kembali terhubung ke jaringan.\n- Formulir ringkas dengan validasi langsung di sisi klien.\n- Mode kontras tinggi untuk penggunaan di luar ruangan.\n\n> Desain perangkat lunak internal yang baik menghilangkan keraguan pengguna pada setiap langkah kerja.',
    link_file: './src/assets/images/work_mobile_inapp_1796955380641.jpg',
    link_demo: 'https://github.com',
    tipe_media: 'app_demo',
    is_recruiter_pick: true,
  },
  {
    id: 'work_2026_03',
    tanggal: '2026-09-14',
    judul: 'Monograf Identitas Visual & Sistem Grid Editorial',
    kategori: 'Design',
    deskripsi:
      'Eksplorasi sistem desain cetak dan digital yang menggabungkan disiplin grid Swiss dengan keterbacaan tipografi kontemporer.\n\n## Ruang Lingkup\n- Penyusunan skala tipografi modular untuk layar desktop dan perangkat seluler.\n- Penetapan palet netral berkarakter hangat dengan aksen kobalt terukur (60-30-10).\n- Dokumentasi komponen antarmuka lengkap beserta aturan kontras aksesibilitas WCAG AA.',
    link_file:
      './src/assets/images/work_editorial_design_1796955380410.jpg, ./src/assets/images/work_web_platform_1796955380367.jpg',
    link_demo: '',
    tipe_media: 'gallery',
    is_recruiter_pick: true,
  },
  {
    id: 'work_2026_04',
    tanggal: '2026-08-05',
    judul: 'Simposium Desain & Rekayasa Teknologi Nasional 2026',
    kategori: 'Kepanitiaan dan Organisasi',
    deskripsi:
      'Bertugas sebagai Ketua Divisi Acara dan Kurasi Materi untuk konferensi tahunan yang menghadirkan 450 peserta mahasiswa serta praktisi industri.\n\n## Tanggung Jawab Utama\n- Mengoordinasikan 24 anggota panitia lintas divisi acara, publikasi, dan teknis panggung.\n- Menyusun alur jadwal 8 sesi utama dan lokakarya paralel tanpa keterlambatan.\n- Mengelola dokumentasi pasca-acara serta publikasi materi pembicara secara terbuka.',
    link_file: './src/assets/images/work_organization_summit_1796955381505.jpg',
    link_demo: '',
    tipe_media: 'image',
    is_recruiter_pick: true,
  },
  {
    id: 'work_2026_05',
    tanggal: '2026-07-21',
    judul: 'Mengapa Situs Portofolio Modern Sebaiknya Bersifat Seperti Taman Digital',
    kategori: 'Writing',
    deskripsi:
      'Portofolio tradisional sering kali terasa seperti museum statis: hanya menampilkan karya yang sudah selesai sempurna, lalu dilupakan selama bertahun-tahun.\n\n## Dari Galeri Statis ke Taman Digital\nKonsep Digital Garden mengajak kita memperlakukan situs pribadi sebagai ruang belajar yang hidup. Catatan tidak harus menunggu sempurna untuk dipublikasikan, melainkan dirawat, diperbarui, dan ditautkan dengan proyek nyata.\n\n## Tiga Prinsip yang Saya Terapkan\n- Dokumentasikan proses berpikir di balik keputusan teknis, bukan hanya hasil akhir.\n- Susun arsip berdasarkan topik sehingga pembaca mudah menelusuri pola minat Anda.\n- Jaga arsitektur tetap sederhana agar Anda betah menulis dan memperbarui isi kapan saja.\n\n```js\n// Kesederhanaan arsitektur menjaga konsistensi berkarya\nconst gardenPrinciple = "Tulis untuk dirimu di masa depan, bagikan untuk orang lain";\n```\n\nDengan memisahkan lapisan tampilan statis dan penyimpanan terstruktur di Google Sheets, tidak ada lagi hambatan teknis saat ingin menambahkan catatan baru.',
    link_file: '',
    link_demo: '',
    tipe_media: 'article',
    is_recruiter_pick: false,
  },
  {
    id: 'work_2026_06',
    tanggal: '2026-06-12',
    judul: 'Laporan Evaluasi Performa & Audit Aksesibilitas Web',
    kategori: 'Web Developer',
    deskripsi:
      'Ringkasan audit teknis terhadap metrik Core Web Vitals, struktur semantik HTML5, serta perbaikan kontras warna untuk portal publik.\n\n## Poin Temuan\n- Penghapusan skrip pemblokir render memangkas Largest Contentful Paint dari 3.4 detik menjadi 1.1 detik.\n- Penambahan atribut fokus yang konsisten mempermudah navigasi penuh menggunakan papan ketik.',
    link_file: 'https://www.w3.org/WAI/WCAG21/quickref/',
    link_demo: 'https://www.w3.org/WAI/WCAG21/quickref/',
    tipe_media: 'document',
    is_recruiter_pick: false,
  },
];

/**
 * Validasi URL agar hanya mengizinkan skema http, https, atau path aset lokal yang aman.
 */
export function sanitizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('./') || trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '';
  }

  return '';
}

/**
 * Validasi URL gambar: mengizinkan skema http/https/path lokal serta raster data:image
 * (png/jpeg/webp/gif) khusus untuk pratinjau unggahan lokal.
 */
export function sanitizeImageUrl(rawUrl) {
  const base = sanitizeUrl(rawUrl);
  if (base) return base;
  if (typeof rawUrl === 'string') {
    const trimmed = rawUrl.trim();
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
      return trimmed;
    }
  }
  return '';
}

/**
 * Memecah kolom link_file menjadi array URL aman (mendukung pemisah koma atau baris baru).
 */
export function parseLinkList(rawLinks, allowImageDataUrl = false) {
  if (!rawLinks || typeof rawLinks !== 'string') return [];
  const validator = allowImageDataUrl ? sanitizeImageUrl : sanitizeUrl;
  return rawLinks
    .split(/[\n,]+/)
    .map((item) => validator(item))
    .filter(Boolean);
}

/**
 * Mengubah URL Google Drive/Docs/Sheets menjadi tautan pratinjau /preview atau gambar langsung.
 */
export function toDrivePreviewUrl(rawUrl) {
  const safe = sanitizeUrl(rawUrl);
  if (!safe) return '';

  const fileMatch = safe.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) {
    return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
  }

  const openMatch = safe.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  if (openMatch && openMatch[1]) {
    return `https://drive.google.com/file/d/${openMatch[1]}/preview`;
  }

  const docsMatch = safe.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/);
  if (docsMatch && docsMatch[1] && docsMatch[2]) {
    return `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`;
  }

  return safe;
}

/**
 * Mengubah link Google Drive menjadi URL unduhan langsung PDF (atau tetap membuka tautan aman).
 */
export function toDriveDownloadUrl(rawUrl) {
  const safe = sanitizeUrl(rawUrl);
  if (!safe) return '';

  const fileMatch = safe.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${fileMatch[1]}`;
  }

  const openMatch = safe.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/);
  if (openMatch && openMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${openMatch[1]}`;
  }

  return safe;
}

export function formatDateID(isoDate) {
  if (!isoDate) return '-';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function extractExcerpt(text, maxLength = 135) {
  if (!text) return '';
  const cleaned = text
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^>\s+/gm, '')
    .replace(/^-\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.slice(0, maxLength).trimEnd() + '...';
}

export function estimateReadingMinutes(text) {
  if (!text) return 1;
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 180));
}
