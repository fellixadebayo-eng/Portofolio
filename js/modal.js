import {
  CONFIG,
  estimateReadingMinutes,
  formatDateID,
  parseLabeledLinks,
  parseLinkList,
  sanitizeImageUrl,
  sanitizeUrl,
  toDrivePreviewUrl,
} from './config.js';

let modalRoot = null;
let lastFocusedEl = null;

function ensureModalRoot() {
  if (modalRoot) return modalRoot;

  modalRoot = document.createElement('div');
  modalRoot.id = 'detail-modal';
  modalRoot.className =
    'modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-xs';
  modalRoot.setAttribute('role', 'dialog');
  modalRoot.setAttribute('aria-modal', 'true');
  modalRoot.setAttribute('aria-labelledby', 'detail-modal-title');

  modalRoot.innerHTML = `
    <div class="modal-panel w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#faf9f6] dark:bg-[#161614] text-[#141413] dark:text-[#f4f3ee] shadow-2xl overflow-hidden">
      <div class="px-6 py-4 border-b border-[#e5e2dc] dark:border-[#2a2a26] flex items-start justify-between gap-4 bg-[#ffffff] dark:bg-[#161614]">
        <div class="min-w-0">
          <div id="detail-modal-meta" class="flex flex-wrap items-center gap-2 text-xs text-[#78716c] dark:text-[#a8a29e]"></div>
          <h2 id="detail-modal-title" class="mt-1 font-editorial text-xl sm:text-2xl font-semibold leading-snug text-[#141413] dark:text-[#f4f3ee]"></h2>
        </div>
        <button
          type="button"
          id="detail-modal-close"
          aria-label="Tutup jendela detail"
          class="w-9 h-9 rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] flex items-center justify-center text-[#57534e] dark:text-[#a8a29e] hover:text-[#141413] dark:hover:text-[#f4f3ee] shrink-0"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div id="detail-modal-body" class="flex-1 overflow-y-auto px-6 py-6 space-y-6"></div>
    </div>
  `;

  document.body.appendChild(modalRoot);

  modalRoot.addEventListener('click', (e) => {
    if (e.target === modalRoot) closeDetailModal();
  });

  const closeBtn = modalRoot.querySelector('#detail-modal-close');
  closeBtn.addEventListener('click', closeDetailModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalRoot.classList.contains('is-open')) {
      closeDetailModal();
    }
  });

  return modalRoot;
}

/**
 * Mengubah teks catatan/Markdown ringan menjadi elemen DOM aman tanpa innerHTML mentah.
 */
function buildSafeProseElement(rawText) {
  const container = document.createElement('div');
  container.className = 'prose-garden';
  const lines = String(rawText || '').replace(/\r\n/g, '\n').split('\n');

  let i = 0;
  let currentList = null;

  const flushList = () => {
    if (currentList) {
      container.appendChild(currentList);
      currentList = null;
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    // Blok kode ```
    if (line.trim().startsWith('```')) {
      flushList();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = codeLines.join('\n');
      pre.appendChild(code);
      container.appendChild(pre);
      i++;
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      i++;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      flushList();
      const h3 = document.createElement('h3');
      h3.textContent = trimmed.slice(4);
      container.appendChild(h3);
    } else if (trimmed.startsWith('## ')) {
      flushList();
      const h2 = document.createElement('h2');
      h2.textContent = trimmed.slice(3);
      container.appendChild(h2);
    } else if (trimmed.startsWith('> ')) {
      flushList();
      const quote = document.createElement('blockquote');
      quote.textContent = trimmed.slice(2);
      container.appendChild(quote);
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!currentList) {
        currentList = document.createElement('ul');
      }
      const li = document.createElement('li');
      li.textContent = trimmed.slice(2);
      currentList.appendChild(li);
    } else {
      flushList();
      const p = document.createElement('p');
      p.textContent = trimmed;
      container.appendChild(p);
    }
    i++;
  }

  flushList();
  return container;
}

