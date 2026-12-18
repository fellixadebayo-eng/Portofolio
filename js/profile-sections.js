import { sanitizeUrl, toDriveDownloadUrl } from './config.js';

const LOCAL_CV_PDF_PATH = './src/assets/CV_Fellix_2025.pdf';

function appendLinkedLineText(targetEl, text) {
  const tokenRe =
    /(https?:\/\/[^\s|]+|(?:www\.|(?:linkedin|github)\.com\/)[^\s|]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|(?:\+?62|0)8[0-9\s-]{7,15})/gi;
  let lastIndex = 0;
  let match;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      targetEl.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const token = match[0].trim();
    const link = document.createElement('a');
    link.className =
      'text-[#1d4ed8] dark:text-[#60a5fa] underline underline-offset-4 hover:opacity-80 transition-opacity break-all';

    if (/^https?:\/\//i.test(token) || /^(?:www\.|(?:linkedin|github)\.com\/)/i.test(token)) {
      const candidate = /^https?:\/\//i.test(token) ? token : `https://${token}`;
      const safeHref = sanitizeUrl(candidate);
      if (safeHref) {
        link.href = safeHref;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = token;
        targetEl.appendChild(link);
      } else {
        targetEl.appendChild(document.createTextNode(token));
      }
    } else if (token.includes('@')) {
      link.href = `mailto:${token}`;
      link.textContent = token;
      targetEl.appendChild(link);
    } else {
      const digits = token.replace(/[^\d]/g, '');
      const waDigits = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
      link.href = `https://wa.me/${waDigits}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = token;
      targetEl.appendChild(link);
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    targetEl.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
}

export function renderContactWithLinks(el, rawText) {
  el.textContent = '';
  const items = String(rawText || '')
    .split(/\r?\n|\s*\|\s*/)
    .map((line) => line.trim().replace(/^(?:[-•●*])\s+/, '').trim())
    .filter(Boolean);

  if (items.length === 0) return;

  const list = document.createElement('ul');
  list.className = 'list-disc pl-5 space-y-1.5 text-[#57534e] dark:text-[#a8a29e]';

  for (const itemText of items) {
    const li = document.createElement('li');
    appendLinkedLineText(li, itemText);
    list.appendChild(li);
  }

  el.appendChild(list);
}

function renderFormattedLines(parent, rawText, prefixLabel = '') {
  const text = String(rawText || '').trim();
  if (!text) return;

  const lines = text.split(/\r?\n/);
  let currentList = null;
  let prefixApplied = false;

  const flushList = () => {
    if (currentList) {
      parent.appendChild(currentList);
      currentList = null;
    }
  };

  if (prefixLabel) {
    const labelEl = document.createElement('p');
    labelEl.className = 'mt-2 text-xs font-semibold text-[#141413] dark:text-[#f4f3ee]';
    labelEl.textContent = prefixLabel;
    parent.appendChild(labelEl);
    prefixApplied = true;
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    const bulletMatch = line.match(/^(?:[-•●*])\s+(.+)$/);
    if (bulletMatch) {
      if (!currentList) {
        currentList = document.createElement('ul');
        currentList.className =
          'mt-1.5 list-disc pl-5 space-y-1 text-sm leading-relaxed text-justify text-[#57534e] dark:text-[#a8a29e]';
      }
      const li = document.createElement('li');
      li.textContent = bulletMatch[1].trim();
      currentList.appendChild(li);
    } else {
      flushList();
      const p = document.createElement('p');
      p.className = `${prefixApplied ? 'mt-1' : 'mt-2'} text-sm leading-relaxed text-justify whitespace-pre-line text-[#57534e] dark:text-[#a8a29e]`;
      p.textContent = line;
      parent.appendChild(p);
    }
  }
  flushList();
}

function isTrainingEntry(item) {
  return /pelatihan|sertifikasi|course|kursus|bootcamp/i.test(item.tipe || '');
}

function isSkillEntry(item) {
  return /^skills?$/i.test(item.tipe || '');
}

