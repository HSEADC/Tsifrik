/* цифрик · тест «Правда или фейк»: вопросы, разборы и движения Сени
   Акценты разбора — <mark>: их по очереди проявляет js/test.js */
(() => {
  'use strict';
  const { $, animate, gesture, scene, time, ease, amp, calm } = window.Cifrik;
  const title = 'правда или фейк?';
  const real = { id: 'real', text: 'правда' };

  /* вход: Сеня выглядывает снизу, затем наклоняется к тексту и кнопке */
  scene('.P_TestStart', (el) => {
    const body = $('.A_Hero__gesture', el);
    animate(body, [{ transform: `translateY(${6 * amp()}%)` }, { transform: 'none' }], { duration: time('peek'), easing: ease('enter') })
      .then(() => !calm() && animate(body, [{ transform: 'none' }, { transform: `rotate(${-3 * amp()}deg)` }, { transform: 'none' }], { duration: time('travel'), easing: ease('travel') }));
  });

  window.Cifrik.test({
    id: 'fake',
    questions: [
      {
        id: 'school-closed', title, text: '«завтра все школы закрыты!» — а источника нет.',
        options: [{ id: 'fake', text: 'фейк / не проверено' }, real], correct: 'fake',
        right: 'у новости <mark class="is-quick">нет источника</mark>, поэтому верить рано. загляни на сайт школы или спроси взрослых.',
        wrong: 'у новости <mark class="is-quick">нет источника</mark>. пока её не подтвердили школа или взрослые, верить рано.',
      },
      {
        id: 'timetable', title, text: 'на школьном сайте опубликовано расписание занятий.',
        options: [{ id: 'fake', text: 'фейк' }, real], correct: 'real',
        right: '<mark>школьный сайт</mark> — официальный источник. расписание там публикует сама школа.',
        wrong: 'это правда: <mark>школьный сайт</mark> — официальный источник, расписание там публикует сама школа.',
      },
      {
        id: 'strange-photo', title, text: 'фото с необычным событием без автора и даты: можно верить сразу?',
        options: [{ id: 'fake', text: 'фейк / не проверено' }, real], correct: 'fake',
        right: '<mark>нет автора</mark> и <mark>нет даты</mark> — фото могли подделать или взять из старой истории.',
        wrong: 'сразу верить нельзя: <mark>нет автора</mark> и <mark>нет даты</mark>. фото могли подделать или взять из старой истории.',
      },
      {
        id: 'square-eyes', title, text: '«если смотреть в экран час, глаза станут квадратными».',
        options: [{ id: 'fake', text: 'фейк' }, real], correct: 'fake',
        right: '<mark class="is-quick">это миф</mark>: форма глаз не изменится. но глаза устают, так что делай перерывы.',
        wrong: '<mark class="is-quick">это миф</mark>: форма глаз от экрана не меняется. глаза могут только устать, поэтому нужны перерывы.',
      },
      {
        id: 'museum', title, text: 'официальный музей разместил дату выставки на своём сайте.',
        options: [{ id: 'fake', text: 'фейк' }, real], correct: 'real',
        right: '<mark>сайт музея</mark> — первоисточник: о своей выставке музей знает точнее всех.',
        wrong: 'это правда: <mark>сайт музея</mark> — первоисточник, о своей выставке он знает точнее всех.',
      },
    ],
    /* после счёта Сеня показывает дорогу, ниже проявляется статья */
    onResult: (screen) => {
      animate($('.P_TestStory'), [{ opacity: 0 }, { opacity: 1 }], { duration: time('open'), easing: ease('enter'), delay: calm() ? 0 : time('pop') });
      if (!calm()) setTimeout(() => gesture($('[data-hero]', screen)), time('pop'));
    },
  });
})();
