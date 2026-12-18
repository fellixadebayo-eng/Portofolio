# Arsitektur Sistem & Alur Keamanan

Dokumen ini menjelaskan cara kerja situs portofolio & **Digital Museum** setelah bermigrasi dari Google Apps Script ke arsitektur **Static Frontend (GitHub Pages) + Firebase Spark (Auth & Cloud Firestore) + Cloudinary (Media)**.

---

## 1. Diagram Alur Sistem

```mermaid
flowchart LR
    subgraph Client["Browser Pengunjung, Tamu & Pemilik"]
        PUB["index.html / category.html / showcase.html"]
        PRIV["private.html\n(Password Tamu / Google Pemilik)"]
        BACK["studio-9f4k2m.html\n(Login Tahap 2 Pemilik)"]
        SW["Service Worker (sw.js)\nCache Aset Publik"]
        LS["localStorage Cache\n(dg_works_cache_v1)"]
    end

    subgraph Firebase["Firebase Spark (Gratis)"]
        AUTH["Firebase Auth\nGoogle (Pemilik) + Password (tamu@fellix.id)"]
        RULES["Firestore Security Rules\nValidasi Peran + Skema Data"]
        DB[("Cloud Firestore\nsite_profile · works · cv_entries")]
    end

    subgraph Media["Penyimpanan Media"]
        CLD["Cloudinary Free\n(Unsigned Upload + f_auto,q_auto)"]
        DRV["Google Drive Lama\n(lh3.googleusercontent.com/d/ID)"]
    end

    PUB <--> SW
    PUB <--> LS
    PUB -- "Baca works (is_private == false),\nsite_profile/main, cv_entries" --> RULES
    RULES <--> DB
    PUB -. "Tampil gambar" .-> CLD
    PUB -. "Tampil gambar lama" .-> DRV

    PRIV -- "1. Password tamu ATAU Google pemilik" --> AUTH
    PRIV -- "Baca works (is_private == true)" --> RULES
    PRIV -- "Khusus pemilik: Ruang Pengelola\n(sessionStorage step1)" --> BACK
    BACK -- "2. Re-autentikasi Google Pemilik\n(reauthenticateWithPopup)" --> AUTH
    BACK -- "CRUD works, cv_entries, site_profile" --> RULES
    BACK -- "Upload gambar baru" --> CLD
```

---

## 2. Model Keamanan Berlapis (Defense in Depth)

Karena situs di-host sebagai file statis di GitHub Pages (semua file HTML/JS bisa dilihat publik), keamanan **tidak** bergantung pada penyembunyian kode semata, melainkan pada **kombinasi 4 lapis**:

1. **Lapisan Server — `firestore.rules` (Penjaga Utama)**:
   - Operasi baca catatan privat (`is_private == true`) **hanya** diizinkan bagi pemilik (`fellixadebayo@gmail.com`) atau tamu terverifikasi via Firebase Auth Email/Password (`tamu@fellix.id` dengan provider `password`).
   - Seluruh operasi tulis (`create`, `update`, `delete`) **ditolak di server Google** kecuali `request.auth.token.email == 'fellixadebayo@gmail.com'` dan `email_verified == true`.
   - Password tamu tidak pernah ditulis di kode GitHub Pages karena diverifikasi langsung oleh server Firebase Authentication.
2. **Nama File Backoffice Non-Standar (`studio-9f4k2m.html`)**:
   - Menghindari URL umum seperti `admin.html` yang mudah ditebak bot/pemindai.
   - Tidak dicantumkan di menu navigasi halaman publik, footer, maupun daftar `SHELL_ASSETS` di `sw.js`.
   - Dilengkapi tag `<meta name="robots" content="noindex, nofollow" />`.
3. **Gerbang Sesi Dua Tahap (`private.html` -> `studio-9f4k2m.html`)**:
   - `private.html` dapat diakses secara tersembunyi dari beranda (ketuk teks footer 3x atau `Alt + Shift + P`).
   - Tamu password hanya dapat melihat daftar arsip privat (tombol Ruang Pengelola disembunyikan dan diblokir).
   - Khusus setelah **Login Google Pemilik** berhasil di `private.html`, browser menyimpan penanda sesi tab sementara di `sessionStorage` (`dg_vault_step1_uid`). Jika `studio-9f4k2m.html` dibuka langsung tanpa melewati `private.html`, akses diblokir.
