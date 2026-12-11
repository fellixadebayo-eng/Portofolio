/**
 * Data Bawaan CV Fellix Adebayo (disesuaikan dari CV Fellix 2025.pdf)
 * Jalankan fungsi `syncCvPresetToSheets` satu kali dari editor Apps Script
 * (atau klik tombol "Isi Data CV PDF" di tab Profil & CV Panel Admin)
 * untuk mengisi/memperbarui sheet Profil dan Profil_CV secara otomatis.
 */

var DEFAULT_PROFILE_ROWS = [
  ['site_name', 'Fellix Adebayo'],
  ['hero_kicker', "Fellix's Digital Museum"],
  ['hero_headline', 'There is too much thing to share. And I want to share it with You!'],
  ['hero_bio', 'Seorang lulusan DIII Teknik Kimia yang lulus dengan predikat sangat memuaskan, memiliki pengalaman kerja di bidang prasarana perkeretaapian, aktif berorganisasi, serta aktif melakukan pengembangan diri melalui pelatihan dan course baik secara online maupun offline.\n\nMemiliki kemampuan leadership dan komunikasi yang baik, dapat bekerja secara efisien baik secara mandiri maupun kelompok, dapat melakukan analisa dengan baik, jujur, adaptif dan terbiasa bekerja baik di belakang meja maupun turun langsung ke lapangan.'],
  ['avatar_url', './src/assets/images/avatar_fellix_adebayo.png'],
  ['about_title', "Tentang Fellix's Digital Museum"],
  ['about_desc', 'Website ini dibuat sebagai proyek kecil, dimana aku membangun wadah dan memoar dari semua karya serta pengalaman yang sempat aku dokumentasikan.'],
  ['about_card_1_title', '01. Fokus Rekayasa & Desain'],
  ['about_card_1_desc', 'Menjembatani arsitektur kode yang bersih dengan tipografi editorial yang nyaman dibaca di berbagai ukuran layar.'],
  ['about_card_2_title', 'Hubungi Saya'],
  ['about_card_2_desc', '085257076467 | fellixadebayo@gmail.com | https://www.linkedin.com/in/fellix-adebayo-739641379 | Semarang, Indonesia'],
  ['showcase_kicker', 'Ringkasan Kurasi Untuk Rekruter'],
  ['showcase_title', 'Fellix Adebayo'],
  ['showcase_desc', 'Seorang lulusan DIII Teknik Kimia yang lulus dengan predikat sangat memuaskan, memiliki pengalaman kerja di bidang prasarana perkeretaapian, aktif berorganisasi, serta aktif melakukan pengembangan diri melalui pelatihan dan course baik secara online maupun offline.\n\nMemiliki kemampuan leadership dan komunikasi yang baik, dapat bekerja secara efisien baik secara mandiri maupun kelompok, dapat melakukan analisa dengan baik, jujur, adaptif dan terbiasa bekerja baik di belakang meja maupun turun langsung ke lapangan.'],
  ['footer_text', 'Fellix Adebayo — Digital Museum & Portofolio Pribadi'],
];

