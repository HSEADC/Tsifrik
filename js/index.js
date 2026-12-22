/* цифрик · главная: первый экран, стопка статей, шаги и письмо.
   Время и сценарии — раздел «Главная» в Cifrik-motion.md */
(() => {
  'use strict';

  const { $, $$, animate, scene, time, ease, amp, reduced } = window.Cifrik;
  const shift = (x, y) => `translate(calc(var(--px) * ${x * amp()}), calc(var(--px) * ${y * amp()}))`;
  const pop = (el, delay) => animate(el, [
    { opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.68 }, { opacity: 1, transform: 'none' },
  ], { duration: time('pop'), easing: ease('out'), delay });

  /* ---------- первый экран ---------- */
  scene('.P_HomeHero', (hero) => {
    const title = $('[data-reveal]', hero);
    title.classList.add('is-in');
    /* шаги маски совпадают с пиксельной сеткой букв */
    animate(title, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: time('travel'), easing: 'steps(29)' });
    animate($('.P_HomeHero__zoya .A_Hero__pose', hero), [{ opacity: 0, transform: shift(-24, 24) }, { opacity: 1, transform: 'none' }], { duration: time('travel'), easing: ease('enter'), delay: 100 });
    animate($('.P_HomeHero__hesha .A_Hero__pose', hero), [{ opacity: 0, transform: shift(24, -24) }, { opacity: 1, transform: 'none' }], { duration: time('travel'), easing: ease('enter'), delay: 190 });
    $$('[data-group]', hero).forEach((icon) => pop($('img', icon), 320 + icon.dataset.group * 55));
    /* петли включаются из состояния покоя, поэтому стартуют без скачка */
    $$('[data-float]', hero).forEach((el, i) => {
      el.style.setProperty('--phase', `${i * 0.7}s`);
      setTimeout(() => el.classList.add('is-float'), 800);
    });
  });

  /* ---------- стопка статей ---------- */
  const stack = $('.P_HomeStack');
  const status = $('[data-turn-status]');
  const cards = $$('.P_HomeCard', stack);
  const at = (pos) => cards.find((card) => Number(card.dataset.pos) === pos);
  const pose = (card) => {
    const style = getComputedStyle(card);
    const [dx, dy, turn] = ['--dx', '--dy', '--turn'].map((name) => style.getPropertyValue(name).trim());
    return { dx: Number(dx), dy: Number(dy), turn };
  };
  const frame = ({ dx, dy, turn }, x = '0px') => `translate(calc(var(--u) * ${dx} + ${x}), calc(var(--u) * ${dy})) rotate(${turn})`;
  let settle = () => {};

  const titleOf = (card) => {
    const title = $('.P_HomeCard__title', card);
    return $('img', title)?.alt || title.textContent.replace(/\s+/g, ' ').trim();
  };

  /* step: 1 — вперёд, верхняя уходит назад; −1 — назад, задняя выходит вперёд */
  const turn = (step, from = '0px') => {
    settle();
    const mover = at(step === 1 ? 0 : 2);
    const poses = [0, 1, 2].map((pos) => pose(at(pos)));
    const before = new Map(cards.map((card) => [card, Number(card.dataset.pos)]));
    const oldLayer = getComputedStyle(mover).zIndex;

    cards.forEach((card) => {
      const pos = (before.get(card) - step + 3) % 3;
      card.dataset.pos = pos;
      card.inert = pos !== 0;
    });
    const front = at(0);
    status.textContent = `${titleOf(front)}, статья ${cards.indexOf(front) + 1} из 3`;
    if (reduced.matches) return;

    /* порядок слоёв меняется в момент наибольшего выноса */
    const out = 170;
    const total = time('travel');
    mover.style.zIndex = step === 1 ? 4 : oldLayer;
    const timer = setTimeout(() => { mover.style.zIndex = ''; }, out);
    const start = poses[before.get(mover)];
    const end = poses[Number(mover.dataset.pos)];
    const side = `${mover.offsetWidth * 0.35 * -step}px`;
    const runs = [mover.animate([
      { transform: frame(start, from), easing: ease('out') },
      { transform: frame(step === 1 ? start : end, side), offset: out / total, easing: ease('travel') },
      { transform: frame(end) },
    ], { duration: total })];
    cards.filter((card) => card !== mover).forEach((card) => runs.push(card.animate([
      { transform: frame(poses[before.get(card)]) }, { transform: frame(poses[Number(card.dataset.pos)]) },
    ], { duration: total, easing: ease('travel') })));
    settle = () => {
      clearTimeout(timer);
      mover.style.zIndex = '';
      runs.forEach((run) => run.cancel());
      settle = () => {};
    };
  };
  $$('[data-turn]').forEach((button) => button.addEventListener('click', () => turn(Number(button.dataset.turn))));
  addEventListener('resize', () => settle());

  scene('.P_HomeFresh', () => {
    const top = pose(at(0));
    cards.forEach((card) => animate(card, [{ transform: frame(top) }, { transform: frame(pose(card)) }], { duration: time('travel'), easing: ease('travel') }));
  });

  /* свайп: от 20% ширины карточка листается, иначе возвращается */
  let drag = null;
  stack.addEventListener('dragstart', (e) => e.preventDefault());
  stack.addEventListener('pointerdown', (e) => {
    const card = at(0);
    if (drag || e.button || !card.contains(e.target)) return;
    settle();
    drag = { id: e.pointerId, card, x: e.clientX, dx: 0, active: false };
  });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dx = e.clientX - drag.x;
    if (!drag.active && Math.abs(drag.dx) > 6) {
      drag.active = true;
      drag.card.setPointerCapture(drag.id);
      drag.card.classList.add('is-dragged');
    }
    if (drag.active) drag.card.style.transform = frame(pose(drag.card), `${drag.dx}px`);
  });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { card, dx, active } = drag;
    drag = null;
    card.classList.remove('is-dragged');
    card.style.transform = '';
    if (!active) return;
    /* клик после перетаскивания не открывает статью */
    const swallow = (click) => { click.preventDefault(); click.stopPropagation(); };
    stack.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => stack.removeEventListener('click', swallow, { capture: true }));
    if (e.type === 'pointerup' && Math.abs(dx) >= card.offsetWidth * 0.2) turn(dx < 0 ? 1 : -1, dx < 0 ? `${dx}px` : '0px');
    else animate(card, [{ transform: frame(pose(card), `${dx}px`) }, { transform: frame(pose(card)) }], { duration: time('feedback'), easing: ease('out') });
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  /* ---------- как устроен цифрик ---------- */
  const steps = $$('.P_HomeStep');
  steps.forEach((step) => step.setAttribute('data-reveal', ''));
  const showStep = (step, delay) => {
    step.classList.add('is-in');
    pop($('.P_HomeStep__head img', step), delay);
    animate(step, [{ opacity: 0, transform: shift(0, 12) }, { opacity: 1, transform: 'none' }], { duration: time('enter'), easing: ease('enter'), delay });
  };
  /* в столбик карточка входит, когда до неё долистали */
  const seen = new IntersectionObserver((entries) => entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
    seen.unobserve(target);
    showStep(target, i * 70);
  }), { threshold: 0.2 });
  steps.forEach((step) => seen.observe(step));

  /* ---------- письмо раз в месяц ---------- */
  const letter = $('.P_HomeLetter');
  const form = $('form', letter);
  const field = $('input', form);
  const note = $('.P_HomeLetter__status', form);
  const submit = $('[type="submit"]', form);
  const label = submit.textContent;
  let pending = false;

  field.addEventListener('focus', () => animate($('.A_Hero__gesture', letter), [
    { transform: 'none' }, { transform: `translateY(calc(var(--px) * ${-8 * amp()}))`, offset: 0.45 }, { transform: 'none' },
  ], { duration: 600, easing: ease('travel') }), { once: true });

  const say = (text = '', type = '') => {
    note.textContent = text;
    if (type === 'is-error') field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    if (text) animate(note, [{ opacity: 0 }, { opacity: 1 }], { duration: time('close'), easing: ease('out') });
  };
  const valid = () => field.value.trim() && field.checkValidity();
  field.addEventListener('input', () => field.hasAttribute('aria-invalid') && valid() && say());

  /* Адрес приёма — атрибут action у формы. Без него форма работает как демо. */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (pending) return;
    if (!valid()) {
      say(field.value.trim() ? 'проверь адрес: например, parent@mail.ru' : 'напиши почту родителя', 'is-error');
      field.focus();
      return;
    }
    if (!form.hasAttribute('action')) {
      say('✓ всё заполнено верно. это демо: отправка ещё не подключена');
      return;
    }
    pending = true;
    submit.setAttribute('aria-disabled', 'true');
    const slow = setTimeout(() => { submit.textContent = 'отправляем…'; }, 250);
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
      if (!response.ok) throw new Error(response.status);
      say('✓ готово, письмо придёт на эту почту');
      form.reset();
    } catch {
      say('не получилось отправить. проверь интернет и попробуй ещё раз', 'is-error');
    }
    clearTimeout(slow);
    submit.textContent = label;
    submit.removeAttribute('aria-disabled');
    pending = false;
  });
})();
