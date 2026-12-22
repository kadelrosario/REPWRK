{
  // Prototype sign-in: this check runs in the browser, so it hides the homepage
  // but does not protect data. Replace logIn/signUp with a real backend at launch.
  const DEMO = { username: 'demo', password: 'repwrk123' };

  // New sign-ups stay in memory only, so nobody's password is ever stored.
  const accounts = new Map([[DEMO.username, DEMO.password]]);

  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Session ---------- */
  const KEY = 'repwrk-user';
  let user = null;
  try { user = sessionStorage.getItem(KEY); } catch {}

  function setUser(name) {
    user = name;
    try {
      if (name) sessionStorage.setItem(KEY, name);
      else sessionStorage.removeItem(KEY);
    } catch {}
  }

  /* ---------- Screens ---------- */
  function go(name) {
    if (location.hash === '#' + name) show();
    else location.hash = name;
  }

  function show() {
    const wanted = location.hash.slice(1);
    const isPrivate = !['login', 'signup'].includes(wanted);

    // The guard: no session means no homepage, and the reverse.
    if (!user && isPrivate) return history.replaceState(null, '', '#login'), show();
    if (user && (!isPrivate || !['home', 'notifications'].includes(wanted))) {
      return history.replaceState(null, '', '#home'), show();
    }

    $('screen-auth').hidden = isPrivate;
    $('screen-home').hidden = wanted !== 'home';
    $('screen-notifications').hidden = wanted !== 'notifications';
    $('login-form').hidden = wanted !== 'login';
    $('signup-form').hidden = wanted !== 'signup';
    for (const tab of document.querySelectorAll('[data-tab]')) {
      tab.toggleAttribute('aria-current', tab.dataset.tab === wanted);
      if (tab.dataset.tab === wanted) tab.setAttribute('aria-current', 'page');
    }
    if (wanted === 'home') openCards();
  }
  addEventListener('hashchange', show);

  /* ---------- Forms ---------- */
  function restart(el, name) {
    el.classList.remove(name);
    void el.offsetWidth;
    el.classList.add(name);
  }

  function fail(form, message, field) {
    form.querySelector('.error').textContent = message;
    restart(form, 'shake');
    field.focus();
  }

  function enter(form, name) {
    form.reset();
    form.querySelector('.error').textContent = '';
    setUser(name);
    go('home');
  }

  $('login-form').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = $('login-username').value.trim().toLowerCase();
    const password = $('login-password').value;
    if (!name) return fail(form, 'Enter your username.', $('login-username'));
    if (!password) return fail(form, 'Enter your password.', $('login-password'));
    if (accounts.get(name) !== password) return fail(form, 'Wrong username or password.', $('login-password'));
    enter(form, name);
  });

  $('signup-form').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = $('signup-username').value.trim().toLowerCase();
    const email = $('signup-email');
    const password = $('signup-password').value;
    if (!name) return fail(form, 'Enter a username.', $('signup-username'));
    if (accounts.has(name)) return fail(form, 'That username is taken.', $('signup-username'));
    if (!email.value || !email.validity.valid) return fail(form, 'Enter a valid email.', email);
    if (password.length < 8) return fail(form, 'Use at least 8 characters.', $('signup-password'));
    if (password !== $('signup-verify').value) return fail(form, 'Passwords don’t match.', $('signup-verify'));
    accounts.set(name, password);
    enter(form, name);
  });

  $('demo-username').textContent = DEMO.username;
  $('demo-password').textContent = DEMO.password;
  let hintTimer;
  $('demo-fill').addEventListener('click', () => {
    for (const key of ['username', 'password']) {
      const field = $('login-' + key);
      field.value = DEMO[key];
      restart(field, 'filled');
    }
    $('login-form').querySelector('.error').textContent = '';
    $('demo-hint').textContent = 'Filled in. Now tap LOG IN';
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { $('demo-hint').textContent = 'Tap to fill in the fields'; }, 4000);
  });

  $('logout').addEventListener('click', () => { setUser(null); go('login'); });

  /* ---------- Cards ---------- */
  const track = $('track');
  const cards = [...track.querySelectorAll('.card')];
  let active = -1;

  const dots = cards.map((card, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Show ' + card.querySelector('h2').textContent.toLowerCase());
    dot.addEventListener('click', () => scrollToCard(i));
    $('dots').append(dot);
    return dot;
  });

  function scrollToCard(i) {
    const n = Math.max(0, Math.min(cards.length - 1, i));
    track.scrollTo({ left: n * track.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' });
  }

  function count(el) {
    const to = +el.dataset.to, from = +(el.dataset.from || 0);
    const digits = +(el.dataset.decimals || 0);
    const write = n => {
      el.textContent = n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    };
    cancelAnimationFrame(el.frame);
    if (calm.matches) return write(to);
    let start;
    const tick = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / 1200);
      write(from + (to - from) * (1 - (1 - t) ** 4));
      if (t < 1) el.frame = requestAnimationFrame(tick);
    };
    el.frame = requestAnimationFrame(tick);
  }

  function activate(i) {
    if (i === active) return;
    active = i;
    dots.forEach((dot, n) => n === i ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current'));
    cards.forEach((card, n) => { if (n !== i) card.classList.remove('play'); });
    restart(cards[i], 'play');
    cards[i].querySelectorAll('[data-to]').forEach(count);
  }

  function onScroll() {
    if (!track.clientWidth) return;
    const position = track.scrollLeft / track.clientWidth;
    cards.forEach((card, i) => {
      const p = Math.max(-1, Math.min(1, i - position));
      card.style.setProperty('--p', p);
      card.style.setProperty('--d', Math.abs(p));
    });
    activate(Math.round(position));
  }
  track.addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  function openCards() {
    active = -1;
    track.scrollLeft = 0;
    onScroll();
  }

  track.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); scrollToCard(active + step); }
  });

  // Touch swipes scroll natively; this adds click-and-drag for a mouse.
  let drag = null;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button) return;
    drag = { x: e.clientX, left: track.scrollLeft, card: active };
    track.setPointerCapture(e.pointerId);
    track.classList.add('dragging');
  });
  track.addEventListener('pointermove', e => {
    if (drag) track.scrollLeft = drag.left - (e.clientX - drag.x);
  });
  const drop = e => {
    if (!drag) return;
    const moved = e.clientX - drag.x;
    const target = Math.abs(moved) > 40 ? drag.card - Math.sign(moved) : drag.card;
    drag = null;
    scrollToCard(target);
    setTimeout(() => { if (!drag) track.classList.remove('dragging'); }, 450);
  };
  track.addEventListener('pointerup', drop);
  track.addEventListener('pointercancel', drop);

  /* ---------- This week ---------- */
  // Sample entries until people can record their own. A day that is missing
  // or empty shows "No logged activities".
  const week = {
    Mon: [['Steps', '17,213'], ['Weight', '69.3kg']],
  };

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thur', 'Fri', 'Sat'].map(name => {
    const button = document.createElement('button');
    const label = document.createElement('span');
    button.type = 'button';
    button.dataset.day = name;
    label.textContent = name;
    button.append(label);
    button.addEventListener('click', () => pickDay(name));
    $('days').append(button);
    return button;
  });

  function pickDay(name) {
    for (const button of days) button.setAttribute('aria-pressed', button.dataset.day === name);
    const entries = week[name] || [];
    if (!entries.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No logged activities';
      return $('log').replaceChildren(empty);
    }
    const list = document.createElement('dl');
    for (const [label, value] of entries) {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      row.append(term, detail);
      list.append(row);
    }
    $('log').replaceChildren(list);
  }
  pickDay('Sun');

  show();
}