var DEFAULT_CV_ROWS = [
  [
    'cv_exp_01',
    'Pengalaman Kerja',
    'Balai Teknik Perkeretaapian Kelas I Semarang - Semarang, Indonesia',
    'Staf Seksi Prasarana Perkeretaapian',
    'November, 2021 - Desember, 2025',
    '- Melakukan koordinasi dan mengikuti meeting bersama dengan pihak internal dan stakeholder-stakeholder terkait prasarana perkeretaapian.\n- Melakukan pengawasan terhadap pekerjaan yang sedang berlangsung, pengujian prasarana perkeretaapian, pengawasan terhadap barang milik negara, dan/atau pengawasan lain yang ditugaskan pimpinan.\n- Melakukan kunjungan lapangan dan survei terkait pengawasan dan perizinan yang berkaitan dengan prasarana perkeretaapian.\n- Mencatat dan melaporkan hasil kegiatan lapangan serta bertanggung jawab dalam membuat berkas pertanggungjawaban dalam perjalanan dinas.\n- Melakukan otomatisasi berkas-berkas tertentu serta membuat website dalam rangka efisiensi dan digitalisasi Seksi Prasarana Perkeretaapian.',
    '',
    '',
  ],
  [
    'cv_exp_02',
    'Pengalaman Kerja',
    'Alfa Tissue - Magetan, Indonesia',
    'Co-Owner',
    'Mei, 2021 - Oktober, 2021',
    '- Menemukan ide, melakukan riset harga, potensi pasar dan kompetitor secara sederhana sebelum memulai usaha.\n- Melayani transaksi penjualan dengan pelanggan dan pembelian dengan sales.\n- Mendesain dan melakukan promosi usaha melalui sosial media.',
    '',
    '',
  ],
  [
    'cv_exp_03',
    'Pengalaman Kerja',
    'PPSDM Migas Cepu - Blora, Indonesia',
    'Praktik Kerja / Magang (Teknik Kimia)',
    'Maret, 2021 - April, 2021',
    '- Bertanggung jawab dalam pengamatan proses pengolahan minyak bumi menggunakan destilasi fraksinasi dan pengolahan air baku.\n- Melakukan koordinasi, riset, dan pengumpulan materi sebagai bentuk pembelajaran dan pengayaan materi.\n- Melaporkan hasil pengamatan dan riset kepada kampus sebagai tugas akhir dan pemenuhan syarat kelulusan.',
    '',
    '',
  ],
  [
    'cv_org_01',
    'Pengalaman Organisasi',
    'Pemuda Bagi Kristus (PBK) GIA Pringgading - Semarang, Indonesia',
    'Care Group Leader (Ketua Kelompok Sel)',
    'September, 2021 - Sekarang\nCare Group Leader: Januari, 2024 - Sekarang',
    'Memimpin kelompok sel serta melakukan follow up terhadap pengurus dan anggota kelompok sel.\n- Menerima aspirasi dari anggota dan pengurus kelompok sel, mempertimbangkan, serta menindaklanjuti aspirasi tersebut.\n- Menginisiasi dan mengkoordinasi kegiatan komunal seperti Game Night, bakti sosial, dan pergi bersama dalam kelompok sel serta membawa kegiatan tersebut ke lingkup PBK jika kegiatan tersebut dinilai berhasil.\n- Melakukan pengurusan administrasi seperti peminjaman prasarana gereja dan keuangan kelompok sel.\n- Menjadi perwakilan PBK GIA Pringgading dalam beberapa acara eksternal seperti rapat regional dan pelatihan yang diselenggarakan oleh pihak lain.',
    '',
    '',
  ],
  [
    'cv_org_02',
    'Pengalaman Organisasi',
    'Pemuda Bagi Kristus (PBK) GIA Pringgading - Semarang, Indonesia',
    'Ketua Panitia PraHUT PBK ke 79',
    'September, 2025 - Oktober, 2025',
    '- Mencari SDM dan mengkoordinasi tugas-tugas setiap seksi dalam kegiatan PraHUT PBK ke 79.\n- Melakukan koordinasi dengan pihak luar seperti komunitas dan kelompok regional Gereja Isa Almasih.\n- Bersama tim, melakukan perencanaan keuangan, timeline kegiatan dan efisiensi sumber daya manusia.\n- Melakukan supervisi dan membuat keputusan yang bersifat insidentil pada saat acara sedang berjalan.',
    '',
    '',
  ],
  [
    'cv_org_03',
    'Pengalaman Organisasi',
    'Gereja Sidang Jemaat Allah Goranggareng - Magetan, Indonesia',
    'Panitia Ibadah Natal & KKR',
    'Januari, 2022 - Desember 2024',
    '- Menjadi panitia dalam ibadah natal dan KKR yang bertugas untuk mengkoordinasi konsep dan persiapan acara, flow ibadah, dan melakukan dekorasi terhadap aula gereja.',
    '',
    '',
  ],
  [
    'cv_edu_01',
    'Pendidikan',
    'Politeknik Katolik Mangunwijaya - Semarang, Indonesia',
    'Diploma III di Teknik Kimia',
    '2018 - 2021',
    '',
    '3,85 / 4,00',
    '- Penerima beasiswa prestasi dari PT. Adaro melalui Yayasan Aa-Rachmat.\n- Perwakilan kampus dalam National University Debating Championship (NUDC) Provincial Level of Central Java.\n- Juara 8 dari Program Kreativitas Mahasiswa - Kewirausahaan (PKM-K) dalam penilaian internal kampus.',
  ],
  [
    'cv_edu_02',
    'Pendidikan',
    'SMA Katolik Santo Bonaventura - Madiun, Indonesia',
    'Program Ilmu Pengetahuan Alam',
    '2015 - 2018',
    '',
    '-',
    '- Mengikuti lomba Karya Ilmiah Remaja (KIR) tingkat Kota Madiun.\n- Menjadi panitia dalam Retreat Siswa Kristen dan Katolik SMA-K Santo Bonaventura Madiun.\n- Aktif berorganisasi dan melayani dalam Persekutuan Doa Siswa Kristen SMA-K Santo Bonaventura Madiun.',
  ],
  [
    'cv_crt_01',
    'Sertifikasi',
    'Universitas 17 Agustus 1945 (UNTAG) Semarang',
    'Test of English as a Foreign Language (TOEFL)',
    '2021',
    'Skor 527, Nomor: 587/UMFBB TOEFL/2021',
    '',
    '',
  ],
  [
    'cv_crt_02',
    'Sertifikasi',
    'Politeknik Perkeretaapian Madiun',
    'Pendidikan dan Pelatihan Dasar Fasilitas Operasi KA',
    '2021',
    'Nomor KP.005/24/1/PPIM 2021',
    '',
    '',
  ],
  [
    'cv_trn_01',
    'Pelatihan',
    'Sinode Gereja Isa Almasih, Semarang',
    'Youth Leadership Conference',
    '8 - 10 Juli 2025',
    '',
    '',
    '',
  ],
  [
    'cv_trn_02',
    'Pelatihan',
    'Yayasan Sekolah Kristen Indonesia, Semarang',
    'Leaders Talks',
    'September 2025 - Januari 2026',
    '',
    '',
    '',
  ],
  [
    'cv_crs_01',
    'Course',
    'MySkill, Online',
    'Copywriting',
    'Maret - April 2025',
    '',
    '',
    '',
  ],
  [
    'cv_crs_02',
    'Course',
    'MySkill, Online',
    'Thinking Skill',
    'Agustus 2025',
    '',
    '',
    '',
  ],
  [
    'cv_skl_01',
    'Skills',
    'Bahasa',
    'Indonesia, Inggris',
    '',
    '',
    '',
    '',
  ],
  [
    'cv_skl_02',
    'Skills',
    'Hard Skill',
    'Analisis Kimia, Pengelolaan Air dan Limbah, Minyak Bumi',
    '',
    '',
    '',
    '',
  ],
  [
    'cv_skl_03',
    'Skills',
    'Soft Skill',
    'Manajemen Waktu, Manajemen SDM, Komunikasi, Teliti, Kerjasama Tim, Mandiri, Adaptif',
    '',
    '',
    '',
    '',
  ],
  [
    'cv_skl_04',
    'Skills',
    'Software Skill',
    'Microsoft Office (Word, Excel dan Powerpoint), Photoshop, Canva, Google Sites',
    '',
    '',
    '',
    '',
  ],
];

function syncCvPresetToSheets() {
  var profileSheet = getOrCreateProfileSheet_();
  var currentProfile = readProfile_();
  var nextProfileRows = DEFAULT_PROFILE_ROWS.map(function (def) {
    var key = def[0];
    if (key === 'avatar_url' && currentProfile.avatar_url && currentProfile.avatar_url.indexOf('http') === 0) {
      return [key, currentProfile.avatar_url];
    }
    return [key, def[1]];
  });
  profileSheet.clearContents();
  profileSheet.appendRow(['Key', 'Value']);
  profileSheet.setFrozenRows(1);
  profileSheet.getRange(2, 1, nextProfileRows.length, 2).setValues(nextProfileRows);

  var cvSheet = getOrCreateCvSheet_();
  cvSheet.clearContents();
  cvSheet.appendRow(CV_HEADERS);
  cvSheet.setFrozenRows(1);
  cvSheet.getRange(2, 1, DEFAULT_CV_ROWS.length, CV_HEADERS.length).setValues(DEFAULT_CV_ROWS);
}
