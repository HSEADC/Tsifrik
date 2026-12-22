/* цифрик · тест «собери пароль»: вопросы, разбор и движение героя */
(() => {
  'use strict';
  const { $, $$, animate, gesture, scene, time, ease, amp, calm } = window.Cifrik;

  /* Хеша приподнимается на 12 */
  scene('.P_TestStart', (cover) => animate($('.A_Hero__gesture', cover), [
    { transform: `translateY(calc(var(--px) * ${12 * amp()}))` }, { transform: 'none' },
  ], { duration: 380, easing: ease('enter') }));

  /* ---------- знаки в разборе ---------- */
  const LOCK = '<svg viewBox="0 0 15 15" fill="none" aria-hidden="true"><path data-shackle d="M4 7V4h2V2h3v2h2v3" stroke="currentColor" stroke-width="2"/><path d="M2 7h11v7H2z" fill="currentColor"/></svg>';
  const line = (text) => `<span class="P_TestPassword__line">${text}</span>`;
  const signs = (count) => `<span class="P_TestPassword__signs">${LOCK.repeat(count)}</span>`;
  const step = (n) => `<span class="P_TestPassword__step">${n}</span>`;

  const drawLine = (duration) => (box) => $$('.P_TestPassword__line', box).forEach((el) => animate(el, [
    { backgroundSize: '0% calc(var(--u) * 2)' }, { backgroundSize: '100% calc(var(--u) * 2)' },
  ], { duration, easing: ease('travel'), delay: time('close') }));
  /* два одинаковых знака расходятся на 6 */
  const splitSigns = (box) => $$('.P_TestPassword__signs svg', box).forEach((el, i) => animate(el, [
    { transform: `translateX(calc(var(--u) * ${i ? -3 : 3}))` }, { transform: 'none' },
  ], { duration: 200, easing: ease('out'), delay: time('close') }));
  const closeLock = (box) => animate($('[data-shackle]', box), [
    { transform: `translateY(${-3 * amp()}px)` }, { transform: 'none' },
  ], { duration: 180, easing: ease('out'), delay: time('close') });
  const showSteps = (box) => $$('.P_TestPassword__step', box).forEach((el, i) => animate(el, [
    { opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'none' },
  ], { duration: time('close'), easing: ease('enter'), delay: time('close') + i * 90 }));

  const title = 'Выбери надёжный вариант';
  window.Cifrik.test({
    id: 'password',
    questions: [
      {
        id: 'strong', title, text: 'Какой пароль труднее угадать?',
        options: [
          { id: 'digits', text: '12345678' }, { id: 'birthday', text: 'моя дата рождения' },
          { id: 'phrase', text: 'луна-рыба-7-зонтов!' }, { id: 'qwerty', text: 'qwerty' },
        ],
        correct: 'phrase',
        right: `${line('луна-рыба-7-зонтов!')} — длинный пароль из случайных слов, цифры и знаков. угадать трудно, а запомнить легко.`,
        wrong: `такие пароли пробуют первыми. ${line('луна-рыба-7-зонтов!')} длиннее, и связать его с тобой нельзя.`,
        accent: drawLine(220),
      },
      {
        id: 'reuse', title, text: 'Можно ли ставить один пароль на все аккаунты?',
        options: [
          { id: 'easy', text: 'да, удобнее' }, { id: 'different', text: 'нет, нужны разные' },
          { id: 'games', text: 'только для игр' }, { id: 'long', text: 'да, если длинный' },
        ],
        correct: 'different',
        right: `${signs(2)} свой замок для каждого аккаунта: узнают один пароль — остальные останутся закрыты.`,
        wrong: `${signs(2)} если замки одинаковые, один украденный пароль откроет все аккаунты сразу. даже длинный.`,
        accent: splitSigns,
      },
      {
        id: 'code', title, text: 'Тебе пришёл код входа. Кто может его получить?',
        options: [
          { id: 'friend', text: 'друг' }, { id: 'support', text: 'поддержка в чате' },
          { id: 'nobody', text: 'никому не сообщаю' }, { id: 'adult', text: 'любой взрослый' },
        ],
        correct: 'nobody',
        right: `${signs(1)} код нужен только тебе. кто бы его ни просил, не отправляй.`,
        wrong: `${signs(1)} с этим кодом можно войти в твой аккаунт. его не сообщают никому, даже поддержке.`,
        accent: closeLock,
      },
      {
        id: 'two-step', title, text: 'Что делает вход в два шага?',
        options: [
          { id: 'name', text: 'запоминает имя' }, { id: 'delete', text: 'удаляет пароль' },
          { id: 'likes', text: 'проверяет лайки' }, { id: 'protect', text: 'добавляет защиту' },
        ],
        correct: 'protect',
        right: `${step(1)} пароль, ${step(2)} код или подтверждение. одного украденного пароля для входа уже не хватит.`,
        wrong: `это дополнительная защита: ${step(1)} пароль, ${step(2)} код или подтверждение.`,
        accent: showSteps,
      },
      {
        id: 'leak', title, text: 'Что делать, если пароль стал известен чужому?',
        options: [
          { id: 'change', text: 'сразу сменить пароль' }, { id: 'nothing', text: 'ничего' },
          { id: 'publish', text: 'выложить его' }, { id: 'friends', text: 'послать друзьям' },
        ],
        correct: 'change',
        right: `${line('смени пароль сразу')} и расскажи взрослому. старый пароль больше нигде не используй.`,
        wrong: `пока пароль старый, чужой может войти. ${line('смени его сразу')} и расскажи взрослому.`,
        accent: drawLine(200),
      },
    ],
    /* после счёта Хеша спокойно возвращается в исходную позу */
    onResult: (screen) => setTimeout(() => gesture($('[data-hero]', screen)), calm() ? 0 : time('pop')),
  });
})();
