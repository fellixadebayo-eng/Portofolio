# Digital Museum & Portofolio Pribadi

Website portofolio pribadi sekaligus **Digital Museum** modern berbasis **HTML5 murni**, **Tailwind CSS (CDN)**, dan **Vanilla JavaScript (ES6+ Modules)** dengan backend gratis tanpa kartu kredit:
- **Firebase Spark (Free Plan)**: **Firebase Authentication (Google Sign-In)** + **Cloud Firestore** sebagai database teks, karya, profil, kontak, riwayat CV, dan catatan privat.
- **Cloudinary (Free Plan)**: **Unsigned Upload** langsung dari browser untuk upload gambar baru, lengkap dengan optimasi otomatis (`f_auto,q_auto`) dan downsize otomatis jika ukuran file melebihi batas paket gratis (~9,5 MB).
- **Kompatibilitas Google Drive Lama**: Tautan gambar/dokumen Google Drive lama tetap didukung penuh dan otomatis dikonversi ke direct link ringan (`lh3.googleusercontent.com/d/ID=w1200` atau `=w800`).

---

## Halaman & Alur Akses

- **`index.html` (Publik)**: Halaman utama berisi ringkasan profil, statistik arsip, dropdown **Portofolio** per kategori, pencarian cepat (*live search*), kartu **Tentang** & **Hubungi Saya**, serta daftar karya publik.
- **`category.html` (Publik)**: Halaman filter arsip berdasarkan kategori (`?cat=Design`, `?cat=Web%20Developer`, dll.).
- **`showcase.html` (Summary / Rekruter)**: Halaman khusus rekruter berisi karya pilihan (`is_recruiter_pick = true`), riwayat CV lengkap (*Pengalaman Kerja*, *Organisasi*, *Pendidikan*, *Sertifikasi*, *Pelatihan*, *Course*, *Skills*), serta tombol **Unduh CV (PDF)**.
- **`private.html` (Halaman Privat — Akses Tamu Password / Login Pemilik)**:
  - Pintu masuk tersembunyi dari beranda: **ketuk teks footer 3 kali** atau tekan **`Alt + Shift + P`**.
  - **Tamu terpilih**: cukup masukkan **password akses privat** (tanpa login Google; diverifikasi server Firebase Auth Email/Password akun `tamu@fellix.id`). Tamu hanya dapat **melihat** catatan/file privat (`is_private = true`) dan Summary, tanpa akses Ruang Pengelola.
  - **Pemilik (`fellixadebayo@gmail.com`)**: masuk lewat tombol **Masuk dengan Google Pemilik** untuk melihat arsip privat sekaligus membuka tombol **Ruang Pengelola**.
- **`studio-9f4k2m.html` (Ruang Pengelola / Backoffice — Login Tahap 2)**:
  - Menggunakan nama file non-standar (tidak memakai `admin.html`) dan **tidak** ditautkan di navigasi publik maupun daftar aset Service Worker (`sw.js`).
  - **Wajib akses 2 tahap khusus Pemilik**: harus masuk lewat `private.html` dengan Google Sign-In `fellixadebayo@gmail.com` terlebih dahulu pada sesi tab yang sama, lalu melakukan **Login Google Tahap 2** (verifikasi ulang akun) sebelum form CRUD karya, riwayat CV, dan profil terbuka.

---

## Struktur Folder & Fungsi Tiap File

