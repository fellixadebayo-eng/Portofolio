import {
  CONFIG,
  extractExcerpt,
  formatDateID,
  parseLabeledLinks,
  parseLinkList,
  sanitizeImageUrl,
} from './config.js';
import {
  renderContactWithLinks,
  renderRecruiterCvSection,
} from './profile-sections.js';
import { getVisibilityLabel, MUSEUM_ROOMS, resolveMuseumRoom } from './museum.js';

const LOCK_CARD_SVG =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path stroke-linecap="round" d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>';

export { renderRecruiterCvSection };

export function renderCategoryNav(container, _categories, works, activeCategory = '') {
  if (!container) return;
  container.innerHTML = '';

  const isCategoryPage = window.location.pathname.endsWith('category.html');
  const activeRoomId = activeCategory ? resolveMuseumRoom(activeCategory) : '';

  if (isCategoryPage) {
    const allLink = document.createElement('a');
    allLink.href = './category.html';
    const isAllActive = !activeCategory;
    allLink.className = `dg-cat-link ${isAllActive ? 'is-active' : ''}`;
    allLink.textContent = 'Semua Ruangan';
    container.appendChild(allLink);

    for (const room of MUSEUM_ROOMS) {
      const isActive = Boolean(activeRoomId && activeRoomId === room.id);
      const link = document.createElement('a');
      link.href = `./category.html?cat=${encodeURIComponent(room.id)}`;
      link.className = `dg-cat-link dg-cat-link--room ${isActive ? 'is-active' : ''}`;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'dg-cat-room-name';
      nameSpan.textContent = room.name;

      const subSpan = document.createElement('span');
      subSpan.className = 'dg-cat-room-sub';
      subSpan.textContent = room.subtitle;

      link.append(nameSpan, subSpan);
      container.appendChild(link);
    }
    return;
  }

  for (const room of MUSEUM_ROOMS) {
    const count = (works || []).filter((w) => w.kategori === room.id).length;
    const link = document.createElement('a');
    link.href = `./category.html?cat=${encodeURIComponent(room.id)}`;
    link.className = 'dg-room-card group';

    const titleEl = document.createElement('span');
    titleEl.className = 'dg-room-card-title';
    titleEl.textContent = room.name;

    const subEl = document.createElement('span');
    subEl.className = 'dg-room-card-sub';
    subEl.textContent = room.subtitle;

    const metaEl = document.createElement('span');
    metaEl.className = 'dg-room-card-meta';
    metaEl.textContent = count > 0 ? `${count} karya` : 'Lihat ruangan';

    link.append(titleEl, subEl, metaEl);
    container.appendChild(link);
  }
}

export function renderPortfolioDropdown(categories, activeCategory = '') {
  if (typeof window !== 'undefined' && window.SharedNavbar && typeof window.SharedNavbar.setCategories === 'function') {
    window.SharedNavbar.setCategories(categories, activeCategory);
    return;
  }

  const menuEl = document.getElementById('portfolio-dropdown-menu');
  const mobileEl = document.getElementById('mobile-portfolio-links');
  const isCategoryPage = window.location.pathname.endsWith('category.html');
  const list = Array.isArray(categories) && categories.length ? categories : CONFIG.DEFAULT_CATEGORIES;
  const portfolioBase = 'https://fellixadebayo-eng.github.io/Portofolio/';

  if (menuEl) {
    menuEl.innerHTML = '';
    for (const cat of list) {
      const a = document.createElement('a');
      a.href = `${portfolioBase}category.html?cat=${encodeURIComponent(cat)}`;
      a.setAttribute('role', 'menuitem');
      const isActive =
        isCategoryPage && activeCategory && activeCategory.toLowerCase() === cat.toLowerCase();
      a.className = `block px-4 py-2 text-sm transition-colors ${
        isActive
          ? 'font-semibold text-[#1d4ed8] dark:text-[#60a5fa] bg-[#f3f1ec] dark:bg-[#1e1e1b]'
          : 'text-[#57534e] dark:text-[#a8a29e] hover:text-[#141413] dark:hover:text-[#f4f3ee] hover:bg-[#f3f1ec]/70 dark:hover:bg-[#1e1e1b]/70'
      }`;
      a.textContent = cat;
      menuEl.appendChild(a);
    }
  }

  if (mobileEl) {
    mobileEl.innerHTML = '';
    for (const cat of list) {
      const a = document.createElement('a');
      a.href = `${portfolioBase}category.html?cat=${encodeURIComponent(cat)}`;
      const isActive =
        isCategoryPage && activeCategory && activeCategory.toLowerCase() === cat.toLowerCase();
      a.className = `py-1.5 text-sm ${
        isActive
          ? 'font-semibold text-[#1d4ed8] dark:text-[#60a5fa]'
          : 'text-[#57534e] dark:text-[#a8a29e]'
      }`;
      a.textContent = cat;
      mobileEl.appendChild(a);
    }
  }
}

