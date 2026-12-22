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
    if (wanted === 'home') { openCards(); pickDate(picked); }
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
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thur', 'Fri', 'Sat'];
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const sundayOf = d => addDays(d, -d.getDay());
  const say = (d, options) => d.toLocaleDateString('en-US', options);
  const fullDate = d => say(d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const keyOf = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');

  // Logged activities by date, as 'YYYY-MM-DD'. A date that is missing shows
  // "No logged activities", and each day only shows what was recorded: steps,
  // weight, bmi and calories are all optional. These are sample entries for
  // last week and this Monday, until people can record their own.
  const logs = {};
  [
    [8940, 70.1], [11306, 70.1], [7482, 70.0], [12075, 69.8, 22.7], [9618, 69.7], [13254, 69.6], [6891, 69.5],
    null, [17213, 69.3, 22.5, 1850],
  ].forEach((entry, i) => {
    if (entry) logs[keyOf(addDays(sundayOf(today()), i - 7))] = { steps: entry[0], weight: entry[1], bmi: entry[2], calories: entry[3] };
  });

  let picked = sundayOf(today());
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
    const first = sundayOf(date);
    $('week-title').textContent = weekTitle(first);
    days.forEach((button, i) => {
      const day = addDays(first, i);
      button.lastChild.textContent = day.getDate();
      button.setAttribute('aria-label', fullDate(day));
      button.setAttribute('aria-pressed', +day === +date);
    });
    showLog(date);
  }

  const days = DAY_NAMES.map((name, i) => {
    const button = document.createElement('button');
    const label = document.createElement('span');
    button.type = 'button';
    label.textContent = name;
    button.append(label, document.createTextNode(''));
    button.addEventListener('click', () => pickDate(addDays(sundayOf(picked), i)));
    $('days').append(button);
    return button;
  });

  const STEP_MARK = 7000; // the healthy-steps number used on the Daily Steps card
  const CALORIE_LIMIT = 2200; // the top of the Daily Calories card
  const BMI_RANGES = [['Underweight', 18.5], ['Normal weight', 25], ['Overweight', 30], ['Obesity', Infinity]];
  const whole = n => n.toLocaleString('en-US');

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

    const recent = weighIns(date);
    const before = recent[recent.length - 2];
    if (fillTile('weight', weight, weight + ' kilograms', before ? logs[before].weight : weight)) {
      $('log-weight-hint').textContent = before ? weightChange(weight - logs[before].weight, before) : 'First weigh-in';
    }

    if (fillTile('bmi', bmi, String(bmi))) {
      const range = BMI_RANGES.findIndex(([, below]) => bmi < below);
      $('log-bmi-hint').textContent = BMI_RANGES[range][0];
      document.querySelectorAll('.range i').forEach((part, i) => part.classList.toggle('on', i === range));
      $('log-bmi-mark').style.left = Math.min(96, Math.max(4, (bmi - 15) / 20 * 100)) + '%'; // the bar runs from 15 to 35
    }

    if (fillTile('calories', calories, calories && whole(calories))) {
      const left = CALORIE_LIMIT - calories;
      $('log-calories-meter').style.width = Math.min(100, calories / CALORIE_LIMIT * 100) + '%';
      $('log-calories-hint').textContent = whole(Math.abs(left)) + (left < 0 ? ' over ' : ' left of ') + whole(CALORIE_LIMIT);
    }

    const shown = [...tiles.children].filter(tile => !tile.hidden);
    const many = shown.length > 2;
    tiles.classList.toggle('many', many);
    if (many) tiles.tabIndex = 0; else tiles.removeAttribute('tabindex');
    tiles.scrollLeft = 0;
    buildLogDots(many ? shown : []);
    if (weight != null) drawTrend(recent.map(k => logs[k].weight));
  }

  // One dot per tile, so people can see there are more and tap to reach them.
  function buildLogDots(shown) {
    const tiles = $('log-tiles');
    $('log-dots').hidden = !shown.length;
    $('log-dots').replaceChildren(...shown.map((tile, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Show ' + tile.querySelector('dt').textContent.trim());
      dot.addEventListener('click', () => {
        const end = tiles.scrollWidth - tiles.clientWidth;
        tiles.scrollTo({ left: end * i / (shown.length - 1), behavior: calm.matches ? 'auto' : 'smooth' });
      });
      return dot;
    }));
    markLogDot();
  }

  function markLogDot() {
    const tiles = $('log-tiles');
    const dots = [...$('log-dots').children];
    const end = tiles.scrollWidth - tiles.clientWidth;
    const active = end > 0 ? Math.round(tiles.scrollLeft / end * (dots.length - 1)) : 0;
    dots.forEach((dot, i) => i === active ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current'));
  }
  $('log-tiles').addEventListener('scroll', markLogDot, { passive: true });

  // Up to seven dates with a weight, ending on this one.
  function weighIns(date) {
    const key = keyOf(date);
    return Object.keys(logs).filter(k => k <= key && logs[k].weight != null).sort().slice(-7);
  }

  function weightChange(change, before) {
    const [y, m, d] = before.split('-').map(Number);
    const since = ' since ' + say(new Date(y, m - 1, d), { month: 'short', day: 'numeric' });
    const amount = Math.abs(change).toFixed(1);
    if (amount === '0.0') return 'No change' + since;
    return (change < 0 ? '−' : '+') + amount + 'kg' + since;
  }

  // A small line of recent weigh-ins, with a dot on the chosen day.
  function drawTrend(weights) {
    const svg = $('log-trend');
    const width = svg.clientWidth || 120;
    const low = Math.min(...weights), range = Math.max(...weights) - low;
    const points = weights.map((w, i) => [
      weights.length > 1 ? 5 + i * (width - 10) / (weights.length - 1) : 5,
      range ? 19 - (w - low) / range * 14 : 12,
    ]);
    const [x, y] = points[points.length - 1];
    svg.querySelector('path').setAttribute('d', 'M' + points.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L'));
    svg.querySelector('circle').setAttribute('cx', x);
    svg.querySelector('circle').setAttribute('cy', y);
  }
  addEventListener('resize', () => {
    const log = logs[keyOf(picked)];
    if (log && log.weight != null) drawTrend(weighIns(picked).map(k => logs[k].weight));
  });
  pickDate(picked);

  // Coming back to the app on a new day: move on from the old week if needed.
  document.addEventListener('visibilitychange', () => {
    const now = today();
    if (document.hidden || +now === +openedOn) return;
    const wasThisWeek = +sundayOf(picked) === +sundayOf(openedOn);
    const isNewWeek = +sundayOf(now) !== +sundayOf(openedOn);
    openedOn = now;
    pickDate(wasThisWeek && isNewWeek ? sundayOf(now) : picked);
  });

  // Swipe left for the week before, right for the week after. Swiping on the
  // tiles never changes the week: it moves through that day's records.
  const week = $('week');
  const body = $('week-body');
  let swipe = null;
  let swiped = false;

  function slideFrom(from) {
    if (calm.matches || !body.animate) return;
    body.animate(
      [{ transform: `translateX(${from}px)` }, { transform: 'none' }],
      { duration: 180, easing: 'ease-out' });
  }

  week.addEventListener('pointerdown', e => {
    swiped = false;
    if (!e.isPrimary || e.button) return;
    const tiles = e.target.closest('.tiles');
    if (tiles && e.pointerType !== 'mouse') return; // fingers scroll the tiles natively
    swipe = { x: e.clientX, y: e.clientY, dx: 0, on: false, tiles, left: tiles && tiles.scrollLeft };
  });
  week.addEventListener('pointermove', e => {
    if (!swipe || !e.isPrimary) return;
    swipe.dx = e.clientX - swipe.x;
    if (!swipe.on) {
      if (Math.abs(swipe.dx) < 10 || Math.abs(swipe.dx) < Math.abs(e.clientY - swipe.y)) return;
      swipe.on = swiped = true;
      week.setPointerCapture(e.pointerId);
    }
    if (swipe.tiles) return void (swipe.tiles.scrollLeft = swipe.left - swipe.dx);
    body.style.transform = `translateX(${swipe.dx}px)`;
  });
  function endSwipe(e) {
    if (!swipe) return;
    const { dx, on, tiles } = swipe;
    swipe = null;
    if (!on || tiles) return;
    body.style.transform = '';
    if (e.type === 'pointercancel' || Math.abs(dx) < 50) return slideFrom(dx);
    const side = Math.sign(dx) * week.clientWidth;
    pickDate(addDays(picked, dx < 0 ? -7 : 7));
    slideFrom(-side);
  }
  week.addEventListener('pointerup', endSwipe);
  week.addEventListener('pointercancel', endSwipe);
  // Letting go of a swipe on top of a day or the calendar button is not a tap.
  week.addEventListener('click', e => {
    if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; }
  }, true);

  /* ---------- Calendar: last year, this year and next year ---------- */
  const calendar = $('calendar');
  const months = $('months');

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
      button.setAttribute('aria-pressed', +date === +picked);
      if (+date === +now) button.setAttribute('aria-current', 'date');
      if (logs[keyOf(date)]) button.className = 'logged';
      if (date.getDate() === 1) button.style.gridColumnStart = date.getDay() + 1;
      button.addEventListener('click', () => choose(date));
      button.append(number);
      grid.append(button);
    }
    section.append(heading, grid);
    return section;
  }

  function choose(date) {
    pickDate(date);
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

  $('open-calendar').addEventListener('click', () => {
    buildCalendar();
    calendar.showModal();
    // A week can reach just past the three years, so fall back to this month.
    const inRange = Math.abs(picked.getFullYear() - today().getFullYear()) <= 1;
    const start = inRange ? picked : today();
    scrollToMonth(start.getFullYear(), start.getMonth());
    markYear();
  });
  $('calendar-close').addEventListener('click', () => calendar.close());
  $('calendar-today').addEventListener('click', () => choose(today()));
  calendar.addEventListener('click', e => { if (e.target === calendar) calendar.close(); });
  addEventListener('hashchange', () => calendar.close());

  show();
}
