import { parseLabeledLinks, parseLinkList, sanitizeImageUrl } from './config.js';
import { getVisibilityLabel } from './museum.js';

const LINK_PRESETS = ['Repositori', 'Instagram', 'Website / Demo', 'YouTube', 'LinkedIn', 'Figma'];
const $ = (id) => document.getElementById(id);

export function addLinkRow(labelVal = 'Repositori', urlVal = '') {
  const wrap = $('w-links-wrap');
  if (!wrap) return;
  const row = document.createElement('div');
  row.className = 'flex flex-col sm:flex-row gap-2 items-stretch sm:items-center';

  const sel = document.createElement('select');
  sel.className =
    'px-2.5 py-2 text-xs rounded-lg bg-[#ffffff] dark:bg-[#1e1e1b] border border-[#e5e2dc] dark:border-[#2a2a26] sm:w-36';
  const list = LINK_PRESETS.includes(labelVal) ? LINK_PRESETS : [...LINK_PRESETS, labelVal];
  for (const optLabel of list) {
    const o = document.createElement('option');
    o.value = optLabel;
    o.textContent = optLabel;
    sel.appendChild(o);
  }
  sel.value = labelVal || 'Repositori';

  const inp = document.createElement('input');
  inp.type = 'url';
  inp.placeholder = 'https://...';
  inp.value = urlVal || '';
  inp.className =
    'flex-1 px-2.5 py-2 text-xs rounded-lg bg-[#ffffff] dark:bg-[#1e1e1b] border border-[#e5e2dc] dark:border-[#2a2a26]';

  const rm = document.createElement('button');
  rm.type = 'button';
  rm.textContent = 'Hapus';
  rm.className =
    'px-2.5 py-2 text-xs rounded-lg border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400';
  rm.onclick = () => row.remove();

  row.append(sel, inp, rm);
  wrap.appendChild(row);
}

export function setWorkLinks(raw) {
  const wrap = $('w-links-wrap');
  if (!wrap) return;
  wrap.innerHTML = '';
  const items = parseLabeledLinks(raw || '');
  if (items.length) {
    for (const item of items) addLinkRow(item.label, item.url);
  } else {
    addLinkRow('Repositori', '');
  }
}

export function readWorkLinks() {
  const wrap = $('w-links-wrap');
  if (!wrap) return '';
  return Array.from(wrap.children)
    .map((row) => {
      const sel = row.querySelector('select');
      const inp = row.querySelector('input');
      const url = inp ? inp.value.trim() : '';
      return url ? `${sel.value} | ${url}` : '';
    })
    .filter(Boolean)
    .join('\n');
}

export function renderWorkImagePreview() {
  const preview = $('w-image-preview');
  const raw = $('w-link-file')?.value || '';
  if (!preview) return;
  preview.innerHTML = '';
  for (const url of parseLinkList(raw, true)) {
    const thumbSrc = sanitizeImageUrl(url, { isThumbnail: true });
    if (!thumbSrc) continue;
    const img = document.createElement('img');
    img.src = thumbSrc;
    img.alt = 'Pratinjau gambar karya';
    img.setAttribute('referrerpolicy', 'no-referrer');
    img.className = 'w-16 h-12 object-cover rounded border border-[#e5e2dc] dark:border-[#2a2a26]';
    preview.appendChild(img);
  }
}

export function updateCvFormLabels() {
  const t = $('cv-tipe')?.value || 'Pengalaman Kerja';
  const isEdu = t === 'Pendidikan';
  const isSkill = t === 'Skills';
  const isTrain = /Sertifikasi|Pelatihan|Course/i.test(t);

  $('lbl-cv-inst').textContent = isEdu
    ? 'Nama Sekolah / Kampus *'
    : isSkill
      ? 'Kategori Skill *'
      : isTrain
        ? 'Penyelenggara / Platform *'
        : 'Perusahaan / Organisasi & Lokasi *';
  $('lbl-cv-role').textContent = isEdu
    ? 'Jurusan / Program Studi *'
    : isSkill
      ? 'Daftar Skill *'
      : isTrain
        ? 'Judul Sertifikat / Pelatihan'
        : 'Posisi / Jabatan *';
  $('wrap-cv-period')?.classList.toggle('hidden', isSkill);
  $('wrap-cv-edu')?.classList.toggle('hidden', !isEdu);
  $('wrap-cv-desc')?.classList.toggle('hidden', isEdu || isSkill);
  if ($('lbl-cv-desc')) {
    $('lbl-cv-desc').textContent = isTrain
      ? 'Ringkasan Materi (opsional)'
      : 'Deskripsi / Poin Pekerjaan (bisa Enter & - )';
  }
}

