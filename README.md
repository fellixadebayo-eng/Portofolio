# Digital Museum & Portofolio Pribadi

Website portofolio pribadi sekaligus **Digital Museum** modern yang dibangun dengan HTML5 murni, Tailwind CSS (via CDN), Vanilla JavaScript (ES6+ Modules), dan backend gratis berbasis Google Sheets, Google Drive, serta Google Apps Script.

Repositori publik ini hanya berisi halaman antarmuka pembaca (`index.html`, `category.html`, `showcase.html`). Seluruh panel pengelola konten (CRUD) dan catatan privat (`is_private = true`) ditempatkan terpisah di sisi backend Google Apps Script (`Admin.html` via `HtmlService`).

---

## Fitur Utama

- **Tanpa Framework & Siap GitHub Pages**: Tidak memerlukan React, Vite, atau server Node.js untuk hosting.
- **Tiga Halaman Terfokus**:
  - `index.html`: Ringkasan profil, statistik arsip, navigasi kategori dinamis, pencarian cepat (*live search*), dan daftar karya terbaru.
  - `category.html`: Halaman arsip dinamis berdasarkan parameter URL (`?cat=Design`, `?cat=Web%20Developer`, dan kategori baru lainnya).
  - `showcase.html`: Tampilan terisolasi khusus rekruter yang menampilkan karya pilihan (`is_recruiter_pick = true`), ringkasan CV lengkap (**Pengalaman Kerja**, **Pengalaman Organisasi**, **Pendidikan**, **Sertifikasi/Pelatihan/Course**, dan **Skills**), serta tombol **Unduh CV (PDF)** tanpa distraksi menu kategori atau kotak pencarian.
  - `private.html`: Halaman khusus pemilik untuk membaca entri privat (`is_private = true`) yang dilindungi kata sandi dan diverifikasi langsung di server Apps Script (`doPost`).
- **Mode Terang & Gelap**: Dukungan Dark/Light Mode otomatis yang tersimpan di `localStorage`.
- **Caching Cepat & Offline-Ready**: Kombinasi Service Worker (`sw.js`) untuk aset statis dan `localStorage` (*Stale-While-Revalidate*) untuk data karya, profil situs, `Profil_CV`, dan link CV.
- **Panel Pengelola, Profil, CV & Kompresi Gambar Otomatis di Backend**: Dikelola langsung dari Web App Google Apps Script (`backend/Admin.html`), diamankan dengan verifikasi akun pemilik (`OWNER_EMAIL`) dan kunci rahasia (`ADMIN_KEY`). Foto yang diunggah otomatis dikompresi di browser via HTML5 Canvas (maksimal 1400px, WebP/JPEG kualitas 0.8) sebelum dikirim ke Google Drive.

---

## Struktur Folder & Fungsi Tiap File

```text
/
├── index.html               # Halaman utama Digital Museum (publik)
├── category.html            # Halaman filter kategori dinamis berbasis ?cat=... (publik)
├── showcase.html            # Halaman standalone khusus Recruiter (karya pilihan, CV & pendidikan)
├── private.html             # Halaman catatan & karya privat ber-password (verifikasi server)
├── sw.js                    # Service Worker untuk caching aset statis & dukungan offline
├── css/
│   └── styles.css           # Gaya tipografi editorial, variabel Light/Dark, mode baca & cetak
├── js/
│   ├── config.js            # URL API backend, daftar kategori awal, helper sanitasi URL & tanggal
│   ├── theme.js             # Pengelola pergantian Light Mode / Dark Mode
│   ├── api.js               # Pengambilan data publik (?action=list) & cache localStorage
│   ├── profile-sections.js  # Pengubah tautan kontak (hyperlink) & perender riwayat CV/Tentang
│   ├── render.js            # Pembentuk kartu karya, navigasi kategori, dan daftar showcase
│   ├── modal.js             # Modal detail fleksibel (galeri foto, demo app, PDF Drive, mode baca)
│   ├── private.js           # Autentikasi dan tampilan daftar catatan privat di private.html
│   └── app.js               # Titik masuk inisialisasi halaman dan registrasi Service Worker
├── backend/
│   ├── Code.gs              # REST API publik (doGet), API privat (doPost), & endpoint Admin.html
│   ├── SeedData.gs          # Data CV preset Fellix 2025 & fungsi syncCvPresetToSheets
│   └── Admin.html           # Antarmuka pengelola di Apps Script (tidak perlu disimpan di repo publik)
├── README.md                # Panduan proyek, setup, dan deployment
└── ARCHITECTURE.md          # Materi belajar arsitektur sistem, diagram alur, dan mekanisme cache
```

---

## Panduan Setup Google Drive & Google Sheets

### 1. Siapkan Folder Google Drive
1. Buka Google Drive dan buat folder khusus, misalnya `Digital_Museum_Assets`.
2. Buka folder tersebut, lalu salin **Folder ID** dari address bar browser:
   `https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz`
   *(Bagian setelah `/folders/` adalah `DRIVE_FOLDER_ID` Anda)*.

