/* цифрик · тест
   Общая логика трёх тестов. Вопросы и ответы лежат в js/test-<имя>.js:

   Cifrik.test({
     id: 'who',
     questions: [{
       id: 'code', title: 'Что ты сделаешь?', text: '…',
       options: [{ id: 'send', text: 'отправить код' }, …],
       correct: 'call',
       right: 'почему верно', wrong: 'что не так',       // можно <mark>…</mark>
       accent: (box) => {},                              // движение в разборе, по желанию
     }],
     onResult: (screen, score) => {},                    // движение героя, по желанию
   });

   Адреса экранов: #q1 … #q5 и #result. Ответы хранятся до закрытия вкладки. */
(() => {
  'use strict';
  const { $, $$, animate, gesture, time, ease, amp, calm } = window.Cifrik;

  window.Cifrik.test = ({ id, questions, onResult }) => {
    const total = questions.length;
    const key = `cifrik-test-${id}`;
    const screens = $$('[data-screen]');
    const question = $('.P_TestQuestion');
    const card = $('.P_TestCard', question);
    const body = $('.P_TestCard__body', card);
    const heading = $('h2', card);
    const text = $('.P_TestCard__text', card);
    const tag = $('.P_TestTag', card);
    const battery = $('.P_TestBattery', card);
    const list = $('.P_TestAnswers', card);
    const feedback = $('.P_TestFeedback', card);
    const verdict = $('.P_TestFeedback__text', feedback);
    const next = $('button', feedback);
    const result = $('.P_TestResult');
    const score = $('.P_TestResult__score', result);
    const pageTitle = document.title;

    /* ---------- состояние ---------- */
    let answers = {};
    try { answers = JSON.parse(sessionStorage.getItem(key)) || {}; } catch { /* хранилище недоступно */ }
    const known = (q) => q.options.some((option) => option.id === answers[q.id]);
    const save = () => { try { sessionStorage.setItem(key, JSON.stringify(answers)); } catch { /* ответы живут до перезагрузки */ } };
    const isRight = (q) => answers[q.id] === q.correct;
    const firstOpen = () => questions.findIndex((q) => !known(q));

    /* ---------- экраны ---------- */
    let shown = '';
    const show = (name) => {
      screens.forEach((el) => { el.hidden = !el.dataset.screen.split(' ').includes(name); });
      shown = name;
    };
    const drawBattery = (index) => {
      $$('li', battery).forEach((cell, i) => {
        const q = questions[i];
        cell.className = known(q) ? (isRight(q) ? 'is-right' : 'is-wrong') : (i === index ? 'is-current' : '');
      });
      $('span', battery).textContent = `${index + 1} из ${total}`;
      const right = questions.filter((q) => known(q) && isRight(q)).length;
      battery.setAttribute('aria-label', `вопрос ${index + 1} из ${total}, верных ответов: ${right}`);
    };
    /* карточка всегда по центру: когда меняется её высота, она плавно доезжает до нового места */
    const settle = (from) => {
      const shift = from - card.offsetTop;
      if (shift && !calm()) animate(card, [{ transform: `translateY(${shift}px)` }, { transform: 'none' }], { duration: time('close'), easing: ease('travel') });
    };
    const drawAnswer = (q, live) => {
      const from = card.offsetTop;
      const right = isRight(q);
      $$('button', list).forEach((button) => {
        const chosen = button.dataset.option === answers[q.id];
        button.setAttribute('aria-disabled', 'true');
        button.setAttribute('aria-pressed', chosen);
        button.classList.toggle('is-chosen', chosen);
        button.classList.toggle('is-right', button.dataset.option === q.correct);
        button.classList.toggle('is-wrong', chosen && !right);
      });
      feedback.hidden = false;
      feedback.classList.toggle('is-bad', !right);
      verdict.innerHTML = `<b>${right ? 'верно' : 'не совсем'}</b>${right ? q.right : q.wrong}`;
      next.textContent = questions.indexOf(q) === total - 1 ? 'узнать результат' : 'дальше';
      drawBattery(questions.indexOf(q));
      if (live) {
        settle(from);
        /* на невысоком экране разбор и кнопка «дальше» сами попадают в поле зрения */
        feedback.scrollIntoView({ block: 'nearest', behavior: calm() ? 'instant' : 'smooth' });
      }
      const marks = $$('mark', verdict);
      if (!live || calm()) { marks.forEach((mark) => mark.classList.add('is-on')); return; }
      animate(feedback, [{ opacity: 0, transform: `translateY(calc(var(--px) * ${8 * amp()}))` }, { opacity: 1, transform: 'none' }], { duration: time('close'), easing: ease('enter') });
      marks.forEach((mark, i) => setTimeout(() => mark.classList.add('is-on'), time('close') + i * 80));
      q.accent?.(feedback);
    };
    const drawQuestion = (index) => {
      const q = questions[index];
      tag.textContent = `вопрос ${index + 1} из ${total}`;
      heading.textContent = q.title;
      text.textContent = q.text;
      list.replaceChildren(...q.options.map((option) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.option = option.id;
        button.textContent = option.text;
        button.setAttribute('aria-pressed', 'false');
        return button;
      }));
      feedback.hidden = true;
      verdict.replaceChildren();
      drawBattery(index);
      if (known(q)) drawAnswer(q, false);
    };

    let current = -1;
    let token = 0;
    const openQuestion = async (index, focus) => {
      const mine = ++token;
      const swap = shown === 'question' && current !== index;
      const back = index < current;
      const shift = 12 * amp() * (back ? -1 : 1);
      if (swap) await animate(body, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(calc(var(--px) * ${-shift}))` }], { duration: 140, easing: ease('exit'), fill: 'forwards' });
      if (mine !== token) return;
      const entering = shown !== 'question';
      const from = card.offsetTop;
      current = index;
      drawQuestion(index);
      show('question');
      body.getAnimations().forEach((run) => run.cancel());
      if (entering) {
        scrollTo({ top: 0, behavior: 'instant' });
        animate(card, [{ opacity: 0, transform: `translateY(calc(var(--px) * ${14 * amp()}))` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: ease('enter') });
      } else if (swap) animate(body, [{ opacity: 0, transform: `translateX(calc(var(--px) * ${shift}))` }, { opacity: 1, transform: 'none' }], { duration: 200, easing: ease('enter') });
      if (swap) settle(from);
      document.title = `Вопрос ${index + 1} из ${total} · ${pageTitle}`;
      if (focus) heading.focus({ preventScroll: true });
      if (swap || card.getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: 'instant' });
    };
    const openResult = (focus) => {
      token += 1;
      current = -1;
      const sum = questions.filter(isRight).length;
      $('span', score).textContent = sum;
      score.setAttribute('aria-label', `итог: ${sum} из ${total}`);
      show('result');
      scrollTo({ top: 0, behavior: 'instant' });
      document.title = `Итог · ${pageTitle}`;
      if (focus) score.focus({ preventScroll: true });
      if (!focus) return;
      if (sum) animate($('span', score), [{ transform: 'scale(.88)' }, { transform: 'scale(1.04)', offset: 0.68 }, { transform: 'none' }], { duration: time('pop'), easing: ease('enter') });
      if (onResult) onResult(result, sum);
      else setTimeout(() => gesture($('[data-hero]', result)), calm() ? 0 : time('pop'));
    };

    /* ---------- адреса ---------- */
    const route = (focus = true) => {
      const step = /^#q([1-9]\d*)$/.exec(location.hash);
      const open = firstOpen();
      if (location.hash === '#result' && open === -1) return openResult(focus);
      if (step || location.hash === '#result') {
        /* нельзя перескочить через вопрос без ответа */
        const last = open === -1 ? total - 1 : open;
        const index = Math.min(step ? step[1] - 1 : last, last);
        if (location.hash !== `#q${index + 1}`) history.replaceState(null, '', `#q${index + 1}`);
        return openQuestion(index, focus);
      }
      token += 1;
      current = -1;
      const returning = shown && shown !== 'start';
      show('start');
      document.title = pageTitle;
      if (returning) scrollTo({ top: 0, behavior: 'instant' });
      return undefined;
    };
    const go = (hash) => { history.pushState(null, '', hash); route(); };
    addEventListener('popstate', () => route());

    /* ---------- события ---------- */
    $('[data-start]').addEventListener('click', (e) => {
      e.preventDefault();
      /* пройденный тест начинается заново, начатый продолжается */
      const open = firstOpen();
      if (open === -1) { answers = {}; save(); }
      go(`#q${Math.max(open, 0) + 1}`);
    });
    $('[data-retry]').addEventListener('click', () => {
      answers = {};
      save();
      go('#q1');
    });
    let marking = false;
    list.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      const q = questions[current];
      if (!button || !q || known(q) || marking) return;
      answers[q.id] = button.dataset.option;
      save();
      marking = true;
      const mine = token;
      button.classList.add('is-chosen');
      button.setAttribute('aria-pressed', 'true');
      const press = animate(button, [{ transform: 'none' }, { transform: 'scale(.98)' }, { transform: 'none' }], { duration: 120, easing: ease('out') });
      press.then(() => {
        marking = false;
        if (mine === token) drawAnswer(q, true);
      });
    });
    next.addEventListener('click', () => {
      if (current < 0 || !known(questions[current])) return;
      go(current === total - 1 ? '#result' : `#q${current + 2}`);
    });

    $('ol', battery).replaceChildren(...questions.map(() => document.createElement('li')));
    route(false);
  };
})();
