/* цифрик · тесты: карточки входят по очереди сразу при открытии страницы */
(() => {
  'use strict';
  const { $$, animate, ease, amp } = window.Cifrik;

  $$('[data-tests] > li').forEach((card, i) => animate(card, [
    { opacity: 0, transform: `translateY(calc(var(--px) * ${14 * amp()}))` }, { opacity: 1, transform: 'none' },
  ], { duration: 260, easing: ease('enter'), delay: i * 55 }));
})();