function attachArmedDelete(btn, onConfirm) {
  btn.onclick = async () => {
    if (btn.dataset.armed !== '1') {
      btn.dataset.armed = '1';
      btn.textContent = 'Yakin?';
      setTimeout(() => {
        btn.dataset.armed = '';
        btn.textContent = 'Hapus';
      }, 3000);
      return;
    }
    await onConfirm();
  };
}

export function renderAdminWorksList(works, onDeleteWork) {
  $('works-count').textContent = String(works.length);
  const workList = $('work-list');
  workList.innerHTML = '';

  for (const w of works) {
    const row = document.createElement('div');
    row.className =
      'p-3 rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#ffffff] dark:bg-[#1e1e1b] flex justify-between items-start gap-3';

    const info = document.createElement('div');
    info.className = 'min-w-0 flex-1';
    const badges = [w.kategori];
    if (w.subCategory) badges.push(w.subCategory);
    badges.push(w.tanggal);
    if (w.is_recruiter_pick) badges.push('Pilihan Rekruter');
    const vis = w.visibility || (w.is_private ? 'password' : 'public');
    if (vis !== 'public') badges.push(getVisibilityLabel(vis).toUpperCase());

    const titleEl = document.createElement('p');
    titleEl.className = 'text-sm font-semibold truncate';
    titleEl.textContent = w.judul;

    const metaEl = document.createElement('p');
    metaEl.className = 'text-xs text-[#78716c] dark:text-[#a8a29e]';
    metaEl.textContent = badges.join(' · ');

    info.append(titleEl, metaEl);

    const btns = document.createElement('div');
    btns.className = 'flex gap-1.5 shrink-0';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = 'Edit';
    editBtn.className = 'px-2.5 py-1 text-xs rounded border border-[#e5e2dc] dark:border-[#2a2a26]';
    editBtn.onclick = () => {
      $('w-id').value = w.id;
      $('w-judul').value = w.judul;
      $('w-tanggal').value = w.tanggal;
      $('w-media').value = w.tipe_media;
      $('w-kategori').value = w.kategori;
      if ($('w-subcategory')) $('w-subcategory').value = w.subCategory || '';
      $('w-deskripsi').value = w.deskripsi;
      $('w-link-file').value = w.link_file;
      setWorkLinks(w.link_demo);
      $('w-pick').checked = Boolean(w.is_recruiter_pick);
      const visSel = $('w-visibility');
      if (visSel) visSel.value = w.visibility || (w.is_private ? 'password' : 'public');
      renderWorkImagePreview();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = 'Hapus';
    delBtn.className =
      'px-2.5 py-1 text-xs rounded border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400';
    attachArmedDelete(delBtn, () => onDeleteWork(w.id));

    btns.append(editBtn, delBtn);
    row.append(info, btns);
    workList.appendChild(row);
  }
}

export function renderAdminCvList(cvListData, onDeleteCv) {
  $('cv-count').textContent = String(cvListData.length);
  const cvList = $('cv-list');
  cvList.innerHTML = '';

  for (const c of cvListData) {
    const row = document.createElement('div');
    row.className =
      'p-3 rounded-lg border border-[#e5e2dc] dark:border-[#2a2a26] bg-[#ffffff] dark:bg-[#1e1e1b] flex justify-between items-start gap-3';

    const info = document.createElement('div');
    info.className = 'min-w-0 flex-1';
    const titleEl = document.createElement('p');
    titleEl.className = 'text-sm font-semibold';
    titleEl.textContent = `${c.gelar_posisi || c.institusi_perusahaan} (${c.tipe})`;
    const subEl = document.createElement('p');
    subEl.className = 'text-xs text-[#78716c] dark:text-[#a8a29e]';
    subEl.textContent = `${c.institusi_perusahaan} · ${c.periode_tahun || '-'}`;
    info.append(titleEl, subEl);

    const btns = document.createElement('div');
    btns.className = 'flex gap-1.5 shrink-0';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = 'Edit';
    editBtn.className = 'px-2.5 py-1 text-xs rounded border border-[#e5e2dc] dark:border-[#2a2a26]';
    editBtn.onclick = () => {
      $('cv-id').value = c.id;
      $('cv-tipe').value = c.tipe;
      updateCvFormLabels();
      $('cv-inst').value = c.institusi_perusahaan;
      $('cv-role').value = c.gelar_posisi;
      $('cv-period').value = c.periode_tahun;
      $('cv-ipk').value = c.ipk || '';
      $('cv-prestasi').value = c.prestasi || '';
      $('cv-desc').value = c.deskripsi_singkat || '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = 'Hapus';
    delBtn.className =
      'px-2.5 py-1 text-xs rounded border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400';
    attachArmedDelete(delBtn, () => onDeleteCv(c.id));

    btns.append(editBtn, delBtn);
    row.append(info, btns);
    cvList.appendChild(row);
  }
}
