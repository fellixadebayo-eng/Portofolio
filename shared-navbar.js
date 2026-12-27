(function () {
  'use strict';

  var PORTFOLIO_BASE = 'https://fellixadebayo-eng.github.io/Portofolio/';
  var PLAYGROUND_URL = 'https://fellixadebayo-eng.github.io/playground/';
  var SITE_NAME_DEFAULT = 'Fellix Adebayo';
  var THEME_STORAGE_KEY = 'dg_theme';
  var PROFILE_STORAGE_KEY = 'dg_profile_cache_v1';
  var DEFAULT_ROOMS = [
    { id: 'Teknologi', name: 'Teknologi', subtitle: 'Web & In-App' },
    { id: 'Galeri', name: 'Galeri', subtitle: 'Desain & Visual' },
    { id: 'Arsip', name: 'Arsip', subtitle: 'Kepanitiaan & Organisasi' },
  ];

  var SUN_ICON =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364 6.364l-1.414-1.414M7.05 7.05L5.636 5.636m12.728 0l-1.414 1.414M7.05 16.95l-1.414 1.414M12 8a4 4 0 100 8 4 4 0 000-8z" /></svg>';
  var MOON_ICON =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" /></svg>';
  var CHEVRON_ICON =
    '<svg class="dg-sn-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /></svg>';
  var MENU_ICON =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h16M4 17h16" /></svg>';

  var CSS_TEXT = [
    '.dg-sn-header{--dg-sn-bg:rgba(255,255,255,0.92);--dg-sn-bg-solid:#ffffff;--dg-sn-surface:#ffffff;--dg-sn-subtle:#f5f5f5;--dg-sn-text:#111111;--dg-sn-text-secondary:#525252;--dg-sn-text-muted:#737373;--dg-sn-border:#e5e5e5;--dg-sn-accent:#111111;position:sticky;top:0;z-index:40;width:100%;border-bottom:1px solid var(--dg-sn-border);background-color:var(--dg-sn-bg);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:var(--dg-sn-text);font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,sans-serif;line-height:1.5;-webkit-font-smoothing:antialiased;}',
    'html.dark .dg-sn-header{--dg-sn-bg:rgba(10,10,10,0.92);--dg-sn-bg-solid:#0a0a0a;--dg-sn-surface:#141414;--dg-sn-subtle:#1a1a1a;--dg-sn-text:#f5f5f4;--dg-sn-text-secondary:#a3a3a3;--dg-sn-text-muted:#737373;--dg-sn-border:#262626;--dg-sn-accent:#f5f5f4;}',
    '.dg-sn-header,.dg-sn-header *,.dg-sn-header *::before,.dg-sn-header *::after{box-sizing:border-box;}',
    '.dg-sn-container{max-width:1080px;margin:0 auto;padding:0 1rem;height:4rem;display:flex;align-items:center;justify-content:space-between;gap:2rem;}',
    '.dg-sn-container--minimal{max-width:1080px;gap:1rem;}',
    '@media (min-width:640px){.dg-sn-container{padding:0 1.5rem;}}',
    '@media (min-width:1024px){.dg-sn-container{padding:0 2rem;}}',
    '.dg-sn-brand{font-family:"Fraunces",Georgia,serif;font-size:1.125rem;font-weight:600;letter-spacing:-0.025em;color:var(--dg-sn-text);text-decoration:none;white-space:nowrap;flex-shrink:0;}',
    '@media (min-width:640px){.dg-sn-brand{font-size:1.25rem;}}',
    '.dg-sn-right{display:flex;align-items:center;gap:0.75rem;flex-shrink:0;}',
    '@media (min-width:640px){.dg-sn-right{gap:1.25rem;}}',
    '.dg-sn-nav{display:none;align-items:center;gap:1.5rem;font-size:0.875rem;font-weight:500;color:var(--dg-sn-text-secondary);}',
    '@media (min-width:768px){.dg-sn-nav{display:flex;}}',
    '.dg-sn-link,.dg-sn-dropdown-btn{display:inline-flex;align-items:center;gap:0.25rem;background:transparent;border:0;padding:0;margin:0;font:inherit;color:var(--dg-sn-text-secondary);text-decoration:none;white-space:nowrap;flex-shrink:0;cursor:pointer;transition:color 150ms ease;}',
    '.dg-sn-link:hover,.dg-sn-dropdown-btn:hover{color:var(--dg-sn-text);text-decoration:underline;text-underline-offset:4px;}',
    '.dg-sn-link--active,.dg-sn-dropdown-btn--active{color:var(--dg-sn-text);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px;}',
    '.dg-sn-chevron{opacity:0.75;flex-shrink:0;transition:transform 160ms ease;}',
    '.dg-sn-dropdown.is-open .dg-sn-chevron{transform:rotate(180deg);}',
    '.dg-sn-dropdown{position:relative;}',
    '.dg-sn-dropdown-menu{position:absolute;right:0;top:100%;margin-top:0.5rem;width:16.5rem;border-radius:0.75rem;border:1px solid var(--dg-sn-border);background-color:var(--dg-sn-bg-solid);box-shadow:0 12px 28px -8px rgba(0,0,0,0.14),0 4px 10px -4px rgba(0,0,0,0.06);padding:0.5rem 0;z-index:50;}',
    '.dg-sn-dropdown-menu::before{content:"";position:absolute;left:0;right:0;top:-0.625rem;height:0.625rem;}',
    '.dg-sn-dropdown-item{display:flex;flex-direction:column;gap:0.1rem;padding:0.6rem 1.05rem;font-size:0.875rem;color:var(--dg-sn-text);text-decoration:none;transition:background-color 150ms ease,color 150ms ease;}',
    '.dg-sn-dropdown-item:hover{color:var(--dg-sn-text);background-color:var(--dg-sn-subtle);}',
    '.dg-sn-dropdown-item--active{background-color:var(--dg-sn-subtle);}',
    '.dg-sn-dropdown-item--active .dg-sn-item-title{font-weight:700;}',
    '.dg-sn-item-title{font-size:0.875rem;font-weight:600;line-height:1.25;color:var(--dg-sn-text);}',
    '.dg-sn-item-sub{font-size:0.72rem;font-weight:400;line-height:1.25;color:var(--dg-sn-text-muted);}',
    '.dg-sn-dropdown-item--all-active{font-weight:600;color:var(--dg-sn-text);background-color:var(--dg-sn-subtle);}',
    '.dg-sn-dropdown-divider{margin:0.25rem 0;border-top:1px solid var(--dg-sn-border);}',
    '.dg-sn-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:2.25rem;height:2.25rem;padding:0;margin:0;border-radius:0.5rem;border:1px solid var(--dg-sn-border);background-color:var(--dg-sn-surface);color:var(--dg-sn-text-secondary);cursor:pointer;flex-shrink:0;transition:border-color 150ms ease,color 150ms ease;}',
    '.dg-sn-icon-btn:hover{border-color:var(--dg-sn-text-muted);color:var(--dg-sn-text);}',
    '.dg-sn-mobile-btn{display:inline-flex;align-items:center;justify-content:center;width:2.25rem;height:2.25rem;padding:0;margin:0;border-radius:0.5rem;border:1px solid var(--dg-sn-border);background-color:transparent;color:var(--dg-sn-text);cursor:pointer;flex-shrink:0;}',
    '@media (min-width:768px){.dg-sn-mobile-btn{display:none;}}',
    '.dg-sn-mobile-nav{border-top:1px solid var(--dg-sn-border);padding:0.75rem 1rem;background-color:var(--dg-sn-bg-solid);}',
    '@media (min-width:768px){.dg-sn-mobile-nav{display:none !important;}}',
    '.dg-sn-mobile-inner{display:flex;flex-direction:column;gap:0.375rem;font-size:0.875rem;font-weight:500;}',
    '.dg-sn-mobile-link{display:block;padding:0.375rem 0;color:var(--dg-sn-text-secondary);text-decoration:none;}',
    '.dg-sn-mobile-link--active{color:var(--dg-sn-text);font-weight:600;}',
    '.dg-sn-mobile-group{padding:0.375rem 0;}',
    '.dg-sn-mobile-group-label{display:block;font-size:0.75rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--dg-sn-text-muted);}',
    '.dg-sn-mobile-group-label--active{color:var(--dg-sn-text);}',
    '.dg-sn-mobile-sublinks{margin-top:0.25rem;padding-left:0.75rem;border-left:1px solid var(--dg-sn-border);display:flex;flex-direction:column;gap:0.25rem;}',
    '.dg-sn-mobile-sublink{display:block;padding:0.375rem 0;font-size:0.875rem;color:var(--dg-sn-text-secondary);text-decoration:none;}',
    '.dg-sn-mobile-sublink--active{font-weight:600;color:var(--dg-sn-accent);}',
    '.dg-sn-hidden,.dg-sn-header .hidden{display:none !important;}',
    '.dg-sn-header :focus-visible{outline:2px solid var(--dg-sn-accent);outline-offset:2px;}',
    '@media print{.dg-sn-header{display:none !important;}}',
  ].join('\n');

  function ensureFontsAndStyles() {
    if (!document.getElementById('dg-shared-navbar-fonts')) {
      var hasFraunces = document.querySelector('link[href*="Fraunces"]');
      if (!hasFraunces) {
        var fontLink = document.createElement('link');
        fontLink.id = 'dg-shared-navbar-fonts';
        fontLink.rel = 'stylesheet';
        fontLink.href =
          'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
        document.head.appendChild(fontLink);
      }
    }

    if (!document.getElementById('dg-shared-navbar-styles')) {
      var styleEl = document.createElement('style');
      styleEl.id = 'dg-shared-navbar-styles';
      styleEl.textContent = CSS_TEXT;
      document.head.appendChild(styleEl);
    }
  }

  function detectActiveRoute() {
    var path = (window.location.pathname || '').toLowerCase();
    var params = new URLSearchParams(window.location.search || '');
    var activeCategory = (params.get('cat') || '').trim();
    if (path.indexOf('/playground') !== -1) return { page: 'playground', cat: '' };
    if (path.endsWith('category.html')) return { page: 'category', cat: activeCategory };
    if (path.endsWith('perpustakaan.html')) return { page: 'perpustakaan', cat: '' };
    if (path.endsWith('login.html')) return { page: 'login', cat: '' };
    if (path.endsWith('showcase.html')) return { page: 'showcase', cat: '' };
    if (path.endsWith('private.html')) return { page: 'login', cat: '' };
    if (path === '/' || path.endsWith('/portofolio/') || path.endsWith('index.html')) {
      return { page: 'index', cat: '' };
    }
    return { page: 'external', cat: '' };
  }

  function getCachedSiteName() {
    try {
      var raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return SITE_NAME_DEFAULT;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.site_name === 'string' && parsed.site_name.trim()) {
        return parsed.site_name.trim();
      }
    } catch (e) {}
    return SITE_NAME_DEFAULT;
  }

  function initInitialThemeClass() {
    try {
      var saved = localStorage.getItem(THEME_STORAGE_KEY);
      var prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
      } else if (saved === 'light') {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  }

  function syncThemeButton() {
    var dark = document.documentElement.classList.contains('dark');
    var btn = document.getElementById('theme-toggle-btn');
    var icon = document.getElementById('theme-toggle-icon');
    if (btn) {
      btn.setAttribute('aria-label', dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
      btn.title = dark ? 'Mode Terang' : 'Mode Gelap';
    }
    if (icon) {
      icon.innerHTML = dark ? SUN_ICON : MOON_ICON;
    }
  }

  function toggleThemeState() {
    var dark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
    } catch (e) {}
    syncThemeButton();
    try {
      window.dispatchEvent(new CustomEvent('dg:themechange', { detail: { theme: dark ? 'dark' : 'light' } }));
    } catch (e) {}
  }

  function buildLink(href, className, text) {
    var a = document.createElement('a');
    a.href = href;
    a.className = className;
    a.textContent = text;
    return a;
  }

  function buildRoomLink(href, className, name, subtitle) {
    var a = document.createElement('a');
    a.href = href;
    a.className = className;
    var titleEl = document.createElement('span');
    titleEl.className = 'dg-sn-item-title';
    titleEl.textContent = name;
    a.appendChild(titleEl);
    if (subtitle) {
      var subEl = document.createElement('span');
      subEl.className = 'dg-sn-item-sub';
      subEl.textContent = subtitle;
      a.appendChild(subEl);
    }
    return a;
  }

  function renderCategories(_categories, activeCat) {
    var menuEl = document.getElementById('portfolio-dropdown-menu');
    var mobileEl = document.getElementById('mobile-portfolio-links');
    var route = detectActiveRoute();
    var isCategoryPage = route.page === 'category';
    var currentCat = typeof activeCat === 'string' ? activeCat : route.cat;
    var list = DEFAULT_ROOMS;

    if (menuEl) {
      menuEl.innerHTML = '';
      for (var i = 0; i < list.length; i++) {
        var room = list[i];
        var isActive = isCategoryPage && currentCat && currentCat.toLowerCase() === room.id.toLowerCase();
        var item = buildRoomLink(
          PORTFOLIO_BASE + 'category.html?cat=' + encodeURIComponent(room.id),
          'dg-sn-dropdown-item' + (isActive ? ' dg-sn-dropdown-item--active' : ''),
          room.name,
          room.subtitle
        );
        item.setAttribute('role', 'menuitem');
        menuEl.appendChild(item);
      }
    }

    if (mobileEl) {
      mobileEl.innerHTML = '';
      for (var j = 0; j < list.length; j++) {
        var mRoom = list[j];
        var mActive = isCategoryPage && currentCat && currentCat.toLowerCase() === mRoom.id.toLowerCase();
        mobileEl.appendChild(
          buildRoomLink(
            PORTFOLIO_BASE + 'category.html?cat=' + encodeURIComponent(mRoom.id),
            'dg-sn-mobile-sublink' + (mActive ? ' dg-sn-mobile-sublink--active' : ''),
            mRoom.name,
            mRoom.subtitle
          )
        );
      }
    }
  }

  function wireInteractions() {
    var themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn && !themeBtn.dataset.dgThemeBound) {
      themeBtn.dataset.dgThemeBound = '1';
      themeBtn.addEventListener('click', toggleThemeState);
    }

    var wrap = document.getElementById('portfolio-dropdown-wrap');
    var dropBtn = document.getElementById('portfolio-dropdown-btn');
    var dropMenu = document.getElementById('portfolio-dropdown-menu');
    if (wrap && dropBtn && dropMenu && !dropBtn.dataset.dgDropBound) {
      dropBtn.dataset.dgDropBound = '1';
      var closeTimer = null;
      var openMenu = function () {
        clearTimeout(closeTimer);
        dropMenu.classList.remove('dg-sn-hidden');
        wrap.classList.add('is-open');
        dropBtn.setAttribute('aria-expanded', 'true');
      };
      var closeMenu = function () {
        clearTimeout(closeTimer);
        dropMenu.classList.add('dg-sn-hidden');
        wrap.classList.remove('is-open');
        dropBtn.setAttribute('aria-expanded', 'false');
      };
      var scheduleClose = function () {
        clearTimeout(closeTimer);
        closeTimer = setTimeout(closeMenu, 140);
      };
      wrap.addEventListener('mouseenter', openMenu);
      wrap.addEventListener('mouseleave', scheduleClose);
      wrap.addEventListener('focusin', openMenu);
      wrap.addEventListener('focusout', function (e) {
        if (!wrap.contains(e.relatedTarget)) scheduleClose();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeMenu();
      });
    }

    var mobileBtn = document.getElementById('mobile-menu-btn');
    var mobileNav = document.getElementById('mobile-nav');
    if (mobileBtn && mobileNav && !mobileBtn.dataset.dgMobBound) {
      mobileBtn.dataset.dgMobBound = '1';
      mobileBtn.addEventListener('click', function () {
        var isHidden = mobileNav.classList.toggle('dg-sn-hidden');
        mobileBtn.setAttribute('aria-expanded', String(!isHidden));
      });
    }
  }

  function mountNavbar() {
    var target = document.getElementById('shared-navbar');
    if (!target) return;

    ensureFontsAndStyles();
    initInitialThemeClass();

    var route = detectActiveRoute();
    var isMinimal = target.getAttribute('data-variant') === 'minimal';
    var siteName = getCachedSiteName();

    if (isMinimal) {
      target.innerHTML = [
        '<header class="dg-sn-header no-print">',
        '  <div class="dg-sn-container dg-sn-container--minimal">',
        '    <span data-profile="site_name" class="dg-sn-brand"></span>',
        '    <button type="button" id="theme-toggle-btn" aria-label="Aktifkan mode gelap" class="dg-sn-icon-btn">',
        '      <span id="theme-toggle-icon" aria-hidden="true"></span>',
        '    </button>',
        '  </div>',
        '</header>',
      ].join('\n');
      var minBrand = target.querySelector('[data-profile="site_name"]');
      if (minBrand) minBrand.textContent = siteName;
      syncThemeButton();
      wireInteractions();
      return;
    }

    target.innerHTML = [
      '<header class="dg-sn-header no-print">',
      '  <div class="dg-sn-container">',
      '    <a href="' + PORTFOLIO_BASE + 'index.html" data-profile="site_name" class="dg-sn-brand"></a>',
      '    <div class="dg-sn-right">',
      '      <nav aria-label="Navigasi utama" class="dg-sn-nav">',
      '        <a href="' + PORTFOLIO_BASE + 'index.html" class="dg-sn-link' + (route.page === 'index' ? ' dg-sn-link--active' : '') + '">Beranda</a>',
      '        <div id="portfolio-dropdown-wrap" class="dg-sn-dropdown">',
      '          <a href="' + PORTFOLIO_BASE + 'category.html" id="portfolio-dropdown-btn" aria-haspopup="true" aria-expanded="false" class="dg-sn-dropdown-btn' + (route.page === 'category' ? ' dg-sn-dropdown-btn--active' : '') + '">',
      '            <span>Portofolio</span>' + CHEVRON_ICON,
      '          </a>',
      '          <div id="portfolio-dropdown-menu" role="menu" class="dg-sn-dropdown-menu dg-sn-hidden"></div>',
      '        </div>',
      '        <a href="' + PORTFOLIO_BASE + 'perpustakaan.html" class="dg-sn-link' + (route.page === 'perpustakaan' ? ' dg-sn-link--active' : '') + '">Perpustakaan</a>',
      '        <a href="' + PLAYGROUND_URL + '" class="dg-sn-link' + (route.page === 'playground' ? ' dg-sn-link--active' : '') + '">Playground</a>',
      '      </nav>',
      '      <button type="button" id="theme-toggle-btn" aria-label="Aktifkan mode gelap" class="dg-sn-icon-btn">',
      '        <span id="theme-toggle-icon" aria-hidden="true"></span>',
      '      </button>',
      '      <button type="button" id="mobile-menu-btn" aria-label="Buka menu navigasi" aria-expanded="false" class="dg-sn-mobile-btn">',
      '        ' + MENU_ICON,
      '      </button>',
      '    </div>',
      '  </div>',
      '  <nav id="mobile-nav" class="dg-sn-mobile-nav dg-sn-hidden">',
      '    <div class="dg-sn-mobile-inner">',
      '      <a href="' + PORTFOLIO_BASE + 'index.html" class="dg-sn-mobile-link' + (route.page === 'index' ? ' dg-sn-mobile-link--active' : '') + '">Beranda</a>',
      '      <div class="dg-sn-mobile-group">',
      '        <a href="' + PORTFOLIO_BASE + 'category.html" class="dg-sn-mobile-group-label' + (route.page === 'category' ? ' dg-sn-mobile-group-label--active' : '') + '" style="text-decoration:none;">Portofolio</a>',
      '        <div id="mobile-portfolio-links" class="dg-sn-mobile-sublinks"></div>',
      '      </div>',
      '      <a href="' + PORTFOLIO_BASE + 'perpustakaan.html" class="dg-sn-mobile-link' + (route.page === 'perpustakaan' ? ' dg-sn-mobile-link--active' : '') + '">Perpustakaan</a>',
      '      <a href="' + PLAYGROUND_URL + '" class="dg-sn-mobile-link' + (route.page === 'playground' ? ' dg-sn-mobile-link--active' : '') + '">Playground</a>',
      '    </div>',
      '  </nav>',
      '</header>',
    ].join('\n');

    var brandEl = target.querySelector('[data-profile="site_name"]');
    if (brandEl) brandEl.textContent = siteName;

    renderCategories(DEFAULT_ROOMS, route.cat);
    syncThemeButton();
    wireInteractions();
  }

  window.SharedNavbar = {
    mount: mountNavbar,
    setCategories: renderCategories,
    toggleTheme: toggleThemeState,
    syncTheme: syncThemeButton,
    PORTFOLIO_BASE: PORTFOLIO_BASE,
    PLAYGROUND_URL: PLAYGROUND_URL,
  };

  if (document.readyState === 'loading') {
    if (document.getElementById('shared-navbar')) {
      mountNavbar();
    } else {
      document.addEventListener('DOMContentLoaded', mountNavbar);
    }
  } else {
    mountNavbar();
  }
})();
