/**
 * Digital Museum & Portfolio Backend (Google Apps Script)
 * Layanan:
 * 1. Public REST API (doGet ?action=list) -> hanya mengirim data is_private = false, profil, Profil_CV, & cv_drive_url.
 * 2. Private Admin Web UI (doGet tanpa ?action=list) -> menyajikan Admin.html via HtmlService,
 *    diamankan dengan verifikasi akun pemilik (OWNER_EMAIL) + kunci rahasia (ADMIN_KEY).
 */

var DEFAULT_SHEET_NAME = 'Karya';
var PROFILE_SHEET_NAME = 'Profil';
var CV_SHEET_NAME = 'Profil_CV';
var SETTINGS_SHEET_NAME = 'Pengaturan';
var DEFAULT_OWNER_EMAIL = 'fellixadebayo@gmail.com';
var HEADERS = [
  'ID', 'Tanggal', 'Judul', 'Kategori', 'Deskripsi',
  'Link_File', 'Link_Demo', 'Tipe_Media', 'is_recruiter_pick', 'is_private',
];
var CV_HEADERS = [
  'ID', 'Tipe', 'Institusi_Perusahaan', 'Gelar_Posisi', 'Periode_Tahun', 'Deskripsi_Singkat', 'IPK', 'Prestasi',
];
var DEFAULT_PROFILE_ROWS = [
  ['site_name', 'Fellix Adebayo'],
  ['hero_kicker', "Fellix's Digital Museum"],
  ['hero_headline', 'Merawat ide menjadi sistem web, antarmuka, dan catatan terbuka.'],
  ['hero_bio', 'Ruang dokumentasi hidup tempat saya menyimpan proyek pengembangan web, aplikasi internal, eksplorasi desain visual, pengalaman organisasi, serta esai teknis yang terus bertumbuh seiring waktu.'],
  ['avatar_url', './src/assets/images/avatar_fellix_adebayo.png'],
  ['about_title', "Tentang Fellix's Digital Museum"],
  ['about_desc', 'Dibangun tanpa dependensi framework berat agar tetap cepat, mudah dirawat, dan dapat diakses langsung sebagai situs statis di GitHub Pages dengan Google Sheets dan Google Drive sebagai repositori konten pribadi.'],
  ['about_card_1_title', '01. Fokus Rekayasa & Desain'],
  ['about_card_1_desc', 'Menjembatani arsitektur kode yang bersih dengan tipografi editorial yang nyaman dibaca di berbagai ukuran layar.'],
  ['about_card_2_title', 'Hubungi Saya'],
  ['about_card_2_desc', 'Email: fellixadebayo@gmail.com'],
  ['showcase_kicker', 'Ringkasan Kurasi Untuk Rekruter'],
  ['showcase_title', 'Karya Pilihan & Dampak Utama'],
  ['showcase_desc', 'Halaman ringkas ini menghimpun proyek pilihan lintas disiplin tanpa perlu menelusuri seluruh arsip situs. Klik setiap entri untuk melihat dokumentasi, tautan demo, atau pratinjau dokumen.'],
  ['footer_text', 'Fellix Adebayo — Digital Museum & Portofolio Pribadi'],
];
var DEFAULT_CV_ROWS = [
  ['cv_exp_01', 'Pengalaman Kerja', 'Studio Produk Digital Nusantara', 'Frontend & Product Engineer', '2024 – Sekarang', 'Merancang antarmuka aplikasi web berkinerja tinggi, sistem desain lintas tim, serta alur kerja internal berbasis API ringan.', '', ''],
  ['cv_edu_01', 'Pendidikan', 'Universitas Teknologi Indonesia', 'S1 Teknik Informatika', '2021 – 2025', '', '3.85', 'Lulus dengan predikat pujian serta aktif pada proyek riset aplikasi web terbuka.'],
  ['cv_edu_02', 'Pendidikan', 'SMA Negeri 1 Unggulan', 'Matematika & Ilmu Pengetahuan Alam', '2018 – 2021', '', '-', 'Juara karya ilmiah remaja bidang teknologi informasi tingkat regional.'],
  ['cv_trn_01', 'Pelatihan & Sertifikasi', 'Program Pengembangan Cloud & Web Modern', 'Full-Stack Web & Otomasi API', '2024', '', '', ''],
];

