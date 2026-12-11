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
      'Esai teknis, catatan pembelajaran Digital Museum, dan rangkuman riset terbuka.',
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
  hero_kicker: "Fellix's Digital Museum",
  hero_headline: 'There is too much thing to share. And I want to share it with You!',
  hero_bio:
    'Seorang lulusan DIII Teknik Kimia yang lulus dengan predikat sangat memuaskan, memiliki pengalaman kerja di bidang prasarana perkeretaapian, aktif berorganisasi, serta aktif melakukan pengembangan diri melalui pelatihan dan course baik secara online maupun offline.\n\nMemiliki kemampuan leadership dan komunikasi yang baik, dapat bekerja secara efisien baik secara mandiri maupun kelompok, dapat melakukan analisa dengan baik, jujur, adaptif dan terbiasa bekerja baik di belakang meja maupun turun langsung ke lapangan.',
  avatar_url: './src/assets/images/avatar_fellix_adebayo.png',
  about_title: "Tentang Fellix's Digital Museum",
  about_desc:
    'Website ini dibuat sebagai proyek kecil, dimana aku membangun wadah dan memoar dari semua karya serta pengalaman yang sempat aku dokumentasikan.',
  about_card_1_title: '01. Fokus Rekayasa & Desain',
  about_card_1_desc:
    'Menjembatani arsitektur kode yang bersih dengan tipografi editorial yang nyaman dibaca di berbagai ukuran layar.',
  about_card_2_title: 'Hubungi Saya',
  about_card_2_desc:
    '085257076467 | fellixadebayo@gmail.com | https://www.linkedin.com/in/fellix-adebayo-739641379 | Semarang, Indonesia',
  showcase_kicker: 'Ringkasan Kurasi Untuk Rekruter',
  showcase_title: 'Fellix Adebayo',
  showcase_desc:
    'Seorang lulusan DIII Teknik Kimia yang lulus dengan predikat sangat memuaskan, memiliki pengalaman kerja di bidang prasarana perkeretaapian, aktif berorganisasi, serta aktif melakukan pengembangan diri melalui pelatihan dan course baik secara online maupun offline.\n\nMemiliki kemampuan leadership dan komunikasi yang baik, dapat bekerja secara efisien baik secara mandiri maupun kelompok, dapat melakukan analisa dengan baik, jujur, adaptif dan terbiasa bekerja baik di belakang meja maupun turun langsung ke lapangan.',
  footer_text: 'Fellix Adebayo — Digital Museum & Portofolio Pribadi',
};

