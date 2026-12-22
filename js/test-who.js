/* цифрик · тест «Кто тебе пишет?»: вопросы, ответы и движение Зои
   Верный ответ задаёт поле correct, порядок вариантов на него не влияет. */
(() => {
  'use strict';

  const { $, animate, scene, time, ease, amp, calm } = window.Cifrik;
  const px = (n) => `calc(var(--px) * ${n * amp()})`;
  const title = 'Что ты сделаешь?';

  const questions = [
    {
      id: 'code', title,
      text: 'Друг с нового аккаунта просит код из СМС. Что делать?',
      options: [
        { id: 'send', text: 'отправить код' },
        { id: 'call', text: 'позвонить другу' },
        { id: 'password', text: 'спросить пароль' },
        { id: 'link', text: 'перейти по ссылке' },
      ],
      correct: 'call',
      right: 'по голосу сразу ясно, друг ли это. а <mark class="is-ring">код</mark> из СМС не говорят никому.',
      wrong: '<mark class="is-ring">код</mark> из СМС открывает вход в твой аккаунт. сначала позвони другу и узнай, он ли пишет.',
    },
    {
      id: 'rush', title,
      text: '«Ваш аккаунт нарушил правила. Срочно пришлите пароль».',
      options: [
        { id: 'send', text: 'пришлю пароль' },
        { id: 'adult', text: 'покажу взрослым' },
        { id: 'reply', text: 'отвечу незнакомцу' },
        { id: 'link', text: 'открою ссылку' },
      ],
      correct: 'adult',
      right: 'слово <mark class="is-line">срочно</mark> торопит, чтобы не дать тебе подумать. настоящая поддержка пароль не просит.',
      wrong: 'слово <mark class="is-line">срочно</mark> — ловушка: тебя торопят и пугают. не отвечай и покажи сообщение взрослым.',
    },
    {
      id: 'prize', title,
      text: 'Незнакомец обещает телефон за фото и домашний адрес.',
      options: [
        { id: 'address', text: 'назову адрес' },
        { id: 'photo', text: 'отправлю фото' },
        { id: 'block', text: 'заблокирую и расскажу' },
        { id: 'other', text: 'попрошу другой приз' },
      ],
      correct: 'block',
      right: 'твои <mark>фото</mark> и <mark>адрес</mark> дороже любого приза. заблокировать и рассказать взрослым — лучший ход.',
      wrong: '<mark>фото</mark> и <mark>адрес</mark> незнакомцам не отправляют, даже за подарок. заблокируй его и расскажи взрослым.',
    },
    {
      id: 'secret', title,
      text: 'Друг просит сохранить неприятное сообщение в секрете.',
      options: [
        { id: 'delete', text: 'удалю и промолчу' },
        { id: 'share', text: 'перешлю всем' },
        { id: 'threat', text: 'отвечу угрозой' },
        { id: 'adult', text: 'расскажу взрослому' },
      ],
      correct: 'adult',
      right: '<span data-advice>рассказать взрослому — не значит предать. так ты помогаешь и себе, и другу.</span>',
      wrong: '<span data-advice>плохие секреты хранить не нужно. не удаляй сообщение и покажи его взрослому, которому доверяешь.</span>',
      /* совет спокойно проявляется, без тряски */
      accent: (box) => animate($('[data-advice]', box), [{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: ease('out'), delay: time('close') }),
    },
    {
      id: 'friend', title,
      text: 'Как проверить, что пишет настоящий друг?',
      options: [
        { id: 'call', text: 'позвонить другу' },
        { id: 'avatar', text: 'поверить аватарке' },
        { id: 'code', text: 'выслать код' },
        { id: 'likes', text: 'проверить лайки' },
      ],
      correct: 'call',
      right: 'аватарку и имя легко скопировать, а голос друга ты узнаешь.',
      wrong: 'аватарку, имя и лайки легко подделать. надёжнее позвонить другу или спросить при встрече.',
      /* последний ответ завершает батарейку */
      accent: (box) => animate($('.P_TestBattery ol', box.closest('.P_TestCard')), [
        { transform: 'none' }, { transform: `scale(${1 + 0.06 * amp()})`, offset: 0.5 }, { transform: 'none' },
      ], { duration: time('pop'), easing: ease('travel'), delay: time('close') }),
    },
  ];

  /* вход: Зоя появляется справа и наклоняется к кнопке */
  scene('.P_TestStart', (el) => {
    const hero = $('.A_Hero', el);
    animate(hero, [
      { opacity: 0, translate: `calc(-50% + ${px(28)}) -50%` }, { opacity: 1, translate: '-50% -50%' },
    ], { duration: 380, easing: ease('enter') });
    animate($('.A_Hero__gesture', hero), [
      { transform: 'none' }, { transform: `rotate(${-3 * amp()}deg)`, offset: 0.45 }, { transform: 'none' },
    ], { duration: time('travel'), easing: ease('travel'), delay: 380 });
  });

  window.Cifrik.test({
    id: 'who',
    questions,
    /* после счёта Зоя коротко кивает, а ниже проявляется история */
    onResult: (screen) => {
      const pause = calm() ? 0 : time('pop');
      animate($('.A_Hero__gesture', screen), [
        { transform: 'none' }, { transform: `translateY(${px(8)}) rotate(${2 * amp()}deg)`, offset: 0.45 }, { transform: 'none' },
      ], { duration: 320, easing: ease('travel'), delay: pause });
      animate($('.O_Story'), [{ opacity: 0 }, { opacity: 1 }], { duration: time('open'), easing: ease('out'), delay: pause });
    },
  });
})();
