import { signInForAccessTier } from './firebase.js';
import { getVisibilityLabel } from './museum.js';

const LOCK_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path stroke-linecap="round" d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>';

let activeBackdrop = null;

export function closeUnlockModal() {
  if (activeBackdrop) {
    activeBackdrop.remove();
    activeBackdrop = null;
  }
  document.body.style.overflow = '';
}

export function openUnlockModal({ title, visibility, onUnlocked }) {
  closeUnlockModal();

  const tierLabel = getVisibilityLabel(visibility);

  const backdrop = document.createElement('div');
  backdrop.id = 'dg-unlock-modal';
  backdrop.className =
    'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'dg-unlock-title');

  const panel = document.createElement('div');
  panel.className =
    'w-full max-w-sm rounded-2xl border border-[#e5e5e5] dark:border-[#262626] bg-[#ffffff] dark:bg-[#111111] p-6 space-y-5 shadow-2xl';

  const header = document.createElement('div');
  header.className = 'flex items-start justify-between gap-3';

  const headLeft = document.createElement('div');
  headLeft.className = 'space-y-1 min-w-0';

  const kicker = document.createElement('p');
  kicker.className =
    'inline-flex items-center gap-1.5 text-[11px] font-mono-tabular uppercase tracking-wider text-[#737373] dark:text-[#a3a3a3]';
  kicker.innerHTML = LOCK_SVG;
  const kText = document.createElement('span');
  kText.textContent = `Akses ${tierLabel}`;
  kicker.appendChild(kText);

  const h2 = document.createElement('h2');
  h2.id = 'dg-unlock-title';
  h2.className =
    'font-editorial text-xl font-semibold text-[#111111] dark:text-[#f5f5f4] break-words';
  h2.textContent = title || 'Entri Terkunci';

  headLeft.append(kicker, h2);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Tutup dialog password');
  closeBtn.className =
    'w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#737373] hover:text-[#111111] dark:hover:text-[#f5f5f4] shrink-0';
  closeBtn.textContent = '×';
  closeBtn.style.fontSize = '1.25rem';
  closeBtn.onclick = closeUnlockModal;

  header.append(headLeft, closeBtn);

  const desc = document.createElement('p');
  desc.className = 'text-xs leading-relaxed text-[#525252] dark:text-[#a3a3a3]';
  desc.textContent = `Masukkan password untuk membuka akses ${tierLabel} dan melihat isi entri ini.`;

  const form = document.createElement('form');
  form.className = 'space-y-3';

  const input = document.createElement('input');
  input.type = 'password';
  input.required = true;
  input.autocomplete = 'current-password';
  input.placeholder = `Password ${tierLabel}...`;
  input.setAttribute('aria-label', `Password untuk akses ${tierLabel}`);
  input.className =
    'w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#ffffff] dark:bg-[#1a1a1a] border border-[#d4d4d4] dark:border-[#333333] text-[#111111] dark:text-[#f5f5f4] outline-none focus:border-[#111111] dark:focus:border-[#f5f5f4]';

  const errEl = document.createElement('p');
  errEl.className = 'hidden text-xs text-red-600 dark:text-red-400';

  const actions = document.createElement('div');
  actions.className = 'flex items-center justify-end gap-2 pt-1';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className =
    'px-4 py-2 text-xs font-medium rounded-lg border border-[#e5e5e5] dark:border-[#262626] text-[#525252] dark:text-[#a3a3a3] hover:text-[#111111] dark:hover:text-[#f5f5f4]';
  cancelBtn.textContent = 'Batal';
  cancelBtn.onclick = closeUnlockModal;

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className =
    'px-4 py-2 text-xs font-medium rounded-lg bg-[#111111] hover:bg-[#262626] dark:bg-[#f5f5f4] dark:hover:bg-[#e5e5e5] text-[#ffffff] dark:text-[#111111] transition-colors';
  submitBtn.textContent = 'Buka Kunci';

  actions.append(cancelBtn, submitBtn);
  form.append(input, errEl, actions);

  form.onsubmit = async (e) => {
    e.preventDefault();
    errEl.classList.add('hidden');
    errEl.textContent = '';
    const pw = input.value;
    if (!pw) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Memeriksa...';
    try {
      await signInForAccessTier(visibility, pw);
      closeUnlockModal();
      if (typeof onUnlocked === 'function') {
        await onUnlocked(visibility);
      }
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        errEl.textContent = 'Password tidak sesuai untuk akses ini.';
      } else if (code === 'auth/too-many-requests') {
        errEl.textContent = 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
      } else {
        errEl.textContent = err?.message || 'Gagal membuka kunci.';
      }
      errEl.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Buka Kunci';
    }
  };

  panel.append(header, desc, form);
  backdrop.appendChild(panel);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeUnlockModal();
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeUnlockModal();
      document.removeEventListener('keydown', onKeyDown);
    }
  };
  document.addEventListener('keydown', onKeyDown);

  document.body.appendChild(backdrop);
  document.body.style.overflow = 'hidden';
  activeBackdrop = backdrop;
  setTimeout(() => input.focus(), 40);
}
