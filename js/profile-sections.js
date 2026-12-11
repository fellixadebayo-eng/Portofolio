import { sanitizeUrl, toDriveDownloadUrl } from './config.js';

export function renderContactWithLinks(el, rawText) {
  el.textContent = '';
  const text = String(rawText || '');
  const tokenRe =
    /(https?:\/\/[^\s|]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|(?:\+?62|0)8[0-9\s-]{7,15})/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      el.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const token = match[0].trim();
    const link = document.createElement('a');
    link.className =
      'text-[#1d4ed8] dark:text-[#60a5fa] underline underline-offset-4 hover:opacity-80 transition-opacity break-all';

    if (/^https?:\/\//i.test(token)) {
      const safeHref = sanitizeUrl(token);
      if (safeHref) {
        link.href = safeHref;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = token;
        el.appendChild(link);
      } else {
        el.appendChild(document.createTextNode(token));
      }
    } else if (token.includes('@')) {
      link.href = `mailto:${token}`;
      link.textContent = token;
      el.appendChild(link);
    } else {
      const digits = token.replace(/[^\d]/g, '');
      const waDigits = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
      link.href = `https://wa.me/${waDigits}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = token;
      el.appendChild(link);
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    el.appendChild(document.createTextNode(text.slice(lastIndex)));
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
    role.className =
      'mt-1 font-editorial text-base sm:text-lg font-semibold text-[#141413] dark:text-[#f4f3ee]';
    role.textContent = item.gelar_posisi;

    const org = document.createElement('p');
    org.className = 'mt-0.5 text-sm font-medium text-[#1d4ed8] dark:text-[#60a5fa]';
    org.textContent = item.institusi_perusahaan;

    row.append(role, org);

    if (item.deskripsi_singkat) {
      const desc = document.createElement('p');
      desc.className = 'mt-2 text-sm leading-relaxed text-justify text-[#57534e] dark:text-[#a8a29e]';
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
  const trainingList = sorted.filter((e) =>
    /pelatihan|sertifikasi|kursus|bootcamp/i.test(e.tipe)
  );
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
