import {
  CONFIG,
  estimateReadingMinutes,
  extractExcerpt,
  formatDateID,
  parseLinkList,
  sanitizeImageUrl,
  sanitizeUrl,
  toDriveDownloadUrl,
} from './config.js';

function isLikelyImageUrl(url) {
  if (!url) return false;
  if (url.startsWith('data:image/')) return true;
  if (url.includes('lh3.googleusercontent.com/d/')) return true;
  return /\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(url) || url.includes('/src/assets/images/');
}

function createMediaFallback(work) {
  const box = document.createElement('div');
  box.className =
    'w-full h-full flex flex-col justify-between p-5 bg-[#f3f1ec] dark:bg-[#1e1e1b] text-[#57534e] dark:text-[#a8a29e]';

  const topRow = document.createElement('div');
  topRow.className = 'flex items-center justify-between text-xs';

  const typeLabel = document.createElement('span');
  typeLabel.className = 'font-mono-tabular';
  typeLabel.textContent = CONFIG.MEDIA_TYPE_LABELS[work.tipe_media] || 'Catatan';

  const iconWrap = document.createElement('span');
  iconWrap.setAttribute('aria-hidden', 'true');
  iconWrap.innerHTML =
    work.tipe_media === 'document'
      ? '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>'
      : '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>';

  topRow.append(typeLabel, iconWrap);

  const centerQuote = document.createElement('p');
  centerQuote.className =
    'font-editorial text-lg leading-snug text-[#141413] dark:text-[#f4f3ee] line-clamp-3';
  centerQuote.textContent = work.judul;

  const bottomMeta = document.createElement('p');
  bottomMeta.className = 'text-xs font-mono-tabular text-[#78716c]';
  bottomMeta.textContent = `${estimateReadingMinutes(work.deskripsi)} menit baca`;

  box.append(topRow, centerQuote, bottomMeta);
  return box;
}

export function renderCategoryNav(container, categories, works, activeCategory = '') {
  if (!container) return;
  container.innerHTML = '';

  const counts = new Map();
  for (const w of works) {
    counts.set(w.kategori, (counts.get(w.kategori) || 0) + 1);
  }

  const isCategoryPage = window.location.pathname.endsWith('category.html');
  if (isCategoryPage) {
    const allLink = document.createElement('a');
    allLink.href = './category.html';
    const isAllActive = !activeCategory;
    allLink.className = `inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
      isAllActive
        ? 'bg-[#141413] text-[#faf9f6] border-[#141413] dark:bg-[#f4f3ee] dark:text-[#141413] dark:border-[#f4f3ee]'
        : 'bg-[#ffffff] dark:bg-[#1e1e1b] text-[#57534e] dark:text-[#a8a29e] border-[#e5e2dc] dark:border-[#2a2a26] hover:text-[#141413] dark:hover:text-[#f4f3ee]'
    }`;
    allLink.textContent = `Semua (${works.length})`;
    container.appendChild(allLink);
  }

  for (const cat of categories) {
    const count = counts.get(cat) || 0;
    const isActive = activeCategory && activeCategory.toLowerCase() === cat.toLowerCase();
    const link = document.createElement('a');
    link.href = `./category.html?cat=${encodeURIComponent(cat)}`;
    link.className = `inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'bg-[#141413] text-[#faf9f6] border-[#141413] dark:bg-[#f4f3ee] dark:text-[#141413] dark:border-[#f4f3ee]'
        : 'bg-[#ffffff] dark:bg-[#1e1e1b] text-[#57534e] dark:text-[#a8a29e] border-[#e5e2dc] dark:border-[#2a2a26] hover:border-[#78716c] hover:text-[#141413] dark:hover:text-[#f4f3ee]'
    }`;

    const nameSpan = document.createElement('span');
    nameSpan.textContent = cat;

    const countSpan = document.createElement('span');
    countSpan.className = 'font-mono-tabular text-[11px] opacity-70';
    countSpan.textContent = String(count);

    link.append(nameSpan, countSpan);
    container.appendChild(link);
  }
}

export function renderStats({ works, categories, source }) {
  const totalEl = document.getElementById('stat-total-works');
  const catEl = document.getElementById('stat-total-categories');
  const pickEl = document.getElementById('stat-recruiter-picks');
  const sourceEl = document.getElementById('stat-data-source');

  if (totalEl) totalEl.textContent = String(works.length);
  if (catEl) catEl.textContent = String(categories.length);
  if (pickEl) {
    pickEl.textContent = String(works.filter((w) => w.is_recruiter_pick).length);
  }
  if (sourceEl) {
    const labelMap = {
      remote: 'Google Sheets',
      cache: 'Cache Lokal & Sheets',
      local: 'Arsip Lokal',
    };
    sourceEl.textContent = labelMap[source] || 'Arsip Lokal';
  }
}

