/* цифрик · статья «пароль — это ключ»: проверка пароля */
(() => {
  'use strict';
  const { $, $$, gesture } = window.Cifrik;
  const fill = (battery, count) => $$('i', battery).forEach((cell, i) => cell.classList.toggle('is-on', i < count));

  /* ---------- проверь пароль: всё считается здесь, наружу ничего не уходит ---------- */
  const check = $('.P_ArticleCheck');
  const input = $('input', check);
  const reveal = $('.P_ArticleCheck__field button', check);
  const score = $('.P_ArticleCheck__score', check);
  const face = $('.A_Hero img', check);
  const VERDICT = ['введи пример', 'слабый', 'так себе', 'уже лучше', 'почти идеально', 'идеально'];
  const RULES = {
    long: ['больше 12 символов', 'мало символов'],
    signs: ['есть цифры и знаки', 'нужны и цифры, и знаки'],
    capital: ['есть заглавная буква', 'нет заглавной буквы'],
  };
  const FACES = ['hero-hesha-thoughtful', 'hero-hesha-sad', 'hero-hesha-sad', 'hero-hesha-thoughtful', 'hero-hesha-calm', 'hero-hesha-joy'];
  const POPULAR = /1234|qwerty|йцукен|password|пароль|(.)\1{3}/i;

  const rate = (value) => {
    const long = value.length > 12;
    const digit = /\d/.test(value);
    const sign = /[^\p{L}\d\s]/u.test(value);
    const capital = /\p{Lu}/u.test(value);
    const points = !value ? 0 : Math.max(1, (value.length >= 8) + long + digit + sign + capital);
    return { rules: { long, signs: digit && sign, capital }, popular: POPULAR.test(value), points: POPULAR.test(value) ? Math.min(points, 1) : points };
  };
  let level = -1;
  const draw = () => {
    const { rules, points, popular } = rate(input.value);
    Object.entries(rules).forEach(([name, ok]) => {
      const item = $(`[data-rule="${name}"]`, check);
      item.classList.toggle('is-ok', ok);
      item.textContent = RULES[name][ok ? 0 : 1];
    });
    $('b', score).textContent = popular ? 'слишком известный' : VERDICT[points];
    if (points === level) return;
    const first = level < 0;
    level = points;
    fill(score, points);
    $('.P_ArticleCheck__count', check).textContent = `${points} из 5`;
    face.src = `assets/img/${FACES[points]}.webp`;
    if (!first) gesture($('.A_Hero', check));
  };
  /* эмоции загружаются заранее, чтобы лицо не мигало */
  check.addEventListener('focusin', () => new Set(FACES).forEach((name) => { new Image().src = `assets/img/${name}.webp`; }), { once: true });
  input.addEventListener('input', draw);
  reveal.addEventListener('click', () => {
    const open = input.type === 'password';
    input.type = open ? 'text' : 'password';
    reveal.textContent = open ? 'скрыть' : 'показать';
    reveal.setAttribute('aria-pressed', open);
  });
  draw();
})();
