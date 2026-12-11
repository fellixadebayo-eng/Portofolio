# Arsitektur Sistem & Catatan Belajar

Dokumen ini disusun sebagai materi belajar untuk memahami bagaimana situs statis tanpa framework dapat bekerja seperti aplikasi web modern yang cepat, aman, dan hemat biaya dengan memisahkan **lapisan publik** (GitHub Pages) dan **lapisan manajemen privat** (Google Apps Script).

---

## 1. Diagram Alur Data

### A. Diagram Mermaid (Alur Publik & Alur Admin Terpisah)

```mermaid
flowchart LR
    subgraph PublicClient["Frontend Publik (GitHub Pages)"]
        UI["index.html / category.html / showcase.html"]
        SW["Service Worker (sw.js)\nCache Statis HTML, CSS, JS"]
        LS["localStorage Cache\n(dg_works_cache_v1)"]
    end

    subgraph GAS["Google Apps Script (Web App)"]
        GET_API["doGet ?action=list\nFilter: is_private = false"]
        ADMIN_UI["doGet HtmlService (Admin.html)\nGuard: OWNER_EMAIL + ADMIN_KEY"]
    end

    subgraph GoogleStorage["Penyimpanan Google"]
        SHEETS[("Google Sheets\nDatabase Karya & Catatan")]
        DRIVE[("Google Drive\nAset Gambar & PDF")]
    end

    UI <--> SW
    UI <--> LS
    UI -- "GET ?action=list" --> GET_API
    GET_API -- "Hanya baris publik" --> SHEETS
    Owner["Pemilik (fellixadebayo@gmail.com)"] -- "Buka URL /exec + ADMIN_KEY" --> ADMIN_UI
    ADMIN_UI -- "google.script.run (CRUD & Catatan Privat)" --> SHEETS
    ADMIN_UI -- "Upload Base64 + Set Public View" --> DRIVE
```

### B. Diagram ASCII (Ringkasan Jalur Request)

```text
+-----------------------------------------------------------------------+
|                       JALUR PENGUNJUNG PUBLIK                         |
|                                                                       |
|  [Browser Pengunjung]                                                 |
|         |                                                             |
|         +---> (1) Service Worker (sw.js)                              |
|         |         Mengambil shell HTML/CSS/JS dari Cache API          |
|         |                                                             |
|         +---> (2) js/api.js <-> localStorage (dg_works_cache_v1)      |
|         |         Render instan data lama (0-5 ms) jika tersedia      |
|         |                                                             |
|         +---> (3) Background Fetch: GET /exec?action=list             |
|                   Google Apps Script (Code.gs)                        |
|                   Filter ketat: hanya is_private == false             |
|                   Sumber data: Google Sheets                          |
+-----------------------------------------------------------------------+

+-----------------------------------------------------------------------+
|                    JALUR PENGELOLA & CATATAN PRIVAT                   |
|                                                                       |
|  [Browser Pemilik] ---> Buka langsung URL Web App GAS (/exec)         |
|         |                                                             |
|         +---> Cek Identitas Google (OWNER_EMAIL)                      |
|         +---> Validasi Kunci Rahasia (ADMIN_KEY di Script Properties) |
|         +---> Terbitkan Token Sesi HMAC (berlaku 12 jam)              |
|         +---> HtmlService (Admin.html) via google.script.run          |
|                   - CRUD semua karya (publik + is_private = true)     |
|                   - Upload file ke Google Drive + izin publik         |
+-----------------------------------------------------------------------+
```

---

## 2. Mengapa Pemisahan Publik vs Backend Admin Ini Penting?

1. **Keamanan Data Privat (`is_private = true`)**:
   GitHub Pages adalah hosting statis murni; setiap file JavaScript yang di-upload ke GitHub dapat dilihat oleh siapa saja (*Inspect Element* atau langsung di repositori). Dengan memindahkan `Admin.html` dan validasi `ADMIN_KEY` ke dalam Google Apps Script:
   - Tidak ada form login admin maupun logika mutasi di repositori publik.
   - Endpoint publik (`?action=list`) menyaring baris `is_private = true` di server Apps Script **sebelum** JSON dikirim ke internet, sehingga catatan pribadi tidak pernah menyentuh browser pengunjung.
