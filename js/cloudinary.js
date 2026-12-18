/**
 * KONFIGURASI CLOUDINARY (GRATIS / FREE TIER - TANPA KARTU KREDIT)
 * Ganti nilai placeholder di bawah dengan Cloud Name & Unsigned Upload Preset Anda.
 */
export const CLOUDINARY_CONFIG = {
  cloudName: 'TEMPEL_CLOUD_NAME_ANDA',
  uploadPreset: 'TEMPEL_UNSIGNED_UPLOAD_PRESET',
  folder: 'digital-museum',
};

const CLOUDINARY_FREE_SAFE_BYTES = 9.5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export function isCloudinaryConfigured() {
  const name = String(CLOUDINARY_CONFIG.cloudName || '').trim();
  const preset = String(CLOUDINARY_CONFIG.uploadPreset || '').trim();
  return Boolean(name && preset && !name.startsWith('TEMPEL_') && !preset.startsWith('TEMPEL_'));
}

/**
 * Mengubah URL Google Drive / Googleusercontent menjadi tautan gambar ringan berparameter ukuran (=w1200 atau =w800).
 */
export function toDriveImageUrl(rawUrl, width = 1200) {
  const url = String(rawUrl || '').trim();
  if (!url) return '';

  const patterns = [
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/(?:open|uc|thumbnail)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i,
    /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i,
  ];

  for (const re of patterns) {
    const match = url.match(re);
    if (match && match[1]) {
      const safeWidth = Number(width) > 0 ? Math.round(Number(width)) : 1200;
      return `https://lh3.googleusercontent.com/d/${match[1]}=w${safeWidth}`;
    }
  }

  return '';
}

/**
 * Menambahkan parameter optimasi otomatis (f_auto,q_auto) ke URL Cloudinary agar gambar ringan dan cepat dimuat.
 */
export function optimizeCloudinaryUrl(rawUrl, width = 0) {
  const url = String(rawUrl || '').trim();
  if (!url) return '';

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }

  if (!parsed.hostname.endsWith('res.cloudinary.com')) {
    return url;
  }

  const marker = '/image/upload/';
  const idx = parsed.pathname.indexOf(marker);
  if (idx === -1) return url;

  const prefix = parsed.pathname.slice(0, idx + marker.length);
  const rest = parsed.pathname.slice(idx + marker.length);
  const segments = rest.split('/');
  const firstSeg = segments[0] || '';

  const hasAutoParams = firstSeg.includes('f_auto') && firstSeg.includes('q_auto');
  if (hasAutoParams) {
    return parsed.href;
  }

  const transformParts = ['f_auto', 'q_auto'];
  if (Number(width) > 0) {
    transformParts.push(`w_${Math.round(Number(width))}`, 'c_limit');
  }

  parsed.pathname = `${prefix}${transformParts.join(',')}/${rest}`;
  return parsed.href;
}

/**
 * Helper universal URL gambar:
 * 1. Mendeteksi URL Google Drive -> konversi ke https://lh3.googleusercontent.com/d/ID=w1200 (=w800 untuk thumbnail).
 * 2. Mendeteksi URL Cloudinary -> tambahkan parameter optimasi otomatis f_auto,q_auto.
 */
export function formatMediaUrl(rawUrl, { width = 1200, isThumbnail = false } = {}) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';

  const targetWidth = isThumbnail ? 800 : width;
  const driveImg = toDriveImageUrl(trimmed, targetWidth);
  if (driveImg) return driveImg;

  return optimizeCloudinaryUrl(trimmed, isThumbnail ? 800 : 0);
}

async function prepareImageForCloudinary(file) {
  if (file.size <= CLOUDINARY_FREE_SAFE_BYTES || file.type === 'image/gif') {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 2400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(file);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const outType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          const nextName = file.name.replace(/\.[^.]+$/, '') + (outType === 'image/webp' ? '.webp' : '.jpg');
          resolve(new File([blob], nextName, { type: outType }));
        },
        outType,
        0.88
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

/**
 * Upload file gambar langsung dari browser ke Cloudinary menggunakan Unsigned Upload Preset.
 */
export async function uploadImageToCloudinary(file) {
  if (!file) throw new Error('Pilih file gambar terlebih dahulu.');
  if (!isCloudinaryConfigured()) {
    throw new Error(
      'Cloudinary belum dikonfigurasi. Isi cloudName dan uploadPreset di js/cloudinary.js.'
    );
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Format gambar tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.');
  }

  const readyFile = await prepareImageForCloudinary(file);
  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    CLOUDINARY_CONFIG.cloudName.trim()
  )}/image/upload`;

  const formData = new FormData();
  formData.append('file', readyFile);
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset.trim());
  if (CLOUDINARY_CONFIG.folder) {
    formData.append('folder', CLOUDINARY_CONFIG.folder);
  }

  const res = await fetch(endpoint, { method: 'POST', body: formData });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.secure_url) {
    throw new Error(json?.error?.message || `Gagal mengunggah ke Cloudinary (${res.status}).`);
  }

  return {
    url: optimizeCloudinaryUrl(json.secure_url),
    publicId: json.public_id || '',
    width: json.width || 0,
    height: json.height || 0,
  };
}
