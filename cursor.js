/* cursor.js - dymek przy kursorze.

   Dymek: jesli na stronie jest div z klasa js-cursor, uzywany jest on;
          jesli go nie ma, skrypt sam tworzy dymek z podstawowym wygladem (CLASSES).
   Element:  data-c="..."  to, co ma sie pokazac w dymku (tekst albo kod <svg>).
   Dymek pojawia sie tylko nad elementami z data-c i tylko przy myszce
   (na dotyku nie ma go wcale). Wymaga GSAP. */
document.addEventListener('DOMContentLoaded', () => {
  /* >>> PODSTAWOWY WYGLAD DYMKA <<< (klasy z etet.css) */
  const CLASSES = 'fixed -top-50 left-0 bg-black/50 backdrop-blur-md text-white text-center h-40 px-22 text-15 rounded-[.5rem] uppercase condensed flex items-center justify-center pointer-events-none z-10 js-cursor';

  if (!window.gsap || !document.querySelector('[data-c], .js-cursor')) return;
  // pomija dymek ze starego komponentu CURSOR (siedzi w [data-cursor])
  let bubble = [...document.querySelectorAll('.js-cursor')].find((el) => !el.closest('[data-cursor]'));
  if (!bubble) {
    bubble = document.createElement('div');
    bubble.className = CLASSES;
    bubble.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bubble);
  }
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    bubble.style.display = 'none';
    return;
  }

  gsap.set(bubble, { xPercent: -50, autoAlpha: 0, scale: 0.8 });
  const moveX = gsap.quickTo(bubble, 'x', { duration: 0.4, ease: 'power3.out' });
  const moveY = gsap.quickTo(bubble, 'y', { duration: 0.4, ease: 'power3.out' });

  let x = 0;
  let y = 0;
  let current = null; // element z data-c, nad ktorym jest myszka

  function show(el) {
    if (el === current) return;
    if (el) {
      // wchodzac nad element, dymek staje od razu przy kursorze (nie przylatuje z rogu)
      if (!current) gsap.set(bubble, { x, y });
      bubble.innerHTML = el.getAttribute('data-c').replace(/&quot;/g, '"');
    }
    current = el;
    gsap.to(bubble, { autoAlpha: el ? 1 : 0, scale: el ? 1 : 0.8, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
  }

  function update(target) {
    const el = target && target.closest ? target.closest('[data-c]') : null;
    show(el && el.getAttribute('data-c').trim() ? el : null); // pusty data-c = bez dymka
    moveX(x);
    moveY(y);
  }

  window.addEventListener('pointermove', (event) => {
    x = event.clientX;
    y = event.clientY;
    update(event.target);
  }, { passive: true });

  window.addEventListener('scroll', () => update(document.elementFromPoint(x, y)), { passive: true });
  document.documentElement.addEventListener('mouseleave', () => show(null));
});