function buildGalleryViewer(imageUrls, title) {
  const wrapper = document.createElement('div');
  wrapper.className = 'space-y-3';

  const stage = document.createElement('div');
  stage.className =
    'rounded-xl overflow-hidden border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#f3f1ec] dark:bg-[#0d0d0c] max-h-[460px] flex items-center justify-center';

  const mainImg = document.createElement('img');
  mainImg.src = sanitizeImageUrl(imageUrls[0], { width: 1200 });
  mainImg.alt = title;
  mainImg.setAttribute('referrerpolicy', 'no-referrer');
  mainImg.className = 'w-full max-h-[460px] object-contain';
  stage.appendChild(mainImg);
  wrapper.appendChild(stage);

  if (imageUrls.length > 1) {
    const thumbRow = document.createElement('div');
    thumbRow.className = 'flex items-center gap-2 overflow-x-auto pb-1';
    imageUrls.forEach((url, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `w-20 h-14 rounded-lg overflow-hidden border shrink-0 transition-opacity ${
        idx === 0
          ? 'border-[#1d4ed8] dark:border-[#60a5fa] opacity-100'
          : 'border-[#e5e2dc] dark:border-[#2a2a26] opacity-70 hover:opacity-100'
      }`;
      const thumb = document.createElement('img');
      thumb.src = sanitizeImageUrl(url, { isThumbnail: true });
      thumb.alt = `${title} gambar ${idx + 1}`;
      thumb.setAttribute('referrerpolicy', 'no-referrer');
      thumb.className = 'w-full h-full object-cover';
      btn.appendChild(thumb);

      btn.addEventListener('click', () => {
        mainImg.src = sanitizeImageUrl(url, { width: 1200 });
        Array.from(thumbRow.children).forEach((child, cIdx) => {
          child.classList.toggle('opacity-100', cIdx === idx);
          child.classList.toggle('opacity-70', cIdx !== idx);
          child.classList.toggle('border-[#1d4ed8]', cIdx === idx);
        });
      });

      thumbRow.appendChild(btn);
    });
    wrapper.appendChild(thumbRow);
  }

  return wrapper;
}