2. **Keamanan Unggahan Google Drive**:
   Operasi pembuatan file di Drive (`DriveApp`) hanya dipanggil lewat `google.script.run.adminUploadFile()` setelah token HMAC terverifikasi di sisi server Apps Script.

---

## 3. Cara Kerja Mekanisme Caching Dua Lapis

Google Apps Script memiliki *cold start* sekitar 1 sampai 2 detik saat pertama kali dipanggil. Jika frontend menunggu respons server setiap kali halaman dibuka, situs akan terasa lambat. Masalah ini diatasi dengan **dua lapis cache** yang saling melengkapi:

### Lapisan 1: Service Worker (`sw.js`) — Cache Aset Statis
- **Apa yang disimpan?** File kerangka aplikasi (`index.html`, `category.html`, `showcase.html`, `styles.css`, dan modul `js/*.js`).
- **Strategi**: *Stale-While-Revalidate* untuk file pada domain yang sama. Saat pengguna membuka halaman kedua kalinya, browser langsung memuat HTML, CSS, dan JS dari disk lokal via Cache API, lalu di belakang layar `sw.js` memperbarui file jika ada versi baru.
- **Pengecualian**: Permintaan menuju `script.google.com` dilewatkan langsung ke jaringan agar tidak bentrok dengan pengelolaan data JSON di Lapisan 2.

### Lapisan 2: `localStorage` (`js/api.js`) — Cache Data JSON Dinamis
- **Apa yang disimpan?** Array karya publik dalam key `dg_works_cache_v1` beserta timestamp `dg_works_cache_ts_v1`.
- **Alur Eksekusi `loadWorks()`**:
  1. Saat halaman dimuat, `getCachedWorks()` memeriksa `localStorage`.
  2. Jika cache tersedia, kartu karya langsung dirender ke layar dalam hitungan milidetik (**tampilan instan**).
  3. Secara bersamaan (*asynchronous* di latar belakang), `fetchRemote()` memanggil `GET ?action=list`.
  4. Jika data dari Google Sheets berbeda dengan data di `localStorage`, cache diperbarui dan antarmuka dirender ulang secara halus (`onBackgroundUpdate`).
  5. Jika pengguna sedang *offline*, data dari `localStorage` dan `sw.js` tetap tampil utuh tanpa error layar kosong.

---

## 4. Alasan Pemecahan Modul di Bawah 500 Baris

Seluruh skrip JavaScript dan backend dipecah menjadi berkas-berkas kecil di bawah 500 baris berdasarkan prinsip **Separation of Concerns (Pemisahan Tanggung Jawab)**:

| Modul | Tanggung Jawab Tunggal | Manfaat Saat Belajar & Debug |
| :--- | :--- | :--- |
| `js/config.js` | Konstanta, kategori awal, validasi URL aman | Mengubah URL backend atau daftar kategori cukup dari satu tempat. |
| `js/theme.js` | Logika Light / Dark Mode | Tidak tercampur dengan logika pengambilan data atau kartu UI. |
| `js/api.js` | Komunikasi API publik & cache `localStorage` | Mudah mengganti sumber data di masa depan tanpa menyentuh HTML. |
| `js/profile-sections.js` | Hyperlink kontak otomatis & blok riwayat CV | Menjaga perenderan riwayat pendidikan, pelatihan, dan pengalaman tetap terpisah. |
| `js/render.js` | Membangun elemen DOM kartu & navigasi aman | Jika tata letak kartu berubah, file API dan modal tidak perlu disentuh. |
| `js/modal.js` | Pratinjau galeri, demo, PDF, dan pembaca artikel | Mendukung berbagai tipe media baru secara modular. |
| `js/app.js` | Penghubung event halaman & registrasi `sw.js` | Alur startup tiap halaman terbaca jelas dari atas ke bawah. |
| `backend/Code.gs` | API publik, guard identitas, CRUD Sheets & Drive | Logika server terpusat dan mudah diaudit keamanannya. |
| `backend/Admin.html` | Antarmuka pengelola privat di Apps Script | Terisolasi total dari repositori publik GitHub Pages. |

Memecah kode ke file kecil di bawah 500 baris memaksa setiap fungsi tetap ringkas, mencegah efek domino saat memperbaiki bug, serta memanfaatkan dukungan native **ES6 Modules** (`<script type="module">`) di browser modern tanpa memerlukan *bundler* seperti Webpack atau Vite.
