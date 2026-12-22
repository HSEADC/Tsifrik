/* цифрик · статья «правда или фейк?»: найди подвох
   Лупа идёт за мышью, на касании её ведут пальцем, с клавиатуры — кнопки 1, 2, 3. */
(() => {
  'use strict';
  const { $, $$, animate, gesture, time, ease, calm } = window.Cifrik;
  const box = $('.P_ArticleFind');
  const news = $('.P_ArticleFind__news', box);
  const lens = $('.P_ArticleFind__lens', box);
  const hint = $('[role="status"]', box);
  const badge = $('.P_ArticleFind__badge', box);
  const tags = $$('.P_ArticleFind__found li', box);
  const clues = $$('.P_ArticleFind__clue', box).map((el, i) => ({ el, bit: 1 << i, marker: $('button', el), body: $('mark, img', el), tag: tags[i] }));
  const ALL = 7;
  let mask = 0;
  let wait;
  let over;

  const say = (text) => {
    hint.innerHTML = text; /* тексты только из разметки страницы */
    animate(hint, [{ opacity: 0 }, { opacity: 1 }], { duration: time('close') });
  };

  const win = () => {
    badge.classList.add('is-on');
    badge.removeAttribute('aria-hidden');
    animate(badge, [{ opacity: 0, transform: 'rotate(-8deg) scale(.88)' }, { opacity: 1, transform: 'none' }], { duration: time('pop'), easing: ease('enter') })
      .then(() => gesture($('.A_Hero', badge)));
  };

  /* находка засчитывается один раз, повтор только показывает разбор */
  const find = (clue) => {
    const fresh = !(mask & clue.bit);
    mask |= clue.bit;
    clue.el.classList.add('is-found');
    clue.marker.setAttribute('aria-pressed', 'true');
    tags.forEach((tag) => tag.classList.toggle('is-last', tag === clue.tag));
    clue.tag.classList.add('is-on');
    if (fresh) animate(clue.tag, [{ opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'none' }], { duration: time('close'), easing: ease('enter') });
    const count = clues.filter(({ bit }) => mask & bit).length;
    const done = mask === ALL;
    say(`${count} из 3. ${clue.el.dataset.hint}${done ? '. все приметы найдены, держи значок детектива!' : ''}`);
    if (fresh && done) win();
  };

  /* ---------- лупа ---------- */
  const inside = (el, x, y) => [...el.getClientRects()].some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
  const under = (x, y) => clues.find(({ marker }) => inside(marker, x, y)) || clues.find(({ body }) => inside(body, x, y));
  const move = (x, y, led) => {
    const r = news.getBoundingClientRect();
    const share = (value, size) => `${Math.min(Math.max(value / size, 0), 1) * 100}%`;
    lens.classList.toggle('is-led', led);
    lens.style.left = share(x - r.left, r.width);
    lens.style.top = share(y - r.top, r.height);
  };
  /* примета открывается, когда лупа на ней задержалась */
  const look = (x, y) => {
    const clue = under(x, y);
    if (clue === over) return;
    clearTimeout(wait);
    over = clue;
    if (clue && !(mask & clue.bit)) wait = setTimeout(() => find(clue), time('open'));
  };
  const leave = () => { clearTimeout(wait); over = undefined; };

  let held = false;
  lens.addEventListener('pointerdown', (event) => {
    held = true;
    lens.setPointerCapture(event.pointerId);
  });
  const drop = () => { held = false; leave(); };
  lens.addEventListener('pointerup', drop);
  lens.addEventListener('pointercancel', drop);
  news.addEventListener('pointermove', (event) => {
    if (!held && event.pointerType !== 'mouse') return;
    move(event.clientX, event.clientY, true);
    look(event.clientX, event.clientY);
  });
  news.addEventListener('pointerleave', leave);

  /* нажатие открывает сразу; с клавиатуры лупа сама подходит к примете */
  const point = (el) => {
    const r = el.getBoundingClientRect();
    move(r.left + r.width / 2, r.top + r.height / 2, calm());
  };
  news.addEventListener('click', (event) => {
    leave();
    const key = clues.find(({ marker }) => marker.contains(event.target));
    const clue = event.detail ? under(event.clientX, event.clientY) || key : key;
    if (event.detail) move(event.clientX, event.clientY, calm());
    else if (key) point(key.marker);
    if (clue) find(clue);
  });
  clues.forEach(({ marker }) => marker.addEventListener('focus', () => { if (marker.matches(':focus-visible')) point(marker); }));
})();
