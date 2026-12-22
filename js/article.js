/* цифрик · статья: содержание, переписка, вопрос, список дел
   Общий скрипт всех статей. Интерактив каждой статьи — js/article-<имя>.js
   Сценарии — раздел «Общий сценарий статьи» в Cifrik-motion.md */
(() => {
  'use strict';

  const { $, $$, animate, enter, gesture, scene, toast, time, ease, amp, calm, reduced } = window.Cifrik;
  const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

  /* ---------- обложка ---------- */
  scene('.P_ArticleCover', (cover) => {
    animate($('.P_ArticleCover__path', cover), [{ opacity: 0 }, { opacity: 1 }], { duration: time('feedback') });
    animate($('.P_ArticleCover__tags', cover), [{ opacity: 0 }, { opacity: 1 }], { duration: time('feedback') });
    animate($('.P_ArticleCover__hero .A_Hero__gesture', cover), [
      { opacity: 0, transform: `translateY(${18 * amp()}%)` }, { opacity: 1, transform: 'none' },
    ], { duration: time('pop'), easing: ease('enter') });
    /* замок один раз покачивается на 3° */
    animate($('.is-1 img', cover), [
      { transform: 'none' }, { transform: 'rotate(3deg)', offset: 0.3 }, { transform: 'rotate(-3deg)', offset: 0.7 }, { transform: 'none' },
    ], { duration: 640, easing: 'ease-in-out', delay: time('travel') });
  });

  /* ---------- содержание ---------- */
  const toc = $('.P_ArticleToc');
  const marker = $('.P_ArticleToc__marker');
  const links = $$('a', toc).map((link) => ({ link, target: $(link.hash) }));
  const fill = (battery, count) => $$('i', battery).forEach((cell, i) => cell.classList.toggle('is-on', i < count));
  let active = -1;

  const place = () => { if (active >= 0) marker.style.transform = `translateY(${links[active].link.offsetTop}px)`; };
  const spy = () => {
    if (!toc.offsetHeight) return;
    const next = Math.max(0, links.findLastIndex(({ target }) => target.getBoundingClientRect().top <= innerHeight / 3));
    if (next === active) return;
    links[active]?.link.removeAttribute('aria-current');
    active = next;
    links[active].link.setAttribute('aria-current', 'location');
    const count = Math.min(active + 1, 5);
    $('.P_ArticleToc__count').textContent = `${count} из 5`;
    fill(toc, count);
    place();
  };
  links.forEach(({ link, target }) => link.addEventListener('click', (e) => {
    e.preventDefault();
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth' });
    history.replaceState(null, '', link.hash);
  }));
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; spy(); });
  }, { passive: true });
  addEventListener('resize', () => { spy(); place(); });
  spy();

  /* ---------- переписка: реплики по очереди, когда до них дошли ---------- */
  const rows = $$('.P_ArticleChat li, .P_ArticleChat__note');
  const TYPING = ($('.P_ArticleChat ol').dataset.typing || '450 700 550 600').split(' ').map(Number); /* сколько «печатают» каждую реплику */
  if (!calm()) {
    const seen = new Set();
    let index = 0;
    let busy = false;
    rows.forEach((row) => row.classList.add('is-waiting'));

    const show = async (row, i) => {
      if (i < TYPING.length && !calm()) {
        const dots = document.createElement('span');
        dots.className = 'P_ArticleChat__typing';
        dots.setAttribute('aria-hidden', 'true');
        dots.append(...Array.from({ length: 3 }, () => document.createElement('i')));
        row.append(dots);
        [...dots.children].forEach((dot, n) => dot.animate([{ opacity: 0.3 }, { opacity: 1 }, { opacity: 0.3 }], { duration: 600, delay: n * 110, iterations: 2 }));
        await wait(TYPING[i]);
        dots.remove();
      }
      row.classList.remove('is-waiting');
      const side = (row.matches('.is-own') ? 8 : -8) * amp();
      animate(row, [{ opacity: 0, transform: `translateX(calc(var(--px) * ${side}))` }, { opacity: 1, transform: 'none' }], { duration: time('lift'), easing: ease('out') });
      if (row.matches('.P_ArticleChat__note')) gesture($('[data-hero]', row));
      await wait(110);
    };
    const talk = async () => {
      if (busy) return;
      busy = true;
      while (index < rows.length && seen.has(rows[index])) {
        const row = rows[index];
        await show(row, index);
        index += 1;
      }
      busy = false;
    };
    const watch = new IntersectionObserver((entries) => {
      entries.forEach(({ target, intersectionRatio, boundingClientRect }) => {
        if (intersectionRatio < 0.45 && boundingClientRect.bottom > 0) return;
        seen.add(target);
        watch.unobserve(target);
      });
      talk();
    }, { threshold: [0, 0.45] });
    rows.forEach((row) => watch.observe(row));
  }

  /* ---------- стоп, подумай ---------- */
  /* разбор лежит в разметке: data-hint у кнопки, [слово] выделяется, data-right — верный ответ */
  const quiz = $('.P_ArticleQuiz');
  const hint = $('.P_ArticleQuiz__hint', quiz);
  const answers = $$('button', quiz);
  let round = 0;

  scene('.P_ArticleQuiz', () => animate($('.P_ArticleQuiz__frame', quiz), [
    { opacity: 0.6, clipPath: 'inset(0 100% 0 0)' }, { opacity: 0.6, clipPath: 'inset(0)', offset: 0.6 }, { opacity: 0, clipPath: 'inset(0)' },
  ], { duration: 600, easing: ease('travel') }));

  const explain = async (text, right) => {
    const turn = round += 1;
    hint.classList.toggle('is-bad', !right);
    hint.replaceChildren(...text.split(/[[\]]/).map((part, i) => {
      if (i % 2 === 0) return part;
      const mark = document.createElement('mark');
      mark.textContent = part;
      return mark;
    }));
    animate(hint, [{ opacity: 0 }, { opacity: 1 }], { duration: time('feedback') });
    /* признаки отмечаются по одному */
    for (const mark of $$('mark', hint)) {
      if (!reduced.matches) await wait(220);
      if (turn !== round) return;
      mark.classList.add('is-on');
    }
  };
  answers.forEach((button) => button.addEventListener('click', () => {
    answers.forEach((other) => {
      other.setAttribute('aria-pressed', other === button);
      other.classList.remove('is-right', 'is-wrong');
    });
    const right = button.hasAttribute('data-right');
    button.classList.add(right ? 'is-right' : 'is-wrong');
    explain(button.dataset.hint, right);
  }));

  /* ---------- появление рядов ---------- */
  ['.P_ArticleSteps', '.P_ArticleTodo'].forEach((selector) => scene(selector, (list) => {
    [...list.children].forEach((item, i) => enter(item, i * 60));
  }));

  /* ---------- для взрослых ---------- */
  const adult = $('.P_ArticleAdult button');
  const adultText = $('.P_ArticleAdult__text');
  adult.addEventListener('click', () => {
    const open = adult.getAttribute('aria-expanded') !== 'true';
    adult.setAttribute('aria-expanded', open);
    adultText.hidden = !open;
    if (open) animate(adultText, [{ opacity: 0, transform: 'translateY(calc(var(--px) * -6))' }, { opacity: 1, transform: 'none' }], { duration: time('open'), easing: ease('enter') });
    spy();
  });

  /* ---------- поделиться ---------- */
  $('[data-share]').addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast('ссылка скопирована');
    } catch (error) {
      if (error.name !== 'AbortError') toast('не получилось скопировать, возьми адрес из строки браузера');
    }
  });
})();
