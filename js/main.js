/* цифрик · поведение главной
   Скрипты цепляются к тем же UDF-классам, что и стили. */

(() => {
  'use strict';

  /* M_InteractiveCard: кнопка «+» раскрывает подробности */
  document.querySelectorAll('.M_InteractiveCard').forEach((card) => {
    const toggle = card.querySelector('.A_IconButton--plus');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      const open = card.classList.toggle('M_InteractiveCard--open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  });

  /* M_Nav: подсвечиваем пункт той секции, что сейчас на экране */
  const navItems = [...document.querySelectorAll('.M_Nav .A_NavItem')];
  const targets = navItems
    .map((item) => {
      const id = item.getAttribute('href').slice(1);
      return { item, el: id === 'top' ? document.querySelector('.P_Hero') : document.getElementById(id) };
    })
    .filter((t) => t.el);

  const setActive = (activeItem) => {
    navItems.forEach((item) => {
      const isActive = item === activeItem;
      item.classList.toggle('A_NavItem--active', isActive);
      if (isActive) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window && targets.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const t = targets.find((x) => x.el === entry.target);
          if (t) setActive(t.item);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach((t) => observer.observe(t.el));
  }

  /* O_SubscribeForm: проверка почты без перезагрузки */
  const form = document.querySelector('.O_SubscribeForm');
  if (form) {
    const field = form.querySelector('.M_SubscribeField');
    const input = form.querySelector('.A_Input');
    const status = form.querySelector('.O_SubscribeForm__status');
    const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

    const show = (text, ok) => {
      status.textContent = text;
      status.classList.toggle('O_SubscribeForm__status--ok', ok);
      status.classList.toggle('O_SubscribeForm__status--error', !ok);
      field.classList.toggle('M_SubscribeField--error', !ok);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!isEmail(input.value)) {
        show('похоже, в почте опечатка — проверь адрес', false);
        input.focus();
        return;
      }
      show('ура! теперь мы друзья — жди письмо', true);
      form.reset();
    });

    input.addEventListener('input', () => {
      if (field.classList.contains('M_SubscribeField--error') && isEmail(input.value)) {
        field.classList.remove('M_SubscribeField--error');
        status.textContent = '';
      }
    });
  }

  /* Режим проверки UDF: если включён в стайлгайде — подсвечиваем уровни и здесь */
  const KEY = 'tsifrik-udf-outline';
  let udfOn = false;
  try { udfOn = localStorage.getItem(KEY) === '1'; } catch (e) { /* хранилище недоступно */ }
  if (udfOn) {
    document.body.classList.add('udf-outline');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'UDF_Toggle';
    btn.innerHTML = '<span><i style="background:#e76ade"></i>A <i style="background:#986aff"></i>M <i style="background:#2b87ef"></i>O <i style="background:#469e3c"></i>W</span><b>выключить</b>';
    btn.addEventListener('click', () => {
      document.body.classList.remove('udf-outline');
      try { localStorage.removeItem(KEY); } catch (e) { /* ничего */ }
      btn.remove();
    });
    document.body.append(btn);
  }

  /* O_Marquee: повторяем ленту, чтобы бегущая строка шла без разрыва.
     Четырёх копий хватает для экранов шириной до 4320px. */
  const track = document.querySelector('.O_Marquee__track');
  if (track) {
    const copies = 4;
    const items = [...track.children];
    for (let i = 1; i < copies; i += 1) track.append(...items.map((n) => n.cloneNode(true)));
    track.style.setProperty('--marquee-copies', copies);
  }
})();
