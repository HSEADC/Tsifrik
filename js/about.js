/* цифрик · о нас: сценарии из Cifrik-motion.md, раздел «О нас», и аккордеон вопросов */
(() => {
  'use strict';

  const { $, $$, animate, gesture, scene, time, ease, amp, reduced } = window.Cifrik;
  const px = (n) => `calc(var(--px) * ${n * amp()})`;
  const rise = (el, distance, delay = 0) => animate(el, [
    { opacity: 0, transform: `translateY(${px(distance)})` }, { opacity: 1, transform: 'none' },
  ], { duration: time('enter'), easing: ease('enter'), delay });
  /* место карточки в своём ряду: на узком экране ряд короче, и задержки нет */
  const column = (card) => [...card.parentElement.children].filter((el) => el.offsetTop === card.offsetTop).indexOf(card);

  /* обложка: Сеня и Хеша входят с двух сторон, петля живёт в transform, поэтому вход в translate */
  scene('.P_AboutCover', (el) => [['.is-senya', 20], ['.is-hesha', -20]].forEach(([hero, shift]) => animate($(hero, el), [
    { opacity: 0, translate: `calc(-50% + ${px(shift)}) -50%` }, { opacity: 1, translate: '-50% -50%' },
  ], { duration: 460, easing: ease('enter') })));

  scene('.P_AboutMission', (el) => {
    el.classList.add('is-in');
    $$('[data-mission]', el).forEach((item, i) => rise(item, 12, i ? 80 : 0));
  });

  scene('.P_AboutValues__card', (card) => animate($('img', card), [
    { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(50% at 50% 50%)' },
  ], { duration: 280, easing: ease('travel'), delay: column(card) * 70 }));

  /* команда: сначала средняя плитка, затем соседние, затем подписи */
  scene('.P_AboutTeam', (el) => {
    el.classList.add('is-in');
    [...el.children].forEach((card, i) => {
      rise(card, 12, i === 1 ? 0 : 80);
      rise($('.P_AboutTeam__text', card), 8, 160);
    });
  });
  $$('.P_AboutTeam__card').forEach((card) => {
    const play = () => gesture($('[data-hero]', card));
    card.addEventListener('focusin', (e) => !card.contains(e.relatedTarget) && e.target.matches(':focus-visible') && play());
    card.addEventListener('mouseenter', play);
  });

  scene('.P_AboutAudience__card', (card) => {
    card.classList.add('is-in');
    rise(card, 10, column(card) * 55);
  });

  scene('.P_AboutKids', (el) => {
    el.classList.add('is-in');
    $$('.P_AboutKids__item', el).forEach((item, i) => rise(item, 12, i * 70));
    $$('.A_Icon', el).forEach((icon) => animate(icon, [
      { transform: 'none' }, { transform: `rotate(${4 * amp()}deg)`, offset: 0.45 }, { transform: 'none' },
    ], { duration: time('pop'), easing: ease('travel'), delay: 140 }));
  });

  /* «познакомиться с героями»: доехать до заголовка и один раз его подсветить */
  const title = $('#team-title');
  $('[data-to-team]').addEventListener('click', (e) => {
    e.preventDefault();
    history.replaceState(null, '', '#team');
    title.focus({ preventScroll: true });
    $('#team').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth' });
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      const glow = 'color-mix(in srgb, var(--color-brand-violet) 30%, transparent)';
      animate(title, [
        { backgroundColor: 'transparent', boxShadow: '0 0 0 0 transparent' },
        { backgroundColor: glow, boxShadow: `0 0 0 ${px(8)} ${glow}`, offset: 0.4 },
        { backgroundColor: 'transparent', boxShadow: '0 0 0 0 transparent' },
      ], { duration: 400, easing: ease('out') });
    }, { rootMargin: '0px 0px -60% 0px', threshold: 1 });
    seen.observe(title);
  });

  /* частые вопросы: закрытый ответ скрыт от Tab через visibility, фокус остаётся на вопросе */
  $$('.P_AboutFaq__item').forEach((item) => {
    const button = $('button', item);
    button.addEventListener('click', () => button.setAttribute('aria-expanded', item.toggleAttribute('data-open')));
  });
})();
