/* theme.js - kolor tla (site-background) i wyglad headera (.sh) w jednym miejscu.

   SITE-BACKGROUND (stan startowy po zaladowaniu):
     data-background-color="white"   kolor tla
     data-header="light"             light = jasne tlo, czarny tekst; dark = ciemne tlo, bialy tekst

   Sekcje .et:
     data-background-color="blue"    nazwa zmiennej koloru z Webflow (Variables), np.
                                     white, black, blue, green, red, orange, yellow;
                                     mozna tez wpisac #hex. Stare data-bg-1 ... 4 tez dzialaja.
     klasy light / dark              tylko jako wyjatek: wymuszaja wyglad headera

   Pole media (figure w SECTION.PANEL):
     data-figure-color="blue"        kolor tla samego pola: nazwa zmiennej lub #hex;
                                     "transparent" albo puste = brak koloru

   Tlo zmienia sie wg sekcji na srodku ekranu, header wg sekcji pod nim. */
(() => {
  // kolory nazwane = zmienne z Webflow (--white, --blue ...); nowe dodajesz w panelu Variables
  const OLD = { 1: 'black', 2: 'white', 3: 'blue', 4: 'green' }; // data-bg-N bez wartosci
  const BG_PROBE = 0.5; // 0 = gorna krawedz ekranu, 0.5 = srodek, 1 = dolna

  const root = document.documentElement;
  const sh = document.querySelector('.sh');
  const toggleBg = sh && sh.querySelector('.sh-toggle__bg');

  // zamienia nazwe / #hex / rgb() na { css, theme }; zla wartosc = null
  const tester = document.createElement('span');
  tester.style.display = 'none';
  document.body.appendChild(tester);
  function readColor(value) {
    const raw = String(value || '').trim();
    if (!raw) return null;
    const name = raw.replace(/^--/, '');
    const variable = /^[A-Za-z0-9_-]+$/.test(name) ? getComputedStyle(root).getPropertyValue('--' + name.toLowerCase()).trim() : '';
    const css = variable || raw;
    tester.style.color = '';
    tester.style.color = css;
    if (!tester.style.color) return null;
    const [r, g, b, a = 1] = (getComputedStyle(tester).color.match(/[\d.]+/g) || []).map(Number);
    if (b === undefined || a === 0) return null;
    const lightness = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return { css, theme: lightness > 0.55 ? 'light' : 'dark' };
  }

  function sectionColor(el) {
    const direct = readColor(el.getAttribute('data-background-color'));
    if (direct) return direct;
    for (let i = 1; i <= 4; i++) {
      if (el.hasAttribute('data-bg-' + i)) return readColor(el.getAttribute('data-bg-' + i) || OLD[i]);
    }
    return null;
  }

  /* ---------- kolor pola media (figure) ---------- */
  document.querySelectorAll('[data-figure-color]').forEach((el) => {
    const color = readColor(el.getAttribute('data-figure-color'));
    if (color) el.style.backgroundColor = color.css;
  });

  const items = [...document.querySelectorAll('.et, [data-background-color]:not(.site-background)')]
    .map((el) => {
      const color = sectionColor(el);
      const forced = el.classList.contains('light') ? 'light' : el.classList.contains('dark') ? 'dark' : null;
      return { el, color, header: forced || (color && color.theme) };
    })
    .filter((item) => item.color || item.header);

  // ostatni pasujacy = najbardziej wewnetrzny element pod danym punktem
  function at(y, list) {
    for (let i = list.length - 1; i >= 0; i--) {
      const el = list[i].el;
      if (!el.offsetHeight) continue; // ukryte sekcje
      const r = el.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) return list[i];
    }
    return null;
  }

  const bgItems = items.filter((item) => item.color);
  const headerItems = items.filter((item) => item.header);

  /* ---------- tlo ---------- */
  let currentBg = null;
  function setBackground(color) {
    if (!color || color.css === currentBg) return;
    currentBg = color.css;
    root.style.setProperty('--theme-background', color.css);
    root.classList.toggle('is-text-dark', color.theme === 'light');
  }

  /* ---------- header ---------- */
  const THEMES = {
    light: { sh: ['is-light', 'text-black'], bg: ['bg-black/10'] },
    dark: { sh: ['is-dark', 'text-white'], bg: ['bg-white/15'] },
  };
  let headerTheme = null;
  let menuOpen = !!sh && sh.classList.contains('is-menu');

  function applyHeader(name) {
    if (!sh) return;
    Object.entries(THEMES).forEach(([key, theme]) => {
      if (key === name) return;
      sh.classList.remove(...theme.sh);
      if (toggleBg) toggleBg.classList.remove(...theme.bg);
    });
    if (!name) return;
    sh.classList.add(...THEMES[name].sh);
    if (toggleBg) toggleBg.classList.add(...THEMES[name].bg);
  }

  function update() {
    const bg = at(window.innerHeight * BG_PROBE, bgItems);
    if (bg) setBackground(bg.color);
    if (!sh) return;
    const under = at(sh.offsetHeight / 2, headerItems);
    if (under) headerTheme = under.header; // brak sekcji pod headerem: zostaje poprzedni
    applyHeader(menuOpen ? 'dark' : headerTheme);
  }

  /* ---------- stan startowy z SITE-BACKGROUND ---------- */
  const start = document.querySelector('.site-background');
  if (start) {
    const color = readColor(start.getAttribute('data-background-color'));
    setBackground(color);
    const header = String(start.getAttribute('data-header') || '').trim().toLowerCase();
    headerTheme = THEMES[header] ? header : color && color.theme;
  }

  /* ---------- zwijanie headera przy przewijaniu ---------- */
  let lastY = window.scrollY;
  function updateCollapse() {
    if (!sh) return;
    const y = window.scrollY;
    const delta = y - lastY;
    if (Math.abs(delta) > 4) {
      if (delta > 0 && y > 0) sh.classList.add('is-collapsed');
      else if (delta < 0) sh.classList.remove('is-collapsed');
      lastY = y;
    }
    if (y <= 0) sh.classList.remove('is-collapsed');
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      updateCollapse();
      ticking = false;
    });
  }

  // otwarte menu: header zawsze 'dark'
  if (sh) {
    new MutationObserver(() => {
      const open = sh.classList.contains('is-menu');
      if (open === menuOpen) return;
      menuOpen = open;
      update();
    }).observe(sh, { attributes: true, attributeFilter: ['class'] });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