export function wirePortfolioDropdown() {
  const wrap = document.getElementById('portfolio-dropdown-wrap');
  const btn = document.getElementById('portfolio-dropdown-btn');
  const menu = document.getElementById('portfolio-dropdown-menu');
  if (!wrap || !btn || !menu || btn.dataset.dgDropBound === '1') return;
  btn.dataset.dgDropBound = '1';

  const closeMenu = () => {
    menu.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = menu.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', String(!isHidden));
  });

  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) closeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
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
      remote: 'Cloud Firestore',
      cache: 'Cache Lokal & Firestore',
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
      const safeSrc = sanitizeImageUrl(profile[key], { isThumbnail: true });
      if (safeSrc) {
        el.src = safeSrc;
      }
      if (profile.site_name) {
        el.alt = `Potret profil ${profile.site_name}`;
      }
      return;
    }

    if (key === 'about_card_2_desc') {
      renderContactWithLinks(el, profile[key]);
      return;
    }

    el.textContent = profile[key];
  });

  if (profile.site_name) {
    const path = window.location.pathname;
    if (path.endsWith('showcase.html')) {
      document.title = `Summary — ${profile.site_name}`;
    } else if (!path.endsWith('category.html')) {
      document.title = `${profile.site_name} — Digital Museum & Portfolio`;
    }
  }
}

function buildWorkMetaRow(work) {
  const metaRow = document.createElement('div');
  metaRow.className =
    'flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#78716c] dark:text-[#a8a29e]';

  const catText = document.createElement('span');
  catText.className = 'dg-work-meta-cat font-medium text-[#1d4ed8] dark:text-[#60a5fa]';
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

  if (work.is_recruiter_pick) {
    const sep3 = document.createElement('span');
    sep3.setAttribute('aria-hidden', 'true');
    sep3.textContent = '·';
    const pickText = document.createElement('span');
    pickText.className = 'font-medium text-[#141413] dark:text-[#f4f3ee]';
    pickText.textContent = 'Pilihan Rekruter';
    metaRow.append(sep3, pickText);
  }

  return metaRow;
}

function appendExternalLinkButtons(container, rawLinks, stopPropagation = false) {
  const links = parseLabeledLinks(rawLinks);
  for (const item of links) {
    const linkEl = document.createElement('a');
    linkEl.href = item.url;
    linkEl.target = '_blank';
    linkEl.rel = 'noopener noreferrer';
    linkEl.className =
      'dg-ext-link px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] hover:border-[#78716c] text-[#141413] dark:text-[#f4f3ee] transition-colors whitespace-nowrap shrink-0';
    linkEl.textContent = item.label;
    if (stopPropagation) {
      linkEl.addEventListener('click', (e) => e.stopPropagation());
    }
    container.appendChild(linkEl);
  }
}

function extractWorkThumbnail(work) {
  if (!work || work.tipe_media === 'document' || !work.link_file) return '';
  const candidates = parseLinkList(work.link_file, true).filter(
    (u) =>
      u.startsWith('data:image/') ||
      u.includes('lh3.googleusercontent.com/d/') ||
      u.includes('res.cloudinary.com/') ||
      /\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(u) ||
      u.includes('/src/assets/images/')
  );
  if (candidates.length === 0) return '';
  return sanitizeImageUrl(candidates[0], { isThumbnail: true, width: 520 });
}

function buildWorkThumbnailEl(work) {
  const thumbUrl = extractWorkThumbnail(work);
  if (!thumbUrl) return null;

  const wrap = document.createElement('div');
  wrap.className = 'dg-work-thumb-wrap';

  const img = document.createElement('img');
  img.src = thumbUrl;
  img.alt = work.judul || 'Foto karya';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.setAttribute('referrerpolicy', 'no-referrer');
  img.className = 'dg-work-thumb';
  img.addEventListener('error', () => {
    wrap.remove();
  });

  wrap.appendChild(img);
  return wrap;
}

function buildMinimalDarkPlaceholder(roomName) {
  const placeholder = document.createElement('div');
  placeholder.className = 'dg-museum-placeholder';
  const label = document.createElement('span');
  label.className = 'dg-museum-placeholder-label';
  label.textContent = roomName || 'Museum';
  placeholder.appendChild(label);
  return placeholder;
}