export function renderProfile(profile) {
  if (!profile) return;

  document.querySelectorAll('[data-profile]').forEach((el) => {
    const key = el.getAttribute('data-profile');
    if (!key || !(key in profile)) return;

    if (el.tagName === 'IMG') {
      const safeSrc = sanitizeImageUrl(profile[key]);
      if (safeSrc) {
        el.src = safeSrc;
      }
      if (profile.site_name) {
        el.alt = `Potret profil ${profile.site_name}`;
      }
      return;
    }

    el.textContent = profile[key];
  });

  if (profile.site_name) {
    const path = window.location.pathname;
    if (path.endsWith('showcase.html')) {
      document.title = `Recruiter Showcase — ${profile.site_name}`;
    } else if (!path.endsWith('category.html')) {
      document.title = `${profile.site_name} — Digital Garden & Portfolio`;
    }
  }
}

export function renderWorksGrid(container, works, onOpenDetail) {
  if (!container) return;
  container.innerHTML = '';

  if (!works || works.length === 0) {
    const empty = document.createElement('div');
    empty.className =
      'col-span-full py-16 px-6 text-center rounded-2xl border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#ffffff] dark:bg-[#161614]';
    const title = document.createElement('p');
    title.className = 'font-editorial text-xl text-[#141413] dark:text-[#f4f3ee]';
    title.textContent = 'Belum ada karya yang cocok dengan filter ini.';
    const sub = document.createElement('p');
    sub.className = 'mt-2 text-sm text-[#57534e] dark:text-[#a8a29e]';
    sub.textContent = 'Coba ubah kata kunci pencarian atau pilih kategori lain.';
    empty.append(title, sub);
    container.appendChild(empty);
    return;
  }

  for (const work of works) {
    const card = document.createElement('article');
    card.className =
      'surface-card rounded-2xl overflow-hidden flex flex-col cursor-pointer group';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Buka detail ${work.judul}`);

    const openHandler = () => onOpenDetail(work);
    card.addEventListener('click', openHandler);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openHandler();
      }
    });

    // Media Thumbnail Container (4:3)
    const mediaBox = document.createElement('div');
    mediaBox.className =
      'aspect-[4/3] w-full overflow-hidden border-b border-[#e5e2dc] dark:border-[#2a2a26] bg-[#f3f1ec] dark:bg-[#1e1e1b] relative';

    const links = parseLinkList(work.link_file, true);
    const firstImage = links.find((u) => isLikelyImageUrl(u)) || '';

    if (firstImage) {
      const img = document.createElement('img');
      img.src = sanitizeImageUrl(firstImage);
      img.alt = work.judul;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.className =
        'w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]';
      img.addEventListener('error', () => {
        mediaBox.innerHTML = '';
        mediaBox.appendChild(createMediaFallback(work));
      });
      mediaBox.appendChild(img);
    } else {
      mediaBox.appendChild(createMediaFallback(work));
    }

    // Body Content (Zero-Pill Metadata Discipline)
    const body = document.createElement('div');
    body.className = 'p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4';

    const topContent = document.createElement('div');

    const metaRow = document.createElement('div');
    metaRow.className =
      'flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#78716c] dark:text-[#a8a29e] mb-2.5';

    const catText = document.createElement('span');
    catText.className = 'font-medium text-[#1d4ed8] dark:text-[#60a5fa]';
    catText.textContent = work.kategori;

    const sep1 = document.createElement('span');
    sep1.setAttribute('aria-hidden', 'true');
    sep1.textContent = '·';

    const dateText = document.createElement('time');
    dateText.className = 'font-mono-tabular';
    dateText.dateTime = work.tanggal;
    dateText.textContent = formatDateID(work.tanggal);

    const sep2 = document.createElement('span');
    sep2.setAttribute('aria-hidden', 'true');
    sep2.textContent = '·';

    const typeText = document.createElement('span');
    typeText.textContent = CONFIG.MEDIA_TYPE_LABELS[work.tipe_media] || work.tipe_media;

    metaRow.append(catText, sep1, dateText, sep2, typeText);

    const titleEl = document.createElement('h3');
    titleEl.className =
      'font-editorial text-lg sm:text-xl font-semibold leading-snug text-[#141413] dark:text-[#f4f3ee] group-hover:text-[#1d4ed8] dark:group-hover:text-[#60a5fa] transition-colors';
    titleEl.textContent = work.judul;

    const excerptEl = document.createElement('p');
    excerptEl.className = 'mt-2 text-sm leading-relaxed text-[#57534e] dark:text-[#a8a29e] line-clamp-3';
    excerptEl.textContent = extractExcerpt(work.deskripsi, 130);

    topContent.append(metaRow, titleEl, excerptEl);

    const footerRow = document.createElement('div');
    footerRow.className =
      'pt-3 border-t border-[#e5e2dc] dark:border-[#2a2a26] flex items-center justify-between text-xs';

    const actionHint = document.createElement('span');
    actionHint.className = 'font-medium text-[#141413] dark:text-[#f4f3ee]';
    actionHint.textContent =
      work.tipe_media === 'article' ? 'Baca Catatan Lengkap' : 'Lihat Detail Karya';

    const rightHint = document.createElement('span');
    rightHint.className = 'text-[#78716c] dark:text-[#a8a29e]';
    rightHint.textContent = work.is_recruiter_pick ? 'Pilihan Rekruter' : 'Buka';

    footerRow.append(actionHint, rightHint);
    body.append(topContent, footerRow);
    card.append(mediaBox, body);
    container.appendChild(card);
  }
}

export function renderShowcaseList(container, works, onOpenDetail) {
  if (!container) return;
  container.innerHTML = '';

  if (!works || works.length === 0) {
    const empty = document.createElement('div');
    empty.className =
      'py-16 px-6 text-center rounded-2xl border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#ffffff] dark:bg-[#161614]';
    const title = document.createElement('p');
    title.className = 'font-editorial text-xl text-[#141413] dark:text-[#f4f3ee]';
    title.textContent = 'Belum ada karya yang ditandai sebagai Pilihan Rekruter.';
    const sub = document.createElement('p');
    sub.className = 'mt-2 text-sm text-[#57534e] dark:text-[#a8a29e]';
    sub.textContent = 'Tandai karya unggulan melalui Panel Pengelola agar muncul di halaman ini.';
    empty.append(title, sub);
    container.appendChild(empty);
    return;
  }

  for (const work of works) {
    const row = document.createElement('article');
    row.className =
      'surface-card rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row gap-6 items-stretch';

    // Thumbnail if image exists
    const links = parseLinkList(work.link_file, true);
    const firstImage = links.find((u) => isLikelyImageUrl(u)) || '';

    if (firstImage) {
      const thumbWrap = document.createElement('div');
      thumbWrap.className =
        'md:w-60 shrink-0 aspect-[4/3] md:aspect-auto md:h-44 rounded-xl overflow-hidden border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#f3f1ec] dark:bg-[#1e1e1b]';
      const img = document.createElement('img');
      img.src = sanitizeImageUrl(firstImage);
      img.alt = work.judul;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.className = 'w-full h-full object-cover';
      thumbWrap.appendChild(img);
      row.appendChild(thumbWrap);
    }

    const content = document.createElement('div');
    content.className = 'flex-1 flex flex-col justify-between gap-4';

    const header = document.createElement('div');

    const meta = document.createElement('div');
    meta.className = 'flex flex-wrap items-center gap-2 text-xs text-[#78716c] dark:text-[#a8a29e] mb-2';
    const cat = document.createElement('span');
    cat.className = 'font-medium text-[#1d4ed8] dark:text-[#60a5fa]';
    cat.textContent = work.kategori;
    const sep1 = document.createElement('span');
    sep1.textContent = '·';
    const dt = document.createElement('time');
    dt.className = 'font-mono-tabular';
    dt.textContent = formatDateID(work.tanggal);
    const sep2 = document.createElement('span');
    sep2.textContent = '·';
    const type = document.createElement('span');
    type.textContent = CONFIG.MEDIA_TYPE_LABELS[work.tipe_media] || work.tipe_media;
    meta.append(cat, sep1, dt, sep2, type);

    const title = document.createElement('h2');
    title.className = 'font-editorial text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#f4f3ee]';
    title.textContent = work.judul;

    const desc = document.createElement('p');
    desc.className = 'mt-2 text-sm leading-relaxed text-[#57534e] dark:text-[#a8a29e]';
    desc.textContent = extractExcerpt(work.deskripsi, 210);

    header.append(meta, title, desc);

    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap items-center gap-3 pt-2 no-print';

    const detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className =
      'px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#141413] hover:bg-[#292927] dark:bg-[#f4f3ee] dark:hover:bg-[#e5e2dc] text-[#faf9f6] dark:text-[#141413] transition-colors whitespace-nowrap shrink-0';
    detailBtn.textContent = 'Buka Dokumentasi Lengkap';
    detailBtn.addEventListener('click', () => onOpenDetail(work));
    actions.appendChild(detailBtn);

    const safeDemo = sanitizeUrl(work.link_demo || '');
    if (safeDemo) {
      const demoLink = document.createElement('a');
      demoLink.href = safeDemo;
      demoLink.target = '_blank';
      demoLink.rel = 'noopener noreferrer';
      demoLink.className =
        'px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] hover:border-[#78716c] text-[#141413] dark:text-[#f4f3ee] transition-colors whitespace-nowrap shrink-0';
      demoLink.textContent = 'Tautan Demo / Repositori';
      actions.appendChild(demoLink);
    }

    content.append(header, actions);
    row.appendChild(content);
    container.appendChild(row);
  }
}

function renderCvColumn(container, entries, emptyText) {
  if (!container) return;
  container.innerHTML = '';

  if (!entries || entries.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'text-sm text-[#78716c] dark:text-[#a8a29e]';
    empty.textContent = emptyText;
    container.appendChild(empty);
    return;
  }

  for (const item of entries) {
    const row = document.createElement('article');
    row.className = 'pb-5 border-b border-[#e5e2dc] dark:border-[#2a2a26] last:border-b-0 last:pb-0';

    if (item.periode_tahun) {
      const period = document.createElement('p');
      period.className = 'text-xs font-mono-tabular text-[#78716c] dark:text-[#a8a29e]';
      period.textContent = item.periode_tahun;
      row.appendChild(period);
    }

    const role = document.createElement('h4');
    role.className = 'mt-1 font-editorial text-base sm:text-lg font-semibold text-[#141413] dark:text-[#f4f3ee]';
    role.textContent = item.gelar_posisi;

    const org = document.createElement('p');
    org.className = 'mt-0.5 text-sm font-medium text-[#1d4ed8] dark:text-[#60a5fa]';
    org.textContent = item.institusi_perusahaan;

    row.append(role, org);

    if (item.deskripsi_singkat) {
      const desc = document.createElement('p');
      desc.className = 'mt-2 text-sm leading-relaxed text-[#57534e] dark:text-[#a8a29e]';
      desc.textContent = item.deskripsi_singkat;
      row.appendChild(desc);
    }

    container.appendChild(row);
  }
}

function sortCvLatestFirst(entries) {
  const score = (period) => {
    const s = String(period || '').toLowerCase();
    if (/sekarang|present|saat ini|aktif/.test(s)) return 9999;
    const years = s.match(/\d{4}/g);
    return years ? Math.max(...years.map(Number)) : 0;
  };
  return [...(entries || [])].sort((a, b) => score(b.periode_tahun) - score(a.periode_tahun));
}

export function renderRecruiterCvSection(cvEntries, cvDriveUrl) {
  const sorted = sortCvLatestFirst(cvEntries);
  const expList = sorted.filter((e) => e.tipe === 'Pengalaman Kerja');
  const eduList = sorted.filter((e) => e.tipe === 'Pendidikan').slice(0, 1);

  renderCvColumn(
    document.getElementById('cv-experience-list'),
    expList,
    'Belum ada data pengalaman kerja.'
  );
  renderCvColumn(
    document.getElementById('cv-education-list'),
    eduList,
    'Belum ada data pendidikan terakhir.'
  );

  const downloadBtn = document.getElementById('download-cv-btn');
  const emptyHint = document.getElementById('cv-empty-hint');
  const safeDownloadUrl = toDriveDownloadUrl(cvDriveUrl || '');

  if (downloadBtn && emptyHint) {
    if (safeDownloadUrl) {
      downloadBtn.href = safeDownloadUrl;
      downloadBtn.classList.remove('hidden');
      emptyHint.classList.add('hidden');
    } else {
      downloadBtn.removeAttribute('href');
      downloadBtn.classList.add('hidden');
      emptyHint.classList.remove('hidden');
    }
  }
}

export function renderAboutCvSection(cvEntries) {
  const sorted = sortCvLatestFirst(cvEntries);
  const eduList = sorted.filter((e) => e.tipe === 'Pendidikan');
  const trainingList = sorted.filter((e) => /pelatihan|sertifikasi|kursus|bootcamp/i.test(e.tipe));
  const expList = sorted.filter(
    (e) => e.tipe !== 'Pendidikan' && !/pelatihan|sertifikasi|kursus|bootcamp/i.test(e.tipe)
  );

  renderCvColumn(
    document.getElementById('about-education-list'),
    eduList,
    'Belum ada data riwayat pendidikan.'
  );
  renderCvColumn(
    document.getElementById('about-training-list'),
    trainingList,
    'Belum ada data pelatihan atau sertifikasi.'
  );
  renderCvColumn(
    document.getElementById('about-experience-list'),
    expList,
    'Belum ada data pengalaman kerja atau organisasi.'
  );
}
