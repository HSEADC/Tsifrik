/* цифрик · поведение и движение страниц
   Время и кривые берутся из токенов css/tokens.css, сценарии — из Cifrik-motion.md */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  /* ---------- движение ---------- */
  const token = (name) => getComputedStyle(root).getPropertyValue(`--motion-${name}`).trim();
  const time = (name) => parseFloat(token(`duration-${name}`));
  const ease = (name) => token(`easing-${name}`);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const amp = () => parseFloat(getComputedStyle(root).getPropertyValue('--amp')) || 1;
  const calm = () => reduced.matches || root.hasAttribute('data-paused');

  const animate = (el, frames, options) => {
    if (!el || reduced.matches) return Promise.resolve();
    const run = el.animate(frames, { fill: 'backwards', ...options });
    return run.finished.catch(() => {});
  };
  const enter = (el, delay = 0) => {
    el.classList.add('is-in');
    return animate(el, [
      { opacity: 0, transform: `translateY(calc(var(--px) * ${12 * amp()}))` },
      { opacity: 1, transform: 'none' },
    ], { duration: time('enter'), easing: ease('enter'), delay });
  };

  /* кнопка «анимации»: останавливает фоновое движение и помнит выбор */
  const setPaused = (paused) => {
    root.toggleAttribute('data-paused', paused);
    $$('[data-pause]').forEach((button) => {
      button.setAttribute('aria-pressed', paused);
      button.title = paused ? 'Включить анимацию' : 'Остановить анимацию';
      const state = $('.O_Aside__state', button);
      if (state) state.textContent = paused ? 'выкл' : 'вкл';
    });
  };
  const store = {
    get: () => { try { return localStorage.getItem('cifrik-pause') === '1'; } catch { return false; } },
    set: (value) => { try { localStorage.setItem('cifrik-pause', value ? '1' : '0'); } catch { /* режим без хранилища */ } },
  };
  setPaused(store.get());
  $$('[data-pause]').forEach((button) => button.addEventListener('click', () => {
    const paused = !root.hasAttribute('data-paused');
    setPaused(paused);
    store.set(paused);
  }));

  /* жесты героев: возвращаются в исходную позу */
  const GESTURES = {
    zoya: () => [[{ transform: 'none' }, { transform: `rotate(${3 * amp()}deg)`, offset: 0.43 }, { transform: 'none' }], 420],
    hesha: () => [[{ transform: 'none' }, { transform: `rotate(${-2 * amp()}deg)`, offset: 0.4 }, { transform: `rotate(${-2 * amp()}deg)`, offset: 0.57 }, { transform: 'none' }], 600],
    senya: () => [[{ transform: 'none' }, { transform: `translateX(calc(var(--px) * ${6 * amp()}))`, offset: 0.45 }, { transform: 'none' }], 460],
  };
  const gesture = (heroEl) => {
    const body = heroEl && $('.A_Hero__gesture', heroEl);
    if (!body || body.getAnimations().length) return;
    const [frames, duration] = GESTURES[heroEl.dataset.hero]();
    animate(body, frames, { duration, easing: ease('travel') });
  };
  $$('[data-gesture]').forEach((button) => {
    const play = () => gesture($('[data-hero]', button));
    button.addEventListener('click', play);
    button.addEventListener('focus', () => button.matches(':focus-visible') && play());
  });

  /* сценарии секций: каждый играет один раз */
  const SCENES = {
    '.P_Cover': (el) => {
      const title = $('[data-reveal]', el);
      title.classList.add('is-in');
      animate(title, [{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { duration: 480, easing: ease('travel') });
    },
    '.P_Tone': (el) => {
      $$('[data-step]', el).forEach((step, i) => animate(step, [
        { opacity: 0, transform: `translateY(calc(var(--px) * ${12 * amp()}))` }, { opacity: 1, transform: 'none' },
      ], { duration: time('enter'), easing: ease('enter'), delay: 240 + i * 420 }));
      setTimeout(() => gesture($('[data-hero]', el)), calm() ? 0 : 900);
    },
    '.W_Guide': (el) => animate(el, [{ clipPath: 'inset(-20% 120% -20% -20%)' }, { clipPath: 'inset(-20%)' }], { duration: 360, easing: ease('travel') }),
    '.P_IconZone__scheme': (el) => animate($('svg', el), [{ clipPath: 'inset(-10% 110% -10% -10%)' }, { clipPath: 'inset(-10%)' }], { duration: 360, easing: ease('travel') }),
    '[data-grid]': (el) => $$('.M_Grid__cols', el).forEach((cols) => animate(cols, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 300, easing: ease('travel') })),
    '.P_Icons': (el) => $$('img', el).forEach((img, i) => animate(img, [
      { opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.68 }, { opacity: 1, transform: 'none' },
    ], { duration: time('pop'), easing: ease('enter'), delay: Math.min(i % 8, 3) * 55 })),
    '[data-peek]': (el) => {
      const body = $('.A_Hero__gesture', el);
      animate(body, [{ transform: `translateY(${18 * amp()}%)` }, { transform: 'none' }], { duration: time('travel'), easing: ease('enter') });
    },
  };
  const STAGGER = '[data-stagger], .P_Values, .P_HeroRow, .P_Emotions, .P_Colors, .P_Steps';
  const once = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    once.unobserve(target);
    if (target.matches('[data-enter]')) {
      const items = target.matches(STAGGER) ? [...target.children] : [];
      if (items.length) {
        target.classList.add('is-in');
        items.forEach((item, i) => enter(item, Math.min(i, 3) * 55));
      } else enter(target);
    }
    Object.entries(SCENES).forEach(([sel, play]) => target.matches(sel) && play(target));
  }), { threshold: 0.2 });
  $$(['[data-enter]', ...Object.keys(SCENES)].join()).forEach((el) => once.observe(el));
  /* сценарий страницы: Cifrik.scene('.P_HomeHero', (el) => { … }) */
  const scene = (selector, play) => {
    SCENES[selector] = play;
    $$(selector).forEach((el) => { once.unobserve(el); once.observe(el); });
  };

  /* фоновое покачивание только у видимых секций */
  const live = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    target.classList.toggle('in-view', isIntersecting);
  }));
  $$('[data-scene]').forEach((el) => live.observe(el));

  /* ---------- оглавление ---------- */
  const aside = $('.O_Aside');
  const marker = $('.O_Aside__marker');
  const links = $$('a.O_Aside__link').map((link) => ({ link, target: $(link.hash) }));
  let active = null;
  const place = () => {
    if (!active || !aside?.offsetHeight) return;
    marker.style.opacity = 1;
    marker.style.transform = `translateY(${active.link.offsetTop}px)`;
  };
  const spy = () => {
    if (!aside?.offsetHeight) return;
    /* раздел активен с верхней трети экрана, блок внутри раздела — когда дошёл до шапки */
    const line = (target) => (target.matches('.P_Section') ? innerHeight / 3 : parseFloat(getComputedStyle(target).scrollMarginTop) + 2);
    const atEnd = innerHeight + scrollY >= root.scrollHeight - 2;
    const passed = links.filter(({ target }) => target.getBoundingClientRect().top <= line(target));
    const next = (atEnd ? links.at(-1) : passed.at(-1)) || links[0];
    if (next === active) return;
    active = next;
    links.forEach(({ link }) => link.removeAttribute('aria-current'));
    next.link.setAttribute('aria-current', 'location');
    place();
    const top = next.link.offsetTop;
    if (top < aside.scrollTop || top + next.link.offsetHeight * 2 > aside.scrollTop + aside.clientHeight) aside.scrollTop = top - aside.clientHeight / 2;
  };
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; spy(); });
  }, { passive: true });

  /* ---------- раскрывающиеся меню ---------- */
  const disclosure = (button, panel, motion) => {
    const set = async (open, focus) => {
      if ((button.getAttribute('aria-expanded') === 'true') === open) return;
      button.setAttribute('aria-expanded', open);
      if (open) {
        panel.hidden = false;
        motion.open(panel);
      } else {
        if (focus) button.focus();
        await animate(panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(calc(var(--px) * -6))' }], { duration: time('exit'), easing: ease('exit') });
        if (button.getAttribute('aria-expanded') === 'false') panel.hidden = true;
      }
    };
    button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && !panel.hidden && set(false, true));
    panel.addEventListener('click', (e) => e.target.closest('a, [data-dialog]') && set(false));
    return set;
  };
  const openPanel = (panel) => {
    animate(panel, [{ opacity: 0, transform: 'translateY(calc(var(--px) * -12))' }, { opacity: 1, transform: 'none' }], { duration: time('open'), easing: ease('enter') });
    $$('li', panel).forEach((li, i) => animate(li, [{ opacity: 0, transform: 'translateY(calc(var(--px) * 8))' }, { opacity: 1, transform: 'none' }], { duration: time('open'), easing: ease('enter'), delay: Math.min(i, 5) * 35 }));
  };
  const burger = $('.O_Header__burger');
  const menu = $('#menu');
  const setMenu = disclosure(burger, menu, { open: openPanel });
  document.addEventListener('pointerdown', (e) => !e.target.closest('.O_Header') && setMenu(false));

  const sectionsBar = $('.O_Sections__bar');
  if (sectionsBar) {
    const sectionsLabel = $('span', sectionsBar);
    disclosure(sectionsBar, $('#sections-list'), { open: openPanel });
    new MutationObserver(() => {
      sectionsLabel.textContent = sectionsBar.getAttribute('aria-expanded') === 'true' ? 'Закрыть меню ×' : 'Разделы стайлгайда';
    }).observe(sectionsBar, { attributeFilter: ['aria-expanded'] });
  }

  addEventListener('resize', () => {
    if (!burger.offsetWidth) setMenu(false);
    place();
    spy();
  });

  /* ---------- промпты ---------- */
  $$('[data-accordion]').forEach((box) => {
    const button = $('[aria-expanded]', box);
    button.addEventListener('click', () => {
      button.setAttribute('aria-expanded', box.toggleAttribute('data-open'));
    });
  });

  /* ---------- сообщение внизу экрана ---------- */
  const toastEl = $('.O_Toast');
  let toastTimer;
  const toast = (text) => {
    toastEl.textContent = text;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2400);
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch { /* нет доступа к буферу, копируем через поле */ }
    const field = document.createElement('textarea');
    field.value = text;
    field.className = 'visually-hidden';
    document.body.append(field);
    field.select();
    const done = document.execCommand('copy');
    field.remove();
    if (!done) throw new Error('copy');
  };
  $$('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
    try {
      await copy(button.dataset.copy);
      toast(`${button.dataset.copy} скопирован`);
    } catch {
      toast('не получилось скопировать, выдели код вручную');
    }
    button.focus({ preventScroll: true });
  }));

  /* data-soon: страницы ещё нет. Появится — убери атрибут у ссылки */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-soon]');
    if (!link) return;
    e.preventDefault();
    toast('эта страница ещё не готова');
  });

  /* ---------- окна ---------- */
  const ERRORS = {
    email: (field) => (field.value.trim() ? 'проверь адрес: например, parent@mail.ru' : 'напиши почту родителя'),
    message: () => 'напиши пару слов об идее',
  };
  const SUCCESS = { subscribe: 'готово, письмо придёт на эту почту', 'idea-form': 'спасибо, идея у нас' };

  /* Адрес приёма заявок — атрибут action у формы. Без него окно работает как демо. */
  const send = async (form) => {
    if (!form.hasAttribute('action')) return { demo: true };
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
    if (!response.ok) throw new Error(response.status);
    return { demo: false };
  };

  $$('.O_Dialog').forEach((dialog) => {
    const form = $('form', dialog);
    const field = $('.O_Dialog__field', dialog);
    const status = $('.O_Dialog__status', dialog);
    const submit = $('[type="submit"]', dialog);
    const label = submit.textContent;
    let opener;
    let pending = false;

    const say = (text = '', type = '') => {
      status.textContent = text;
      status.className = `O_Dialog__status ${type}`;
      field.toggleAttribute('aria-invalid', false);
      if (type === 'is-error') field.setAttribute('aria-invalid', 'true');
      if (text) animate(status, [{ opacity: 0 }, { opacity: 1 }], { duration: time('close'), easing: ease('out') });
    };
    const close = async () => {
      if (!dialog.open) return;
      await animate(dialog, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(calc(var(--px) * -6))' }], { duration: time('exit'), easing: ease('exit'), fill: 'forwards' });
      dialog.close();
      dialog.getAnimations().forEach((run) => run.cancel());
    };
    $$(`[data-dialog="${dialog.id}"]`).forEach((button) => button.addEventListener('click', () => {
      opener = button;
      say();
      dialog.showModal();
      field.focus();
      animate(dialog, [{ opacity: 0, transform: 'translateY(calc(var(--px) * 12)) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: time('open'), easing: ease('enter') });
      if (!reduced.matches) dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time('exit'), pseudoElement: '::backdrop' });
    }));
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dialog.addEventListener('click', (e) => e.target === dialog && close());
    dialog.addEventListener('close', () => (opener?.offsetParent ? opener : burger).focus({ preventScroll: true }));
    $('[data-close]', dialog).addEventListener('click', close);
    field.addEventListener('input', () => field.hasAttribute('aria-invalid') && say());

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (pending) return;
      if (!field.value.trim() || !field.checkValidity()) {
        say(ERRORS[field.name](field), 'is-error');
        field.focus();
        return;
      }
      pending = true;
      submit.setAttribute('aria-disabled', 'true');
      const slow = setTimeout(() => { submit.textContent = 'отправляем…'; }, 250);
      try {
        const { demo } = await send(form);
        say(`✓ ${demo ? 'всё заполнено верно. это демо: отправка ещё не подключена' : SUCCESS[dialog.id]}`, 'is-ok');
        if (!demo) form.reset();
      } catch {
        say('не получилось отправить. проверь интернет и попробуй ещё раз', 'is-error');
      }
      clearTimeout(slow);
      submit.textContent = label;
      submit.removeAttribute('aria-disabled');
      pending = false;
    });
  });

  /* общее для скриптов страниц js/<страница>.js, они подключаются после main.js */
  window.Cifrik = { $, $$, animate, enter, gesture, scene, toast, time, ease, amp, calm, reduced };

  spy();
  document.fonts?.ready.then(() => { place(); spy(); });
})();