export const SEED_CV = [
  {
    id: 'cv_exp_01',
    tipe: 'Pengalaman Kerja',
    institusi_perusahaan: 'Balai Teknik Perkeretaapian Kelas I Semarang - Semarang, Indonesia',
    gelar_posisi: 'Staf Seksi Prasarana Perkeretaapian',
    periode_tahun: 'November, 2021 - Desember, 2025',
    deskripsi_singkat:
      '- Melakukan koordinasi dan mengikuti meeting bersama dengan pihak internal dan stakeholder-stakeholder terkait prasarana perkeretaapian.\n- Melakukan pengawasan terhadap pekerjaan yang sedang berlangsung, pengujian prasarana perkeretaapian, pengawasan terhadap barang milik negara, dan/atau pengawasan lain yang ditugaskan pimpinan.\n- Melakukan kunjungan lapangan dan survei terkait pengawasan dan perizinan yang berkaitan dengan prasarana perkeretaapian.\n- Mencatat dan melaporkan hasil kegiatan lapangan serta bertanggung jawab dalam membuat berkas pertanggungjawaban dalam perjalanan dinas.\n- Melakukan otomatisasi berkas-berkas tertentu serta membuat website dalam rangka efisiensi dan digitalisasi Seksi Prasarana Perkeretaapian.',
  },
  {
    id: 'cv_exp_02',
    tipe: 'Pengalaman Kerja',
    institusi_perusahaan: 'Alfa Tissue - Magetan, Indonesia',
    gelar_posisi: 'Co-Owner',
    periode_tahun: 'Mei, 2021 - Oktober, 2021',
    deskripsi_singkat:
      '- Menemukan ide, melakukan riset harga, potensi pasar dan kompetitor secara sederhana sebelum memulai usaha.\n- Melayani transaksi penjualan dengan pelanggan dan pembelian dengan sales.\n- Mendesain dan melakukan promosi usaha melalui sosial media.',
  },
  {
    id: 'cv_exp_03',
    tipe: 'Pengalaman Kerja',
    institusi_perusahaan: 'PPSDM Migas Cepu - Blora, Indonesia',
    gelar_posisi: 'Praktik Kerja / Magang (Teknik Kimia)',
    periode_tahun: 'Maret, 2021 - April, 2021',
    deskripsi_singkat:
      '- Bertanggung jawab dalam pengamatan proses pengolahan minyak bumi menggunakan destilasi fraksinasi dan pengolahan air baku.\n- Melakukan koordinasi, riset, dan pengumpulan materi sebagai bentuk pembelajaran dan pengayaan materi.\n- Melaporkan hasil pengamatan dan riset kepada kampus sebagai tugas akhir dan pemenuhan syarat kelulusan.',
  },
  {
    id: 'cv_org_01',
    tipe: 'Pengalaman Organisasi',
    institusi_perusahaan: 'Pemuda Bagi Kristus (PBK) GIA Pringgading - Semarang, Indonesia',
    gelar_posisi: 'Care Group Leader (Ketua Kelompok Sel)',
    periode_tahun: 'September, 2021 - Sekarang\nCare Group Leader: Januari, 2024 - Sekarang',
    deskripsi_singkat:
      'Memimpin kelompok sel serta melakukan follow up terhadap pengurus dan anggota kelompok sel.\n- Menerima aspirasi dari anggota dan pengurus kelompok sel, mempertimbangkan, serta menindaklanjuti aspirasi tersebut.\n- Menginisiasi dan mengkoordinasi kegiatan komunal seperti Game Night, bakti sosial, dan pergi bersama dalam kelompok sel serta membawa kegiatan tersebut ke lingkup PBK jika kegiatan tersebut dinilai berhasil.\n- Melakukan pengurusan administrasi seperti peminjaman prasarana gereja dan keuangan kelompok sel.\n- Menjadi perwakilan PBK GIA Pringgading dalam beberapa acara eksternal seperti rapat regional dan pelatihan yang diselenggarakan oleh pihak lain.',
  },
  {
    id: 'cv_org_02',
    tipe: 'Pengalaman Organisasi',
    institusi_perusahaan: 'Pemuda Bagi Kristus (PBK) GIA Pringgading - Semarang, Indonesia',
    gelar_posisi: 'Ketua Panitia PraHUT PBK ke 79',
    periode_tahun: 'September, 2025 - Oktober, 2025',
    deskripsi_singkat:
      '- Mencari SDM dan mengkoordinasi tugas-tugas setiap seksi dalam kegiatan PraHUT PBK ke 79.\n- Melakukan koordinasi dengan pihak luar seperti komunitas dan kelompok regional Gereja Isa Almasih.\n- Bersama tim, melakukan perencanaan keuangan, timeline kegiatan dan efisiensi sumber daya manusia.\n- Melakukan supervisi dan membuat keputusan yang bersifat insidentil pada saat acara sedang berjalan.',
  },
  {
    id: 'cv_org_03',
    tipe: 'Pengalaman Organisasi',
    institusi_perusahaan: 'Gereja Sidang Jemaat Allah Goranggareng - Magetan, Indonesia',
    gelar_posisi: 'Panitia Ibadah Natal & KKR',
    periode_tahun: 'Januari, 2022 - Desember 2024',
    deskripsi_singkat:
      '- Menjadi panitia dalam ibadah natal dan KKR yang bertugas untuk mengkoordinasi konsep dan persiapan acara, flow ibadah, dan melakukan dekorasi terhadap aula gereja.',
  },
  {
    id: 'cv_edu_01',
    tipe: 'Pendidikan',
    institusi_perusahaan: 'Politeknik Katolik Mangunwijaya - Semarang, Indonesia',
    gelar_posisi: 'Diploma III di Teknik Kimia',
    sekolah_kampus: 'Politeknik Katolik Mangunwijaya - Semarang, Indonesia',
    jurusan: 'Diploma III di Teknik Kimia',
    ipk: '3,85 / 4,00',
    prestasi:
      '- Penerima beasiswa prestasi dari PT. Adaro melalui Yayasan Aa-Rachmat.\n- Perwakilan kampus dalam National University Debating Championship (NUDC) Provincial Level of Central Java.\n- Juara 8 dari Program Kreativitas Mahasiswa - Kewirausahaan (PKM-K) dalam penilaian internal kampus.',
    periode_tahun: '2018 - 2021',
  },
  {
    id: 'cv_edu_02',
    tipe: 'Pendidikan',
    institusi_perusahaan: 'SMA Katolik Santo Bonaventura - Madiun, Indonesia',
    gelar_posisi: 'Program Ilmu Pengetahuan Alam',
    sekolah_kampus: 'SMA Katolik Santo Bonaventura - Madiun, Indonesia',
    jurusan: 'Program Ilmu Pengetahuan Alam',
    ipk: '-',
    prestasi:
      '- Mengikuti lomba Karya Ilmiah Remaja (KIR) tingkat Kota Madiun.\n- Menjadi panitia dalam Retreat Siswa Kristen dan Katolik SMA-K Santo Bonaventura Madiun.\n- Aktif berorganisasi dan melayani dalam Persekutuan Doa Siswa Kristen SMA-K Santo Bonaventura Madiun.',
    periode_tahun: '2015 - 2018',
  },
  {
    id: 'cv_crt_01',
    tipe: 'Sertifikasi',
    institusi_perusahaan: 'Universitas 17 Agustus 1945 (UNTAG) Semarang',
    perusahaan_penyelenggara: 'Universitas 17 Agustus 1945 (UNTAG) Semarang',
    gelar_posisi: 'Test of English as a Foreign Language (TOEFL)',
    tahun: '2021',
    periode_tahun: '2021',
    deskripsi_singkat: 'Skor 527, Nomor: 587/UMFBB TOEFL/2021',
  },
  {
    id: 'cv_crt_02',
    tipe: 'Sertifikasi',
    institusi_perusahaan: 'Politeknik Perkeretaapian Madiun',
    perusahaan_penyelenggara: 'Politeknik Perkeretaapian Madiun',
    gelar_posisi: 'Pendidikan dan Pelatihan Dasar Fasilitas Operasi KA',
    tahun: '2021',
    periode_tahun: '2021',
    deskripsi_singkat: 'Nomor KP.005/24/1/PPIM 2021',
  },
  {
    id: 'cv_trn_01',
    tipe: 'Pelatihan',
    institusi_perusahaan: 'Sinode Gereja Isa Almasih, Semarang',
    perusahaan_penyelenggara: 'Sinode Gereja Isa Almasih, Semarang',
    gelar_posisi: 'Youth Leadership Conference',
    tahun: '8 - 10 Juli 2025',
    periode_tahun: '8 - 10 Juli 2025',
    deskripsi_singkat: '',
  },
  {
    id: 'cv_trn_02',
    tipe: 'Pelatihan',
    institusi_perusahaan: 'Yayasan Sekolah Kristen Indonesia, Semarang',
    perusahaan_penyelenggara: 'Yayasan Sekolah Kristen Indonesia, Semarang',
    gelar_posisi: 'Leaders Talks',
    tahun: 'September 2025 - Januari 2026',
    periode_tahun: 'September 2025 - Januari 2026',
    deskripsi_singkat: '',
  },
  {
    id: 'cv_crs_01',
    tipe: 'Course',
    institusi_perusahaan: 'MySkill, Online',
    perusahaan_penyelenggara: 'MySkill, Online',
    gelar_posisi: 'Copywriting',
    tahun: 'Maret - April 2025',
    periode_tahun: 'Maret - April 2025',
    deskripsi_singkat: '',
  },
  {
    id: 'cv_crs_02',
    tipe: 'Course',
    institusi_perusahaan: 'MySkill, Online',
    perusahaan_penyelenggara: 'MySkill, Online',
    gelar_posisi: 'Thinking Skill',
    tahun: 'Agustus 2025',
    periode_tahun: 'Agustus 2025',
    deskripsi_singkat: '',
  },
  {
    id: 'cv_skl_01',
    tipe: 'Skills',
    institusi_perusahaan: 'Bahasa',
    gelar_posisi: 'Indonesia, Inggris',
    periode_tahun: '',
    deskripsi_singkat: '',
  },
  {
    id: 'cv_skl_02',
    tipe: 'Skills',
    institusi_perusahaan: 'Hard Skill',
    gelar_posisi: 'Analisis Kimia, Pengelolaan Air dan Limbah, Minyak Bumi',
    periode_tahun: '',
    deskripsi_singkat: '',
  },
  {
    id: 'cv_skl_03',
    tipe: 'Skills',
    institusi_perusahaan: 'Soft Skill',
    gelar_posisi: 'Manajemen Waktu, Manajemen SDM, Komunikasi, Teliti, Kerjasama Tim, Mandiri, Adaptif',
    periode_tahun: '',
    deskripsi_singkat: '',
  },
  {
    id: 'cv_skl_04',
    tipe: 'Skills',
    institusi_perusahaan: 'Software Skill',
    gelar_posisi: 'Microsoft Office (Word, Excel dan Powerpoint), Photoshop, Canva, Google Sites',
    periode_tahun: '',
    deskripsi_singkat: '',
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
    judul: 'Mengapa Situs Portofolio Modern Sebaiknya Bersifat Seperti Digital Museum',
    kategori: 'Writing',
    deskripsi:
      'Portofolio tradisional sering kali terasa seperti arsip kaku yang ditinggalkan selama bertahun-tahun.\n\n## Dari Galeri Statis ke Digital Museum\nKonsep Digital Museum mengajak kita memperlakukan situs pribadi sebagai ruang pameran hidup yang terus dirawat. Catatan dan proyek dikurasi, diperbarui, dan ditautkan lintas disiplin.\n\n## Tiga Prinsip yang Saya Terapkan\n- Dokumentasikan proses berpikir di balik keputusan teknis, bukan hanya hasil akhir.\n- Susun arsip berdasarkan topik sehingga pembaca mudah menelusuri pola minat Anda.\n- Jaga arsitektur tetap sederhana agar Anda betah menulis dan memperbarui isi kapan saja.\n\n```js\n// Kesederhanaan arsitektur menjaga konsistensi berkarya\nconst museumPrinciple = "Tulis untuk dirimu di masa depan, bagikan untuk orang lain";\n```\n\nDengan memisahkan lapisan tampilan statis dan penyimpanan terstruktur di Google Sheets, tidak ada lagi hambatan teknis saat ingin menambahkan catatan baru.',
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

export function inferLinkLabel(url) {
  const s = String(url || '').toLowerCase();
  if (s.includes('instagram.com')) return 'Instagram';
  if (s.includes('github.com') || s.includes('gitlab.com')) return 'Repositori';
  if (s.includes('youtube.com') || s.includes('youtu.be')) return 'YouTube';
  if (s.includes('linkedin.com')) return 'LinkedIn';
  if (s.includes('figma.com')) return 'Figma';
  if (s.includes('tiktok.com')) return 'TikTok';
  if (s.includes('x.com') || s.includes('twitter.com')) return 'X / Twitter';
  if (s.includes('drive.google.com') || s.includes('docs.google.com')) return 'Google Drive';
  return 'Tautan Terkait';
}

export function parseLabeledLinks(rawLinks) {
  if (!rawLinks || typeof rawLinks !== 'string') return [];
  const entries = [];
  for (const rawLine of rawLinks.split(/[\n,]+/)) {
    const line = rawLine.trim();
    if (!line) continue;
    let customLabel = '';
    let urlPart = line;
    const pipeIdx = line.indexOf('|');
    if (pipeIdx > 0) {
      customLabel = line.slice(0, pipeIdx).trim();
      urlPart = line.slice(pipeIdx + 1).trim();
    } else {
      const colonMatch = line.match(/^([^:]{2,30}):\s*(https?:\/\/\S+)$/i);
      if (colonMatch) {
        customLabel = colonMatch[1].trim();
        urlPart = colonMatch[2].trim();
      }
    }
    const safeUrl = sanitizeUrl(urlPart);
    if (safeUrl) {
      entries.push({ label: customLabel || inferLinkLabel(safeUrl), url: safeUrl, customLabel });
    }
  }
  return entries;
}

export function sanitizeLabeledLinksText(rawLinks) {
  return parseLabeledLinks(rawLinks)
    .map((item) => (item.customLabel ? `${item.customLabel} | ${item.url}` : item.url))
    .join('\n');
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
    .replace(/\r\n/g, '\n')
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^>\s+/gm, '')
    .replace(/^-\s+/gm, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.slice(0, maxLength).trimEnd() + '...';
}

export function estimateReadingMinutes(text) {
  if (!text) return 1;
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 180));
}
