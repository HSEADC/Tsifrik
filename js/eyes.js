/* цифрик · глаза следуют за курсором
   Включается атрибутом data-look у .A_Hero. Поверх нарисованных глаз ложатся такие же,
   но живые: зрачок поворачивается вокруг центра глаза, блик сдвигается за ним.
   Работает от мыши. На касании, при паузе и уменьшенном движении взгляд обычный. */
(() => {
  'use strict';
  const { $, $$, calm, reduced } = window.Cifrik;

  /* Координаты глаз на картинке 1120 × 1120: центры, радиус, сдвиг и радиус зрачка и блика.
     Новая поза — новая строка. Позы без строки (грусть, подмигивание) остаются картинкой. */
  const wide = (left, right, y, r, k) => ({
    eyes: [[right, y], [left, y]], r, pupil: [38.6 * k, -26.8 * k, 85.9 * k], light: [-27.7 * k, 26.9 * k, 18.8 * k],
  });
  const EYES = {
    'hero-hesha-joy': wide(470.7, 649.5, 522.3, 92.1, 1),
    'hero-hesha-calm': wide(470.7, 649.5, 522.3, 92.1, 1),
    'hero-hesha-thoughtful': { eyes: [[646.9, 536.8], [474.3, 538.7]], r: 91.1, pupil: [31.6, -33.5, 81.8], light: [-20.8, 12.2, 18.2] },
    'hero-zoya-joy': wide(489.5, 629.7, 501.8, 72.3, 0.785),
    'hero-zoya-calm': wide(489.5, 629.7, 501.8, 72.3, 0.785),
    'hero-senya-joy': wide(481, 626.2, 342.1, 74.6, 0.81),
    'hero-senya-calm': wide(481, 626.2, 342.1, 74.6, 0.81),
  };

  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs, ...children) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
    el.append(...children);
    return el;
  };
  const heroes = $$('.A_Hero[data-look]').map((hero, index) => ({ hero, index, img: $('img', hero) }));

  /* слой глаз поверх картинки; у поз без строки он пустой и не виден */
  const draw = (item) => {
    const { hero, index, img } = item;
    if (!item.svg) {
      item.svg = make('svg', { class: 'A_Eyes', viewBox: '0 0 1120 1120', 'aria-hidden': 'true' });
      img.after(item.svg);
    }
    const name = img.getAttribute('src').split('/').pop().replace('.webp', '');
    item.look = EYES[name];
    item.parts = (item.look?.eyes || []).map(([x, y], i) => {
      const { r, pupil, light } = item.look;
      const id = `eye-${index}-${i}`;
      const dark = make('circle', { class: 'A_Eyes__pupil', cx: x + pupil[0], cy: y + pupil[1], r: pupil[2] });
      const spot = make('circle', { class: 'A_Eyes__light', cx: x + light[0], cy: y + light[1], r: light[2] });
      dark.style.transformOrigin = `${x}px ${y}px`;
      /* белок чуть шире нарисованного, чтобы старый зрачок не выглядывал по краю */
      const el = make('g', {},
        make('clipPath', { id }, make('circle', { cx: x, cy: y, r })),
        make('circle', { class: 'A_Eyes__white', cx: x, cy: y, r: r + 2.5 }),
        make('g', { 'clip-path': `url(#${id})` }, dark, spot));
      return { el, dark, spot, turn: 0 };
    });
    item.svg.replaceChildren(...item.parts.map((part) => part.el));
    /* наклон героя: взгляд считаем в его системе координат */
    item.tilt = 0;
    for (let el = item.svg; el && el !== hero.parentElement; el = el.parentElement) item.tilt += parseFloat(getComputedStyle(el).rotate) || 0;
    item.tilt *= Math.PI / 180;
  };

  let pointer = null;
  let frame = 0;
  const lookAt = ({ svg, look, parts, tilt }) => {
    if (!look) return;
    const { eyes, pupil, light } = look;
    const box = svg.getBoundingClientRect();
    /* середина между глазами с учётом наклона */
    const scale = svg.clientWidth / 1120;
    const dx = ((eyes[0][0] + eyes[1][0]) / 2 - 560) * scale;
    const dy = ((eyes[0][1] + eyes[1][1]) / 2 - 560) * scale;
    const x = box.left + box.width / 2 + dx * Math.cos(tilt) - dy * Math.sin(tilt);
    const y = box.top + box.height / 2 + dx * Math.sin(tilt) + dy * Math.cos(tilt);
    const follow = pointer && !calm() && y >= 0 && y < innerHeight && Math.hypot(pointer.x - x, pointer.y - y) > 4;
    const rest = Math.atan2(pupil[1], pupil[0]);
    const angle = follow ? Math.atan2(pointer.y - y, pointer.x - x) - tilt : rest;
    const size = light[2] * 2;
    parts.forEach((part) => {
      const turn = ((angle - rest) * 180) / Math.PI;
      part.turn = turn + 360 * Math.round((part.turn - turn) / 360); /* кратчайший путь */
      part.dark.style.rotate = `${part.turn}deg`;
      part.spot.style.translate = follow
        ? `${size * (0.44 + 0.48 * Math.cos(angle))}px ${size * (-0.46 + 0.48 * Math.sin(angle))}px`
        : '0px 0px';
    });
  };
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; heroes.forEach(lookAt); });
  };
  const reset = () => { pointer = null; schedule(); };
  const redraw = () => { heroes.forEach(draw); schedule(); };

  redraw();
  heroes.forEach((item) => new MutationObserver(() => { draw(item); schedule(); }).observe(item.img, { attributeFilter: ['src'] }));
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') { reset(); return; }
    pointer = { x: e.clientX, y: e.clientY };
    schedule();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', reset);
  addEventListener('blur', reset);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', redraw);
  reduced.addEventListener('change', schedule);
})();