4. **Verifikasi Ulang Login Tahap 2 (`reauthenticateWithPopup`)**:
   - Saat memasuki `studio-9f4k2m.html`, dashboard tidak langsung terbuka meskipun sesi Tahap 1 aktif.
   - Pemilik harus mengklik **Login Google Tahap 2** untuk mengonfirmasi ulang akun Google sebelum status `dg_backoffice_step2_uid` di `sessionStorage` diaktifkan.

---

## 3. Alur Media: Cloudinary & Google Drive

- **Gambar Baru (`js/cloudinary.js`)**:
  - Jika file gambar lebih besar dari `9.5 MB`, browser otomatis memperkecil dimensi/kualitas via HTML5 Canvas (`prepareImageForCloudinary`) sebelum mengirimnya ke endpoint `uploadPreset` Unsigned Cloudinary.
  - Saat ditampilkan oleh `js/config.js` (`sanitizeImageUrl`) dan `js/cloudinary.js` (`optimizeCloudinaryUrl`), URL Cloudinary otomatis disisipi transformasi `f_auto,q_auto` (serta `w_800` untuk thumbnail).
- **Gambar & Dokumen Google Drive Lama**:
  - Input URL manual tetap diterima di form Karya dan Profil.
  - Fungsi `toDriveImageUrl()` otomatis mengenali pola URL Google Drive (`/file/d/ID`, `?id=ID`) dan mengubahnya ke `https://lh3.googleusercontent.com/d/ID=w1200` (atau `=w800` untuk thumbnail) agar tampil cepat tanpa error iframe.

---

## 4. Mekanisme Caching Dua Lapis (Halaman Publik)

1. **Service Worker (`sw.js`)**:
   - Menyimpan aset statis publik (`index.html`, `category.html`, `showcase.html`, `private.html`, `css/`, dan `js/`) dengan strategi *Stale-While-Revalidate*.
   - Permintaan ke `googleapis.com`, `gstatic.com`, `cloudinary.com`, dan `firebaseapp.com` dilewatkan langsung ke jaringan.
2. **`localStorage` (`js/api.js`)**:
   - Menyimpan snapshot data publik (`works` non-privat, `site_profile`, dan `cv_entries`) agar halaman terbuka seketika (0–5 ms).
   - Di latar belakang, `fetchPublicFromFirestore()` tetap mengambil data terbaru dari Cloud Firestore lalu memperbarui tampilan bila ada perubahan (`onBackgroundUpdate`).

---

## 5. Peta Tanggung Jawab Modul (`< 500` Baris per File)

| File | Tanggung Jawab |
| :--- | :--- |
| `js/config.js` | Konstanta kategori, fallback profil default, serta sanitasi URL & teks tautan |
| `js/firebase.js` | Inisialisasi Firebase, `MANUAL_FIREBASE_CONFIG`, Google Auth, re-auth, dan penanda sesi 2 tahap |
| `js/cloudinary.js` | Upload gambar Unsigned ke Cloudinary, kompresi file >9.5 MB, optimasi `f_auto,q_auto`, & konversi link Drive |
| `js/api.js` | Query data publik Firestore (`is_private == false`), normalisasi entri, & cache `localStorage` |
| `js/firestore-crud.js` | Query catatan privat serta operasi simpan/edit/hapus untuk `works`, `cv_entries`, & `site_profile` |
| `js/theme.js` | Pengelola Light/Dark Mode dengan preferensi `localStorage` |
| `js/profile-sections.js` | Perender daftar kontak bullet list (`Hubungi Saya`) & blok riwayat CV |
| `js/render.js` | Pembentuk kartu karya, dropdown **Portofolio**, statistik, & daftar halaman **Summary** |
| `js/modal.js` | Modal detail karya (galeri multi-foto, demo app, dokumen PDF Drive, & mode baca) |
| `js/app.js` | Entry point halaman publik, filter pencarian, & pintasan rahasia ke `private.html` |
| `js/private.js` | Gate Login Tahap 1, pencarian catatan privat, & tombol pembuka ke Ruang Pengelola |
| `js/admin-ui.js` | Helper form Ruang Pengelola, baris tautan dinamis, & tombol hapus konfirmasi 2-klik |
| `js/admin.js` | Gate Login Tahap 2 (`reauthenticateAdmin`) & pengendali CRUD Ruang Pengelola |
