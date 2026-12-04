/* cursor.js - dymek przy kursorze.

   Dymek: jeden div z klasa js-cursor na stronie.
   Element:  data-c="..."  to, co ma sie pokazac w dymku (tekst albo kod <svg>).
   Dymek pojawia sie tylko nad elementami z data-c i tylko przy myszce
   (na dotyku nie ma go wcale). Wymaga GSAP. */
document.addEventListener('DOMContentLoaded', () => {
  const bubble = document.querySelector('.js-cursor');
  if (!bubble || !window.gsap) return;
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
    show(target && target.closest ? target.closest('[data-c]') : null);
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