function isOrganizationEntry(item) {
  return /organisasi|kepanitiaan/i.test(item.tipe || '');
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
    if (isSkillEntry(item)) {
      const skillRow = document.createElement('div');
      skillRow.className = 'pb-3 border-b border-[#e5e2dc] dark:border-[#2a2a26] last:border-b-0 last:pb-0';
      const cat = document.createElement('h4');
      cat.className = 'text-sm font-semibold text-[#141413] dark:text-[#f4f3ee]';
      cat.textContent = item.kategori_skill || item.institusi_perusahaan;
      const list = document.createElement('p');
      list.className = 'mt-0.5 text-sm leading-relaxed whitespace-pre-line text-[#57534e] dark:text-[#a8a29e]';
      list.textContent = item.daftar_skill || item.gelar_posisi || item.deskripsi_singkat;
      skillRow.append(cat, list);
      container.appendChild(skillRow);
      continue;
    }

    const row = document.createElement('article');
    row.className = 'pb-5 border-b border-[#e5e2dc] dark:border-[#2a2a26] last:border-b-0 last:pb-0';

    const isEdu = item.tipe === 'Pendidikan';
    const isTrain = isTrainingEntry(item);

    if (isEdu) {
      const school = document.createElement('h4');
      school.className =
        'font-editorial text-base sm:text-lg font-semibold text-[#141413] dark:text-[#f4f3ee]';
      school.textContent = item.sekolah_kampus || item.institusi_perusahaan;
      row.appendChild(school);

      const majorText = item.jurusan || item.gelar_posisi;
      if (majorText) {
        const major = document.createElement('p');
        major.className = 'mt-0.5 text-sm font-medium text-[#1d4ed8] dark:text-[#60a5fa]';
        major.textContent = majorText;
        row.appendChild(major);
      }

      const metaParts = [];
      if (item.ipk && item.ipk !== '-') metaParts.push(`IPK: ${item.ipk}`);
      if (item.periode_tahun) metaParts.push(item.periode_tahun);
      if (metaParts.length > 0) {
        const meta = document.createElement('p');
        meta.className = 'mt-1 text-xs font-mono-tabular text-[#78716c] dark:text-[#a8a29e]';
        meta.textContent = metaParts.join(' · ');
        row.appendChild(meta);
      }

      const achText = item.prestasi || item.deskripsi_singkat;
      if (achText) {
        renderFormattedLines(row, achText, 'Prestasi & Aktivitas:');
      }
    } else if (isTrain) {
      const yearText = item.tahun || item.periode_tahun;
      const metaLabel = [item.tipe, yearText].filter(Boolean).join(' · ');
      if (metaLabel) {
        const meta = document.createElement('p');
        meta.className = 'text-xs font-mono-tabular text-[#78716c] dark:text-[#a8a29e]';
        meta.textContent = metaLabel;
        row.appendChild(meta);
      }

      const orgName = item.perusahaan_penyelenggara || item.institusi_perusahaan;
      const titleText = item.gelar_posisi || orgName;
      const title = document.createElement('h4');
      title.className =
        'mt-1 font-editorial text-base sm:text-lg font-semibold text-[#141413] dark:text-[#f4f3ee]';
      title.textContent = titleText;
      row.appendChild(title);

      if (orgName && orgName !== titleText) {
        const org = document.createElement('p');
        org.className = 'mt-0.5 text-sm font-medium text-[#1d4ed8] dark:text-[#60a5fa]';
        org.textContent = orgName;
        row.appendChild(org);
      }

      if (item.deskripsi_singkat) {
        renderFormattedLines(row, item.deskripsi_singkat);
      }
    } else {
      if (item.periode_tahun) {
        const period = document.createElement('p');
        period.className = 'text-xs font-mono-tabular whitespace-pre-line text-[#78716c] dark:text-[#a8a29e]';
        period.textContent = item.periode_tahun;
        row.appendChild(period);
      }

      const role = document.createElement('h4');
      role.className =
        'mt-1 font-editorial text-base sm:text-lg font-semibold text-[#141413] dark:text-[#f4f3ee]';
      role.textContent = item.gelar_posisi;

      const org = document.createElement('p');
      org.className = 'mt-0.5 text-sm font-medium text-[#1d4ed8] dark:text-[#60a5fa]';
      org.textContent = item.institusi_perusahaan;

      row.append(role, org);

      if (item.deskripsi_singkat) {
        renderFormattedLines(row, item.deskripsi_singkat);
      }
    }

    container.appendChild(row);
  }
}