### 2. Siapkan Google Sheets
1. Buat Google Spreadsheet baru, misalnya `Digital_Museum_DB`.
2. Anda boleh membiarkan spreadsheet kosong. Saat fungsi `setupProperties` dijalankan, `Code.gs` otomatis membuat empat sheet:
   - **`Karya`**: `ID`, `Tanggal`, `Judul`, `Kategori`, `Deskripsi`, `Link_File`, `Link_Demo`, `Tipe_Media`, `is_recruiter_pick`, `is_private`.
   - **`Profil`**: Tabel `Key` dan `Value` untuk menyimpan nama situs (`site_name`), foto profil (`avatar_url`), bio hero, teks bagian Tentang, teks Showcase, dan copyright footer.
   - **`Profil_CV`**: `ID`, `Tipe` (`Pengalaman Kerja`, `Pengalaman Organisasi`, `Pendidikan`, `Sertifikasi`, `Pelatihan`, `Course`, `Skills`), `Institusi_Perusahaan` (*Sekolah/Kampus*, *Penyelenggara*, atau *Kategori Skill*), `Gelar_Posisi` (*Jurusan*, *Daftar Skill*, nama program, atau posisi), `Periode_Tahun` (*Tahun*), `Deskripsi_Singkat`, `IPK`, dan `Prestasi`.
   - **`Pengaturan`**: Tabel `Kunci` dan `Nilai` untuk menyimpan baris `cv_drive_url` (tautan Google Drive file CV PDF Anda).

---

## Langkah Deploy Google Apps Script (Backend + Panel Admin)

1. Di Google Sheets Anda, buka menu **Extensions > Apps Script**.
2. Pada file default `Code.gs`, hapus isinya lalu salin seluruh kode dari `backend/Code.gs`.
3. Tambahkan file **Script** baru bernama **`SeedData`** (`SeedData.gs`) dan salin isi `backend/SeedData.gs` agar data CV & ringkasan profil siap dipakai.
4. Di editor Apps Script, klik ikon **+** di samping *Files*, pilih **HTML**, beri nama persis **`Admin`** (sehingga menjadi `Admin.html`), lalu salin seluruh kode dari `backend/Admin.html`.
5. Simpan semua file (`Ctrl + S`).
6. Buka menu **Project Settings** (ikon roda gigi di kiri), gulir ke **Script Properties**, lalu tambahkan properti berikut:
   - `SHEET_NAME` : `Karya`
   - `OWNER_EMAIL` : `fellixadebayo@gmail.com`
   - `DRIVE_FOLDER_ID` : `<ID Folder Google Drive Anda>`
   - `ADMIN_KEY` : `<Kunci rahasia pilihan Anda, minimal 8 karakter>`
   - `PRIVATE_PASSWORD` *(opsional)* : `<Sandi khusus Halaman Privat jika ingin dibedakan dari ADMIN_KEY>`
6. Kembali ke tab **Editor**, pilih fungsi `setupProperties` pada dropdown toolbar atas, lalu klik **Run** satu kali untuk membuat empat sheet beserta header Google Sheets dan `TOKEN_SECRET`. Izinkan akses Sheets dan Drive saat diminta.
7. Klik **Deploy > New deployment** di kanan atas:
   - **Select type**: `Web app`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` *(agar frontend GitHub Pages dapat membaca data publik `?action=list`)*
8. Klik **Deploy** dan salin **Web app URL** yang berakhiran `/exec`.

### Cara Mengelola Konten, Profil, CV & Catatan Privat
- **Untuk Pengunjung Publik**: Buka situs GitHub Pages (`index.html`, `category.html`, `showcase.html`). API hanya mengembalikan data karya publik (`is_private = false`), profil situs, `Profil_CV`, dan `cv_drive_url`.
- **Untuk Pemilik (Anda)**: Buka langsung **Web app URL** Apps Script (`/exec`) di browser Anda lalu masukkan `ADMIN_KEY`:
  - Tab **Karya & Catatan**: Tambah, edit, hapus karya, unggah gambar terkompresi (WebP/JPEG maks. 1400px) atau dokumen PDF ke Google Drive, tambahkan kategori baru, centang `is_recruiter_pick`, atau simpan catatan privat (`is_private`).
  - Tab **Profil & Teks Situs**: Ganti nama pemilik, unggah foto profil baru (otomatis terkompresi), serta ubah teks bio, deskripsi Tentang, Showcase, dan footer tanpa mengubah kode di GitHub.
  - Tab **Pendidikan, Pengalaman & CV**: Kelola daftar riwayat **Pendidikan** dan **Pengalaman Kerja** pada sheet `Profil_CV`, serta perbarui tautan Google Drive CV PDF (`cv_drive_url`) yang muncul pada tombol **Download CV (PDF)** di `showcase.html`.

---

## Langkah Deploy Frontend ke GitHub Pages

1. Buka file `js/config.js` dan tempel **Web app URL** Apps Script Anda pada properti `GAS_API_URL`:
   ```js
   GAS_API_URL: 'https://script.google.com/macros/s/AKfycb.../exec',
   ```
2. Pastikan seluruh folder publik (`index.html`, `category.html`, `showcase.html`, `sw.js`, `css/`, `js/`, `src/assets/`) sudah di-commit dan di-push ke repositori GitHub Anda.
   *(Catatan: Anda tidak perlu meng-upload folder `backend/` ke repositori publik jika ingin menjaga kode backend tetap terpisah, meskipun `Code.gs` tidak menyimpan nilai rahasia karena semua kunci berada di `Script Properties`).*
3. Di repositori GitHub, buka **Settings > Pages**.
4. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, atur branch `main` dan folder `/ (root)`, lalu klik **Save**.
5. Setelah beberapa saat, portofolio Anda aktif di `https://username.github.io/nama-repo/`.
