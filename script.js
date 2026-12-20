/* Спортивна секція «Атлет» — інтерактив */
(() => {
  'use strict';
  document.documentElement.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  /* ---------- Дані розкладу ---------- */
  const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const DAY_FULL = ['Понеділок', 'Вівторок', 'Середа', 'Четвер', "П'ятниця", 'Субота'];
  const COACH = {
    'Силові тренування': 'Олександр Коваленко',
    'Кардіо': 'Ірина Мельник',
    'Розтяжка': 'Марія Бондар',
    'Кросфіт': 'Олександр Коваленко',
  };
  const LEVEL = {
    'Силові тренування': 'Середній',
    'Кардіо': 'Середній',
    'Розтяжка': 'Легкий',
    'Кросфіт': 'Високий',
  };
  const SESSIONS = [
    { day: 0, time: '17:00', name: 'Силові тренування' },
    { day: 1, time: '16:30', name: 'Кардіо' },
    { day: 2, time: '17:00', name: 'Силові тренування' },
    { day: 3, time: '16:30', name: 'Кардіо' },
    { day: 4, time: '16:00', name: 'Розтяжка' },
    { day: 5, time: '11:00', name: 'Кросфіт' },
  ];

  /* ---------- Розклад ---------- */
  const grid = $('#schedule-grid');
  const todayIdx = (new Date().getDay() + 6) % 7; // 0 = Пн … 6 = Нд

  function renderSchedule(filter = 'all') {
    grid.innerHTML = DAYS.map((d, i) => {
      const items = SESSIONS.filter((s) => s.day === i && (filter === 'all' || s.name === filter));
      // У неділю підсвічуємо понеділок як «Завтра»
      const isToday = i === todayIdx || (todayIdx === 6 && i === 0);
      const todayLabel = todayIdx === 6 ? 'Завтра' : 'Сьогодні';
      const slots = items.length
        ? items.map((s, k) => `
          <div class="slot" style="animation-delay:${k * 60 + i * 40}ms">
            <span class="slot__time"><svg class="icon" aria-hidden="true"><use href="#i-clock"/></svg>${s.time}</span>
            <span class="slot__name">${s.name}</span>
            <span class="slot__info">Рівень: ${LEVEL[s.name]}<br>Тренер: ${COACH[s.name]}</span>
            <button class="slot__btn" data-open-modal data-program="${s.name}" aria-label="Записатися: ${s.name}, ${DAY_FULL[i]} о ${s.time}">Записатися</button>
          </div>`).join('')
        : '<p class="day__empty">Вихідний</p>';
      return `
        <div class="day${isToday ? ' is-today' : ''}" aria-label="${DAY_FULL[i]}${isToday ? `, ${todayLabel.toLowerCase()}` : ''}">
          <div class="day__head">
            <span class="day__name">${d}</span>
            ${isToday ? `<span class="day__today">${todayLabel}</span>` : ''}
          </div>
          ${slots}
        </div>`;
    }).join('');
  }
  renderSchedule();

  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('.tab').forEach((t) => { t.classList.remove('is-active'); t.setAttribute('aria-pressed', 'false'); });
      tab.classList.add('is-active');
      tab.setAttribute('aria-pressed', 'true');
      renderSchedule(tab.dataset.filter);
    });
  });

  /* ---------- Шапка ---------- */
  const header = $('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Бургер ---------- */
  const burger = $('#burger');
  const nav = $('#nav');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    document.body.classList.toggle('is-locked', open);
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('.nav__link').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('resize', () => { if (window.innerWidth > 960 && nav.classList.contains('is-open')) setMenu(false); });

  /* ---------- Активний пункт меню ---------- */
  const links = $$('.nav__link');
  const sectionIds = ['programs', 'schedule', 'coaches', 'faq', 'contacts'];
  const setActive = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let current = 'top';
    sectionIds.forEach((id) => { const el = document.getElementById(id); if (el && el.offsetTop <= y) current = id; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = 'contacts';
    links.forEach((a) => {
      const on = a.getAttribute('href') === `#${current}`;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  setActive();
  window.addEventListener('scroll', setActive, { passive: true });

  /* ---------- Поява елементів ---------- */
  const reveals = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const siblings = [...e.target.parentElement.children].filter((c) => c.classList.contains('reveal'));
        e.target.style.transitionDelay = `${Math.min(siblings.indexOf(e.target), 5) * 80}ms`;
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Лічильники ---------- */
  const counters = $$('[data-count]');
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    if (reduceMotion || target === 0) { el.textContent = target; return; }
    const dur = 1200;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { animateCount(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  }

  /* ---------- FAQ ---------- */
  $$('.faq__q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq__item');
      const open = btn.getAttribute('aria-expanded') === 'true';
      $$('.faq__item.is-open').forEach((other) => {
        if (other !== item) {
          other.classList.remove('is-open');
          $('.faq__q', other).setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('is-open', !open);
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- Модальне вікно ---------- */
  const modal = $('#modal');
  const dialog = $('.modal__dialog', modal);
  const form = $('#signup-form');
  const success = $('#success');
  const programSelect = $('#f-program');
  let lastFocus = null;

  const focusables = () => $$('a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])', dialog)
    .filter((el) => !el.closest('[hidden]'));

  function openModal(program) {
    lastFocus = document.activeElement;
    setMenu(false);
    form.hidden = false;
    success.hidden = true;
    form.reset();
    $$('.field', form).forEach(clearError);
    if (program) programSelect.value = program;
    modal.hidden = false;
    modal.classList.remove('is-closing');
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => $('#f-name').focus());
  }

  function closeModal() {
    if (modal.hidden) return;
    const finish = () => {
      modal.hidden = true;
      modal.classList.remove('is-closing');
      document.body.classList.remove('is-locked');
      if (lastFocus) lastFocus.focus();
    };
    if (reduceMotion) return finish();
    modal.classList.add('is-closing');
    setTimeout(finish, 240);
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open-modal]');
    if (opener) { e.preventDefault(); openModal(opener.dataset.program); return; }
    if (e.target.closest('[data-close-modal]')) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!modal.hidden) closeModal();
      else if (nav.classList.contains('is-open')) { setMenu(false); burger.focus(); }
    }
    if (e.key === 'Tab' && !modal.hidden) {
      const f = focusables();
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Валідація ---------- */
  function setError(field, msg) {
    field.classList.add('has-error');
    $('.field__error', field).textContent = msg;
    $('input, select', field).setAttribute('aria-invalid', 'true');
  }
  function clearError(field) {
    field.classList.remove('has-error');
    $('.field__error', field).textContent = '';
    $('input, select', field).removeAttribute('aria-invalid');
  }

  const rules = {
    name: (v) => (v.trim().length < 3 ? "Вкажи ім'я та прізвище" : !/^[\p{L}'’ -]+$/u.test(v.trim()) ? 'Лише літери, пробіл та апостроф' : v.trim().split(/\s+/).length < 2 ? 'Додай прізвище' : ''),
    class: (v) => (v ? '' : 'Обери свій клас'),
    program: (v) => (v ? '' : 'Обери напрямок'),
    contact: (v) => {
      const s = v.trim();
      if (!s) return 'Залиш телефон або Telegram';
      const phone = /^\+?[\d\s()-]{10,18}$/.test(s) && s.replace(/\D/g, '').length >= 10;
      const tg = /^@[A-Za-z0-9_]{5,32}$/.test(s);
      return phone || tg ? '' : 'Формат: +380XXXXXXXXX або @username';
    },
  };

  $$('input, select', form).forEach((el) => {
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('has-error')) validateField(el); });
    el.addEventListener('blur', () => { if (el.value) validateField(el); });
  });

  function validateField(el) {
    const field = el.closest('.field');
    const msg = rules[el.name](el.value);
    if (msg) setError(field, msg); else clearError(field);
    return !msg;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const els = $$('input, select', form);
    const results = els.map(validateField);
    const firstBad = els[results.indexOf(false)];
    if (firstBad) { firstBad.focus(); return; }

    const data = Object.fromEntries(new FormData(form));
    const firstName = data.name.trim().split(/\s+/)[0];
    const s = SESSIONS.find((x) => x.name === data.program);
    $('#success-detail').textContent = `${firstName}, твій напрямок — «${data.program}»${s ? `, найближче заняття: ${DAY_FULL[s.day]} о ${s.time}` : ''}.`;
    form.hidden = true;
    success.hidden = false;
    $('.modal__title', success).focus();
  });
})();
