/* цифрик · статья «кто пишет тебе в личку?»: что ответить незнакомцу */
(() => {
  'use strict';
  const { $, $$, animate, gesture, time, calm } = window.Cifrik;
  const box = $('.P_ArticleReply');
  const note = $('[role="status"]', box);
  const buttons = $$('.P_ArticleReply__actions button', box);
  let timer;

  buttons.forEach((button) => button.addEventListener('click', () => {
    clearTimeout(timer);
    buttons.forEach((other) => {
      other.setAttribute('aria-pressed', other === button);
      other.classList.remove('is-right', 'is-wrong');
    });
    button.classList.add(button.hasAttribute('data-right') ? 'is-right' : 'is-wrong');
    /* сначала видно, о чём просят, потом совет Зои */
    $('mark', box).classList.add('is-on');
    timer = setTimeout(() => {
      $('span', note).textContent = button.dataset.hint;
      animate(note, [{ opacity: 0 }, { opacity: 1 }], { duration: time('close') });
      gesture($('[data-hero]', box));
    }, calm() ? 0 : time('close'));
  }));
})();
