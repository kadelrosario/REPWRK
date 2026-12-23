{
  // Prototype sign-in: this check runs in the browser, so it hides the homepage
  // but does not protect data. Replace logIn/signUp with a real backend at launch.
  const DEMO = { username: 'demo', password: 'repwrk123' };

  // New sign-ups stay in memory only, so nobody's password is ever stored.
  const accounts = new Map([[DEMO.username, DEMO.password]]);

  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Phone frame ---------- */
  // Computers and tablets show the app inside a phone (see styles.css). It
  // shrinks on short windows; `fit` also keeps mouse drags in step with it.
  const framed = matchMedia('(min-width: 500px) and (min-height: 500px)');
  let fit = 1;
  function fitPhone() {
    fit = framed.matches ? Math.min(1, Math.max(.65, (innerHeight - 32) / 898)) : 1;
    $('device').style.setProperty('--fit', fit);
  }
  addEventListener('resize', fitPhone);
  fitPhone();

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
    editing = null;
    clearNewFood();
    loadLogs();
  }

  /* ---------- Loading screen ---------- */
  // Covers the app for two to three seconds, so the design can be seen. It goes through
  // plain dark, so the logo never lies over a page: the page fades out, the logo and
  // bar play and fade out, and only then does the next page open and fade in.
  // `quick` leaves out the logo and bar: just a short fade from page to page.
  let loading = false;
  function load(open, quick) {
    if (loading) return; // a second tap
    loading = true;
    const loader = $('loader');
    const wait = loader.hidden ? 300 : 0; // to cover a page; when the app opens it already does
    document.activeElement?.blur(); // puts the keyboard away
    document.querySelector('.phone').inert = $('menu').inert = $('add').inert = true;
    loader.style.setProperty('--wait', wait + 'ms');
    loader.classList.toggle('empty', !!quick);
    if (wait) {
      loader.classList.add('away');
      loader.hidden = false;
      loader.offsetWidth; // so that it fades in
      loader.classList.remove('away');
    }
    if (!quick) loader.classList.add('play');
    // The next page's fonts, so its text does not change as it appears.
    for (const font of ['400 16px Anton', '400 16px Inter', '600 16px Inter']) document.fonts?.load(font).catch(() => {});
    const then = (ms, step) => new Promise(done => setTimeout(() => { step(); done(); }, ms));
    then(quick ? wait : wait + 1900, () => loader.classList.add('empty'))
      .then(() => then(quick ? 20 : 220, () => {
        open();
        document.querySelector('.phone').inert = $('menu').inert = $('add').inert = false;
      }))
      .then(() => then(60, () => loader.classList.add('away')))
      .then(() => then(500, () => {
        loading = false;
        loader.hidden = true;
        loader.classList.remove('play', 'empty', 'away');
      }));
  }

  /* ---------- Screens ---------- */
  function go(name) {
    if (location.hash === '#' + name) show();
    else location.hash = name;
  }

  // Every page visited gets a number, kept in the browser's history. It tells the
  // back button whether there is a page to return to, and `places` remembers how
  // far down (and along the articles) each one was.
  history.scrollRestoration = 'manual';
  const places = {};
  let visit = history.state?.visit ?? -1;
  let scroller = null;
  const pageScroller = screen => framed.matches ? screen : document.scrollingElement;

  function keepPlace() {
    if (!scroller) return;
    places[visit] = { top: pageScroller(scroller).scrollTop, left: [...scroller.querySelectorAll('.note-cards')].map(row => row.scrollLeft) };
  }

  // Add Food and the two steps of Create Food share one screen.
  const FOOD_PAGES = ['record-food', 'create-food', 'create-food-facts'];
  let foodSteps = null; // how many pages back Add Food is, if it is there

  function goBack() {
    if (visit > 0) history.back();
    else { history.replaceState(history.state, '', '#home'); show(); }
  }

  function show() {
    keepPlace(); // the page being left is still on screen here
    const wanted = location.hash.slice(1);
    const article = wanted.startsWith('notes/') && ARTICLES.find(a => 'notes/' + a.id === wanted);
    const isPrivate = !['login', 'signup', 'signup-account'].includes(wanted);

    // The guard: no session means no homepage, and the reverse.
    if (!user && isPrivate) return history.replaceState(history.state, '', '#login'), show();
    if (user && (!isPrivate || !(article || ['home', 'calories', 'weight', 'bmi', 'account', 'notifications', 'training-notes', ...FOOD_PAGES].includes(wanted)))) {
      return history.replaceState(history.state, '', '#home'), show();
    }

    // The second sign-up step needs the first one filled in.
    if (wanted === 'signup-account' && aboutProblem()) return history.replaceState(history.state, '', '#signup'), show();

    // The same goes for the second step of Create Food.
    if (wanted === 'create-food-facts' && newFoodProblem()) return history.replaceState(history.state, '', '#create-food'), show();

    // A page without a number is new; one with a number was reached by going back.
    if (history.state?.visit == null) {
      visit++;
      delete places[visit];
      if (wanted === 'record-food') foodSteps = 0;
      else if (!FOOD_PAGES.includes(wanted) || $('screen-food').hidden) foodSteps = null;
      else if (foodSteps != null) foodSteps++;
      history.replaceState({ visit, foodSteps }, '');
    } else ({ visit, foodSteps = null } = history.state);
    const place = places[visit] || { top: 0, left: [] };

    $('screen-auth').hidden = isPrivate;
    $('screen-home').hidden = wanted !== 'home';
    $('screen-notifications').hidden = wanted !== 'notifications';
    $('screen-article').hidden = !article;
    $('screen-notes').hidden = wanted !== 'training-notes';
    $('screen-calories').hidden = wanted !== 'calories';
    $('screen-weight').hidden = wanted !== 'weight';
    $('screen-bmi').hidden = wanted !== 'bmi';
    $('screen-account').hidden = wanted !== 'account';
    const wasFood = !$('screen-food').hidden;
    $('screen-food').hidden = !FOOD_PAGES.includes(wanted);
    if (article) fillArticle(article);
    $('login-form').hidden = wanted !== 'login';
    $('signup-form').hidden = !wanted.startsWith('signup');
    $('signup-back').hidden = wanted !== 'signup-account';
    if (wanted.startsWith('signup')) showStep(wanted === 'signup-account');
    for (const tab of document.querySelectorAll('[data-tab]')) {
      if (wanted.startsWith(tab.dataset.tab)) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    if (wanted === 'home') { fillCards(); openCards(); pickDate(picked); }
    if (wanted === 'calories') { closeGoal(); pickFoodDay(foodDay); }
    if (wanted === 'weight') { $('weigh-form').reset(); $('weigh-form').querySelector('.error').textContent = ''; showWeight(true); }
    if (wanted === 'bmi') { fillBmiForm(); showBmi(true); }
    if (wanted === 'account') showAccount();
    if (!wanted.startsWith('create-food')) stopEditing(); // left without saving
    if (FOOD_PAGES.includes(wanted)) {
      if (!wasFood) { pickRecordDay(today()); $('food-query').value = ''; pickMeal(null); }
      showFoodPanel(wanted, wasFood);
    }

    scroller = document.querySelector('.screen:not([hidden])');
    pageScroller(scroller).scrollTop = place.top;
    scroller.querySelectorAll('.note-cards').forEach((row, i) => { row.scrollLeft = place.left[i] || 0; });
    depth = depthOf(wanted);

    if (wanted === 'notifications') showNotices();
    markBell();
    $('menu').hidden = !isPrivate;
    $('add').hidden = wanted !== 'calories';
    hideToast();
    markMenu(wanted);
    if (wanted === 'home' && afterHome) setTimeout(afterHome);
    afterHome = null;
    if (wanted === 'record-food') announceNewFood();
  }

  // Colours the menu icon of the page that is open.
  function markMenu(name) {
    for (const button of document.querySelectorAll('[data-menu]')) {
      if (button.dataset.menu === name) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  }

  // Going deeper, to Add Food, Notifications, all Training Notes or an article, swipes the whole page
  // away to the left, and leaving it swipes back. The browser takes a picture of both pages for this;
  // browsers that cannot do that just change the page.
  const depthOf = page => page.startsWith('notes/') ? 2 : ['training-notes', 'notifications'].includes(page) || FOOD_PAGES.includes(page) ? 1 : 0;
  let depth = 0; // of the page on screen
  let swipedBack = false; // an iPhone's own edge swipe has already moved the page
  addEventListener('popstate', e => { swipedBack = !!e.hasUAVisualTransition; });
  addEventListener('hashchange', () => {
    const root = document.documentElement;
    const to = depthOf(location.hash.slice(1)), deeper = to > depth;
    const swipe = user && to !== depth && !swipedBack && !calm.matches && !!document.startViewTransition;
    document.querySelector('.phone').classList.toggle('still', !!swipe);
    if (!swipe) return show();
    root.classList.remove('to-left', 'to-right');
    root.classList.add('moving', deeper ? 'to-left' : 'to-right');
    let shown = false;
    const move = document.startViewTransition(() => { shown = true; show(); });
    setTimeout(() => { if (!shown) move.skipTransition(); }, 250); // a slow device goes straight to the page
    move.ready.catch(() => {}); // skipped when another page is opened meanwhile
    latestMove = move;
    move.finished.finally(() => { if (latestMove === move) root.classList.remove('moving', 'to-left', 'to-right'); });
  });
  let latestMove = null;

  /* ---------- Menu bar ---------- */
  let afterHome = null; // what a menu button does once the homepage is showing
  let toastTimer;
  function hideToast() {
    clearTimeout(toastTimer);
    $('toast').textContent = '';
  }
  function toast(message) {
    hideToast();
    $('toast').textContent = message;
    restart($('toast'), 'in');
    toastTimer = setTimeout(hideToast, 3000);
  }

  // Scrolls the homepage to one of its sections, or to the top.
  function scrollHome(section) {
    const home = $('screen-home');
    const page = pageScroller(home);
    let top = 0;
    if (section) {
      const edge = framed.matches ? home.querySelector('header').getBoundingClientRect().bottom : 0;
      top = page.scrollTop + (section.getBoundingClientRect().top - edge) / fit - 16;
    }
    page.scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
  }

  const menu = {
    home() { scrollHome(); scrollToCard(0); },
    calendar() { scrollHome($('week')); openCalendar(); },
  };
  $('add').addEventListener('click', () => { hideToast(); go('record-food'); });

  $('menu').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const name = button.dataset.menu;
    hideToast();
    if (name === 'calendar' && calendar.open && choosing.week) return showStart(true); // back to the chosen month
    calendar.close();
    if (name === 'calories') { // the tracker has its own page, and opens on today
      foodDay = today();
      if (location.hash !== '#calories') return go('calories');
      pickFoodDay(foodDay);
      return pageScroller($('screen-calories')).scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
    }
    if (['weight', 'bmi', 'account'].includes(name)) {
      if (location.hash !== '#' + name) return go(name);
      return pageScroller($('screen-' + name)).scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
    }
    if (location.hash === '#home') return menu[name]();
    afterHome = menu[name];
    go('home');
  });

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

  function enter(form, name, goal) {
    form.querySelector('.error').textContent = '';
    if (goal) { saveChanges(name, {}); saveMyFoods(name, []); saveFoodEdits(name, {}); saveUnit(name, 'kg'); saveHeight(name, { unit: 'cm' }); saveOpened(name, []); } // a new account starts without anyone's records
    setUser(name);
    if (goal) startGoal(goal);
    load(() => { form.reset(); go('home'); });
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

  // Sign-up. The sex chosen in the first step sets the starting calorie goal.
  const STARTING_GOALS = { female: 2000, male: 2500 };

  function showStep(account) {
    $('signup-about').hidden = account;
    $('signup-account').hidden = !account;
    $('signup-submit').textContent = account ? 'SIGN UP' : 'NEXT';
    $('signup-form').querySelector('.error').textContent = '';
  }

  // The first thing wrong in the first step, as [message, field], or nothing. My Account
  // has the same fields, with 'me' instead of 'signup' in their names.
  function aboutProblem(form = 'signup') {
    const field = part => $(form + '-' + part);
    const [month, day, year] = ['month', 'day', 'year'].map(field);
    if (!field('first').value.trim()) return ['Enter your first name.', field('first')];
    if (!field('last').value.trim()) return ['Enter your last name.', field('last')];
    const missing = [month, day, year].find(box => !box.value);
    if (missing) return ['Enter your full birthday.', missing];
    const [m, d, y] = [+month.value, +day.value, +year.value];
    const now = new Date();
    if (m < 1 || m > 12) return ['Enter a month from 01 to 12.', month];
    if (y < now.getFullYear() - 120 || y > now.getFullYear()) return ['Enter your birth year, like 1998.', year];
    if (d < 1 || d > new Date(y, m, 0).getDate()) return ['That day isn’t in that month.', day];
    if (new Date(y, m - 1, d) > now) return ['Your birthday can’t be in the future.', year];
    if (!STARTING_GOALS[field('sex').value]) return ['Select your sex.', field('sex')];
  }

  function accountProblem() {
    const password = $('signup-password');
    return nameProblem('signup') || (password.value ? passwordProblem('signup') : ['Enter a password.', password]);
  }
  function nameProblem(form) {
    const username = $(form + '-username'), email = $(form + '-email');
    const name = username.value.trim().toLowerCase();
    if (!name) return ['Enter a username.', username];
    if (name !== user && accounts.has(name)) return ['That username is taken.', username];
    if (!email.value.trim()) return ['Enter your email.', email];
    if (!email.validity.valid) return ['Enter a valid email.', email];
  }
  function passwordProblem(form) {
    const password = $(form + '-password'), verify = $(form + '-verify');
    if (password.value.length < 8) return ['Use at least 8 characters.', password];
    if (!verify.value) return ['Enter your password again.', verify];
    if (password.value !== verify.value) return ['Passwords don’t match.', verify];
  }

  $('signup-form').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.currentTarget;
    const about = !$('signup-about').hidden;
    const problem = about ? aboutProblem() : accountProblem();
    if (problem) return fail(form, ...problem);
    if (about) return go('signup-account');
    const name = $('signup-username').value.trim().toLowerCase();
    const goal = STARTING_GOALS[$('signup-sex').value];
    accounts.set(name, $('signup-password').value);
    saveProfile(name, { ...aboutFrom('signup'), email: $('signup-email').value.trim() });
    enter(form, name, goal);
  });
  $('signup-back').addEventListener('click', goBack);

  // Birthday boxes take digits only and pass the cursor along when full.
  for (const row of document.querySelectorAll('.birthday')) {
    const birthday = [...row.children];
    birthday.forEach((field, i) => {
      field.addEventListener('input', () => {
        field.value = field.value.replace(/\D/g, '');
        if (field.value.length === field.maxLength && birthday[i + 1]) birthday[i + 1].focus();
      });
      field.addEventListener('keydown', e => {
        if (e.key === 'Backspace' && !field.value && i) { e.preventDefault(); birthday[i - 1].focus(); }
      });
      if (i < 2) field.addEventListener('blur', () => { if (/^[1-9]$/.test(field.value)) field.value = '0' + field.value; });
    });
  }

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

  $('logout').addEventListener('click', () => load(() => {
    setUser(null);
    go('login');
    restart($('screen-auth'), 'arrive');
    setTimeout(() => $('screen-auth').classList.remove('arrive'), 900); // only this once
  }, true));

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
    if (el.dataset.to === '') return void (el.textContent = '0'); // nothing recorded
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
    if (drag) track.scrollLeft = drag.left - (e.clientX - drag.x) / fit;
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
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thur', 'Fri', 'Sat'];
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const sundayOf = d => addDays(d, -d.getDay());
  const say = (d, options) => d.toLocaleDateString('en-US', options);
  const fullDate = d => say(d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const keyOf = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');

  // Logged activities by date, as 'YYYY-MM-DD'. A date that is missing shows
  // "No logged activities", and each day only shows what was recorded: steps,
  // weight, bmi and calories are all optional. The big cards at the top read
  // today's entry from here too, so both places always show the same numbers.
  // A new day starts empty at midnight on the person's own clock, and a day's
  // calories are the sum of its foods. The past days below are already recorded, for
  // the mockup. They have fixed dates, so they never move onto a new day.
  const PAST_DAYS = { // steps, weight, bmi
    // Weight three times a week and BMI on Mondays, so 90 days has more to show than 30.
    '2026-09-14': [, 75.4, 24.5], '2026-09-16': [, 75.6], '2026-09-18': [, 75.2],
    '2026-09-21': [, 75.0, 24.4], '2026-09-23': [, 75.1], '2026-09-25': [, 74.8],
    '2026-09-28': [, 74.5, 24.2], '2026-09-30': [, 74.7], '2026-10-02': [, 74.3],
    '2026-10-05': [, 74.2, 24.1], '2026-10-07': [, 73.9], '2026-10-09': [, 74.1],
    '2026-10-12': [, 73.8, 24.0], '2026-10-14': [, 73.5], '2026-10-16': [, 73.6],
    '2026-10-19': [, 73.3, 23.8], '2026-10-21': [, 73.0], '2026-10-23': [, 73.2],
    '2026-10-26': [, 72.9, 23.7], '2026-10-28': [, 72.7], '2026-10-30': [, 72.8],
    '2026-11-02': [, 72.5, 23.6], '2026-11-04': [, 72.3], '2026-11-06': [, 72.4],
    '2026-11-09': [, 72.4, 23.5], '2026-11-11': [, 72.1], '2026-11-13': [, 71.8],
    '2026-11-16': [, 72.0, 23.4], '2026-11-18': [, 71.7], '2026-11-20': [, 71.5],
    '2026-11-23': [, 71.6, 23.3], '2026-11-25': [, 71.3], '2026-11-27': [, 71.0],
    '2026-11-30': [, 71.2, 23.2], '2026-12-02': [, 70.9], '2026-12-04': [, 70.6],
    '2026-12-07': [, 70.7, 23.0], '2026-12-09': [, 70.4], '2026-12-11': [, 70.2],
    '2026-12-13': [8940, 70.1],
    '2026-12-14': [11306, 70.1],
    '2026-12-15': [7482, 70.0],
    '2026-12-16': [12075, 69.8, 22.7],
    '2026-12-17': [9618, 69.7],
    '2026-12-18': [13254, 69.6],
    '2026-12-19': [6891, 69.5],
    '2026-12-21': [17213, 69.3, 22.5],
    '2026-12-22': [12652, 68.5, 22.5],
  };
  const logs = {};
  function addUp(foods) {
    const total = i => Math.round(foods.reduce((sum, food) => sum + food[i], 0) * 10) / 10;
    return { calories: total(2), protein: total(3), carbs: total(4), fat: total(5) };
  }
  const allFoods = meals => Object.values(meals || {}).flat();
  const eaten = meals => ({ meals, calories: addUp(allFoods(meals)).calories });
  function loadLogs() {
    for (const key of Object.keys(logs)) delete logs[key];
    for (const [key, [steps, weight, bmi]] of Object.entries(PAST_DAYS)) {
      if (key < keyOf(today())) logs[key] = { steps, weight, bmi, ...(SAMPLE_MEALS[key] && eaten(SAMPLE_MEALS[key])) };
    }
    for (const [key, changes] of Object.entries(savedChanges())) changes.forEach(what => applyChange(key, what));
  }

  // What people add and delete is remembered on their device, day by day and in
  // the order it happened, so it is all still there after a refresh:
  // { 'YYYY-MM-DD': ['weight', ['lunch', 'Hummus'], { meal: 'lunch', food: [...] }] }
  // is a deleted record, a deleted food and an added food. { weight: 68.5 } is a
  // recorded weight, always in kg, and { bmi: 22.5 } a recorded BMI; a second one on
  // the same day replaces the first.
  const changesInMemory = {}; // for browsers that block storage
  function savedChanges() {
    try { return JSON.parse(localStorage.getItem('repwrk-deleted-' + user)) || changesInMemory[user] || {}; } catch {}
    return changesInMemory[user] || {};
  }
  function saveChanges(name, changes) {
    changesInMemory[name] = changes;
    try { localStorage.setItem('repwrk-deleted-' + name, JSON.stringify(changes)); } catch {}
  }
  function applyChange(key, change) {
    if (Array.isArray(change)) dropFood(key, ...change);
    else if (change.weight) (logs[key] ??= {}).weight = change.weight;
    else if (change.bmi) (logs[key] ??= {}).bmi = change.bmi;
    else if (change.food) addFood(key, change.meal, change.food);
    else dropRecord(key, change);
  }
  function change(date, what) {
    const key = keyOf(date);
    const changes = savedChanges();
    saveChanges(user, { ...changes, [key]: [...(changes[key] || []), what] });
    applyChange(key, what);
    fillCards();
  }

  // Takes one record off a day. Calories go together with that day's meals, and
  // a day with nothing left counts as not logged.
  function dropRecord(key, name) {
    const log = logs[key];
    if (!log) return;
    delete log[name];
    if (name === 'calories') delete log.meals;
    if (RECORDS.every(record => log[record] == null)) delete logs[key];
  }
  function addFood(key, meal, food) {
    const log = logs[key] ??= {};
    Object.assign(log, eaten({ ...log.meals, [meal]: [...(log.meals?.[meal] || []), food] }));
  }
  // Takes one food out of a meal. Without its last food, the day has no calories.
  // The amount and calories tell apart a food recorded before and after an edit.
  function dropFood(key, meal, name, amount, calories) {
    const log = logs[key];
    const foods = log?.meals?.[meal] || [];
    const at = foods.findIndex(food => food[0] === name && (amount == null || (food[1] === amount && food[2] === calories)));
    if (at < 0) return;
    const meals = { ...log.meals, [meal]: foods.filter((_, i) => i !== at) };
    if (allFoods(meals).length) Object.assign(log, eaten(meals));
    else dropRecord(key, 'calories');
  }
  const RECORDS = ['steps', 'weight', 'bmi', 'calories'];
  loadLogs();

  let picked = today();
  let recordDay = today(); // the date food is being added to, on the Add Food page
  let openedOn = today();

  function weekTitle(first) {
    const thisWeek = sundayOf(today());
    if (+first === +thisWeek) return 'This Week';
    if (+first === +addDays(thisWeek, -7)) return 'Last Week';
    if (+first === +addDays(thisWeek, 7)) return 'Next Week';
    const last = addDays(first, 6);
    const short = { month: 'short', day: 'numeric' };
    const end = first.getMonth() === last.getMonth() ? last.getDate() : say(last, short);
    const year = last.getFullYear() === today().getFullYear() ? '' : ', ' + last.getFullYear();
    return say(first, short) + ' – ' + end + year;
  }

  function pickDate(date) {
    picked = date;
    showWeek(days, $('week-title'), date);
    showLog(date);
  }

  // Both week strips, here and on the Calorie Tracker, are filled the same way.
  function showWeek(buttons, title, date) {
    const first = sundayOf(date);
    title.textContent = weekTitle(first);
    buttons.forEach((button, i) => {
      const day = addDays(first, i);
      button.lastChild.textContent = day.getDate();
      button.setAttribute('aria-label', fullDate(day));
      button.setAttribute('aria-pressed', +day === +date);
    });
  }

  const buildDays = (box, pick) => DAY_NAMES.map((name, i) => {
    const button = document.createElement('button');
    const label = document.createElement('span');
    button.type = 'button';
    label.textContent = name;
    button.append(label, document.createTextNode(''));
    button.addEventListener('click', () => pick(i));
    box.append(button);
    return button;
  });
  const days = buildDays($('days'), i => pickDate(addDays(sundayOf(picked), i)));

  const STEP_MARK = 7000; // the healthy-steps number used on the Daily Steps card

  // The calorie goal: set by sex at sign-up (2,200 for the demo account), until
  // someone changes it. Each new goal is kept on
  // their device with the day it started, as { 'YYYY-MM-DD': goal }, so days
  // before a change keep the goal they had.
  const FIRST_GOAL = 2200;
  const goalsInMemory = {}; // for browsers that block storage
  function savedGoals() {
    try {
      const saved = JSON.parse(localStorage.getItem('repwrk-goals-' + user));
      if (saved) return saved;
      // The first version kept one number without a date: count it from today.
      const old = +localStorage.getItem('repwrk-goal-' + user);
      if (old) {
        saveGoal(old);
        localStorage.removeItem('repwrk-goal-' + user);
      }
    } catch {}
    return goalsInMemory[user] || {};
  }
  // A new account's first goal counts for every day, so it gets the earliest date.
  function startGoal(goal) {
    goalsInMemory[user] = { '0000-00-00': goal };
    try { localStorage.setItem('repwrk-goals-' + user, JSON.stringify(goalsInMemory[user])); } catch {}
  }
  function saveGoal(goal) {
    const goals = { ...(goalsInMemory[user] || {}) };
    try { Object.assign(goals, JSON.parse(localStorage.getItem('repwrk-goals-' + user))); } catch {}
    goals[keyOf(today())] = goal;
    goalsInMemory[user] = goals;
    try { localStorage.setItem('repwrk-goals-' + user, JSON.stringify(goals)); } catch {}
  }
  function calorieGoal(date = today()) {
    const goals = savedGoals();
    const started = Object.keys(goals).filter(day => day <= keyOf(date)).sort().pop();
    return started ? goals[started] : FIRST_GOAL;
  }

  const BMI_RANGES = [['Underweight', 18.5], ['Normal weight', 25], ['Overweight', 30], ['Obesity', Infinity]];
  const bmiRange = bmi => bmi == null ? -1 : BMI_RANGES.findIndex(([, below]) => bmi < below);
  // Colours the row of the guide that a BMI falls in.
  const markRange = (guide, bmi) => [...$(guide).children].forEach((row, i) => row.classList.toggle('current', i === bmiRange(bmi)));
  const whole = n => n.toLocaleString('en-US');
  // Where the calorie number sits over its line. An empty day lines up with the
  // middle of the small 0 under the line, and big numbers stay inside the card.
  const markerPlace = share => `max(4px, ${Math.min(87, share)}%)`;

  // Weights are kept in kg, and shown everywhere in the unit each person chose.
  const POUNDS = 2.2046226218; // in a kilogram
  const unitsInMemory = {}; // for browsers that block storage
  function weightUnit() {
    try { return localStorage.getItem('repwrk-unit-' + user) || unitsInMemory[user] || 'kg'; } catch {}
    return unitsInMemory[user] || 'kg';
  }
  function saveUnit(name, unit) {
    unitsInMemory[name] = unit;
    try { localStorage.setItem('repwrk-unit-' + name, unit); } catch {}
  }
  const inUnit = kg => Math.round(kg * (weightUnit() === 'lbs' ? POUNDS : 1) * 10) / 10;
  const weightText = kg => inUnit(kg).toFixed(1) + weightUnit();
  // The difference between the two numbers people see.
  function weightChange(from, to) {
    const change = inUnit(to) - inUnit(from);
    const amount = Math.abs(change).toFixed(1);
    return amount === '0.0' ? 'No change' : (change < 0 ? '−' : '+') + amount + weightUnit();
  }
  // Every day with a weight, up to this date: [{ key, kg }, ...], oldest first.
  const weights = (date = today()) => Object.keys(logs).filter(key => key <= keyOf(date) && logs[key].weight != null).sort()
    .map(key => ({ key, kg: logs[key].weight }));
  const dateOf = key => new Date(key + 'T12:00');
  const lastRecorded = key => 'Last recorded: ' + say(dateOf(key), { month: 'short', day: 'numeric', year: 'numeric' });
  // The newest weight, on its homepage card and on the Weight page.
  function fillWeight(number, line) {
    const [before, weight] = [null, null, ...weights()].slice(-2);
    const isToday = weight?.key === keyOf(today());
    Object.assign($(number).dataset, { to: weight ? inUnit(weight.kg) : '', from: weight ? inUnit((before || weight).kg) : 0 });
    $(number).parentElement.classList.toggle('long', !!weight && inUnit(weight.kg) >= 100);
    $(line).textContent = !weight ? 'No weight recorded yet' : !isToday ? lastRecorded(weight.key)
      : before ? 'Last weight Recorded: ' + weightText(before.kg) : 'First weigh-in';
    for (const unit of document.querySelectorAll('.weight-unit')) unit.textContent = weightUnit();
    return weight && !isToday;
  }

  // The big cards: today's steps and calories, and today's BMI and weight or, until
  // those are recorded, the last ones with their date.
  function fillCards() {
    const now = keyOf(today());
    const { steps = 0, calories = 0 } = logs[now] || {};
    const note = (id, number, text) => {
      const bold = document.createElement('b');
      bold.textContent = whole(Math.abs(number));
      $(id).replaceChildren(bold, text);
    };
    const set = (id, to, from = 0) => Object.assign($(id).dataset, { to, from });

    set('card-steps', steps);
    note('card-steps-note', steps - STEP_MARK, steps < STEP_MARK ? ' steps to the 7,000 mark' : ' steps past the 7,000 mark');

    const goal = calorieGoal();
    const left = goal - calories;
    const share = Math.min(100, calories / goal * 100);
    $('card-calories-goal').textContent = whole(goal);
    set('card-calories', calories);
    $('card-calories-bar').style.width = share + '%';
    $('card-calories-marker').style.left = markerPlace(share);
    note('card-calories-note', left, left < 0 ? ' calories over for today' : ' calories left before the end of the day');

    // The newest days with this record, up to today, as [{ key, value }, ...].
    const newest = field => Object.keys(logs).filter(k => k <= now && logs[k][field] != null).sort().reverse()
      .map(key => ({ key, value: logs[key][field] }));

    const [bmi] = newest('bmi');
    set('card-bmi', bmi ? bmi.value : '');
    $('card-bmi-date').textContent = !bmi ? 'No BMI recorded yet' : bmi.key === now ? 'Recorded today' : lastRecorded(bmi.key);
    markRange('card-bmi-ranges', bmi?.value);

    $('card-weight-caption').textContent = fillWeight('card-weight', 'card-weight-last') ? 'Previous Weight' : 'Current Weight';
  }
  fillCards();

  // Fills one tile, or hides it when that day has no such record.
  function fillTile(name, value, spoken, from) {
    const has = value != null;
    $('tile-' + name).hidden = !has;
    if (!has) return false;
    $('log-' + name + '-spoken').textContent = spoken;
    $('log-' + name).dataset.from = from || 0;
    $('log-' + name).dataset.to = value;
    count($('log-' + name));
    return true;
  }

  const PAGE = 4; // blocks shown at once in This Week

  function showLog(date) {
    const log = logs[keyOf(date)];
    const tiles = $('log-tiles');
    tiles.hidden = !log;
    $('log-empty').hidden = !!log;
    $('log-dots').hidden = true;
    restart(log ? tiles : $('log-empty'), 'fresh');
    if (!log) return;
    const { steps, weight, bmi, calories } = log;

    if (fillTile('steps', steps, steps && whole(steps))) {
      const gap = whole(Math.abs(steps - STEP_MARK));
      $('log-meter').style.width = Math.min(100, steps / STEP_MARK * 100) + '%';
      $('log-steps-hint').textContent = steps < STEP_MARK ? gap + ' to reach 7,000' : steps > STEP_MARK ? gap + ' past 7,000' : 'Reached 7,000';
    }

    const recent = weights(date).slice(-7);
    const before = recent[recent.length - 2];
    if (weight != null && fillTile('weight', inUnit(weight), inUnit(weight) + (weightUnit() === 'kg' ? ' kilograms' : ' pounds'), inUnit(before ? before.kg : weight))) {
      $('log-weight-hint').textContent = before ? weightChange(before.kg, weight) + ' since ' + say(dateOf(before.key), { month: 'short', day: 'numeric' }) : 'First weigh-in';
    } else $('tile-weight').hidden = true;

    if (fillTile('bmi', bmi, String(bmi))) {
      const range = bmiRange(bmi);
      $('log-bmi-hint').textContent = BMI_RANGES[range][0];
      document.querySelectorAll('.range i').forEach((part, i) => part.classList.toggle('on', i === range));
      $('log-bmi-mark').style.left = Math.min(96, Math.max(4, (bmi - 15) / 20 * 100)) + '%'; // the bar runs from 15 to 35
    }

    if (fillTile('calories', calories, calories && whole(calories))) {
      const goal = calorieGoal(date);
      const left = goal - calories;
      $('log-calories-meter').style.width = Math.min(100, calories / goal * 100) + '%';
      $('log-calories-hint').textContent = whole(Math.abs(left)) + (left < 0 ? ' over ' : ' left of ') + whole(goal);
    }

    const shown = [...tiles.children].filter(tile => !tile.hidden);
    const pages = Math.ceil(shown.length / PAGE);
    shown.forEach((tile, i) => {
      const page = Math.floor(i / PAGE), spot = i % PAGE;
      tile.style.gridArea = `${spot < 2 ? 1 : 2} / ${page * 2 + spot % 2 + 1}`;
      tile.classList.toggle('page-start', !spot);
    });
    tiles.style.setProperty('--pages', pages);
    tiles.classList.toggle('many', pages > 1);
    if (pages > 1) tiles.tabIndex = 0; else tiles.removeAttribute('tabindex');
    stopGlide();
    tiles.scrollLeft = 0;
    buildLogDots(pages, shown.length);
    if (weight != null) drawTrend(recent.map(day => day.kg));
  }

  // One dot per page of four, so people can see there are more and tap to reach them.
  function buildLogDots(pages, total) {
    $('log-dots').hidden = pages < 2;
    $('log-dots').replaceChildren(...Array.from({ length: pages < 2 ? 0 : pages }, (_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Show records ${i * PAGE + 1} to ${Math.min(total, (i + 1) * PAGE)}`);
      dot.addEventListener('click', () => glideTo(tileStops()[i]));
      return dot;
    }));
    markLogDot();
  }

  // Where the pages come to rest: one evenly spaced stop per dot.
  function tileStops() {
    const tiles = $('log-tiles');
    const last = $('log-dots').children.length - 1;
    const end = tiles.scrollWidth - tiles.clientWidth;
    return Array.from({ length: last + 1 }, (_, i) => end * i / last);
  }

  let glide = 0;
  function stopGlide() {
    cancelAnimationFrame(glide);
    $('log-tiles').classList.remove('gliding');
  }

  // Eases the tiles to a stop, setting off at the speed they were let go.
  function glideTo(to, speed = 0) {
    const tiles = $('log-tiles');
    stopGlide();
    const from = tiles.scrollLeft, distance = to - from;
    if (calm.matches || Math.abs(distance) < 1) return void (tiles.scrollLeft = to);
    tiles.classList.add('gliding');
    const time = 480;
    // Starting slope of the curve; over 3 it would shoot past the stop.
    const slope = speed ? Math.min(3, Math.max(1, speed * time / distance)) : 0;
    let start;
    const tick = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / time);
      tiles.scrollLeft = from + distance * (slope * t * (1 - t) ** 2 + t * t * (3 - 2 * t));
      if (t < 1) glide = requestAnimationFrame(tick);
      else stopGlide();
    };
    glide = requestAnimationFrame(tick);
  }
  $('log-tiles').addEventListener('touchstart', stopGlide, { passive: true });
  $('log-tiles').addEventListener('wheel', stopGlide, { passive: true });

  function markLogDot() {
    const tiles = $('log-tiles');
    const dots = [...$('log-dots').children];
    const end = tiles.scrollWidth - tiles.clientWidth;
    const active = end > 0 ? Math.round(tiles.scrollLeft / end * (dots.length - 1)) : 0;
    dots.forEach((dot, i) => i === active ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current'));
  }
  $('log-tiles').addEventListener('scroll', markLogDot, { passive: true });

  // Trash cans, and the question asked before anything is deleted.
  let asking = null; // what is being asked about: { button, remove }
  function trashButton(label) {
    const button = $('trash').content.firstElementChild.cloneNode(true);
    button.setAttribute('aria-label', 'Delete ' + label);
    return button;
  }
  const dayOf = date => say(date, { weekday: 'long', month: 'long', day: 'numeric' });

  function askDelete(title, text, button, remove, note = '') {
    asking = { button, remove };
    $('confirm-title').textContent = `Delete ${title}?`;
    $('confirm-text').textContent = text + ' will be permanently deleted. This can’t be undone.' + note;
    hideToast();
    $('confirm').classList.add('open');
    document.querySelector('.phone').inert = $('menu').inert = $('add').inert = true;
    $('confirm-cancel').focus();
  }
  function closeConfirm() {
    if (!asking) return;
    const { button } = asking;
    asking = null;
    $('confirm').classList.remove('open');
    document.querySelector('.phone').inert = $('menu').inert = $('add').inert = false;
    button.focus({ preventScroll: true });
  }
  $('confirm-cancel').addEventListener('click', closeConfirm);
  $('confirm').addEventListener('click', e => { if (e.target === $('confirm')) closeConfirm(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeConfirm(); });
  addEventListener('hashchange', closeConfirm);
  $('confirm-delete').addEventListener('click', () => {
    if (!asking) return;
    const { remove } = asking;
    closeConfirm();
    remove();
  });

  for (const name of RECORDS) {
    const title = name === 'bmi' ? 'BMI' : name;
    const button = trashButton(title);
    button.addEventListener('click', () => {
      const date = picked;
      const value = logs[keyOf(date)][name];
      const what = { steps: whole(value) + ' steps', weight: name === 'weight' && inUnit(value).toFixed(1) + ' ' + weightUnit(), bmi: 'BMI of ' + value.toFixed(1), calories: whole(value) + ' calories' }[name];
      const text = `Your ${what} from ${dayOf(date)}` + (name === 'calories' ? ', and all the meals logged that day,' : '');
      askDelete(title, text, button, () => {
        const place = [...$('log-tiles').children].filter(tile => !tile.hidden).indexOf($('tile-' + name));
        change(date, name);
        cards[active]?.querySelectorAll('[data-to]').forEach(count);
        showLog(picked);
        // Stay on the page the deleted tile was on.
        const stops = tileStops();
        if (stops.length > 1) $('log-tiles').scrollLeft = stops[Math.min(Math.floor(place / PAGE), stops.length - 1)];
        days[picked.getDay()].focus({ preventScroll: true });
      });
    });
    $('tile-' + name).append(make('dd', 'tile-delete', button));
  }

  // A small line of recent weigh-ins, with a dot on the chosen day.
  function drawTrend(recent) {
    const svg = $('log-trend');
    const width = svg.clientWidth || 120;
    const low = Math.min(...recent), range = Math.max(...recent) - low;
    const points = recent.map((w, i) => [
      recent.length > 1 ? 5 + i * (width - 10) / (recent.length - 1) : 5,
      range ? 19 - (w - low) / range * 14 : 12,
    ]);
    const [x, y] = points[points.length - 1];
    svg.querySelector('path').setAttribute('d', 'M' + points.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L'));
    svg.querySelector('circle').setAttribute('cx', x);
    svg.querySelector('circle').setAttribute('cy', y);
  }
  addEventListener('resize', () => {
    const log = logs[keyOf(picked)];
    if (log && log.weight != null) drawTrend(weights(picked).slice(-7).map(day => day.kg));
  });
  pickDate(picked);

  // Dates and the clock come from the person's own device, so they follow its time
  // zone. On a new day the app moves on to it, unless another day was open.
  function keepTime() {
    const now = today();
    // Hours and minutes only, like an iPhone: 9:41, or 21:41 on a 24-hour device.
    $('clock').textContent = new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' })
      .formatToParts(new Date()).filter(part => ['hour', 'minute'].includes(part.type)).map(part => part.value).join(':');
    if (document.hidden || +now === +openedOn) return;
    const wasToday = +picked === +openedOn;
    const foodWasToday = +foodDay === +openedOn;
    if (+recordDay === +openedOn) pickRecordDay(now);
    openedOn = now;
    fillCards();
    if (location.hash === '#home') openCards();
    pickDate(wasToday ? now : picked);
    if (foodWasToday) foodDay = now;
    if (location.hash === '#calories') pickFoodDay(foodDay);
    if (location.hash === '#weight') showWeight();
    if (location.hash === '#bmi') showBmi();
  }
  document.addEventListener('visibilitychange', keepTime);
  setInterval(keepTime, 1000); // also catches midnight while the app is open
  keepTime();

  // The arrows beside the title go to the week before or after, on the same weekday.
  function weekArrows(week, body, turn) {
    for (const arrow of week.querySelectorAll('.turn')) arrow.addEventListener('click', () => {
      const by = +arrow.dataset.turn;
      turn(by);
      if (calm.matches || !body.animate) return;
      body.animate(
        [{ transform: `translateX(${Math.sign(by) * 40}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 260, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    });
  }
  weekArrows($('week'), $('week-body'), n => pickDate(addDays(picked, n)));

  // Fingers scroll the record tiles natively; this lets a mouse drag them too.
  {
    const tiles = $('log-tiles');
    let hold = null;
    let dragged = false;
    tiles.addEventListener('pointerdown', e => {
      dragged = false;
      if (!e.isPrimary || e.button || e.pointerType !== 'mouse') return;
      stopGlide();
      hold = { x: e.clientX, left: tiles.scrollLeft, on: false, trail: [] };
    });
    tiles.addEventListener('pointermove', e => {
      if (!hold || !e.isPrimary) return;
      const dx = (e.clientX - hold.x) / fit;
      if (!hold.on) {
        if (Math.abs(dx) < 10) return;
        hold.on = dragged = true;
        tiles.setPointerCapture(e.pointerId);
      }
      tiles.classList.add('gliding');
      tiles.scrollLeft = hold.left - dx;
      hold.trail = [...hold.trail.filter(p => e.timeStamp - p.at < 100), { x: e.clientX, at: e.timeStamp }];
    });
    const release = e => {
      if (!hold) return;
      const { on, trail } = hold;
      hold = null;
      if (!on || !$('log-dots').children.length) return stopGlide();
      // Speed over the last moment of the drag, then on to the stop it was heading for.
      const recent = trail.filter(p => e.timeStamp - p.at < 100);
      const speed = recent.length > 1 ? (recent[0].x - e.clientX) / fit / Math.max(16, e.timeStamp - recent[0].at) : 0;
      const heading = tiles.scrollLeft + speed * 160;
      glideTo(tileStops().reduce((best, s) => Math.abs(s - heading) < Math.abs(best - heading) ? s : best), speed);
    };
    tiles.addEventListener('pointerup', release);
    tiles.addEventListener('pointercancel', release);
    // Letting go of a drag on top of a trash can is not a tap.
    tiles.addEventListener('click', e => {
      if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; }
    }, true);
  }

  /* ---------- Calorie Tracker ---------- */
  let foodDay = today();
  let meal = 'breakfast';
  const foodDays = buildDays($('food-days'), i => pickFoodDay(addDays(sundayOf(foodDay), i)));
  weekArrows($('food-week'), $('food-body'), n => pickFoodDay(addDays(foodDay, n)));

  function pickFoodDay(date) {
    foodDay = date;
    showWeek(foodDays, $('food-title'), date);
    showDayCard();
    showMeal();
  }

  // The card at the top: everything eaten on the chosen day, against the goal.
  function showDayCard() {
    const total = addUp(allFoods(logs[keyOf(foodDay)]?.meals));
    const goal = calorieGoal(foodDay);
    const share = Math.min(100, total.calories / goal * 100);
    const isToday = +foodDay === +today();
    $('day-title').textContent = 'DAILY CALORIES' + (isToday ? '' : ' · ' + say(foodDay, { month: 'short', day: 'numeric' }).toUpperCase());
    $('day-calories').dataset.to = total.calories;
    $('day-goal').textContent = whole(goal);
    $('day-bar').style.width = share + '%';
    $('day-marker').style.left = markerPlace(share);
    $('day-macros').replaceChildren(...macros(total));
    restart($('day-card'), 'play');
    count($('day-calories'));
  }

  const macros = total => [['Protein', total.protein], ['Fat', total.fat], ['Carbs', total.carbs]]
    .map(([name, grams]) => make('div', '', make('dt', '', name), make('dd', '', grams + 'g')));

  function showMeal() {
    for (const tab of $('meal-tabs').children) tab.setAttribute('aria-pressed', tab.dataset.meal === meal);
    const foods = logs[keyOf(foodDay)]?.meals?.[meal] || [];
    if (foods.length) {
      $('meal').replaceChildren(
        make('h3', '', 'Total Macros'),
        make('dl', 'meal-macros', ...macros(addUp(foods))),
        make('ul', 'foods', ...foods.map(foodRow)));
    } else $('meal').replaceChildren(make('p', 'no-food', $('log-empty').querySelector('svg').cloneNode(true), `No ${meal} logged`));
    restart($('meal'), 'fresh');
  }
  function foodRow([name, amount, calories, protein, carbs, fat]) {
    const button = trashButton(name);
    const row = make('li', '',
      make('div', 'food-row',
        make('div', '', make('p', 'food', name), make('p', 'amounts', `${protein}g P / ${carbs}g C / ${fat}g F`), make('p', 'amounts', amount)),
        make('b', '', whole(calories) + ' kcal')),
      button);
    button.addEventListener('focus', () => openFood(row)); // reachable with a keyboard too
    button.addEventListener('click', () => {
      const date = foodDay, from = meal;
      askDelete(name, `${whole(calories)} calories from ${from} on ${dayOf(date)}`, button, () => {
        change(date, [from, name, amount, calories]);
        showDayCard();
        showMeal();
        $('meal-tabs').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
      });
    });
    return row;
  }

  // Swipe a food to the left, or tap it, to reach its trash can. One at a time.
  const TRASH_WIDTH = 72;
  function openFood(row) {
    for (const other of $('meal').querySelectorAll('.foods .open')) if (other !== row) other.classList.remove('open');
    row?.classList.add('open');
  }
  let slide = null;
  $('meal').addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button || e.target.closest('button')) return;
    const row = e.target.closest('.foods li');
    if (row) slide = { row, x: e.clientX, y: e.clientY, from: row.classList.contains('open') ? -TRASH_WIDTH : 0, dx: 0, on: false };
    else openFood(null);
  });
  $('meal').addEventListener('pointermove', e => {
    if (!slide || !e.isPrimary) return;
    const { row, from } = slide;
    slide.dx = (e.clientX - slide.x) / fit;
    if (!slide.on) {
      if (Math.abs(slide.dx) < 8 || Math.abs(slide.dx) < Math.abs(e.clientY - slide.y)) return;
      slide.on = true;
      if (!from) openFood(null);
      $('meal').setPointerCapture(e.pointerId);
      row.classList.add('sliding');
    }
    let x = Math.min(0, from + slide.dx);
    if (x < -TRASH_WIDTH) x = -TRASH_WIDTH + (x + TRASH_WIDTH) / 4; // resists past the end
    row.firstChild.style.transform = `translateX(${x}px)`;
  });
  function endSlide(e) {
    if (!slide) return;
    const { row, from, dx, on, x, y } = slide;
    slide = null;
    row.classList.remove('sliding');
    row.firstChild.style.transform = '';
    let open = !!from;
    if (e.type === 'pointerup') {
      if (on) { if (Math.abs(dx) > 24) open = dx < 0; }
      else if (Math.hypot(e.clientX - x, e.clientY - y) < 8) open = !open;
    }
    if (open) openFood(row); else row.classList.remove('open');
  }
  $('meal').addEventListener('pointerup', endSlide);
  $('meal').addEventListener('pointercancel', endSlide);

  $('meal-tabs').addEventListener('click', e => {
    const tab = e.target.closest('button');
    if (tab) { meal = tab.dataset.meal; showMeal(); }
  });

  /* ---------- History and Progress ---------- */
  const PERIODS = {
    week: () => [sundayOf(today()), 'this week'],
    last: () => [addDays(sundayOf(today()), -7), 'last week', addDays(sundayOf(today()), -1)],
    30: () => [addDays(today(), -29), 'in the last 30 days'],
    90: () => [addDays(today(), -89), 'in the last 90 days'],
  };
  const ROWS = 8;
  // Adds both sections to a page. `records` gives every day with a record, oldest first,
  // as [{ key, value }, ...]; `number`, `text` and `difference` say how to show them, and
  // `refresh` fills the page again after a record is deleted.
  function tracker(screen, { name, records, number, text, difference, refresh }) {
    screen.append($('tracker').content.cloneNode(true));
    const [periods, list, more, hint, pageDots, note, chart, svg, tip] = ['periods', 'weigh-list', 'swipe-more', 'swipe-hint', 'page-dots', 'progress-note', 'chart', 'chart-svg', 'chart-tip']
      .map(part => screen.querySelector('.' + part));
    const chartPeriods = screen.querySelector('.chart-periods');
    const title = name[0].toUpperCase() + name.slice(1) + ' History';
    screen.querySelector('.weigh-history h2').textContent = title;
    list.setAttribute('aria-label', title);

    // The records of the chosen period, newest first, each with what changed since the
    // time before. Eight fit on a page; the older ones are a swipe away.
    let period = 'week';
    function deleteButton(key, value) {
      const day = dayOf(dateOf(key)), what = `${name} of ${text(value)}`;
      const button = trashButton(`${what}, ${day}`);
      button.addEventListener('click', () => askDelete(name, `Your ${what} from ${day}`, button, () => {
        change(dateOf(key), name.toLowerCase());
        refresh();
        periods.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
      }));
      return button;
    }
    function showHistory(fromStart) {
      const [first, words, last = today()] = PERIODS[period]();
      for (const button of periods.children) button.setAttribute('aria-pressed', button.dataset.period === period);
      const all = records();
      const rows = all.map(({ key, value }, i) => {
        if (key < keyOf(first) || key > keyOf(last)) return null;
        const change = i ? difference(all[i - 1].value, value) : 'First record';
        const way = !/^[−+]/.test(change) ? '' : change[0] === '+' ? 'up' : 'down';
        const label = make('span', 'change ' + way, way ? change.slice(1) : change);
        if (way) label.prepend(make('span', 'spoken', way === 'up' ? 'Up ' : 'Down '), way === 'up' ? '▲ ' : '▼ ');
        return make('li', '', make('span', 'when', key === keyOf(today()) ? 'Today' : say(dateOf(key), { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })),
          make('b', '', text(value)), label, deleteButton(key, value));
      }).filter(Boolean).reverse();
      const at = list.scrollLeft;
      const pages = Array.from({ length: Math.ceil(rows.length / ROWS) }, (_, i) => make('ol', '', ...rows.slice(i * ROWS, (i + 1) * ROWS)));
      list.replaceChildren(...(pages.length ? pages : [make('p', 'none', `No ${name} recorded ${words}`)]));
      list.scrollLeft = fromStart ? 0 : at;
      if (pages.length > 1) list.tabIndex = 0; else list.removeAttribute('tabindex');
      more.classList.toggle('off', pages.length < 2);
      hint.disabled = pages.length < 2;
      pageDots.replaceChildren(...pages.map(() => make('i')));
      markPage();
    }
    const pageOf = list => Math.round(list.scrollLeft / (list.clientWidth || 1));
    function markPage() {
      const page = pageOf(list), dots = [...pageDots.children];
      const atEnd = dots.length > 1 && page >= dots.length - 1;
      dots.forEach((dot, i) => dot.classList.toggle('on', i === page));
      more.classList.toggle('end', atEnd);
      const words = atEnd ? 'Swipe right for newer records' : 'Swipe left for older records';
      if (hint.lastChild.textContent !== words) hint.lastChild.textContent = words;
    }
    function goToPage(page) {
      list.scrollTo({ left: page * list.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' });
    }
    list.addEventListener('scroll', markPage, { passive: true });
    hint.addEventListener('click', () => goToPage(pageOf(list) + (more.classList.contains('end') ? -1 : 1)));
    periods.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button || button.dataset.period === period) return;
      period = button.dataset.period;
      showHistory(true);
      restart(list, 'fresh');
    });
    chartPeriods.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button || button.dataset.period === chartPeriod) return;
      chartPeriod = button.dataset.period;
      drawChart(true);
    });
    // Fingers swipe the pages natively; this lets a mouse drag them too.
    {
      let hold = null, settle;
      list.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse' || e.button || hint.disabled || e.target.closest('button')) return;
        clearTimeout(settle);
        hold = { x: e.clientX, left: list.scrollLeft, page: pageOf(list) };
        list.setPointerCapture(e.pointerId);
        list.classList.add('dragging');
      });
      list.addEventListener('pointermove', e => { if (hold) list.scrollLeft = hold.left - (e.clientX - hold.x) / fit; });
      const release = e => {
        if (!hold) return;
        const moved = (e.clientX - hold.x) / fit;
        const page = hold.page - (Math.abs(moved) > 40 ? Math.sign(moved) : 0);
        hold = null;
        goToPage(Math.max(0, Math.min(pageDots.children.length - 1, page)));
        settle = setTimeout(() => list.classList.remove('dragging'), 500);
      };
      list.addEventListener('pointerup', release);
      list.addEventListener('pointercancel', release);
    }

    // The progress chart: one line, spaced by date. Touching or pointing at it, or the
    // arrow keys, show the date and number of the nearest day.
    let plotted = []; // [{ x, y, text }, ...]
    let pointed = -1;
    let chartPeriod = '30'; // chosen apart from the history's, to compare the two
    function drawChart(animate) {
      const [from, words, until = today()] = PERIODS[chartPeriod]();
      for (const button of chartPeriods.children) button.setAttribute('aria-pressed', button.dataset.period === chartPeriod);
      const all = records().filter(({ key }) => key >= keyOf(from) && key <= keyOf(until));
      const width = svg.clientWidth, height = 230;
      const box = { left: 40, right: width - 22, top: 30, bottom: height - 28 };
      const add = (tag, attributes, text) => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
        if (text != null) el.textContent = text;
        svg.append(el);
        return el;
      };
      svg.replaceChildren();
      point(-1);
      plotted = [];
      const first = all[0], last = all[all.length - 1];
      const short = key => say(dateOf(key), { month: 'short', day: 'numeric' });
      note.textContent = !first ? '' : first === last ? 'Only one record ' + words : difference(first.value, last.value) + ' ' + words;
      if (first) chart.tabIndex = 0; else chart.removeAttribute('tabindex');
      if (!first) {
        chart.setAttribute('aria-label', `No ${name} recorded ${words}`);
        add('text', { class: 'nothing-yet', x: '50%', y: height / 2, 'text-anchor': 'middle' }, `No ${name} recorded ${words}`);
      }
      if (!first || !width) return;
      chart.setAttribute('aria-label', `Line chart of your ${name} ${words}. ${short(first.key)}: ${text(first.value)}. ${short(last.key)}: ${text(last.value)}. The arrow keys go through every record.`);

      // Two to five round numbers up the side, with the line between them.
      const values = all.map(day => number(day.value));
      let low = Math.min(...values), high = Math.max(...values);
      const step = [.5, 1, 2, 5, 10, 20, 50, 100, 200].find(size => Math.ceil(high / size) - Math.floor(low / size) <= 4) || 500;
      low = Math.floor(low / step) * step;
      if (values[values.length - 1] - low < step / 2) low -= step; // room for the newest record under its dot
      high = Math.max(Math.ceil(high / step) * step, low + 2 * step);
      const yOf = value => box.bottom - (value - low) / (high - low) * (box.bottom - box.top);
      for (let value = low; value <= high + .01; value += step) {
        add('line', { class: 'grid', x1: box.left, x2: width - 6, y1: yOf(value), y2: yOf(value) });
        add('text', { class: 'axis', x: box.left - 8, y: yOf(value) + 4, 'text-anchor': 'end' }, step < 1 ? value.toFixed(1) : value);
      }
      const start = dateOf(first.key), span = dateOf(last.key) - start;
      const xOf = key => span ? box.left + 8 + (dateOf(key) - start) / span * (box.right - box.left - 8) : (box.left + box.right) / 2;
      plotted = all.map((day, i) => ({ x: xOf(day.key), y: yOf(values[i]), text: `${short(day.key)}: ${text(day.value)}` }));
      add('text', { class: 'axis', x: plotted[0].x, y: height - 6, 'text-anchor': span ? 'start' : 'middle' }, short(first.key));
      if (span) add('text', { class: 'axis', x: width - 6, y: height - 6, 'text-anchor': 'end' }, short(last.key));

      const line = add('path', { class: 'line', pathLength: 1, d: 'M' + plotted.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L') });
      if (animate) line.classList.add('draw');
      if (plotted.length <= 31) for (const p of plotted) add('circle', { class: 'day', cx: p.x, cy: p.y, r: 3 });
      const end = plotted[plotted.length - 1];
      add('circle', { class: 'day end', cx: end.x, cy: end.y, r: 5 });
      // The newest record is written on the chart, on the side the line does not come from.
      // It is about 50 wide, so every record that near counts, not only the one before.
      const near = plotted.filter((p, i) => p !== end && (i === plotted.length - 2 || p.x > end.x - 50));
      const under = near.reduce((sum, p) => sum + p.y - end.y, 0) < 0 && end.y + 18 < box.bottom;
      add('text', { class: 'value', x: Math.min(end.x + 10, width - 6), y: under ? end.y + 23 : end.y - 13, 'text-anchor': span ? 'end' : 'middle' }, text(last.value));
      add('line', { class: 'cross', y1: box.top, y2: box.bottom, x1: 0, x2: 0, visibility: 'hidden' });
      add('circle', { class: 'day here', r: 6, visibility: 'hidden' });
    }
    function point(i) {
      pointed = i;
      const p = plotted[i];
      tip.hidden = !p;
      const [cross, here] = ['.cross', '.here'].map(name => svg.querySelector(name));
      if (cross) for (const mark of [cross, here]) mark.setAttribute('visibility', p ? 'visible' : 'hidden');
      if (!p) return;
      cross.setAttribute('x1', p.x); cross.setAttribute('x2', p.x);
      here.setAttribute('cx', p.x); here.setAttribute('cy', p.y);
      tip.textContent = p.text;
      const half = tip.offsetWidth / 2, width = chart.clientWidth;
      tip.style.left = Math.max(half, Math.min(width - half, p.x)) + 'px';
    }
    function pointNear(e) {
      const area = chart.getBoundingClientRect();
      const x = (e.clientX - area.left) / fit;
      let best = -1;
      plotted.forEach((p, i) => { if (best < 0 || Math.abs(p.x - x) < Math.abs(plotted[best].x - x)) best = i; });
      if (best !== pointed) point(best);
    }
    chart.addEventListener('pointerdown', pointNear);
    chart.addEventListener('pointermove', pointNear);
    chart.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') point(-1); }); // a finger's stays up to read
    chart.addEventListener('blur', () => point(-1));
    chart.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step || !plotted.length) return;
      e.preventDefault();
      point(pointed < 0 ? plotted.length - 1 : Math.max(0, Math.min(plotted.length - 1, pointed + step)));
    });
    addEventListener('resize', () => { if (!screen.hidden) drawChart(); });

    return {
      show(opening) {
        if (opening) { period = 'week'; chartPeriod = '30'; }
        showHistory(opening);
        drawChart(opening);
      },
      // Shows today's new record at the top of the list.
      added() {
        if (period === 'last') { period = 'week'; showHistory(); }
        if (chartPeriod === 'last') { chartPeriod = 'week'; drawChart(); }
        list.scrollLeft = 0;
        restart(list.querySelector('li'), 'new');
      },
    };
  }

  /* ---------- Weight ---------- */
  const weightTracker = tracker($('screen-weight'), {
    name: 'weight', number: inUnit, text: weightText, difference: weightChange, refresh: () => showWeight(),
    records: () => weights().map(({ key, kg }) => ({ key, value: kg })),
  });
  function showWeight(opening) {
    fillWeight('weigh-now', 'weigh-last');
    if (opening) restart($('weigh-card'), 'play');
    count($('weigh-now'));
    for (const button of $('units').children) button.setAttribute('aria-pressed', button.dataset.unit === weightUnit());

    weightTracker.show(opening);
  }

  $('units').addEventListener('click', e => {
    const unit = e.target.closest('button')?.dataset.unit;
    if (!unit || unit === weightUnit()) return;
    saveUnit(user, unit);
    $('weigh-form').querySelector('.error').textContent = '';
    fillCards();
    showWeight();
  });
  $('weigh-input').addEventListener('input', () => { $('weigh-form').querySelector('.error').textContent = ''; });
  $('weigh-form').addEventListener('submit', e => {
    e.preventDefault();
    const text = $('weigh-input').value.trim().replace(',', '.');
    const number = /^(\d+\.?\d*|\.\d+)$/.test(text) ? +text : NaN;
    const [low, high] = weightUnit() === 'kg' ? [20, 400] : [45, 880];
    if (!text) return fail(e.currentTarget, 'Enter your weight.', $('weigh-input'));
    if (!(number >= low && number <= high)) return fail(e.currentTarget, `Enter a weight from ${low} to ${high} ${weightUnit()}.`, $('weigh-input'));
    e.currentTarget.querySelector('.error').textContent = '';
    const again = logs[keyOf(today())]?.weight != null;
    const shown = Math.round(number * 10) / 10;
    change(today(), { weight: weightUnit() === 'kg' ? shown : +(shown / POUNDS).toFixed(4) });
    picked = today(); // the homepage opens on what was just recorded
    $('weigh-input').value = '';
    $('weigh-input').blur(); // puts the keyboard away
    showWeight();
    weightTracker.added();
    toast(again ? `Today’s weight is changed to ${shown.toFixed(1)}${weightUnit()}.` : `${shown.toFixed(1)}${weightUnit()} is recorded for today.`);
  });

  /* ---------- BMI ---------- */
  // Weight in kilograms divided by height in metres, squared.
  const bmis = () => Object.keys(logs).filter(key => key <= keyOf(today()) && logs[key].bmi != null).sort()
    .map(key => ({ key, value: logs[key].bmi }));
  const bmiTracker = tracker($('screen-bmi'), {
    name: 'BMI', records: bmis, number: bmi => bmi, text: bmi => bmi.toFixed(1), refresh: () => showBmi(),
    difference(from, to) {
      const amount = Math.abs(to - from).toFixed(1);
      return amount === '0.0' ? 'No change' : (to < from ? '−' : '+') + amount;
    },
  });

  // Height is remembered, always in cm, with the unit each person chose. Once entered
  // it is locked, until Edit is tapped.
  let editingHeight = false;
  const heightLocked = () => !!savedHeight().cm && !editingHeight;
  const heightsInMemory = {}; // for browsers that block storage
  function savedHeight() {
    try { return JSON.parse(localStorage.getItem('repwrk-height-' + user)) || heightsInMemory[user] || { unit: 'cm' }; } catch {}
    return heightsInMemory[user] || { unit: 'cm' };
  }
  function saveHeight(name, height) {
    heightsInMemory[name] = height;
    try { localStorage.setItem('repwrk-height-' + name, JSON.stringify(height)); } catch {}
  }
  const tenth = n => Math.round(n * 10) / 10;
  // The number in a field, NaN if it is not one, or null if it is empty.
  function numberIn(field) {
    const text = field.value.trim().replace(',', '.');
    return !text ? null : /^(\d+\.?\d*|\.\d+)$/.test(text) ? +text : NaN;
  }
  // The height typed, in cm. Inches may be left empty.
  function typedHeight(unit) {
    if (heightLocked()) return savedHeight().cm;
    const height = numberIn($('bmi-height')), inches = numberIn($('bmi-inches'));
    if (unit === 'cm' || height == null) return height;
    return inches < 12 ? (height * 12 + inches) * 2.54 : NaN;
  }
  function writeHeight(unit, cm) {
    const inches = tenth(cm / 2.54), locked = heightLocked();
    $('bmi-height').readOnly = locked;
    $('bmi-inches').hidden = locked || unit === 'cm';
    if (locked) return void ($('bmi-height').value = unit === 'cm' ? tenth(cm) + ' cm' : `${Math.floor(inches / 12)} ft ${tenth(inches % 12)} in`);
    $('bmi-height').value = !cm ? '' : unit === 'cm' ? tenth(cm) : Math.floor(inches / 12);
    $('bmi-inches').value = !cm || unit === 'cm' ? '' : tenth(inches % 12);
  }
  // What is wrong with the height, as [message, field], or nothing.
  function heightProblem() {
    if (heightLocked()) return;
    const { unit } = savedHeight(), cm = typedHeight(unit), inches = $('bmi-inches');
    if (cm == null) return ['Enter your height.', $('bmi-height')];
    if (unit === 'ft' && !(numberIn(inches) < 12)) return ['Enter inches from 0 to 11.9.', inches];
    if (!(cm >= 100 && cm <= 250)) return [unit === 'cm' ? 'Enter a height from 100 to 250 cm.' : 'Enter a height from 3 ft 4 in to 8 ft 2 in.', $('bmi-height')];
  }
  function lockHeight() {
    const { unit } = savedHeight(), cm = typedHeight(unit);
    saveHeight(user, { unit, cm });
    editingHeight = false;
    writeHeight(unit, cm);
    showHeight();
  }
  function showHeight() {
    const { unit } = savedHeight(), locked = heightLocked();
    for (const button of $('height-units').children) button.setAttribute('aria-pressed', button.dataset.unit === unit);
    $('bmi-height-label').textContent = unit === 'ft' && !locked ? 'Height (ft and in)' : 'Height';
    $('bmi-height').placeholder = unit === 'ft' ? 'ft' : '0';
    $('height-edit').classList.toggle('saving', !locked);
    $('height-edit').lastChild.textContent = locked ? 'Edit' : 'Save';
    $('height-edit').setAttribute('aria-label', locked ? 'Edit height' : 'Save height');
  }
  // Opens with the height used last time and the newest weight.
  function fillBmiForm() {
    editingHeight = false;
    const { unit, cm } = savedHeight();
    writeHeight(unit, cm);
    const weight = weights().pop();
    $('bmi-weight').value = weight ? inUnit(weight.kg).toFixed(1) : '';
    $('bmi-form').querySelector('.error').textContent = '';
  }
  function showBmi(opening) {
    const [before, bmi] = [null, null, ...bmis()].slice(-2);
    Object.assign($('bmi-now').dataset, { to: bmi ? bmi.value : '', from: bmi ? (before || bmi).value : 0 });
    $('bmi-last').textContent = !bmi ? 'No BMI recorded yet' : bmi.key !== keyOf(today()) ? lastRecorded(bmi.key)
      : before ? 'Last BMI Recorded: ' + before.value.toFixed(1) : 'First record';
    markRange('bmi-ranges', bmi?.value);
    if (opening) restart($('bmi-card'), 'play');
    count($('bmi-now'));

    showHeight();
    for (const button of $('bmi-units').children) button.setAttribute('aria-pressed', button.dataset.unit === weightUnit());
    bmiTracker.show(opening);
  }

  $('height-edit').addEventListener('click', () => {
    const form = $('bmi-form');
    form.querySelector('.error').textContent = '';
    if (heightLocked()) {
      const { unit, cm } = savedHeight();
      editingHeight = true;
      writeHeight(unit, cm);
      showHeight();
      $('bmi-height').focus();
      return $('bmi-height').select();
    }
    const problem = heightProblem();
    if (problem) return fail(form, ...problem);
    lockHeight();
    document.activeElement?.blur();
    toast('Your height is saved.');
  });
  // Changing a unit also converts what is already typed.
  $('height-units').addEventListener('click', e => {
    const unit = e.target.closest('button')?.dataset.unit, saved = savedHeight();
    if (!unit || unit === saved.unit) return;
    const cm = typedHeight(saved.unit);
    saveHeight(user, { ...saved, unit });
    writeHeight(unit, cm);
    $('bmi-form').querySelector('.error').textContent = '';
    showHeight();
  });
  $('bmi-units').addEventListener('click', e => {
    const unit = e.target.closest('button')?.dataset.unit;
    if (!unit || unit === weightUnit()) return;
    const typed = numberIn($('bmi-weight'));
    if (typed) $('bmi-weight').value = (unit === 'lbs' ? typed * POUNDS : typed / POUNDS).toFixed(1);
    saveUnit(user, unit);
    $('bmi-form').querySelector('.error').textContent = '';
    fillCards();
    showBmi();
  });
  $('bmi-form').addEventListener('input', () => { $('bmi-form').querySelector('.error').textContent = ''; });
  $('bmi-form').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.currentTarget, { unit } = savedHeight();
    const cm = typedHeight(unit), weight = numberIn($('bmi-weight'));
    const problem = heightProblem();
    if (problem) return fail(form, ...problem);
    const [low, high] = weightUnit() === 'kg' ? [20, 400] : [45, 880];
    if (weight == null) return fail(form, 'Enter your weight.', $('bmi-weight'));
    if (!(weight >= low && weight <= high)) return fail(form, `Enter a weight from ${low} to ${high} ${weightUnit()}.`, $('bmi-weight'));
    const bmi = tenth((weightUnit() === 'kg' ? weight : weight / POUNDS) / (cm / 100) ** 2);
    if (bmi < 8 || bmi >= 100) return fail(form, 'Please check your height and weight.', $('bmi-weight'));
    form.querySelector('.error').textContent = '';
    lockHeight();
    change(today(), { bmi });
    picked = today(); // the homepage opens on what was just recorded
    document.activeElement?.blur(); // puts the keyboard away
    showBmi();
    bmiTracker.added();
    pageScroller($('screen-bmi')).scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); // to the result
    toast(`Your BMI is ${bmi.toFixed(1)}: ${BMI_RANGES[bmiRange(bmi)][0]}. Recorded for today.`);
  });

  /* ---------- Add Food ---------- */
  // First the meal, then the foods to choose from. Each plus records one portion on
  // the date at the top, which starts on today, straight into the Calorie Tracker.
  const MEALS = ['breakfast', 'lunch', 'dinner'];
  let foodMeal = null;

  function pickRecordDay(date) {
    recordDay = date;
    const near = { '-1': 'Yesterday', 0: 'Today', 1: 'Tomorrow' }[Math.round((date - today()) / 864e5)];
    const year = date.getFullYear() === today().getFullYear() ? {} : { year: 'numeric' };
    $('food-date-text').textContent = (near || say(date, { weekday: 'short' })) + ', ' + say(date, { month: 'short', day: 'numeric', ...year });
    $('food-added').textContent = '';
  }
  weekArrows($('food-date'), $('food-date-open'), n => pickRecordDay(addDays(recordDay, n)));
  $('food-date-open').addEventListener('click', () => openCalendar({
    date: recordDay, pick: pickRecordDay, back: $('food-date-open'), marked: log => log.meals,
  }));

  function pickMeal(name) {
    const from = MEALS.indexOf(foodMeal), to = MEALS.indexOf(name);
    foodMeal = name;
    for (const tab of $('food-meals').children) tab.setAttribute('aria-pressed', tab.dataset.meal === name);
    $('pick-meal').hidden = !!name;
    $('choices').hidden = $('food-search').hidden = !name;
    $('no-match').textContent = '';
    $('food-added').textContent = '';
    if (!name || from === to) return;
    showChoices();
    // The foods swipe in from the side of the meal that was tapped.
    if (calm.matches || !$('choices').animate) return;
    [...$('choices').children].forEach((row, i) => row.animate(
      [{ transform: `translateX(${to > from ? 110 : -110}%)` }, { transform: 'none' }],
      { duration: 420, delay: Math.min(i, 6) * 35, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' }));
  }

  // The foods for the chosen meal or, once something is typed, every food whose name
  // has all the typed words. Names that start with the first word come first.
  function showChoices() {
    const typed = $('food-query').value.trim();
    const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
    const mine = myFoods().map(asChoice);
    let foods = [...mine, ...readyFoods(foodMeal)]; // people's own foods suit every meal
    if (words.length) {
      const starts = ([name]) => name.toLowerCase().startsWith(words[0]);
      foods = [...mine, ...MEALS.flatMap(readyFoods)].filter(([name]) => words.every(word => name.toLowerCase().includes(word)));
      foods.sort((a, b) => starts(b) - starts(a)); // otherwise keeps the order of the lists
    }
    $('choices').replaceChildren(...foods.map(choiceRow));
    $('no-match').textContent = foods.length ? '' : typed ? `No foods match “${typed}”.` : 'No foods here. Tap Create Food to add your own.';
    $('food-query-clear').hidden = !$('food-query').value;
  }
  $('food-query').addEventListener('input', showChoices);
  $('food-query').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); }); // puts the keyboard away
  $('food-query-clear').addEventListener('click', () => {
    $('food-query').value = '';
    showChoices();
    $('food-query').focus();
  });

  function choiceRow(food) {
    const [name, amount, calories, , , , description, isMine] = food;
    const plus = $('plus').content.firstElementChild.cloneNode(true);
    plus.setAttribute('aria-label', `Add ${name} to ${foodMeal}`);
    const done = make('span', 'added', `Added to ${foodMeal}`);
    done.setAttribute('aria-hidden', 'true');
    const row = make('li', '',
      make('div', '',
        make('p', 'food', name, ...(isMine ? [make('span', 'mine', 'My food')] : [])),
        ...(description ? [make('p', 'amounts', description)] : []),
        make('p', 'amounts', `${whole(calories)} cal per ${amount}`)));
    row.dataset.food = name;
    row.append(...foodTools(name, row), plus, done);
    let timer;
    plus.addEventListener('click', () => {
      const when = +recordDay === +today() ? '' : ' on ' + say(recordDay, { month: 'short', day: 'numeric' });
      change(recordDay, { meal: foodMeal, food: food.slice(0, 6) });
      picked = foodDay = recordDay; // the homepage and the tracker open on what was just added
      meal = foodMeal;
      $('food-added').textContent = '';
      $('food-added').textContent = `${name} added to ${foodMeal}${when}`;
      done.textContent = `Added to ${foodMeal}${when}`;
      restart(row, 'sent');
      clearTimeout(timer);
      timer = setTimeout(() => row.classList.remove('sent'), 1400);
    });
    return row;
  }
  $('food-meals').addEventListener('click', e => {
    const tab = e.target.closest('button');
    if (tab) pickMeal(tab.dataset.meal);
  });
  $('food-back').addEventListener('click', goBack);

  // Swipes between Add Food and the steps of Create Food: forward goes left, back right.
  function showFoodPanel(name, swipe) {
    const old = FOOD_PAGES.find(page => !$('panel-' + page).hidden);
    for (const page of FOOD_PAGES) {
      $('panel-' + page).getAnimations?.().forEach(animation => animation.cancel());
      $('panel-' + page).hidden = page !== name;
      $('panel-' + page).inert = false;
    }
    const adding = name === 'record-food';
    $(adding ? 'mode-add' : 'mode-create').setAttribute('aria-current', 'page');
    $(adding ? 'mode-create' : 'mode-add').removeAttribute('aria-current');
    if (name === 'create-food-facts') describeServing();
    if (!swipe || old === name || calm.matches || !document.body.animate) return;
    const side = FOOD_PAGES.indexOf(name) > FOOD_PAGES.indexOf(old) ? 1 : -1;
    const timing = { duration: 450, easing: 'cubic-bezier(.32, .72, 0, 1)' };
    const leaving = $('panel-' + old);
    leaving.hidden = false; // stays for the swipe only
    leaving.inert = true;
    leaving.animate([{ transform: 'none' }, { transform: `translateX(${-110 * side}%)` }], timing)
      .onfinish = () => { leaving.hidden = true; leaving.inert = false; };
    $('panel-' + name).animate([{ transform: `translateX(${110 * side}%)` }, { transform: 'none' }], timing);
  }
  // Add Food is usually a page or two back, so this returns to it and the back
  // button there still leads out.
  function openAddFood() {
    if (location.hash === '#record-food') return;
    if (foodSteps) history.go(-foodSteps); else location.replace('#record-food');
  }
  $('mode-add').addEventListener('click', openAddFood);
  $('mode-create').addEventListener('click', () => { if (location.hash === '#record-food') go('create-food'); });

  /* ---------- Create Food ---------- */
  // People's own foods are kept on their device, newest first. The nutrition facts
  // are for one serving, and `qty` is how many servings they have at a time.
  const myFoodsInMemory = {}; // for browsers that block storage
  function myFoods() {
    try { return JSON.parse(localStorage.getItem('repwrk-foods-' + user)) || myFoodsInMemory[user] || []; } catch {}
    return myFoodsInMemory[user] || [];
  }
  function saveMyFoods(name, foods) {
    myFoodsInMemory[name] = foods;
    try { localStorage.setItem('repwrk-foods-' + name, JSON.stringify(foods)); } catch {}
  }
  // The foods in foods.js are the same for everyone, so what a person did to them is
  // kept apart: { its name in foods.js: the edited food, or null once deleted }.
  const foodEditsInMemory = {};
  function foodEdits() {
    try { return JSON.parse(localStorage.getItem('repwrk-food-edits-' + user)) || foodEditsInMemory[user] || {}; } catch {}
    return foodEditsInMemory[user] || {};
  }
  function saveFoodEdits(name, edits) {
    foodEditsInMemory[name] = edits;
    try { localStorage.setItem('repwrk-food-edits-' + name, JSON.stringify(edits)); } catch {}
  }
  // The ready-made foods of a meal, as this person has them.
  function readyFoods(meal) {
    const edits = foodEdits();
    return FOOD_CHOICES[meal].flatMap(food => {
      const edit = edits[food[0]];
      return edit === undefined ? [food] : edit ? [asChoice(edit).slice(0, 7)] : [];
    });
  }
  // Finds a ready-made food by the name it has now: [its name in foods.js, the food].
  function readyFood(name) {
    const edits = foodEdits();
    for (const [original, amount, calories, protein, carbs, fat] of Object.values(FOOD_CHOICES).flat()) {
      const edit = edits[original];
      if (edit === null || (edit?.name ?? original) !== name) continue;
      const [, number, unit] = amount.match(/^([\d./]+)\s*(.*)$/);
      const [top, bottom = 1] = number.split('/');
      return [original, edit || { name, description: '', size: top / bottom, unit, qty: 1, facts: { calories, protein, carbs, fat } }];
    }
  }

  // The same format as the foods in foods.js, plus a description and a mark.
  function asChoice({ name, description, size, unit, qty, facts }) {
    const times = key => Math.round((facts[key] || 0) * qty * 10) / 10;
    const serving = servingText(size, unit);
    const amount = !serving ? plural(qty) : qty === 1 ? serving : `${qty} × ${serving}`;
    return [name, amount, Math.round(facts.calories * qty), times('protein'), times('carbs'), times('fat'), description, true];
  }
  const servingText = (size, unit) => size ? size + (/^(g|kg|mg|ml|l|oz)$/i.test(unit) ? '' : ' ') + unit : '';
  const plural = qty => `${qty} serving${qty === 1 ? '' : 's'}`;

  // [key, label, unit]
  const MAIN_FACTS = [['protein', 'Protein', 'g'], ['carbs', 'Total Carbs', 'g'], ['fat', 'Total Fat', 'g']];
  const MORE_FACTS = [
    ['More about fat', [['saturated', 'Saturated', 'g'], ['trans', 'Trans', 'g'], ['polyunsaturated', 'Polyunsaturated', 'g'], ['monounsaturated', 'Monounsaturated', 'g']]],
    ['More about carbs', [['fiber', 'Dietary Fiber', 'g'], ['sugars', 'Sugars', 'g'], ['addedSugars', 'Added Sugars', 'g'], ['sugarAlcohols', 'Sugar Alcohols', 'g']]],
    ['Heart and salt', [['cholesterol', 'Cholesterol', 'mg'], ['sodium', 'Sodium', 'mg'], ['potassium', 'Potassium', 'mg']]],
    ['Vitamins and minerals', [['vitaminA', 'Vitamin A', '%'], ['vitaminC', 'Vitamin C', '%'], ['vitaminD', 'Vitamin D', '%'], ['calcium', 'Calcium', '%'], ['iron', 'Iron', '%']]],
  ];
  const ALL_FACTS = [['calories', 'Calories', ''], ...MAIN_FACTS, ...MORE_FACTS.flatMap(([, facts]) => facts)];

  function factField([key, label, unit]) {
    const input = make('input');
    Object.assign(input, { id: 'fact-' + key, type: 'text', inputMode: 'decimal', maxLength: 7, placeholder: '0', enterKeyHint: 'next' });
    const name = make('label', '', label, make('span', 'spoken', unit === '%' ? ' in percent' : ' in ' + unit));
    name.htmlFor = input.id;
    const suffix = make('span', 'unit', unit);
    suffix.setAttribute('aria-hidden', 'true');
    return make('div', 'fact', name, make('div', 'fact-box', input, suffix));
  }
  $('facts-main').append(...MAIN_FACTS.map(factField));
  $('facts-more').append(...MORE_FACTS.map(([title, facts]) => make('details', 'facts-group spot',
    make('summary', '', title, make('span', 'filled-in', 'Optional')), make('div', 'facts-grid', ...facts.map(factField)))));

  // A typed number, nothing for an empty field, or NaN.
  function typed(id) {
    const text = $(id).value.trim().replace(',', '.');
    if (!text) return null;
    return /^(\d+\.?\d*|\.\d+)$/.test(text) ? +text : NaN;
  }

  // The first thing wrong in a step, as [message, field], or nothing.
  function newFoodProblem() {
    const name = $('new-name').value.trim();
    if (!name) return ['Enter a name for your food.', $('new-name')];
    const taken = [...myFoods().map(food => food.name), ...MEALS.flatMap(readyFoods).map(food => food[0])].filter(other => other !== editing?.name);
    if (taken.some(other => other.toLowerCase() === name.toLowerCase())) return ['There is already a food with this name.', $('new-name')];
    const size = typed('new-size'), unit = $('new-unit').value.trim();
    if (size != null && !(size > 0)) return ['Enter a serving size like 100.', $('new-size')];
    if (size != null && !unit) return ['Enter the unit, like g or ml.', $('new-unit')];
    if (size == null && unit) return ['Enter the serving size too.', $('new-size')];
    const qty = typed('new-qty');
    if (qty == null) return ['Enter how many servings you will have.', $('new-qty')];
    if (!(qty > 0 && qty <= 100)) return ['Enter a number of servings from 0.1 to 100.', $('new-qty')];
  }
  function factsProblem() {
    const calories = typed('fact-calories');
    if (calories == null) return ['Enter the calories.', $('fact-calories')];
    if (!(calories <= 5000)) return ['Enter calories from 0 to 5,000.', $('fact-calories')];
    if (calories * typed('new-qty') > 10000) return ['That is over 10,000 calories. Check the number of servings.', $('fact-calories')];
    for (const [key, label] of ALL_FACTS) {
      if (Number.isNaN(typed('fact-' + key))) return [`Enter a number for ${label}, or leave it empty.`, $('fact-' + key)];
    }
  }

  // Shows what is wrong right below the field.
  function failField(panel, [message, field]) {
    const spot = field.closest('.spot');
    if (spot.tagName === 'DETAILS') spot.open = true;
    spot.append(panel.querySelector('.error'));
    field.setAttribute('aria-invalid', 'true');
    fail(panel, message, field);
  }
  function clearErrors() {
    for (const error of $('create-form').querySelectorAll('.error')) error.textContent = '';
    for (const field of $('create-form').querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
  }

  // What the numbers are for, and what one tap on the plus will record.
  function describeServing() {
    const serving = servingText(typed('new-size'), $('new-unit').value.trim());
    const qty = typed('new-qty'), calories = typed('fact-calories');
    $('facts-for').textContent = $('new-name').value.trim() + ' · values for 1 serving' + (serving ? ` (${serving})` : '');
    $('facts-total').textContent = qty !== 1 && calories > 0 ? `${plural(qty)} = ${whole(Math.round(calories * qty))} cal` : '';
  }
  function countFacts() {
    for (const group of $('facts-more').children) {
      const count = [...group.querySelectorAll('input')].filter(input => input.value.trim()).length;
      group.querySelector('.filled-in').textContent = count ? count + ' added' : 'Optional';
    }
  }
  function clearNewFood() {
    $('create-form').reset();
    clearErrors();
    countFacts();
    for (const group of $('facts-more').children) group.open = false;
  }
  $('create-form').addEventListener('input', () => { clearErrors(); describeServing(); countFacts(); });

  // Scrolls up or down, never sideways, until a food is clear of the header and the menu.
  function showRow(row) {
    const tools = row.querySelector('.food-tools');
    const unopened = row.classList.contains('open') ? tools.firstChild.scrollHeight - tools.offsetHeight : 0; // may still be opening
    const { top, bottom: now } = row.getBoundingClientRect();
    const bottom = now + unopened * fit;
    const start = $('screen-food').querySelector('header').getBoundingClientRect().bottom + 14;
    const end = $('menu').getBoundingClientRect().top - 14;
    const by = top < start ? top - start : bottom > end ? bottom - end : 0;
    if (by) pageScroller($('screen-food')).scrollBy({ top: by / fit, behavior: calm.matches ? 'auto' : 'smooth' });
  }

  // Every food has an arrow that opens Edit and Delete below it, one food at a time.
  // Neither changes what was already recorded on a day.
  function foodTools(name, row) {
    const edit = make('button', '', $('pencil').content.cloneNode(true), 'Edit');
    const remove = make('button', '', $('trash').content.querySelector('svg').cloneNode(true), 'Delete');
    for (const button of [edit, remove]) button.type = 'button';
    edit.setAttribute('aria-label', `Edit ${name}`);
    remove.setAttribute('aria-label', `Delete ${name}`);
    edit.addEventListener('click', () => startEditing(name));
    remove.addEventListener('click', () => askDelete(name, `“${name}”`, remove, () => {
      if (myFoods().some(food => food.name === name)) saveMyFoods(user, myFoods().filter(food => food.name !== name));
      else saveFoodEdits(user, { ...foodEdits(), [readyFood(name)[0]]: null });
      showChoices();
      $('food-meals').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
      toast(`${name} is deleted.`);
    }, ' Meals you already recorded will stay.'));
    const arrow = make('button', 'more', $('arrow').content.cloneNode(true));
    arrow.type = 'button';
    arrow.setAttribute('aria-label', `Options for ${name}`);
    arrow.setAttribute('aria-expanded', 'false');
    arrow.addEventListener('click', () => {
      const open = !row.classList.contains('open');
      for (const other of $('choices').children) {
        other.classList.toggle('open', open && other === row);
        other.querySelector('.more').setAttribute('aria-expanded', open && other === row);
      }
      // Clear of the menu bar, once it has opened.
      if (open) { hideToast(); setTimeout(() => showRow(row), 260); }
    });
    return [arrow, make('div', 'food-tools', make('div', '', edit, remove))];
  }

  // Editing uses the two steps of Create Food, filled in. A new food that was being
  // typed is set aside, and put back afterwards.
  let editing = null; // { name, original: its name in foods.js, if it is from there, draft }
  const newFoodFields = () => [...$('create-form').querySelectorAll('input')];
  function labelSteps() {
    $('mode-create').firstChild.textContent = editing ? 'EDIT FOOD' : 'CREATE FOOD';
    $('new-title').textContent = editing ? 'Edit your Food' : 'Create your Food';
    $('new-save').textContent = editing ? 'SAVE CHANGES' : 'SAVE';
  }
  function startEditing(name) {
    const mine = myFoods().find(food => food.name === name);
    const [original, food] = mine ? [null, mine] : readyFood(name) || [];
    if (!food) return;
    editing = { name, original, draft: newFoodFields().map(field => field.value) };
    clearNewFood();
    for (const key of ['name', 'description', 'size', 'unit', 'qty']) $('new-' + key).value = food[key] ?? '';
    for (const [key, value] of Object.entries(food.facts)) $('fact-' + key).value = value;
    countFacts();
    labelSteps();
    go('create-food');
  }
  function stopEditing() {
    if (!editing) return;
    const { draft } = editing;
    editing = null;
    clearNewFood();
    newFoodFields().forEach((field, i) => { field.value = draft[i]; });
    countFacts();
    labelSteps();
  }

  let newFood = null; // { name, edited }: just saved, to point out on Add Food
  $('create-form').addEventListener('submit', e => {
    e.preventDefault();
    clearErrors();
    const first = location.hash === '#create-food';
    const problem = first ? newFoodProblem() : factsProblem();
    if (problem) return failField($(first ? 'panel-create-food' : 'panel-create-food-facts'), problem);
    document.activeElement?.blur(); // puts the keyboard away
    if (first) return go('create-food-facts');
    const facts = {};
    for (const [key] of ALL_FACTS) if (typed('fact-' + key) != null) facts[key] = typed('fact-' + key);
    const food = {
      name: $('new-name').value.trim(), description: $('new-description').value.trim(),
      size: typed('new-size'), unit: $('new-unit').value.trim(), qty: typed('new-qty'), facts,
    };
    newFood = { name: food.name, edited: !!editing };
    // An edited food keeps its place; a new one goes first.
    if (editing?.original) saveFoodEdits(user, { ...foodEdits(), [editing.original]: food });
    else {
      const foods = myFoods();
      const at = editing ? foods.findIndex(other => other.name === editing.name) : -1;
      if (at < 0) foods.unshift(food); else foods[at] = food;
      saveMyFoods(user, foods);
    }
    if (editing) stopEditing(); else clearNewFood();
    openAddFood();
  });

  function announceNewFood() {
    if (!newFood) return;
    const { name, edited } = newFood;
    newFood = null;
    $('food-query').value = '';
    if (!foodMeal) return toast(`${name} is saved. Pick a meal to add it.`);
    showChoices();
    const find = () => [...$('choices').children].find(row => row.dataset.food === name);
    // A food of another meal was found by searching, so search for it again.
    if (!find()) { $('food-query').value = name; showChoices(); }
    const row = find();
    if (row) { restart(row, 'filled'); showRow(row); }
    toast(edited ? `${name} is updated.` : `${name} is saved in your foods.`);
  }

  // Changing the goal happens right on the card, in place of the button.
  function closeGoal() {
    $('goal-form').hidden = true;
    $('goal-open').hidden = false;
    $('goal-form').querySelector('.error').textContent = '';
  }
  $('goal-open').addEventListener('click', () => {
    $('goal-open').hidden = true;
    $('goal-form').hidden = false;
    $('goal-input').value = calorieGoal();
    $('goal-input').focus();
    $('goal-input').select();
  });
  $('goal-cancel').addEventListener('click', () => { closeGoal(); $('goal-open').focus(); });
  $('goal-form').addEventListener('submit', e => {
    e.preventDefault();
    const goal = +$('goal-input').value.replace(/[,\s]/g, '');
    if (!Number.isInteger(goal) || goal < 1000 || goal > 6000) {
      return fail(e.currentTarget, 'Enter a number from 1,000 to 6,000.', $('goal-input'));
    }
    saveGoal(goal);
    closeGoal();
    // A past day keeps its old goal, so show today, where the new one starts.
    if (foodDay < today()) pickFoodDay(today()); else showDayCard();
    toast('Your goal is now ' + whole(goal) + ' calories a day, starting today.');
  });

  /* ---------- My Account ---------- */
  // The details from the sign-up form, kept on the person's own device like their
  // records. Passwords are not: they stay in memory, in `accounts`.
  const DEMO_PROFILE = { first: 'Alex', last: 'Rivera', birthday: '1998-05-14', sex: 'male', email: 'alex@example.com' };
  const profilesInMemory = {}; // for browsers that block storage
  function profile() {
    const start = user === DEMO.username ? DEMO_PROFILE : {};
    try { return JSON.parse(localStorage.getItem('repwrk-profile-' + user)) || profilesInMemory[user] || start; } catch {}
    return profilesInMemory[user] || start;
  }
  function saveProfile(name, details) {
    profilesInMemory[name] = details;
    try { localStorage.setItem('repwrk-profile-' + name, JSON.stringify(details)); } catch {}
  }
  const aboutFrom = form => {
    const [first, last, month, day, year, sex] = ['first', 'last', 'month', 'day', 'year', 'sex'].map(part => $(form + '-' + part).value.trim());
    return { first, last, birthday: `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`, sex };
  };
  function ageOn(birthday) {
    const [y, m, d] = birthday.split('-'), now = today();
    return now.getFullYear() - y - (now < new Date(now.getFullYear(), m - 1, d) ? 1 : 0);
  }

  // Everything is kept under the username, so a new one takes it all along.
  function renameUser(name) {
    const old = user;
    for (const memory of [changesInMemory, goalsInMemory, unitsInMemory, heightsInMemory, myFoodsInMemory, foodEditsInMemory, openedInMemory, profilesInMemory]) {
      delete memory[name];
      if (old in memory) memory[name] = memory[old];
      delete memory[old];
    }
    try {
      for (const kind of ['deleted', 'goals', 'goal', 'unit', 'height', 'foods', 'food-edits', 'notices', 'profile']) {
        const saved = localStorage.getItem(`repwrk-${kind}-${old}`);
        if (saved == null) localStorage.removeItem(`repwrk-${kind}-${name}`);
        else localStorage.setItem(`repwrk-${kind}-${name}`, saved);
        localStorage.removeItem(`repwrk-${kind}-${old}`);
      }
    } catch {}
    if (accounts.has(old)) accounts.set(name, accounts.get(old));
    accounts.delete(old);
    setUser(name);
  }

  function showAccount() {
    const { first = '', last = '', birthday, sex, email } = profile();
    const sexName = sex && sex[0].toUpperCase() + sex.slice(1);
    const rows = (card, list) => $(card).querySelector('dl').replaceChildren(...list.map(([name, value]) =>
      make('div', '', make('dt', '', name), make('dd', value ? '' : 'missing', value || 'Not added yet'))));
    $('me-initials').textContent = ([first, last].map(name => [...name][0] || '').join('') || user[0]).toUpperCase();
    $('me-name').textContent = [first, last].join(' ').trim() || user;
    $('me-handle').textContent = '@' + user;
    $('me-facts').textContent = [sexName, birthday && ageOn(birthday) + ' years old'].filter(Boolean).join(' · ');
    rows('me-about', [['First Name', first], ['Last Name', last], ['Birthday', birthday && say(dateOf(birthday), { month: 'long', day: 'numeric', year: 'numeric' })], ['Sex', sexName]]);
    rows('me-account', [['Username', user], ['Email', email], ['Password', '••••••••']]);
    for (const card of ['me-about', 'me-account']) editDetails(card, false);
  }
  // Swaps a card between its details and the form to change them.
  function editDetails(card, on) {
    const form = $(card).querySelector('form');
    form.hidden = !on;
    $(card).querySelector('dl').hidden = $(card).querySelector('.edit').hidden = on;
    form.reset();
    form.querySelector('.error').textContent = '';
  }
  const fillDetails = {
    'me-about'() {
      const { first = '', last = '', birthday = '--', sex = '' } = profile();
      const [year, month, day] = birthday.split('-');
      for (const [part, value] of Object.entries({ first, last, month, day, year, sex })) $('me-' + part).value = value;
    },
    'me-account'() {
      const isDemo = user === DEMO.username;
      $('me-username').value = user;
      $('me-email').value = profile().email || '';
      $('me-username').readOnly = $('me-passwords').hidden = isDemo;
      $('me-demo-note').hidden = !isDemo;
      $('me-current-box').hidden = !accounts.has(user); // forgotten after a refresh, so it can't be checked
    },
  };
  const checkDetails = {
    'me-about': () => aboutProblem('me'),
    'me-account'() {
      const problem = nameProblem('me');
      if (problem || !['current', 'password', 'verify'].some(part => $('me-' + part).value)) return problem;
      if (accounts.has(user) && accounts.get(user) !== $('me-current').value) return ['Your current password isn’t right.', $('me-current')];
      return $('me-password').value ? passwordProblem('me') : ['Enter a new password.', $('me-password')];
    },
  };
  const saveDetails = {
    'me-about'() {
      const before = profile(), now = { ...before, ...aboutFrom('me') };
      saveProfile(user, now);
      // The starting calorie goal follows the sex, unless the person chose their own.
      if (now.sex !== before.sex && calorieGoal() === STARTING_GOALS[before.sex]) saveGoal(STARTING_GOALS[now.sex]);
    },
    'me-account'() {
      saveProfile(user, { ...profile(), email: $('me-email').value.trim() });
      if (user === DEMO.username) return;
      if ($('me-password').value) accounts.set(user, $('me-password').value);
      const name = $('me-username').value.trim().toLowerCase();
      if (name !== user) renameUser(name);
    },
  };
  for (const card of ['me-about', 'me-account']) {
    const form = $(card).querySelector('form'), edit = $(card).querySelector('.edit');
    edit.append($('pencil').content.cloneNode(true), 'Edit');
    edit.addEventListener('click', () => { hideToast(); editDetails(card, true); fillDetails[card](); });
    form.querySelector('.cancel').addEventListener('click', () => { editDetails(card, false); $(card).focus({ preventScroll: true }); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const problem = checkDetails[card]();
      if (problem) return fail(form, ...problem);
      const other = card === 'me-about' ? 'me-account' : 'me-about';
      const otherOpen = !$(other).querySelector('form').hidden;
      saveDetails[card]();
      if (!otherOpen) showAccount();
      else { // keeps what is being typed in the other card
        const typed = [...$(other).querySelectorAll('input, select')].map(field => [field, field.value]);
        showAccount();
        editDetails(other, true);
        fillDetails[other]();
        for (const [field, value] of typed) field.value = value;
      }
      $(card).focus({ preventScroll: true });
      toast('Your details are saved.');
    });
  }

  /* ---------- Notifications ---------- */
  // Which ones were opened is remembered on the person's device. The bell has a red dot
  // until every one is.
  const openedInMemory = {}; // for browsers that block storage
  function openedNotices() {
    try { return JSON.parse(localStorage.getItem('repwrk-notices-' + user)) || openedInMemory[user] || []; } catch {}
    return openedInMemory[user] || [];
  }
  function saveOpened(name, ids) {
    openedInMemory[name] = ids;
    try { localStorage.setItem('repwrk-notices-' + name, JSON.stringify(ids)); } catch {}
  }
  const arrived = () => NOTIFICATIONS.filter(notice => new Date(notice.at) <= new Date());
  function unopened() {
    const opened = openedNotices();
    return arrived().filter(notice => !notice.seen && !opened.includes(notice.id));
  }
  function markBell() {
    const count = unopened().length;
    for (const bell of document.querySelectorAll('[href="#notifications"]')) {
      bell.classList.toggle('news', count > 0);
      bell.setAttribute('aria-label', 'Notifications' + (count ? `, ${count} new` : ''));
    }
  }
  function whenText(at) {
    const minutes = Math.floor((new Date() - at) / 6e4), key = keyOf(at);
    const time = at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (key === keyOf(today())) return minutes < 1 ? 'Just now' : minutes < 60 ? minutes + ' min ago' : Math.floor(minutes / 60) + 'h ago';
    return (key === keyOf(addDays(today(), -1)) ? 'Yesterday' : say(at, { month: 'short', day: 'numeric' })) + ', ' + time;
  }
  // Food, weight and BMI have the same icons as in the menu bar.
  const NOTICE_ICONS = { food: 2, bmi: 3, weight: 4 };
  function noticeIcon(name) {
    const circle = make('span', 'notice-icon');
    if (name in NOTICE_ICONS) {
      const icon = make('i');
      icon.style.setProperty('--i', NOTICE_ICONS[name]);
      circle.append(icon);
    } else circle.append((name === 'steps' ? $('tile-steps').querySelector('svg') : $('icon-' + name).content.firstElementChild).cloneNode(true));
    return circle;
  }
  function showNotices() {
    const fresh = unopened(), all = arrived();
    const row = notice => {
      const isNew = fresh.includes(notice);
      const words = make('span', 'notice-words', make('b', '', notice.title), make('span', '', notice.text), make('small', '', whenText(new Date(notice.at))));
      const button = make('button', 'notice' + (isNew ? ' new' : ''), noticeIcon(notice.icon), words);
      button.type = 'button';
      if (isNew) button.append(make('span', 'notice-dot', make('span', 'spoken', 'New')));
      button.addEventListener('click', () => {
        saveOpened(user, [...new Set([...openedNotices(), notice.id])]);
        if (notice.page !== 'coaching') return go(notice.page);
        afterHome = () => scrollHome(document.querySelector('.coaching'));
        go('home');
      });
      return make('li', '', button);
    };
    const isToday = notice => keyOf(new Date(notice.at)) === keyOf(today());
    const groups = [['Today', all.filter(isToday)], ['Earlier', all.filter(notice => !isToday(notice))]].filter(([, notices]) => notices.length);
    $('notices').replaceChildren(...(all.length ? groups.map(([title, notices]) =>
      make('section', '', make('h2', '', title), make('ul', '', ...notices.map(row)))) : [make('p', 'empty', 'No notifications yet')]));
    $('read-all').hidden = !fresh.length;
  }
  $('read-all').addEventListener('click', () => {
    saveOpened(user, [...new Set([...openedNotices(), ...unopened().map(notice => notice.id)])]);
    showNotices();
    markBell();
    toast('All notifications are marked as read.');
  });
  $('notifications-back').addEventListener('click', goBack);

  /* ---------- Coaching and Training Notes ---------- */
  $('coaching-start').addEventListener('click', () => {
    $('coaching-note').textContent = 'Coaching sign-up is coming soon.';
  });

  function make(tag, className, ...children) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.append(...children);
    return el;
  }

  const tagList = article => make('div', 'tags', ...article.tags.map(name =>
    make('span', 'tag ' + name.toLowerCase().replace(' ', '-'), name)));
  const dateline = article => make('p', 'dateline', `${article.minutes} min | ${article.date}`);

  function noteCard(article) {
    const card = make('a', 'note-card');
    const photo = make('img');
    card.href = '#notes/' + article.id;
    card.draggable = photo.draggable = false;
    photo.src = `assets/notes/${article.id}.jpg`;
    photo.alt = '';
    card.append(photo, tagList(article), dateline(article), make('h3', '', article.title));
    return card;
  }

  // Adds invisible hyphens, which only show where a line ends inside a word.
  const splits = new Map(SPLITS.map(word => [word.replaceAll('-', ''), word]));
  const splittable = text => text.replace(/[a-z]{6,}/gi, word => {
    const parts = splits.get(word.toLowerCase())?.split('-');
    if (!parts) return word;
    let at = 0;
    return parts.map(part => word.slice(at, at += part.length)).join('\u00AD');
  });

  function fillArticle(article) {
    $('article-title').textContent = article.title;
    $('article-meta').replaceChildren(tagList(article), dateline(article));
    $('article-text').replaceChildren(...article.text.map(words => make('p', '', splittable(words))));
    // The other articles, with the ones on the same topic first.
    const alike = other => other.tags.some(tag => article.tags.includes(tag));
    const others = ARTICLES.filter(other => other !== article);
    $('related-cards').replaceChildren(...others.filter(alike).concat(others.filter(o => !alike(o))).map(noteCard));
  }

  $('note-cards').replaceChildren(...ARTICLES.map(noteCard));
  // Every article by topic. One about two topics is under both.
  const TOPICS = { // which articles come first; new ones follow
    'Nutrition': [],
    'Strength Training': ['consistency', 'cardio-vs-strength'],
    'Cardio': [],
    'Recovery': ['hydration'],
  };
  $('note-groups').replaceChildren(...Object.entries(TOPICS).map(([topic, first]) => {
    const about = ARTICLES.filter(article => article.tags.some(tag => tag.toLowerCase() === topic.toLowerCase()));
    const place = article => (first.indexOf(article.id) + 1) || 99;
    const group = make('section', 'notes', make('h2', '', topic), make('div', 'note-cards', ...about.sort((a, b) => place(a) - place(b)).map(noteCard)));
    group.setAttribute('aria-label', topic);
    return group;
  }));
  $('notes-back').addEventListener('click', goBack);
  $('article-back').addEventListener('click', goBack);

  // Fingers scroll the articles natively; this adds click-and-drag for a mouse.
  for (const row of document.querySelectorAll('.note-cards')) {
    let hold = null, dragged = false, settle;
    row.addEventListener('pointerdown', e => {
      dragged = false;
      if (e.pointerType !== 'mouse' || e.button || row.scrollWidth <= row.clientWidth) return;
      clearTimeout(settle);
      hold = { x: e.clientX, left: row.scrollLeft };
    });
    row.addEventListener('pointermove', e => {
      if (!hold) return;
      const dx = (e.clientX - hold.x) / fit;
      if (!dragged) {
        if (Math.abs(dx) < 6) return;
        dragged = true;
        row.setPointerCapture(e.pointerId);
        row.classList.add('dragging');
      }
      row.scrollLeft = hold.left - dx;
    });
    const release = e => {
      if (!hold) return;
      const dx = (e.clientX - hold.x) / fit;
      const from = hold.left;
      hold = null;
      if (!dragged) return;
      // On to the next card in the direction of the drag, however short it was.
      const step = row.children[1].offsetLeft - row.children[0].offsetLeft;
      const to = (dx < 0 ? Math.ceil : Math.floor)((from - dx) / step - Math.sign(-dx) * .15) * step;
      row.scrollTo({ left: to, behavior: calm.matches ? 'auto' : 'smooth' });
      settle = setTimeout(() => row.classList.remove('dragging'), 500);
    };
    row.addEventListener('pointerup', release);
    row.addEventListener('pointercancel', release);
    // Letting go of a drag on top of a card does not open it.
    row.addEventListener('click', e => {
      if (dragged) { e.preventDefault(); dragged = false; }
    }, true);
  }

  /* ---------- Calendar: last year, this year and next year ---------- */
  const calendar = $('calendar');
  const months = $('months');

  // Who the calendar is choosing for: the date it opens on, what to do with the new
  // date, the button to return to, and which days get a dot.
  const forWeek = () => ({ week: true, date: picked, pick: pickDate, back: $('menu').querySelector('[data-menu=calendar]'), marked: log => log });
  let choosing = forWeek();
  let behind = null;

  function buildCalendar() {
    const now = today();
    const years = [-1, 0, 1].map(n => now.getFullYear() + n);
    $('years').replaceChildren(...years.map(year => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = year;
      button.addEventListener('click', () => scrollToMonth(year, 0, true));
      return button;
    }));
    months.replaceChildren(...years.flatMap(year => Array.from({ length: 12 }, (_, m) => buildMonth(year, m, now))));
  }

  function buildMonth(year, m, now) {
    const section = document.createElement('section');
    const heading = document.createElement('h3');
    const grid = document.createElement('div');
    const first = new Date(year, m, 1);
    section.dataset.month = year + '-' + m;
    heading.textContent = say(first, { month: 'long', year: 'numeric' });
    grid.className = 'month-days';
    for (let day = first; day.getMonth() === m; day = addDays(day, 1)) {
      const date = day;
      const button = document.createElement('button');
      const number = document.createElement('span');
      button.type = 'button';
      number.textContent = date.getDate();
      button.setAttribute('aria-label', fullDate(date));
      button.setAttribute('aria-pressed', +date === +choosing.date);
      if (+date === +now) button.setAttribute('aria-current', 'date');
      if (logs[keyOf(date)] && choosing.marked(logs[keyOf(date)])) button.className = 'logged';
      if (date.getDate() === 1) button.style.gridColumnStart = date.getDay() + 1;
      button.addEventListener('click', () => choose(date));
      button.append(number);
      grid.append(button);
    }
    section.append(heading, grid);
    return section;
  }

  function choose(date) {
    choosing.pick(date);
    calendar.close();
  }

  function scrollToMonth(year, m, smooth) {
    const section = months.querySelector(`[data-month="${year}-${m}"]`);
    if (section) months.scrollTo({ top: section.offsetTop, behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
  }

  function markYear() {
    const top = months.scrollTop + 80;
    const current = [...months.children].filter(section => section.offsetTop <= top).pop() || months.firstChild;
    const year = current.dataset.month.split('-')[0];
    for (const button of $('years').children) button.setAttribute('aria-pressed', button.textContent === year);
  }
  months.addEventListener('scroll', markYear, { passive: true });

  function openCalendar(target = forWeek()) {
    if (calendar.open) return;
    choosing = target;
    buildCalendar();
    // It covers the page but not the menu bar, so the page behind it is switched off.
    behind = document.querySelector('.screen:not([hidden])');
    behind.inert = true;
    calendar.show();
    if (choosing.week) markMenu('calendar');
    showStart();
    markYear();
  }
  // Scrolls to the chosen date's month. A week can reach just past the three years,
  // so then it falls back to this month.
  function showStart(smooth) {
    const inRange = Math.abs(choosing.date.getFullYear() - today().getFullYear()) <= 1;
    const start = inRange ? choosing.date : today();
    scrollToMonth(start.getFullYear(), start.getMonth(), smooth);
  }
  calendar.addEventListener('close', () => {
    if (behind) behind.inert = false;
    behind = null;
    markMenu(location.hash.slice(1));
    choosing.back.focus({ preventScroll: true });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) calendar.close(); });
  framed.addEventListener('change', () => calendar.close());
  $('calendar-today').addEventListener('click', () => choose(today()));
  addEventListener('hashchange', () => calendar.close());

  load(show);
}
