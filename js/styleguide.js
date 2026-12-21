/* цифрик · поведение страницы стайлгайда */

(() => {
  'use strict';

  const root = getComputedStyle(document.documentElement);
  const token = (name) => root.getPropertyValue(name).trim();

  /* уведомление «скопировано» */
  const toast = document.querySelector('.SG_Toast');
  let toastTimer;
  const notify = (text) => {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('SG_Toast--visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('SG_Toast--visible'), 1600);
  };
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`скопировано: ${text}`);
    } catch (e) {
      notify(text);
    }
  };

  /* T: образцы цветов строятся из CSS-переменных — стайлгайд не расходится с кодом */
  document.querySelectorAll('[data-tokens]').forEach((box) => {
    box.dataset.tokens.split(/\s+/).forEach((name) => {
      const cssVar = `--color-${name}`;
      const value = token(cssVar);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'SG_Swatch';
      btn.innerHTML = `
        <span class="SG_Swatch__color" style="background: var(${cssVar})"></span>
        <span class="SG_Swatch__name">${cssVar}</span>
        <span class="SG_Swatch__value">${value}</span>`;
      btn.addEventListener('click', () => copy(`var(${cssVar})`));
      box.append(btn);
    });
  });

  document.querySelectorAll('[data-radii]').forEach((box) => {
    box.dataset.radii.split(/\s+/).forEach((name) => {
      const el = document.createElement('div');
      el.className = 'SG_Radius';
      el.innerHTML = `<div style="border-radius: var(--radius-${name})"></div><span>--radius-${name} · ${token(`--radius-${name}`)}</span>`;
      box.append(el);
    });
  });

  document.querySelectorAll('[data-spaces]').forEach((box) => {
    box.dataset.spaces.split(/\s+/).forEach((name) => {
      const el = document.createElement('div');
      el.className = 'SG_Space';
      el.innerHTML = `<div style="width: var(--space-${name}); height: var(--space-${name})"></div><span>--space-${name} · ${token(`--space-${name}`)}</span>`;
      box.append(el);
    });
  });

  /* имя класса копируется по клику */
  document.querySelectorAll('.SG_Code').forEach((code) => {
    code.title = 'нажми, чтобы скопировать';
    code.addEventListener('click', () => copy(code.textContent.trim()));
  });

  /* живые демо: «+» раскрывает карточку, как на главной */
  document.querySelectorAll('.M_InteractiveCard').forEach((card) => {
    const toggle = card.querySelector('.A_IconButton--plus');
    toggle?.addEventListener('click', () => {
      const open = card.classList.toggle('M_InteractiveCard--open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  });
  document.querySelectorAll('.SG_Demo form').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));

  /* подсветка уровней UDF; состояние запоминается и для главной */
  const KEY = 'tsifrik-udf-outline';
  const sw = document.getElementById('udf-outline');
  const apply = (on) => {
    document.querySelector('.SG_Main')?.classList.toggle('udf-outline', on);
    try { on ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) { /* без хранилища */ }
  };
  if (sw) {
    try { sw.checked = localStorage.getItem(KEY) === '1'; } catch (e) { sw.checked = false; }
    apply(sw.checked);
    sw.addEventListener('change', () => apply(sw.checked));
  }

  /* боковое меню подсвечивает текущий раздел */
  const links = [...document.querySelectorAll('.SG_Sidebar__link')];
  const sections = links.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.classList.toggle('SG_Sidebar__link--active', l.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach((s) => io.observe(s));
  }
})();
