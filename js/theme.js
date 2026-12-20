import { CONFIG } from './config.js';

const SUN_ICON = `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364 6.364l-1.414-1.414M7.05 7.05L5.636 5.636m12.728 0l-1.414 1.414M7.05 16.95l-1.414 1.414M12 8a4 4 0 100 8 4 4 0 000-8z" /></svg>`;
const MOON_ICON = `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" /></svg>`;

export function isDarkMode() {
  return document.documentElement.classList.contains('dark');
}

export function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  try {
    localStorage.setItem(CONFIG.CACHE_KEYS.THEME, dark ? 'dark' : 'light');
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi browser
  }
  syncThemeToggleUI();
}

export function toggleTheme() {
  applyTheme(isDarkMode() ? 'light' : 'dark');
}

export function syncThemeToggleUI() {
  const dark = isDarkMode();
  const btn = document.getElementById('theme-toggle-btn');
  const iconEl = document.getElementById('theme-toggle-icon');
  const labelEl = document.getElementById('theme-toggle-label');
  const nextLabel = dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap';
  if (btn) {
    btn.setAttribute('aria-label', nextLabel);
    btn.title = dark ? 'Mode Terang' : 'Mode Gelap';
  }
  if (iconEl) {
    iconEl.innerHTML = dark ? SUN_ICON : MOON_ICON;
  }
  if (labelEl) {
    labelEl.textContent = dark ? 'Mode Terang' : 'Mode Gelap';
  }
}

export function initThemeToggle() {
  syncThemeToggleUI();
  const btn = document.getElementById('theme-toggle-btn');
  if (btn && btn.dataset.dgThemeBound !== '1') {
    btn.dataset.dgThemeBound = '1';
    btn.addEventListener('click', toggleTheme);
  }
}