function setupProperties() {
  var props = PropertiesService.getScriptProperties();
  var defaults = {
    SHEET_NAME: DEFAULT_SHEET_NAME,
    OWNER_EMAIL: DEFAULT_OWNER_EMAIL,
    DRIVE_FOLDER_ID: 'ISI_ID_FOLDER_GOOGLE_DRIVE_ANDA',
    ADMIN_KEY: 'GANTI_KUNCI_ADMIN_RAHASIA',
    TOKEN_SECRET: Utilities.getUuid() + '-' + Utilities.getUuid(),
  };
  Object.keys(defaults).forEach(function (k) {
    if (!props.getProperty(k)) props.setProperty(k, defaults[k]);
  });
  getOrCreateSheet_();
  getOrCreateProfileSheet_();
  getOrCreateCvSheet_();
  getOrCreateSettingsSheet_();
}

function ensureSheet_(name, headers, seedRows) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    if (seedRows && seedRows.length) {
      sheet.getRange(2, 1, seedRows.length, headers.length).setValues(seedRows);
    }
  }
  return sheet;
}

function getOrCreateSheet_() {
  return ensureSheet_(getConfig_().sheetName, HEADERS, null);
}
function getOrCreateProfileSheet_() {
  return ensureSheet_(PROFILE_SHEET_NAME, ['Key', 'Value'], DEFAULT_PROFILE_ROWS);
}
function getOrCreateCvSheet_() {
  return ensureSheet_(CV_SHEET_NAME, CV_HEADERS, DEFAULT_CV_ROWS);
}
function getOrCreateSettingsSheet_() {
  return ensureSheet_(SETTINGS_SHEET_NAME, ['Kunci', 'Nilai'], [['cv_drive_url', '']]);
}

function readProfile_() {
  var values = getOrCreateProfileSheet_().getDataRange().getValues();
  var result = {};
  DEFAULT_PROFILE_ROWS.forEach(function (r) { result[r[0]] = r[1]; });
  for (var i = 1; i < values.length; i++) {
    var key = String(values[i][0] || '').trim();
    if (key) result[key] = String(values[i][1] || '');
  }
  return result;
}

function readSettings_() {
  var values = getOrCreateSettingsSheet_().getDataRange().getValues();
  var result = { cv_drive_url: '' };
  for (var i = 1; i < values.length; i++) {
    var key = String(values[i][0] || '').trim();
    if (key) result[key] = String(values[i][1] || '').trim();
  }
  return result;
}

function ensureCvHeaders_(sheet) {
  if (sheet.getLastColumn() < CV_HEADERS.length) {
    sheet.getRange(1, 1, 1, CV_HEADERS.length).setValues([CV_HEADERS]);
  }
}

function readCvRows_() {
  var sheet = getOrCreateCvSheet_();
  ensureCvHeaders_(sheet);
  var values = sheet.getDataRange().getValues();
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var r = values[i];
    if (!r[0] && !r[2]) continue;
    var tipe = String(r[1] || 'Pengalaman Kerja');
    var inst = String(r[2] || '');
    var role = String(r[3] || '');
    var period = String(r[4] || '');
    var desc = String(r[5] || '');
    var ipk = String(r[6] || '');
    var prestasi = String(r[7] || '');
    rows.push({
      id: String(r[0] || ''),
      tipe: tipe,
      institusi_perusahaan: inst,
      gelar_posisi: role,
      periode_tahun: period,
      deskripsi_singkat: desc,
      sekolah_kampus: tipe === 'Pendidikan' ? inst : '',
      jurusan: tipe === 'Pendidikan' ? role : '',
      ipk: ipk,
      prestasi: prestasi || (tipe === 'Pendidikan' ? desc : ''),
      perusahaan_penyelenggara: /pelatihan|sertifikasi|kursus|bootcamp/i.test(tipe) ? inst : '',
      tahun: /pelatihan|sertifikasi|kursus|bootcamp/i.test(tipe) ? period : '',
    });
  }
  return rows;
}