```text
/
├── index.html               # Halaman utama Digital Museum (publik)
├── category.html            # Halaman filter kategori dinamis (?cat=...)
├── showcase.html            # Halaman Summary khusus rekruter & riwayat CV
├── private.html             # Halaman Privat (Password tamu / Google pemilik untuk is_private = true)
├── studio-9f4k2m.html       # Halaman Ruang Pengelola / Backoffice (Login Tahap 2 khusus pemilik)
├── shared-navbar.js         # Komponen navbar standalone (dapat dipakai repo GitHub Pages lain)
├── firestore.rules          # Aturan keamanan Cloud Firestore (wajib di-Publish di Firebase Console)
├── firebase-blueprint.json  # Skema struktur koleksi Firestore
├── sw.js                    # Service Worker cache aset statis publik
├── css/
│   └── styles.css           # Gaya editorial, variabel Light/Dark mode, mode baca & cetak
├── js/
│   ├── config.js            # Konstanta kategori, fallback profil, dan helper sanitasi URL/tanggal
│   ├── firebase.js          # Inisialisasi Firebase, MANUAL_FIREBASE_CONFIG, Auth & gate sesi 2 tahap
│   ├── cloudinary.js        # Konfigurasi Cloudinary, auto-compress >9.5MB, & konverter URL Drive
│   ├── theme.js             # Toggle Light Mode / Dark Mode (ikon matahari & bulan di header)
│   ├── api.js               # Pembacaan data publik dari Firestore + cache localStorage
│   ├── firestore-crud.js    # Operasi CRUD karya, riwayat CV, profil, dan query karya privat
│   ├── profile-sections.js  # Perender blok Hubungi Saya (bullet list) dan daftar riwayat CV
│   ├── render.js            # Pembentuk kartu karya, dropdown Portofolio, dan daftar Summary
│   ├── modal.js             # Modal pratinjau galeri foto, demo app, PDF Drive, dan mode baca
│   ├── app.js               # Entry point halaman publik & pemicu tersembunyi ke Halaman Privat
│   ├── private.js           # Logika password tamu & Google pemilik di private.html
│   ├── admin-ui.js          # Helper UI form karya/CV, preview gambar, dan konfirmasi hapus 2-klik
│   └── admin.js             # Logika Login Tahap 2 & pengendali CRUD di studio-9f4k2m.html
├── README.md                # Panduan ringkas proyek, konfigurasi, dan deployment
└── ARCHITECTURE.md          # Penjelasan arsitektur sistem, diagram alur keamanan & cache
```

---

## Ringkasan Konfigurasi Penting

### 1. Firebase (`js/firebase.js` & `firestore.rules`)
- **Project ID**: `portfolio-51bd1` (sudah diisikan pada `MANUAL_FIREBASE_CONFIG` di `js/firebase.js`).
- **Authentication**:
  - Aktifkan provider **Google** (untuk pemilik `fellixadebayo@gmail.com`).
  - Aktifkan provider **Email/Password**, lalu buat 1 user di **Authentication > Users > Add user** dengan email **`tamu@fellix.id`** dan password yang Anda tentukan sendiri (bisa diganti kapan saja di Firebase Console tanpa menyentuh kode).
  - Pastikan domain berikut terdaftar di **Authentication > Settings > Authorized domains**:
    - `localhost`
    - `fellixadebayo-eng.github.io`
- **Firestore Security Rules**: Pastikan isi file `firestore.rules` sudah di-**Publish** di Firebase Console agar:
  - Pengunjung umum hanya dapat membaca profil (`site_profile/main`), `cv_entries`, dan `works` dengan `is_private == false`.
  - Akun tamu (`tamu@fellix.id`) dan pemilik hanya dapat membaca `works` dengan `is_private == true`.
  - Hanya akun Google terverifikasi `fellixadebayo@gmail.com` yang bisa menulis/mengedit/menghapus data.

### 2. Cloudinary (`js/cloudinary.js`)
Buka `js/cloudinary.js` dan pastikan `CLOUDINARY_CONFIG` sudah diisi sesuai akun Cloudinary Free Anda:
```js
export const CLOUDINARY_CONFIG = {
  cloudName: 'NAMA_CLOUD_ANDA',
  uploadPreset: 'NAMA_UNSIGNED_PRESET_ANDA',
  folder: 'digital-museum',
};
```
- Gunakan tipe preset **Unsigned** di Cloudinary Dashboard.
- Gambar baru yang diunggah otomatis ditangani bila ukurannya melebihi ~9,5 MB (batas aman paket gratis 10 MB) dan URL tayangnya otomatis ditambahkan `f_auto,q_auto`.

---

## Deployment ke GitHub Pages

1. Pastikan `MANUAL_FIREBASE_CONFIG` di `js/firebase.js` dan `CLOUDINARY_CONFIG` di `js/cloudinary.js` sudah terisi benar.
2. Push seluruh file proyek ke branch `main` repositori GitHub (`fellixadebayo-eng.github.io`).
3. Pastikan domain `fellixadebayo-eng.github.io` sudah masuk ke **Authorized domains** di Firebase Authentication.
4. Situs publik aktif di `https://fellixadebayo-eng.github.io/`.

### Cara Masuk ke Ruang Pengelola Sehari-Hari
1. Buka beranda (`index.html`), lalu ketuk teks copyright di footer **3 kali** (atau tekan `Alt + Shift + P`) untuk menuju `private.html`.
2. **Tahap 1**: Klik **Masuk dengan Google** dan pilih `fellixadebayo@gmail.com`.
3. Setelah arsip privat terbuka, klik tombol **Ruang Pengelola**.
4. **Tahap 2**: Klik **Login Google Tahap 2** untuk konfirmasi ulang akun Anda, lalu kelola karya, CV, atau profil.