function buildMuseumCardMedia(work) {
  const wrap = document.createElement('div');
  wrap.className = 'dg-museum-thumb-wrap';

  if (work.isLockedStub) {
    const placeholder = document.createElement('div');
    placeholder.className = 'dg-museum-placeholder flex-col gap-2';
    const iconWrap = document.createElement('span');
    iconWrap.className = 'dg-museum-placeholder-label';
    iconWrap.innerHTML = LOCK_CARD_SVG;
    const label = document.createElement('span');
    label.className = 'dg-museum-placeholder-label';
    label.textContent = getVisibilityLabel(work.visibility);
    placeholder.append(iconWrap, label);
    wrap.appendChild(placeholder);
    return wrap;
  }

  const thumbUrl = extractWorkThumbnail(work);
  if (!thumbUrl) {
    wrap.appendChild(buildMinimalDarkPlaceholder(work.kategori));
    return wrap;
  }

  const img = document.createElement('img');
  img.src = thumbUrl;
  img.alt = work.judul || 'Foto karya';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.setAttribute('referrerpolicy', 'no-referrer');
  img.className = 'dg-museum-thumb';
  img.addEventListener('error', () => {
    wrap.innerHTML = '';
    wrap.appendChild(buildMinimalDarkPlaceholder(work.kategori));
  });

  wrap.appendChild(img);
  return wrap;
}

export function renderWorksGrid(container, works, onOpenDetail) {
  if (!container) return;
  container.innerHTML = '';

  if (!works || works.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'col-span-full py-16 px-6 text-center';
    const title = document.createElement('p');
    title.className = 'font-editorial text-xl text-[#111111] dark:text-[#f5f5f4]';
    title.textContent = 'Belum ada karya di ruangan ini.';
    const sub = document.createElement('p');
    sub.className = 'mt-2 text-sm text-[#525252] dark:text-[#a3a3a3]';
    sub.textContent = 'Coba pilih ruangan lain atau periksa kembali nanti.';
    empty.append(title, sub);
    container.appendChild(empty);
    return;
  }

  for (const work of works) {
    const card = document.createElement('article');
    card.className = 'dg-museum-card group';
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

    const media = buildMuseumCardMedia(work);

    const body = document.createElement('div');
    body.className = 'dg-museum-card-body';

    const meta = document.createElement('div');
    meta.className = 'dg-museum-card-meta';
    const roomSpan = document.createElement('span');
    roomSpan.textContent = work.kategori;
    const sep = document.createElement('span');
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '·';
    const dateEl = document.createElement('time');
    dateEl.className = 'font-mono-tabular';
    dateEl.dateTime = work.tanggal;
    dateEl.textContent = formatDateID(work.tanggal);
    meta.append(roomSpan, sep, dateEl);

    const titleEl = document.createElement('h3');
    titleEl.className = 'dg-museum-card-title';
    titleEl.textContent = work.judul;

    body.append(meta, titleEl);
    card.append(media, body);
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
      'dg-work-row surface-card rounded-xl px-5 py-4 sm:px-6 sm:py-5 cursor-pointer group';
    row.tabIndex = 0;
    row.setAttribute('role', 'button');
    row.setAttribute('aria-label', `Buka dokumentasi ${work.judul}`);

    const openHandler = () => onOpenDetail(work);
    row.addEventListener('click', openHandler);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openHandler();
      }
    });

    const header = document.createElement('div');
    header.className = 'min-w-0 flex-1';

    const meta = buildWorkMetaRow(work);

    const title = document.createElement('h3');
    title.className = 'mt-1.5 font-editorial text-lg sm:text-xl font-semibold text-[#141413] dark:text-[#f4f3ee]';
    title.textContent = work.judul;

    const desc = document.createElement('p');
    desc.className = 'dg-work-excerpt mt-1.5 text-sm leading-relaxed text-justify whitespace-pre-line text-[#57534e] dark:text-[#a8a29e] line-clamp-2';
    desc.textContent = extractExcerpt(work.deskripsi, 210);

    const actions = document.createElement('div');
    actions.className = 'dg-work-actions shrink-0 flex flex-wrap items-center gap-2 no-print';

    appendExternalLinkButtons(actions, work.link_demo, true);

    const detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className =
      'dg-work-detail-btn px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#141413] hover:bg-[#292927] dark:bg-[#f4f3ee] dark:hover:bg-[#e5e2dc] text-[#faf9f6] dark:text-[#141413] transition-colors whitespace-nowrap shrink-0';
    detailBtn.textContent = 'Buka Dokumentasi';
    detailBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openHandler();
    });
    actions.appendChild(detailBtn);

    header.append(meta, title, desc, actions);
    row.appendChild(header);

    const thumbEl = buildWorkThumbnailEl(work);
    if (thumbEl) row.appendChild(thumbEl);

    container.appendChild(row);
  }
}