function getConfig_() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('TOKEN_SECRET');
  if (!secret) {
    secret = Utilities.getUuid() + '-' + Utilities.getUuid();
    props.setProperty('TOKEN_SECRET', secret);
  }
  return {
    sheetName: props.getProperty('SHEET_NAME') || DEFAULT_SHEET_NAME,
    ownerEmail: props.getProperty('OWNER_EMAIL') || DEFAULT_OWNER_EMAIL,
    driveFolderId: props.getProperty('DRIVE_FOLDER_ID') || '',
    adminKey: props.getProperty('ADMIN_KEY') || props.getProperty('ADMIN_PIN') || '',
    tokenSecret: secret,
  };
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function constantTimeEqual_(a, b) {
  var strA = String(a || ''), strB = String(b || '');
  if (strA.length !== strB.length) return false;
  var diff = 0;
  for (var i = 0; i < strA.length; i++) diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  return diff === 0;
}

function signToken_(expiryMs, secret) {
  var sigBytes = Utilities.computeHmacSha256Signature(String(expiryMs), secret);
  var sigHex = sigBytes.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
  return expiryMs + '.' + sigHex;
}

function verifyToken_(token) {
  if (!token || typeof token !== 'string') return false;
  var parts = token.split('.');
  if (parts.length !== 2) return false;
  var expiryMs = Number(parts[0]);
  if (!expiryMs || Date.now() > expiryMs) return false;
  return constantTimeEqual_(token, signToken_(expiryMs, getConfig_().tokenSecret));
}

function checkOwnerIdentity_() {
  var cfg = getConfig_();
  var activeEmail = '';
  try { activeEmail = Session.getActiveUser().getEmail() || ''; } catch (e) { activeEmail = ''; }
  if (activeEmail && activeEmail.toLowerCase() !== cfg.ownerEmail.toLowerCase()) {
    return { allowed: false, email: activeEmail };
  }
  return { allowed: true, email: activeEmail || cfg.ownerEmail };
}

function toBool_(val) {
  return val === true || String(val).toUpperCase() === 'TRUE';
}

function readAllRows_() {
  var values = getOrCreateSheet_().getDataRange().getValues();
  if (values.length <= 1) return [];
  var headers = values[0], rows = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (!row[0] && !row[2]) continue;
    var item = {};
    for (var j = 0; j < headers.length; j++) {
      var key = String(headers[j]).trim().toLowerCase();
      var val = row[j];
      if (key === 'tanggal' && val instanceof Date) {
        val = Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      } else if (key === 'is_recruiter_pick' || key === 'is_private') {
        val = toBool_(val);
      }
      item[key] = val;
    }
    if (typeof item.is_private === 'undefined') item.is_private = false;
    rows.push(item);
  }
  return rows;
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || '';
    if (action === 'list') {
      var publicRows = readAllRows_().filter(function (item) { return item.is_private !== true; });
      var settings = readSettings_();
      return jsonResponse_({
        status: 'success',
        data: publicRows,
        profile: readProfile_(),
        cv_entries: readCvRows_(),
        cv_drive_url: settings.cv_drive_url || '',
      });
    }

    var identity = checkOwnerIdentity_();
    if (!identity.allowed) {
      return HtmlService.createHtmlOutput(
        '<!doctype html><html><body style="font-family:sans-serif;padding:2rem;">' +
        '<h2>Akses Ditolak</h2><p>Halaman ini hanya dapat diakses oleh pemilik repositori.</p></body></html>'
      ).setTitle('Akses Ditolak');
    }

    return HtmlService.createHtmlOutputFromFile('Admin')
      .setTitle('Panel Pengelola & Catatan Privat — Digital Museum')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  } catch (err) {
    return jsonResponse_({ status: 'error', message: err.message || String(err) });
  }
}

/* ==========================================================================
   Fungsi Server-Side untuk Admin.html (dipanggil via google.script.run)
   ========================================================================== */

function adminLogin(adminKey) {
  var identity = checkOwnerIdentity_();
  if (!identity.allowed) throw new Error('Akun Google Anda tidak memiliki izin akses.');
  var cfg = getConfig_();
  if (!cfg.adminKey || cfg.adminKey === 'GANTI_KUNCI_ADMIN_RAHASIA') {
    throw new Error('ADMIN_KEY belum diatur di Script Properties Apps Script.');
  }
  if (!constantTimeEqual_(String(adminKey || '').trim(), cfg.adminKey)) {
    throw new Error('Kunci rahasia ADMIN_KEY tidak valid.');
  }
  var expiry = Date.now() + 12 * 60 * 60 * 1000;
  return { status: 'success', token: signToken_(expiry, cfg.tokenSecret), ownerEmail: cfg.ownerEmail };
}

