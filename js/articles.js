/* цифрик · статьи: фильтры каталога и вход карточек */
(() => {
  'use strict';

  const { $, $$, animate, scene, time, ease, amp } = window.Cifrik;
  const KEY = 'cifrik-articles';

  /* ---------- вход ---------- */
  const lift = () => `translateY(calc(var(--px) * ${12 * amp()}))`;
  scene('.P_ArticlesLead', (el) => {
    el.classList.add('is-in');
    animate(el, [{ opacity: 0, transform: lift() }, { opacity: 1, transform: 'none' }], { duration: time('pop'), easing: ease('enter') });
    animate($('.A_Hero__gesture', el), [{ transform: `translateY(${18 * amp()}%)` }, { transform: 'none' }], { duration: time('travel'), easing: ease('enter'), delay: 100 });
  });
  scene('[data-articles]', (row) => $$('[data-article]', row).forEach((card, i) => {
    animate(card, [{ opacity: 0, transform: lift() }, { opacity: 1, transform: 'none' }], { duration: time('enter'), easing: ease('enter'), delay: i * 55 });
  }));

  /* ---------- фильтры ---------- */
  const cards = $$('[data-article]');
  const moving = [...cards, ...$$('[data-shift]')];
  const groups = $$('[data-filter]');
  const status = $('#articles-count');
  const reset = $('[data-reset]');
  const empty = $('.P_ArticlesEmpty');
  const state = { topic: '', age: '' };
  let run = 0;

  const fits = (card) => (!state.topic || card.dataset.topic === state.topic)
    && (!state.age || card.dataset.age.split(' ').includes(state.age));
  const plural = (n) => ['материал', 'материала', 'материалов'][n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 1 : 2];
  const paint = () => groups.forEach((group) => $$('button', group).forEach((button) => {
    button.setAttribute('aria-pressed', button.value === state[group.dataset.filter]);
  }));
  const stop = (el) => el.getAnimations().forEach((effect) => effect.cancel());

  const update = async (motion = true) => {
    const id = ++run;
    paint();
    const next = cards.filter(fits);
    const shown = cards.filter((card) => !card.hidden);
    if (motion && !next.length && shown.length) {
      await Promise.all(shown.map((card) => animate(card, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: ease('exit'), fill: 'both' })));
      if (id !== run) return;
    }
    /* старые места берём с учётом незаконченного движения */
    const from = new Map(moving.filter((el) => !el.hidden).map((el) => [el, el.getBoundingClientRect()]));
    moving.forEach(stop);
    cards.forEach((card) => { card.hidden = !next.includes(card); });
    reset.hidden = next.length > 0;
    status.textContent = next.length ? `Показано: ${next.length} ${plural(next.length)}` : 'Ничего не нашлось. Сбрось фильтры или загляни в другую тему';
    if (!motion) return;
    moving.filter((el) => !el.hidden).forEach((el) => {
      const old = from.get(el);
      if (el === empty && !next.length) {
        animate(el, [{ opacity: 0, transform: 'translateY(calc(var(--px) * 8))' }, { opacity: 1, transform: 'none' }], { duration: time('lift'), easing: ease('enter') });
      } else if (!old) {
        el.classList.add('is-in');
        animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: time('close'), easing: ease('out') });
      } else {
        const now = el.getBoundingClientRect();
        const x = old.left - now.left;
        const y = old.top - now.top;
        if (Math.abs(x) + Math.abs(y) > 1) animate(el, [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: time('peek'), easing: ease('travel') });
      }
    });
  };

  groups.forEach((group) => group.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button || state[group.dataset.filter] === button.value) return;
    state[group.dataset.filter] = button.value;
    update();
  }));
  reset.addEventListener('click', () => {
    state.topic = '';
    state.age = '';
    update();
    $('button', groups[0]).focus({ preventScroll: true });
  });

  /* ---------- возврат из статьи: те же фильтры и фокус на той же карточке ---------- */
  cards.forEach((card) => card.addEventListener('click', () => {
    try { sessionStorage.setItem(KEY, JSON.stringify({ ...state, card: card.dataset.article })); } catch { /* режим без хранилища */ }
  }));
  if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
    try {
      const { card, topic, age } = JSON.parse(sessionStorage.getItem(KEY)) || {};
      if (card) {
        Object.assign(state, { topic, age });
        update(false);
        cards.find((el) => el.dataset.article === card)?.focus({ preventScroll: true });
      }
    } catch { /* нет сохранённого выбора */ }
  }
})();
