/*
 * PGXLAB — footer pop + falling sakura petals.
 * Tiny vanilla JS, same-origin only: no trackers, no external requests.
 * Pops the giant PGXLAB wordmark when the footer scrolls into view
 * or when the footer is tapped / clicked. Lets a few petals fall from
 * above and settle on the top edges of solid boxes/cards.
 */
(() => {
  'use strict';

  const foot = document.querySelector('.site-foot');
  const word = foot && foot.querySelector('.foot-word');
  if (!foot || !word) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let clearTimer = 0;

  const pop = () => {
    if (reducedMotion.matches) return;
    word.classList.remove('pop');
    void word.offsetWidth; /* force reflow so the animation can restart */
    word.classList.add('pop');
    window.clearTimeout(clearTimer);
    clearTimer = window.setTimeout(() => word.classList.remove('pop'), 750);
  };

  /* Click / tap anywhere on the footer. */
  foot.addEventListener('pointerdown', pop);

  /* Pop once each time the footer scrolls into view. */
  if ('IntersectionObserver' in window) {
    let inView = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !inView) {
          inView = true;
          pop();
        } else if (!entry.isIntersecting) {
          inView = false;
        }
      });
    }, { threshold: 0.25 });
    observer.observe(foot);
  }
})();

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SURFACES = [
    '.hero-card', '.card', '.table-wrap', '.pending-slot', '.stats-strip',
    '.disciplines li', '.spec > div', '.arch', '.note', '.h3ap-ring',
    '.contact-list a', '.btn', '.areeb-note', '.areeb-back'
  ].join(',');
  const MAX_TOTAL = 38;

  const field = document.createElement('div');
  field.className = 'petal-field';
  field.setAttribute('aria-hidden', 'true');
  document.body.appendChild(field);

  const fills = new WeakMap();
  const live = [];
  let timer = 0;
  let resizeTimer = 0;
  let running = false;

  const rnd = (min, max) => min + Math.random() * (max - min);
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const capFor = (width) => (width >= 480 ? 5 : width >= 240 ? 3 : 2);

  function release(petal) {
    if (petal.anim) {
      try { petal.anim.cancel(); } catch (e) {}
    }
    if (petal.el.parentNode) petal.el.parentNode.removeChild(petal.el);
    const i = live.indexOf(petal);
    if (i !== -1) live.splice(i, 1);
    const list = fills.get(petal.surface);
    if (list) {
      const j = list.indexOf(petal);
      if (j !== -1) list.splice(j, 1);
    }
  }

  function clearPetals() {
    live.slice().forEach(release);
  }

  function visibleSurfaces() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const out = [];
    document.querySelectorAll(SURFACES).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 64 || r.height < 22) return;
      if (r.top < 10 || r.top > vh - 26) return;
      if (r.right < 24 || r.left > vw - 24) return;
      const list = fills.get(el) || [];
      if (list.length >= capFor(r.width)) return;
      out.push({ el, rect: r, cap: capFor(r.width) });
    });
    return out;
  }

  function spawn() {
    if (reducedMotion.matches || document.hidden) return;
    if (live.length >= MAX_TOTAL) release(live[0]);

    const surfaces = visibleSurfaces();
    if (!surfaces.length) return;

    const target = pick(surfaces);
    const rect = target.rect;
    const minX = Math.max(8, rect.left + 10);
    const maxX = Math.min(window.innerWidth - 8, rect.right - 10);
    if (maxX <= minX) return;

    let x = rnd(minX, maxX);
    const list = fills.get(target.el) || [];
    for (let i = 0; i < 6; i++) {
      if (!list.some((p) => Math.abs(p.x - x) < 12)) break;
      x = rnd(minX, maxX);
    }

    const landY = rect.top + window.scrollY - 1.5;
    const startY = Math.min(window.scrollY - 36, landY - 170);
    const startX = x + rnd(-42, 42);
    const distance = landY - startY;
    const duration = Math.min(5200, Math.max(1500, (distance / rnd(110, 155)) * 1000));
    const sway = rnd(22, 56) * (Math.random() < 0.5 ? -1 : 1);
    const scale = rnd(0.82, 1.24);
    const flip = Math.random() < 0.4 ? -1 : 1;
    const r0 = rnd(-25, 25);
    const turns = rnd(0.7, 1.5) * 360 * (Math.random() < 0.3 ? -1 : 1);
    const rFinal = turns + rnd(-32, 32);
    const peakOpacity = rnd(0.78, 0.95);

    const el = new Image();
    el.className = 'sakura-petal';
    el.src = '/assets/sakura-petal.svg';
    el.alt = '';
    el.draggable = false;
    field.appendChild(el);

    const petal = { el, surface: target.el, x, anim: null };
    live.push(petal);
    if (!fills.has(target.el)) fills.set(target.el, []);
    fills.get(target.el).push(petal);

    const frame = (px, py, rot) =>
      `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg) scale(${(scale * flip).toFixed(2)},${scale.toFixed(2)})`;
    const midY1 = startY + (landY - startY) * 0.36;
    const midY2 = startY + (landY - startY) * 0.72;

    petal.anim = el.animate([
      { transform: frame(startX, startY, r0), opacity: 0 },
      { opacity: peakOpacity, offset: 0.08 },
      { transform: frame(startX + sway, midY1, r0 + turns * 0.32), opacity: peakOpacity, offset: 0.38 },
      { transform: frame(x - sway * 0.55, midY2, r0 + turns * 0.68), opacity: peakOpacity, offset: 0.72 },
      { transform: frame(x, landY, rFinal), opacity: peakOpacity }
    ], {
      duration,
      easing: 'cubic-bezier(.22,.42,.32,1)',
      fill: 'forwards'
    });
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!running || reducedMotion.matches || document.hidden) return;
    timer = window.setTimeout(() => {
      spawn();
      schedule();
    }, rnd(560, 980));
  }

  function start() {
    if (running || reducedMotion.matches) return;
    running = true;
    spawn();
    schedule();
  }

  function stop() {
    running = false;
    window.clearTimeout(timer);
    clearPetals();
  }

  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(clearPetals, 180);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.clearTimeout(timer);
    } else if (running) {
      schedule();
    }
  });

  const onReducedChange = () => {
    if (reducedMotion.matches) stop();
    else start();
  };
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', onReducedChange);

  start();
})();