function requireAdmin_(token) {
  var identity = checkOwnerIdentity_();
  if (!identity.allowed || !verifyToken_(token)) {
    throw new Error('Sesi tidak valid atau telah kedaluwarsa. Silakan masuk ulang.');
  }
}

function adminListAll(token) {
  requireAdmin_(token);
  var settings = readSettings_();
  return {
    status: 'success',
    data: readAllRows_(),
    profile: readProfile_(),
    cv_entries: readCvRows_(),
    cv_drive_url: settings.cv_drive_url || '',
  };
}

function adminSaveProfile(token, profileData) {
  requireAdmin_(token);
  if (!profileData || typeof profileData !== 'object') throw new Error('Data profil tidak valid.');
  var sheet = getOrCreateProfileSheet_();
  var current = readProfile_();
  var rows = DEFAULT_PROFILE_ROWS.map(function (def) {
    var key = def[0];
    var val = typeof profileData[key] !== 'undefined' ? String(profileData[key]).trim() : current[key];
    return [key, val];
  });
  sheet.clearContents();
  sheet.appendRow(['Key', 'Value']);
  sheet.setFrozenRows(1);
  sheet.getRange(2, 1, rows.length, 2).setValues(rows);
  return { status: 'success', profile: readProfile_() };
}

function adminSaveSettings(token, settingsData) {
  requireAdmin_(token);
  var url = String((settingsData && settingsData.cv_drive_url) || '').trim();
  if (url && !/^https?:\/\/\S+$/i.test(url)) {
    throw new Error('URL CV harus diawali http:// atau https://.');
  }
  var sheet = getOrCreateSettingsSheet_();
  var values = sheet.getDataRange().getValues();
  var updated = false;
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0] || '').trim() === 'cv_drive_url') {
      sheet.getRange(i + 1, 2).setValue(url);
      updated = true;
      break;
    }
  }
  if (!updated) sheet.appendRow(['cv_drive_url', url]);
  return { status: 'success', cv_drive_url: readSettings_().cv_drive_url || '' };
}

function adminSaveCv(token, data) {
  requireAdmin_(token);
  if (!data) throw new Error('Data CV tidak valid.');
  var tipe = String(data.tipe || 'Pengalaman Kerja').trim() || 'Pengalaman Kerja';
  var isEdu = tipe === 'Pendidikan';
  var isTrain = /pelatihan|sertifikasi|kursus|bootcamp/i.test(tipe);
  var inst = String(
    (isEdu ? data.sekolah_kampus : isTrain ? data.perusahaan_penyelenggara : '') ||
    data.institusi_perusahaan || ''
  ).trim();
  var role = String(
    (isEdu ? data.jurusan : '') || data.gelar_posisi || (isTrain ? inst : '')
  ).trim();
  var period = String((isTrain ? data.tahun : '') || data.periode_tahun || '').trim();
  var desc = String(data.deskripsi_singkat || '').trim();
  var ipk = isEdu ? String(data.ipk || '').trim() : '';
  var prestasi = isEdu ? String(data.prestasi || '').trim() : '';

  if (!inst) {
    throw new Error(isEdu ? 'Sekolah/Kampus wajib diisi.' : isTrain ? 'Perusahaan penyelenggara wajib diisi.' : 'Institusi/Perusahaan wajib diisi.');
  }
  if (!role && !isTrain) {
    throw new Error(isEdu ? 'Jurusan wajib diisi.' : 'Gelar/Posisi wajib diisi.');
  }

  var sheet = getOrCreateCvSheet_();
  ensureCvHeaders_(sheet);
  var values = sheet.getDataRange().getValues();
  var targetRow = -1;
  if (data.id) {
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][0]) === String(data.id)) { targetRow = i + 1; break; }
    }
  }
  var id = targetRow !== -1 ? String(data.id) : 'cv_' + Date.now();
  var rowValues = [id, tipe, inst, role, period, desc, ipk, prestasi];
  if (targetRow !== -1) sheet.getRange(targetRow, 1, 1, CV_HEADERS.length).setValues([rowValues]);
  else sheet.appendRow(rowValues);
  return { status: 'success', cv_entries: readCvRows_() };
}