function sortCvLatestFirst(entries) {
  const score = (item) => {
    const s = String(item.tahun || item.periode_tahun || '').toLowerCase();
    if (/sekarang|present|saat ini|aktif/.test(s)) return 9999;
    const years = s.match(/\d{4}/g);
    return years ? Math.max(...years.map(Number)) : 0;
  };
  return [...(entries || [])].sort((a, b) => score(b) - score(a));
}

let showFullCv = false;

export function renderRecruiterCvSection(cvEntries, cvDriveUrl) {
  const entries = Array.isArray(cvEntries) ? cvEntries : [];
  const eduList = sortCvLatestFirst(entries.filter((e) => e.tipe === 'Pendidikan'));
  const trainingList = sortCvLatestFirst(entries.filter(isTrainingEntry));
  const orgList = sortCvLatestFirst(entries.filter(isOrganizationEntry));
  const skillsList = entries.filter(isSkillEntry);
  const expList = sortCvLatestFirst(
    entries.filter(
      (e) => e.tipe !== 'Pendidikan' && !isTrainingEntry(e) && !isOrganizationEntry(e) && !isSkillEntry(e)
    )
  );

  const visibleExp = showFullCv ? expList : expList.slice(0, 1);
  const visibleOrg = showFullCv ? orgList : orgList.slice(0, 1);
  const visibleEdu = showFullCv ? eduList : eduList.slice(0, 1);
  const visibleTrain = showFullCv ? trainingList : trainingList.slice(0, 2);

  renderCvColumn(
    document.getElementById('cv-experience-list'),
    visibleExp,
    'Belum ada data pengalaman kerja.'
  );
  renderCvColumn(
    document.getElementById('cv-organization-list'),
    visibleOrg,
    'Belum ada data pengalaman organisasi.'
  );
  renderCvColumn(
    document.getElementById('cv-education-list'),
    visibleEdu,
    'Belum ada data pendidikan.'
  );
  renderCvColumn(
    document.getElementById('cv-training-list'),
    visibleTrain,
    'Belum ada data sertifikasi, pelatihan, atau course.'
  );
  renderCvColumn(
    document.getElementById('cv-skills-list'),
    skillsList,
    'Belum ada data skills.'
  );

  const hasMore =
    expList.length > 1 || orgList.length > 1 || eduList.length > 1 || trainingList.length > 2;
  const toggleBtn = document.getElementById('toggle-full-cv-btn');
  if (toggleBtn) {
    if (hasMore) {
      toggleBtn.classList.remove('hidden');
      toggleBtn.textContent = showFullCv ? 'Tampilkan Ringkas' : 'Lihat Selengkapnya';
      toggleBtn.setAttribute('aria-expanded', String(showFullCv));
      toggleBtn.onclick = () => {
        showFullCv = !showFullCv;
        renderRecruiterCvSection(cvEntries, cvDriveUrl);
      };
    } else {
      toggleBtn.classList.add('hidden');
    }
  }

  const safeDownloadUrl = toDriveDownloadUrl(cvDriveUrl || '') || LOCAL_CV_PDF_PATH;
  const headerDownloadBtn = document.getElementById('header-download-cv-btn');
  if (headerDownloadBtn) {
    headerDownloadBtn.href = safeDownloadUrl;
    headerDownloadBtn.setAttribute('target', '_blank');
    headerDownloadBtn.setAttribute('rel', 'noopener noreferrer');
    headerDownloadBtn.onclick = null;
  }
}