export function openDetailModal(work) {
  const root = ensureModalRoot();
  lastFocusedEl = document.activeElement;

  const metaEl = root.querySelector('#detail-modal-meta');
  const titleEl = root.querySelector('#detail-modal-title');
  const bodyEl = root.querySelector('#detail-modal-body');

  metaEl.innerHTML = '';
  const catSpan = document.createElement('span');
  catSpan.className = 'font-medium text-[#1d4ed8] dark:text-[#60a5fa]';
  catSpan.textContent = work.subCategory ? `${work.kategori} / ${work.subCategory}` : work.kategori;

  const dateSpan = document.createElement('span');
  dateSpan.className = 'font-mono-tabular';
  dateSpan.textContent = formatDateID(work.tanggal);

  const typeSpan = document.createElement('span');
  typeSpan.textContent = CONFIG.MEDIA_TYPE_LABELS[work.tipe_media] || work.tipe_media;

  metaEl.append(catSpan, document.createTextNode(' · '), dateSpan, document.createTextNode(' · '), typeSpan);
  if (work.tipe_media === 'article') {
    const readSpan = document.createElement('span');
    readSpan.className = 'font-mono-tabular';
    readSpan.textContent = `${estimateReadingMinutes(work.deskripsi)} menit baca`;
    metaEl.append(document.createTextNode(' · '), readSpan);
  }
  if (work.is_recruiter_pick) {
    const pickSpan = document.createElement('span');
    pickSpan.className = 'font-medium text-[#141413] dark:text-[#f4f3ee]';
    pickSpan.textContent = 'Pilihan Rekruter';
    metaEl.append(document.createTextNode(' · '), pickSpan);
  }

  titleEl.textContent = work.judul;
  bodyEl.innerHTML = '';

  const imageList =
    work.tipe_media === 'document'
      ? []
      : parseLinkList(work.link_file, true).filter(
          (u) =>
            u.startsWith('data:image/') ||
            u.includes('lh3.googleusercontent.com/d/') ||
            u.includes('res.cloudinary.com/') ||
            /\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(u) ||
            u.includes('/src/assets/images/')
        );

  // 1. Visual / Galeri Foto
  if (imageList.length > 0) {
    bodyEl.appendChild(buildGalleryViewer(imageList, work.judul));
  }

  // 2. Pratinjau Dokumen / PDF / Spreadsheet
  if (work.tipe_media === 'document' && work.link_file) {
    const docUrl = sanitizeUrl(work.link_file);
    if (docUrl) {
      const previewUrl = toDrivePreviewUrl(docUrl);
      const docCard = document.createElement('div');
      docCard.className =
        'rounded-xl border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#ffffff] dark:bg-[#1e1e1b] overflow-hidden';

      if (previewUrl.includes('drive.google.com') || previewUrl.includes('docs.google.com')) {
        const frame = document.createElement('iframe');
        frame.src = previewUrl;
        frame.title = `Pratinjau dokumen ${work.judul}`;
        frame.className = 'w-full h-[380px] border-0';
        frame.setAttribute('loading', 'lazy');
        frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');
        docCard.appendChild(frame);
      }

      const bar = document.createElement('div');
      bar.className = 'px-4 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm';
      const note = document.createElement('span');
      note.className = 'text-[#57534e] dark:text-[#a8a29e] truncate';
      note.textContent = docUrl;

      const openLink = document.createElement('a');
      openLink.href = docUrl;
      openLink.target = '_blank';
      openLink.rel = 'noopener noreferrer';
      openLink.className =
        'px-3.5 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-medium whitespace-nowrap shrink-0';
      openLink.textContent = 'Buka Dokumen';

      bar.append(note, openLink);
      docCard.appendChild(bar);
      bodyEl.appendChild(docCard);
    }
  }

  // 3. Tautan Demo Aplikasi / Repositori / Media Sosial
  const externalLinks = parseLabeledLinks(work.link_demo || '');
  if (externalLinks.length === 0 && work.tipe_media === 'app_demo' && imageList.length === 0) {
    const fallbackUrl = sanitizeUrl(work.link_file || '');
    if (fallbackUrl) externalLinks.push({ label: 'Tautan Aplikasi / Demo', url: fallbackUrl });
  }
  if (externalLinks.length > 0) {
    const linksWrap = document.createElement('div');
    linksWrap.className = 'space-y-2.5';
    for (const item of externalLinks) {
      const actionBar = document.createElement('div');
      actionBar.className =
        'p-4 rounded-xl border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#ffffff] dark:bg-[#1e1e1b] flex flex-col sm:flex-row sm:items-center justify-between gap-3';

      const urlInfo = document.createElement('div');
      urlInfo.className = 'min-w-0';
      const label = document.createElement('p');
      label.className = 'text-xs font-medium text-[#78716c] dark:text-[#a8a29e]';
      label.textContent = item.label;
      const urlText = document.createElement('p');
      urlText.className = 'text-sm font-mono-tabular text-[#141413] dark:text-[#f4f3ee] truncate';
      urlText.textContent = item.url;
      urlInfo.append(label, urlText);

      const btn = document.createElement('a');
      btn.href = item.url;
      btn.target = '_blank';
      btn.rel = 'noopener noreferrer';
      btn.className =
        'inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white whitespace-nowrap shrink-0';
      btn.textContent = `Buka ${item.label}`;

      actionBar.append(urlInfo, btn);
      linksWrap.appendChild(actionBar);
    }
    bodyEl.appendChild(linksWrap);
  }

  // 4. Konten / Tulisan / Catatan Proyek
  if (work.deskripsi) {
    bodyEl.appendChild(buildSafeProseElement(work.deskripsi));
  }

  root.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  root.querySelector('#detail-modal-close').focus();
}

export function closeDetailModal() {
  if (!modalRoot) return;
  modalRoot.classList.remove('is-open');
  document.body.style.overflow = '';
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }
}