function deleteRowById_(sheet, id) {
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

function adminDeleteCv(token, id) {
  requireAdmin_(token);
  if (!id || !deleteRowById_(getOrCreateCvSheet_(), id)) {
    throw new Error('Data Profil_CV tidak ditemukan untuk dihapus.');
  }
  return { status: 'success', cv_entries: readCvRows_() };
}

function adminSaveWork(token, data) {
  requireAdmin_(token);
  var res = data && data.id ? upsertRow_(data) : insertRow_(data);
  return { status: 'success', data: res };
}

function adminDeleteWork(token, id) {
  requireAdmin_(token);
  if (!id || !deleteRowById_(getOrCreateSheet_(), id)) {
    throw new Error('Data tidak ditemukan untuk dihapus.');
  }
  return { status: 'success', id: id };
}

function adminUploadFile(token, payload) {
  requireAdmin_(token);
  var cfg = getConfig_();
  if (!cfg.driveFolderId || cfg.driveFolderId === 'ISI_ID_FOLDER_GOOGLE_DRIVE_ANDA') {
    throw new Error('DRIVE_FOLDER_ID belum dikonfigurasi pada Script Properties.');
  }
  if (!payload || !payload.base64Data || !payload.fileName) {
    throw new Error('Data berkas tidak lengkap.');
  }
  var safeName = String(payload.fileName).replace(/[^a-zA-Z0-9._-]/g, '_');
  var mimeType = String(payload.mimeType || 'application/octet-stream');
  var allowedTypes = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf',
    'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ];
  if (allowedTypes.indexOf(mimeType) === -1) {
    throw new Error('Tipe berkas tidak diizinkan untuk diunggah.');
  }

  var bytes = Utilities.base64Decode(payload.base64Data);
  var blob = Utilities.newBlob(bytes, mimeType, Date.now() + '_' + safeName);
  var file = DriveApp.getFolderById(cfg.driveFolderId).createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var fileId = file.getId();
  var isImage = mimeType.indexOf('image/') === 0;
  var directUrl = isImage
    ? 'https://lh3.googleusercontent.com/d/' + fileId
    : 'https://drive.google.com/file/d/' + fileId + '/preview';

  return {
    status: 'success',
    data: {
      fileId: fileId,
      fileName: file.getName(),
      fileUrl: directUrl,
      previewUrl: 'https://drive.google.com/file/d/' + fileId + '/preview',
      viewUrl: 'https://drive.google.com/file/d/' + fileId + '/view',
    },
  };
}

function buildWorkRowValues_(id, data, fallbackTanggal) {
  var tanggal = data.tanggal || fallbackTanggal || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return [
    String(id), String(tanggal), String(data.judul || '').trim(), String(data.kategori || '').trim(),
    String(data.deskripsi || ''), String(data.link_file || ''), String(data.link_demo || ''),
    String(data.tipe_media || 'article'), toBool_(data.is_recruiter_pick), toBool_(data.is_private),
  ];
}

function rowToObject_(r) {
  return {
    id: r[0], tanggal: r[1], judul: r[2], kategori: r[3], deskripsi: r[4],
    link_file: r[5], link_demo: r[6], tipe_media: r[7], is_recruiter_pick: r[8], is_private: r[9],
  };
}

function insertRow_(data) {
  if (!data || !data.judul || !data.kategori) throw new Error('Judul dan Kategori wajib diisi.');
  var rowValues = buildWorkRowValues_('work_' + Date.now(), data, null);
  getOrCreateSheet_().appendRow(rowValues);
  return rowToObject_(rowValues);
}

function upsertRow_(data) {
  var sheet = getOrCreateSheet_();
  var values = sheet.getDataRange().getValues();
  var targetRow = -1;
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(data.id)) { targetRow = i + 1; break; }
  }
  if (targetRow === -1) return insertRow_(data);
  var rowValues = buildWorkRowValues_(data.id, data, values[targetRow - 1][1]);
  sheet.getRange(targetRow, 1, 1, HEADERS.length).setValues([rowValues]);
  return rowToObject_(rowValues);
}
