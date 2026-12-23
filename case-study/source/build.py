"""Builds the REPWRK case study: writes case-study.html, then prints it to PDF with Edge.
Run from the repository's main folder: python case-study/source/build.py"""
import os, pathlib, subprocess, tempfile

HERE = pathlib.Path(__file__).resolve().parent
PDF = HERE.parent / 'REPWRK-Case-Study.pdf'
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
LIVE = 'https://kadelrosario.github.io/REPWRK/'

pages, toc, part_now = [], [], ['']

# ---------- Building blocks ----------
def add(html, cls=''):
    n = len(pages) + 1
    foot = '' if 'cover' in cls else f'<footer><span>REPWRK case study</span><span>{part_now[0]}</span><b>{n}</b></footer>'
    pages.append(f'<section class="page {cls}" id="p{n}"><div class="in">{html}</div>{foot}</section>')

def part(number, title, text):
    part_now[0] = title
    toc.append(('part', number, title, len(pages) + 1))
    add(f'<p class="num">{number}</p><h1>{title}</h1><p class="lead">{text}</p>', 'part')

def page(title, body, cls='', kicker=None):
    toc.append(('page', '', title, len(pages) + 1))
    add(f'<p class="kicker">{kicker or part_now[0]}</p><h2>{title}</h2>{body}', cls)

def phone(name, caption=''):
    cap = f'<figcaption>{caption}</figcaption>' if caption else ''
    return f'<figure class="phone"><img src="images/{name}.jpg" alt="">{cap}</figure>'
def phones(*items): return '<div class="phones">' + ''.join(phone(*i) for i in items) + '</div>'
def split(text, shots, cls=''): return f'<div class="split {cls}"><div class="text">{text}</div>{shots}</div>'
def ul(*items): return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'
def ol(*items): return '<ol>' + ''.join(f'<li>{i}</li>' for i in items) + '</ol>'
def p(*items): return ''.join(f'<p>{i}</p>' for i in items)
def h(t): return f'<h3>{t}</h3>'
def note(title, text): return f'<div class="note"><b>{title}</b> {text}</div>'
def table(head, rows, cls=''):
    return (f'<table class="{cls}"><thead><tr>' + ''.join(f'<th>{c}</th>' for c in head) + '</tr></thead><tbody>'
            + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table>')
def cards(*items, cols=3): return f'<div class="cards c{cols}">' + ''.join(f'<div class="cardx"><h3>{t}</h3><p>{x}</p></div>' for t, x in items) + '</div>'
def flow(*steps): return '<div class="flow">' + '<i></i>'.join(f'<div><b>{t}</b><span>{x}</span></div>' for t, x in steps) + '</div>'
YES, NO = '<b class="yes">Yes</b>', '<span class="no">–</span>'

# ---------- Cover and contents ----------
add(f'''<div class="cover-text"><p class="kicker">Product design case study</p>
<img class="mark" src="../../assets/logo.png" alt="REPWRK">
<h1>One place to record food, weight and BMI, and see progress</h1>
<p class="lead">A mobile fitness tracker, from a Figma design to a working prototype that anyone can open on a phone.</p>
<p class="small">December 2026 &nbsp;·&nbsp; <a href="{LIVE}">kadelrosario.github.io/REPWRK</a></p></div>
<div class="cover-phones">{phone('weight1')}{phone('homecal')}{phone('calmeals')}</div>''', 'cover')
toc_at = len(pages)
add('', 'toc')

# ---------- Overview ----------
part_now[0] = 'Overview'
page('REPWRK at a glance', '''<div class="split wide"><div class="text">
<p class="big">REPWRK is a mobile fitness tracker. People record what they eat, what they weigh and their BMI, and the app shows those records in every place they are useful: today’s cards, a week view, a calendar, a history list and a progress chart.</p>
<p>The project started as screens in Figma and became a working prototype that runs in a phone’s browser. Nothing needs to be installed. People can log in with a demo account, record real entries, change them, delete them and come back later to find them still there.</p>
<p>This case study explains the whole product in detail, with extra attention on two questions: <b>how does recording work</b>, and <b>where do people see their records afterwards?</b></p></div>
<div class="facts"><dl>
<div><dt>Product</dt><dd>Mobile fitness tracker, web prototype</dd></div>
<div><dt>Timeline</dt><dd>December 22 to 23, 2026</dd></div>
<div><dt>Work covered</dt><dd>Visual design, user flows, interaction, copy, prototype, testing</dd></div>
<div><dt>Tools</dt><dd>Figma, HTML, CSS, JavaScript, GitHub Pages, and Claude Code to build the prototype</dd></div>
<div><dt>Platform</dt><dd>Any phone browser. Computers show it inside a phone frame</dd></div>
<div><dt>Status</dt><dd>Working prototype, live online</dd></div></dl></div></div>''')
page('The short version', cards(
 ('The problem', 'Food, weight and BMI often end up in different places, so it is hard to see how one day, or one week, really went.'),
 ('The idea', 'Every record belongs to a day. Record something once, and every page that needs it shows the same number.'),
 ('The result', 'A prototype with 16 connected screens and steps, covering login, recording, history, charts, reading, notifications and an account.'),
 ('Recording', 'Three things can be recorded by hand: food, weight and BMI. Calories and macros are added up from the food.'),
 ('Reviewing', 'Records show up in six kinds of places: homepage cards, This Week, the calendar, the Calorie Tracker, History and Progress charts.'),
 ('Control', 'Every record can be deleted, always after a question. Foods can be created, edited and removed from the list.')) +
 note('How to read this document.', 'Parts 1 to 3 give the background and design. Parts 4 to 6 are the heart of the case study: getting in, recording and seeing records. Parts 7 to 9 cover the supporting pages, how it works underneath, the process and what comes next.'))
page('What is real and what is a mockup', '<p class="big">A prototype mixes working features with sample content. This page separates the two, so nothing in this case study is misleading.</p>' + table(['Works for real', 'Sample or mockup'], [
 ['Login, sign-up checks, log out and editing account details', 'The demo person, Alex Rivera, is made up'],
 ['Adding food, creating food, recording weight, calculating BMI', 'The 30 ready-made foods have typical values for the mockup'],
 ['Totals, macros, goals, trends, histories and charts, all worked out from the records', 'Past records from September 14 to December 22, 2026 are sample data'],
 ['Deleting records, and everything updating afterwards', 'Daily steps are sample data. There is no way to record steps yet'],
 ['Search, calendar, week arrows, units, notifications that stay marked as opened', 'The six notifications are fixed messages. Nothing is sent to a phone'],
 ['Local date and time, including the change at midnight', 'The coaching offer says “coming soon” when tapped']]) +
 note('No invented results.', 'No interviews, usability study or launch have taken place yet, so this case study has no user quotes, ratings or business numbers. The plan for getting them is in Part 9.'))

# ---------- 1 Background ----------
part('1', 'Background', 'The problem REPWRK looks at, who it is for, and the ideas that guided every decision.')
page('The challenge', split(
 '<p class="big">How might we make recording a day so quick, and seeing it so clear, that people want to keep going?</p>' +
 p('Tracking only helps when it becomes a habit. That asks two things of an app. Recording has to be fast, because it happens many times a day. And the record has to come back in a useful form, or there is little reason to enter it.') +
 h('What makes tracking hard') + ul(
 '<b>Scattered numbers.</b> Food in one app, weight on paper, BMI on a website.',
 '<b>Numbers without meaning.</b> “68.2kg” says little without yesterday’s weight or a direction.',
 '<b>Unclear days.</b> Did that lunch count for today or yesterday?',
 '<b>Fear of mistakes.</b> If a wrong entry cannot be fixed, the whole record feels unreliable.') +
 '<p class="muted">These points are design assumptions from the project brief, not findings from interviews.</p>',
 phones(('homeempty', 'A new day starts empty'), ('weektoday', 'The same day, after recording'))))
page('Goals', cards(
 ('1. Record in a few taps', 'Adding a food takes one tap on the plus once a meal is chosen. Weight takes one number and one button.'),
 ('2. Say it once', 'A record is entered in one place and appears everywhere it matters, with the same number.'),
 ('3. Always give context', 'Show a goal, a range, a change or a trend beside a number, never the number alone.'),
 ('4. Keep each day honest', 'A new day starts empty. Old numbers are never shown as if they were today’s.'),
 ('5. Make mistakes easy to fix', 'Records can be deleted, foods edited, and past days filled in. Nothing is deleted without asking.'),
 ('6. Feel like a real app', 'Phone-first layout, a fixed menu bar, swipes between pages and a loading screen with the logo.')) +
 h('Design principles that followed') + ul(
 '<b>Same thing, same look.</b> Weight and BMI pages share one layout, so learning one teaches the other.',
 '<b>Show there is more.</b> Dots, arrows and a written hint tell people when something can be swiped.',
 '<b>Empty is a state too.</b> Every list, card and chart has a clear message for “nothing recorded”.',
 '<b>Stable boxes.</b> Cards keep their height when data comes and goes, so the page never jumps.'))
page('Who it is for', '<p class="big">REPWRK is for people who train and want one simple place to follow their food and body measurements.</p>' + table(
 ['What they want to do', 'What they need from the app', 'How REPWRK answers'], [
 ['Know if today is on track', 'A quick answer without opening several pages', 'Swipeable cards at the top of the homepage: steps, calories, BMI, weight'],
 ['Log a meal while eating', 'Speed, common foods, a choice of meal', 'Pick a meal, tap the plus. 30 ready-made foods and a search'],
 ['Log their own recipe', 'A way to add foods that are not listed', 'Create Food, in two short steps'],
 ['See if the weight is moving', 'Direction over time, not one number', 'Change since last time, history by period, and a line chart'],
 ['Understand their BMI', 'A calculation and what it means', 'A calculator with the four ranges, and the current one highlighted'],
 ['Fix or fill in a day', 'Access to other days', 'Date picker when adding food, week arrows and a three-year calendar'],
 ['Use kg or lbs, cm or ft', 'Their own units everywhere', 'One switch changes the unit across the whole app']]) +
 '<p class="muted">This is a list of needs the design set out to serve. It should be checked with real users, as described in Part 9.</p>')
page('What was built', split(
 h('Screens') + ul('Loading screen, Log In, Sign Up in two steps', 'Homepage with cards, This Week, coaching offer and Training Notes', 'Calendar covering last year, this year and next year', 'Calorie Tracker', 'Add Food, Create Food and Nutrition Facts', 'BMI, with calculator, history and chart', 'Weight, with recording, history and chart', 'Training Notes by topic, and article pages', 'Notifications', 'My Account, with editing and Log Out') +
 h('Left out on purpose, for now') + ul('Recording steps', 'Real accounts on a server', 'Coaching sign-up', 'Notifications sent to a phone'),
 phones(('homecal', 'Homepage'), ('caltoday', 'Calorie Tracker'), ('bmi1', 'BMI'))))

# ---------- 2 Structure ----------
part('2', 'Structure', 'How the app is organised, how people move around it, and what a first day looks like.')
page('App map', '''<div class="map"><div class="m root">Loading screen</div><div class="m root">Log In or Sign Up</div>
<div class="maprow"><div><div class="m">Home</div><span>Today’s cards</span><span>This Week</span><span>Coaching offer</span><span>Training Notes</span></div>
<div><div class="m">Calendar</div><span>Last year</span><span>This year</span><span>Next year</span></div>
<div><div class="m">Calories</div><span>Daily calories and goal</span><span>Meals by day</span><span class="deep">Add Food</span><span class="deep">Create Food</span><span class="deep">Nutrition Facts</span></div>
<div><div class="m">BMI</div><span>Calculator</span><span>BMI History</span><span>Progress chart</span></div>
<div><div class="m">Weight</div><span>Record Weight</span><span>Weight History</span><span>Progress chart</span></div>
<div><div class="m">My Account</div><span>Personal Details</span><span>Account Details</span><span>Log Out</span></div></div></div>''' +
 p('The six columns are the six icons of the menu bar, from left to right. Two more pages open from inside the app: <b>Notifications</b>, from the bell in the header, and <b>Training Notes</b>, from See More on the homepage, which leads to the articles.') +
 note('Why the structure is flat.', 'Every main page is one tap away from every other. Only tasks that need focus, such as adding food or reading an article, go one level deeper and get a back button.'))
page('Moving around', split(
 h('Menu bar') + p('Six icons sit in a floating bar at the bottom, within reach of a thumb. The open page is orange. The bar stays on screen on every page after login, including the calendar.') +
 h('Header') + p('Main pages show the bell on the left and the logo in the middle. Deeper pages replace the bell with a back button.') +
 h('Add button') + p('The round plus appears on the Calories page only, above the right end of the menu bar. It goes straight to Add Food.') +
 h('Swipes that show direction') + p('Going deeper slides the new page in from the right. Going back slides it out again. The movement tells people where they are.') +
 h('Back means back') + p('The app remembers how far down a page someone was, and how far along the row of articles, and returns them to the same spot.'),
 phones(('calmeals', 'Menu bar and add button'), ('foodlist', 'A deeper page, with back button'), ('calendar', 'Calendar keeps the menu'))))
page('A first day with REPWRK', flow(('Open', 'The logo and loading bar play for about two and a half seconds'), ('Sign up', 'About you, then your account. The calorie goal is set'), ('Home', 'Today is empty and ready'), ('Record', 'Breakfast, weight, BMI')) +
 flow(('See it', 'Cards, This Week and calendar update at once'), ('Check', 'How many calories are left for the day?'), ('Return', 'Tomorrow starts empty. Yesterday is kept'), ('Progress', 'History and charts grow with each record')) +
 '<div class="two">' + '<div>' + h('What the person does') + ol('Fills in the sign-up form.', 'Taps the flame icon, then the plus.', 'Chooses Breakfast and taps the plus beside each food.', 'Opens Weight, types a number and taps Record Weight.', 'Opens BMI, types their height once and taps Calculate BMI.') + '</div><div>' +
 h('What the app does for them') + ul('Sets a starting calorie goal from the sign-up form.', 'Adds up calories, protein, fat and carbs.', 'Compares the day with the goal.', 'Fills in the newest weight on the BMI form.', 'Remembers the height, so it is only typed once.', 'Marks the day with a dot in the calendar.') + '</div></div>')

# ---------- 3 Visual design ----------
part('3', 'Visual design', 'A dark, sporty look with one strong accent colour, and large numbers that can be read at a glance.')
page('Colour', '''<div class="swatches">
<div style="background:#101713"><b>Night</b>#101713<span>Page background</span></div><div style="background:#183829"><b>Forest</b>#183829<span>Dark cards, titles on light cards</span></div>
<div style="background:#f4f5f0;color:#101713"><b>Off-white</b>#F4F5F0<span>Header, light cards, menu bar</span></div><div style="background:#e97936"><b>Button orange</b>#E97936<span>Buttons and chosen items</span></div>
<div style="background:#ff7133"><b>Accent orange</b>#FF7133<span>Lines, charts, highlights</span></div><div style="background:#b3bdb7;color:#101713"><b>Soft grey</b>#B3BDB7<span>Supporting text on dark</span></div></div>''' +
 '<div class="two"><div>' + h('How colour is used') + ul('<b>Orange means action or “you are here”.</b> Buttons, the open menu icon, the chosen day, meal and period.', '<b>Dark and light cards alternate</b>, so neighbouring blocks are easy to tell apart.', '<b>Green is also the confirmation colour.</b> A row turns green when its food is added.', '<b>Red is rare.</b> It marks new notifications and the Cardio label.') + '</div><div>' +
 h('Readability, measured') + table(['Combination', 'Contrast'], [['White on Night', '18.2 to 1'], ['Dark text on Off-white', '16.6 to 1'], ['White on Forest', '12.8 to 1'], ['Soft grey on Forest', '6.6 to 1'], ['Accent orange on Forest', '4.7 to 1'], ['White on Button orange', '2.9 to 1']]) +
 '<p class="muted">The usual minimum for normal text is 4.5 to 1. White on orange buttons is below it and is listed as an improvement in Part 9.</p></div></div>')
page('Type, icons and components', split(
 '<p class="anton">ANTON 68.2</p>' + p('A tall, heavy typeface for titles, buttons and the numbers that matter. It gives REPWRK its gym character and makes one number the clear hero of each card.') +
 '<p class="inter">Inter is used for everything people read.</p>' + p('Form labels, lists, notes and articles. It replaced heavier type wherever the text was small, because the first version looked crowded.') +
 h('Shared pieces') + ul('<b>Cards</b> with large rounded corners, dark or light.', '<b>Pill buttons</b> for meals and periods: outlined, and filled in orange when chosen.', '<b>Tiles</b> for the four daily records, each with its own small graphic.', '<b>Short messages</b> above the menu bar that confirm what just happened.', '<b>One question box</b> for every deletion.', '<b>Icons</b> for the menu bar, one per page, and small trash cans on records.'),
 phones(('week22', 'Tiles'), ('weighthist', 'Pills, list, dots'), ('calconfirm', 'The question box'))))
page('One design, every screen size', split(
 h('Phones') + p('Cards and headings scale with the width of the phone, so the layout fills a large iPhone and still fits a small one. It was checked at 440 by 956 and at 320 by 568. Text fields use a size that keeps iPhones from zooming in.') +
 h('Computers and tablets') + p('A phone app stretched over a wide window looks wrong. On larger screens REPWRK appears inside a phone frame, with side buttons, a status bar and a working clock. The frame shrinks on short windows so the whole phone stays visible.') +
 h('Why it matters for a prototype') + p('The same link works for a client on a laptop and a tester on a phone. Both see the design the way it is meant to be seen.') +
 note('From feedback.', 'The first version looked too small on a large iPhone, then too big after the first fix. The final sizes came from a few rounds of adjustment on a real screen.'),
 '<div class="phones"><figure class="framed"><img src="images/frame.jpg" alt=""><figcaption>On a computer</figcaption></figure></div>'))

# ---------- 4 Getting in ----------
part('4', 'Getting in', 'Loading, logging in and signing up: short steps, clear checks, and a demo account for visitors.')
page('Loading and logging in', split(
 h('Loading screen') + p('The logo slides in from both sides and an orange bar fills up. It lasts about two and a half seconds, and appears when the app opens and after logging in or signing up. It fades in and out, so pages never cut hard from one to the next.') +
 h('Log in') + p('Username and password, with one large button. The section that is open is orange and the other is white, so it is clear whether someone is logging in or signing up.') +
 h('A demo account anyone can use') + p('A dashed box under the button shows a username and password. Tapping it fills in both fields. Visitors, clients and testers can look around without making an account.') +
 h('Protected pages') + p('Nobody reaches the homepage or any record without logging in. Opening a direct link while logged out leads to the login page.'),
 phones(('loading', 'Loading'), ('login', 'Log in'), ('loginfill', 'One tap fills in the demo'))))
page('Signing up in two steps', split(
 p('One long form feels like work, so sign-up is split in two. Each step fits on one screen.') +
 h('Step 1: about you') + p('First name, last name, birthday and sex.') + h('Step 2: your account') + p('Username, email, password, and the password again.') +
 h('Small things that help') + ul('A back button returns to step 1 with everything still filled in.', 'Birthday boxes accept digits only, and move on by themselves when full.', 'Every field is required, and the message says exactly what is missing.', 'The cursor goes to the field that needs attention.', 'The details can be changed later in My Account.'),
 phones(('signup1', 'Step 1'), ('signup2', 'Step 2'), ('signuperr', 'A clear message'))))
page('What sign-up checks, and what it sets', '<div class="two"><div>' + h('Checks') + table(['Field', 'Rule'], [
 ['First and last name', 'Cannot be empty'], ['Birthday', 'A real date. February 31 is refused, and so is a date in the future'], ['Sex', 'Male or Female must be chosen'],
 ['Username', 'Cannot be empty or already taken'], ['Email', 'Must look like an email address'], ['Password', 'At least 8 characters'], ['Verify password', 'Must match the password']]) + '</div><div>' +
 h('The first calorie goal') + p('A calorie tracker needs a goal to compare with. Asking for one at sign-up would be a hard question, so the app chooses a starting point from the form:') +
 table(['Sex on the form', 'Starting goal'], [['Female', '<b>2,000</b> calories a day'], ['Male', '<b>2,500</b> calories a day']]) +
 p('The app explains the numbers beside the goal: “As a general baseline, women typically need about 2,000 calories a day and men about 2,500 calories a day, depending on age, body size, and activity level.”', 'It is only a start. People can change the goal at any time on the Calories page. The demo account uses 2,200.') +
 note('Why sex is asked.', 'It is used for the starting goal, so the form asks only for the two options the rule needs.') + '</div></div>')

# ---------- 5 Recording ----------
part('5', 'How recording works', 'The heart of the app: what can be recorded, step by step, and what happens the moment a record is saved.')
page('The one idea behind it all', '<p class="big">Every record belongs to a day. Record it once, and every page reads it from that day.</p>' +
 flow(('1. Enter', 'A food, a weight or a BMI, on its own page'), ('2. Save to a day', 'Today, or another day chosen for food'), ('3. Add up', 'Calories, macros, change and range'), ('4. Show everywhere', 'Cards, week, calendar, tracker, history, chart')) +
 '<div class="two"><div>' + h('What this gives people') + ul('The number on the homepage always matches the number on the detail page.', 'Nothing has to be entered twice.', 'Deleting a record in one place removes it from all the others.', 'Any day can be opened to see what happened then.') + '</div><div>' +
 h('An example: one day') + '<div class="day"><p>Wednesday, December 23</p><span>Breakfast<b>3 foods</b></span><span>Lunch<b>3 foods</b></span><span>Dinner<b>2 foods</b></span><span>Weight<b>68.2kg</b></span><span>BMI<b>22.5</b></span><span class="sum">Calories, added up<b>1,528</b></span></div>' +
 '<p class="muted">This day was recorded in the prototype for this case study. The screenshots on the next pages show it.</p></div></div>')
page('What can be recorded', table(['Record', 'Where it is entered', 'How', 'Which day', 'If it is entered again'], [
 ['<b>Food</b>', 'Calories page, plus button, Add Food', 'Choose a meal, tap the plus beside a food', 'Today, or any other day', 'It is added again, as another portion'],
 ['<b>Own food</b>', 'Create Food', 'Two steps: the food, then its nutrition facts', 'Saved to the food list, not to a day', 'A name can only be used once'],
 ['<b>Weight</b>', 'Weight page', 'Type a number in kg or lbs, tap Record Weight', 'Today', 'The new weight replaces today’s'],
 ['<b>BMI</b>', 'BMI page', 'Height and weight, tap Calculate BMI', 'Today', 'The new BMI replaces today’s'],
 ['<b>Height</b>', 'BMI page', 'Typed once, then locked', 'Kept until edited', 'Tap Edit, change it, tap Save'],
 ['<b>Calorie goal</b>', 'Calories page', 'Tap Change my Calorie Goal', 'From today on', 'The new goal applies, past days keep theirs']]) +
 '<div class="two"><div>' + h('Worked out by the app') + ul('<b>Calories</b> for a meal and a day, from the foods.', '<b>Protein, fat and carbs</b>, the same way.', '<b>Change in weight and BMI</b> since the record before.', '<b>BMI range</b>, such as Normal weight.') + '</div><div>' +
 h('Not recordable yet') + p('<b>Steps</b> have a card, a tile and a 7,000 mark, but no recording screen. The prototype shows sample steps on past days, and today stays at 0. A real app would read them from the phone or a watch.') + '</div></div>')
M = lambda *v: [YES if x else NO for x in v]
page('Where people see their records', '<p class="big">One record, many views. This table is the map of the whole app.</p>' + table(
 ['Place', 'Food', 'Calories', 'Weight', 'BMI', 'Steps', 'What it answers'], [
 ['Homepage cards', *M(0, 1, 1, 1, 1), 'How am I doing today?'],
 ['This Week, tiles by day', *M(0, 1, 1, 1, 1), 'What did I record on that day?'],
 ['Calendar, dots', *M(1, 1, 1, 1, 1), 'On which days did I record something?'],
 ['Calories page, top card', *M(0, 1, 0, 0, 0), 'How much is left, and what are my macros?'],
 ['Calorie Tracker, meals', *M(1, 1, 0, 0, 0), 'What did I eat for each meal?'],
 ['Weight page', *M(0, 0, 1, 0, 0), 'What do I weigh now, and is it changing?'],
 ['BMI page', *M(0, 0, 0, 1, 0), 'What is my BMI, and which range is it in?'],
 ['History lists', *M(0, 0, 1, 1, 0), 'What were my earlier records?'],
 ['Progress charts', *M(0, 0, 1, 1, 0), 'Which way is it going?']], 'matrix') +
 note('The rule behind it.', 'Broad pages show a summary, and detail pages show everything. A tile on the homepage gives the day’s total calories, while the Calorie Tracker lists each food behind that total.'))
page('Recording food: open, choose the day, choose the meal', split(
 ol('<b>Open Add Food.</b> Tap the flame icon, then the round plus. The page slides in from the right.',
 '<b>Check the date.</b> It starts on today. The arrows go one day back or forward, and tapping the date opens the calendar. This makes it possible to fill in last night’s dinner or plan tomorrow’s breakfast.',
 '<b>Choose a meal.</b> Breakfast, Lunch or Dinner. Until one is chosen, the page asks: “Where do you want to record it? Pick a meal first.”') +
 h('Why the meal comes first') + p('Every food needs a meal to belong to. Asking first means the plus buttons can then work in one tap, without a question each time.') +
 h('Foods that fit the meal') + p('Each meal opens with 10 foods that suit it, such as eggs and oats for breakfast, and chicken and rice for lunch. The list swipes in from the side of the meal that was tapped.'),
 phones(('foodpick', '1. Choose a meal'), ('foodlist', '2. Choose foods'), ('foodyesterday', 'Another day'))))
page('Recording food: search, add, done', split(
 ol('<b>Find the food.</b> Scroll the list, or type in the search field. Results appear with every letter, from all three meals.',
 '<b>Read the portion.</b> Each row shows the calories and the amount, for example “205 cal per 1 cup”.',
 '<b>Tap the plus.</b> One portion is recorded straight away. The row turns green and says “Added to breakfast”.',
 '<b>Keep going.</b> The page stays open for the next food. Tap the same plus again for a second portion.') +
 h('Details') + ul('For another day, the message includes the date, so nobody records on the wrong day by accident.', 'Names that start with the typed word come first.', 'If nothing matches, the page says so. If the list is empty, it suggests Create Food.', 'The Calorie Tracker and homepage open on the day and meal that were just recorded.'),
 phones(('foodsearch', 'Search finds all meals'), ('foodadded', 'A clear confirmation'))))
page('Example: one day of food, added up', '<div class="two"><div>' + table(['Meal', 'Food', 'kcal', 'P', 'C', 'F'], [
 ['Breakfast', 'Boiled Eggs, 1 pc', '72', '6g', '0g', '5g'], ['', 'Scrambled Eggs, 2 large', '182', '12g', '2g', '14g'], ['', 'Whole Wheat Toast, 2 slices', '160', '8g', '27g', '2g'],
 ['Lunch', 'Grilled Chicken Breast, 100g', '165', '31g', '0g', '4g'], ['', 'White Rice, 1 cup', '205', '4g', '45g', '0g'], ['', 'Tuna Sandwich, 1 pc', '295', '19g', '30g', '11g'],
 ['Dinner', 'Baked Salmon, 100g', '206', '22g', '0g', '12g'], ['', 'Beef Steak, 100g', '243', '27g', '0g', '15g'],
 ['<b>Day</b>', '<b>8 foods</b>', '<b>1,528</b>', '<b>129g</b>', '<b>104g</b>', '<b>63g</b>']], 'sum') +
 p('Eight taps on a plus made this day. The goal is 2,200, so the app shows <b>672 calories left</b>.') + '</div>' +
 phones(('caltoday', 'The total on Calories'), ('homecal', 'The same total on Home')) + '</div>' +
 '<p class="muted">P is protein, C is carbs and F is fat. The numbers come from the prototype’s food list.</p>')
page('Where recorded food appears', split(
 table(['Place', 'What it shows'], [
 ['<b>Calories page, top card</b>', 'The day’s calories on a line towards the goal, and total protein, fat and carbs'],
 ['<b>Calorie Tracker</b>', 'Each food of the chosen meal, with its amount, calories and macros, and the meal’s total macros'],
 ['<b>Homepage, Daily Calories</b>', 'Today’s total and how many calories are left'],
 ['<b>This Week, Calories tile</b>', 'The total of the chosen day, against the goal of that day'],
 ['<b>Calendar</b>', 'A dot on the day']]) +
 h('Reading the calorie line') + p('The orange line fills towards the goal and the number travels above it. Over the goal, the line stays full and the homepage says how many calories are over.') +
 h('Going back in time') + p('The arrows and days work the same as on the homepage. Choosing another day changes both the meals and the top card, whose title then includes the date.'),
 phones(('calmeals', 'Today’s breakfast'), ('cal22', 'Breakfast the day before'), ('weektoday', 'The Calories tile'))))
page('Creating a food, step 1: what it is', split(
 p('No list has every food. Create Food lets people save their own, once, and then add it with one tap like any other.') +
 table(['Field', 'Needed?', 'Example'], [['Name', 'Required', 'Banana Oat Smoothie'], ['Description', 'Optional', 'Banana, oats and almond milk'], ['Serving Size and Unit', 'Optional, but both together', '300 ml'], ['Serving (Qty)', 'Required', '1']]) +
 h('Explaining two similar words') + p('“Serving size” and “serving quantity” are easy to mix up. A green box below the form explains both in plain words:') +
 ul('<b>Serving Size:</b> the amount considered one serving, in grams, millilitres, cups or pieces.', '<b>Serving (Qty):</b> the number of servings you will consume.') +
 h('Checks') + ul('Two foods cannot have the same name.', 'A size needs a unit, and a unit needs a size.', 'Quantity is from 0.1 to 100 servings.'),
 phones(('create1', 'Create Food, step 1'))))
page('Creating a food, step 2: nutrition facts', split(
 p('Nutrition labels are long. Showing twenty empty fields at once would put people off, so the page starts with the four that matter most and folds the rest away.') +
 h('Always visible') + p('<b>Calories</b>, the only required one, is large and orange. <b>Protein, carbs and fat</b> sit below it, because the tracker adds them up.') +
 h('Open when needed') + table(['Group', 'Contains'], [['More about fat', 'Saturated, trans, polyunsaturated, monounsaturated'], ['More about carbs', 'Dietary fiber, sugars, added sugars, sugar alcohols'], ['Heart and salt', 'Cholesterol, sodium, potassium'], ['Vitamins and minerals', 'Vitamins A, C and D, calcium, iron']]) +
 p('Each group says how many values were filled in, such as “2 added”, even when it is closed.') +
 h('Servings are multiplied for you') + p('The facts are for one serving. With a quantity of 2, the page shows the total calories for both, and that total is what one tap on the plus records.'),
 phones(('create2', 'The main facts'), ('create3', 'An open group'))))
page('After saving, and managing foods', split(
 h('Saved and ready') + p('The page swipes back to Add Food. The new food is first in the list with a green “My food” label, and a message confirms it. It appears under every meal and in search.') +
 h('Edit and Delete on every food') + p('The small arrow on a row opens two buttons. They work on people’s own foods and on the ready-made ones, so everyone can make the list their own.') +
 ul('<b>Edit</b> opens the same two steps, filled in with the current values.', '<b>Delete</b> asks first, and removes the food from the list.', 'Only one row is open at a time, to keep the list tidy.') +
 h('The past stays as it was') + p('Editing or deleting a food never changes meals that were already recorded. If someone corrects a smoothie today, last week’s totals do not move. The question box says so: “Meals you already recorded will stay.”'),
 phones(('created', 'Saved, with “My food”'), ('foodoptions', 'Edit and Delete'))))
page('Recording weight', split(
 ol('<b>Open Weight.</b> The newest weight is large at the top, with the date it was recorded.', '<b>Choose kg or lbs.</b> The app remembers the choice.', '<b>Type the number</b> and tap Record Weight.', '<b>See it change.</b> The large number counts to the new weight, today appears at the top of the history, and a message confirms it.') +
 h('Rules') + ul('One weight per day. Recording again on the same day replaces it, and the message says it was changed.', 'Weights from 20 to 400kg, or 45 to 880lbs, are accepted. This catches slips such as 682 instead of 68.2.', 'A comma works as well as a point: 68,2 is the same as 68.2.') +
 h('Under the number') + p('Before today’s weigh-in it says when the last one was. Afterwards it shows the weight before, so the difference is clear at once.'),
 phones(('weight0', 'Before: last recorded'), ('weight1', 'After: recorded for today'))))
page('Where the weight appears', split(
 table(['Place', 'What it shows'], [
 ['<b>Weight page</b>', 'The newest weight, and the one before'], ['<b>Homepage, Weight card</b>', '“Current Weight” if recorded today, or “Previous Weight” with its date'],
 ['<b>This Week, Weight tile</b>', 'That day’s weight, a small line of up to seven recent weigh-ins, and the change since the last one'],
 ['<b>Weight History</b>', 'Every weight in a period, with the change each time'], ['<b>Progress chart</b>', 'The line over the chosen period'], ['<b>BMI page</b>', 'The newest weight is filled in, ready to calculate'], ['<b>Calendar</b>', 'A dot on the day']]) +
 h('One switch for the whole app') + p('Changing kg to lbs changes the unit on the card, tile, history, chart and BMI form together. The weight itself is always kept in kilograms and only shown in the other unit, so switching back and forth never changes a record.'),
 phones(('homeweight', 'Homepage card'), ('weighthist', 'History'), ('weightlbs', 'The same records in lbs'))))
page('Recording BMI', split(
 ol('<b>Open BMI.</b> The newest weight is already filled in.', '<b>Enter the height</b> in centimetres, or in feet and inches. This is needed only the first time.', '<b>Check the weight</b> and tap Calculate BMI.', '<b>Read the result.</b> The page returns to the top, the number updates, and its range is highlighted.') +
 h('Height is locked') + p('Adults’ height hardly changes, but a slip on the field would spoil every result. So after the first time the height is locked. <b>Edit</b> unlocks it and <b>Save</b> locks it again.') +
 h('The calculation') + '<p class="formula">BMI = weight in kg ÷ (height in m × height in m)</p>' + p('Example: 68.2 ÷ (1.74 × 1.74) = <b>22.5</b>') +
 p('Pounds, feet and inches are converted first. Heights from 100 to 250cm are accepted. The result is recorded for today. BMI and weight are separate records, so calculating a BMI does not change the weight history.'),
 phones(('bmi0', 'Before'), ('bmi1', 'After: recorded for today'))))
page('Where BMI appears, and what it means', split(
 table(['Range', 'BMI'], [['Underweight', 'Below 18.5'], ['Normal weight', '18.5 to 24.9'], ['Overweight', '25.0 to 29.9'], ['Obesity', '30.0 or above']]) +
 p('A BMI on its own means little to most people. That is why the four ranges are always next to the number, with the current one highlighted.') +
 table(['Place', 'What it shows'], [['<b>BMI page</b>', 'The newest BMI, the one before and the ranges'], ['<b>Homepage, BMI card</b>', 'The newest BMI, its date and the ranges'], ['<b>This Week, BMI tile</b>', 'That day’s BMI, a marker on a four-part bar and the range in words'], ['<b>BMI History</b>', 'Every BMI in a period, with the change'], ['<b>Progress chart</b>', 'The line over the chosen period'], ['<b>Calendar</b>', 'A dot on the day']]) +
 note('A careful note.', 'BMI is a general guide for adults. It does not take muscle or body shape into account, and it is not medical advice.'),
 phones(('homebmi', 'Homepage card, with the tile below'), ('bmihist', 'BMI History'))))
page('A new day starts at midnight', split(
 p('The app follows the date and time of the person’s own device. At midnight it moves on to the new day by itself, even if it is open.') +
 table(['Record', 'At the start of a new day'], [['Food and calories', '0, with the full goal left'], ['Steps', '0'], ['Weight', 'The last weight, labelled “Previous Weight” with its date'], ['BMI', 'The last BMI, with its date'], ['This Week, today', '“No logged activities”']]) +
 h('Why weight and BMI are different') + p('Food and steps start again each day, so 0 is the truth. A weight of 0 would be nonsense. Showing the last one with its date keeps the card useful and honest at once.') +
 h('Nothing is lost') + p('Yesterday’s records stay on yesterday. They can be opened in This Week, the calendar, the Calorie Tracker and the histories.'),
 phones(('homecal0', 'Calories at 0'), ('homeweight0', 'Last weight, with date'), ('weekempty', 'Today, not started'))))
page('Correcting and deleting records', split(
 table(['Delete from', 'What is removed'], [
 ['<b>This Week tile</b>', 'That record for that day. For Calories, all the meals of the day go too, and the question says so'], ['<b>Calorie Tracker</b>', 'One food. Swipe it left, or tap it, to reach the trash can'], ['<b>Weight or BMI History</b>', 'That record'], ['<b>Add Food list</b>', 'The food from the list. Recorded meals stay']]) +
 h('Always a question first') + p('The box names exactly what will go: “182 calories from breakfast on Wednesday, December 23 will be permanently deleted. This can’t be undone.” Cancel is selected first, and tapping outside the box also cancels.') +
 h('Everything updates') + p('After deleting, the totals, goal line, tiles, history and chart are worked out again. When the last food of a day goes, the day no longer counts as having calories, and its dot goes if nothing else was recorded.'),
 phones(('calswipe', 'Swipe to reach the trash can'), ('calconfirm', 'Ask before deleting'))))

# ---------- 6 Seeing ----------
part('6', 'Seeing the records', 'The pages that turn single entries into a day, a week and a trend.')
page('Homepage cards: today in four numbers', '<div class="shots4">' + phones(('homeempty', '<b>Daily Steps.</b> Steps today and how many remain to the 7,000 mark'), ('homecal', '<b>Daily Calories.</b> Today’s total, the goal and what is left'), ('homebmi', '<b>BMI.</b> Newest BMI, its date and its range'), ('homeweight', '<b>Weight.</b> Newest weight and the one before')) + '</div>' +
 '<div class="three">' + '<p><b>One card at a time.</b> Each card has room for one large number, readable at arm’s length. Dots below show that there are four, and can be tapped.</p><p><b>Numbers that move.</b> Figures count up and the calorie line fills when a card opens. This is switched off for people whose phone is set to reduce motion.</p><p><b>Always today.</b> The cards read the same records as every other page, so they can never disagree with them.</p></div>')
page('This Week: every record of one day', split(
 p('Below the cards, seven days are shown from Sunday to Saturday. Today is chosen when the page opens. Tapping a day shows what was recorded.') +
 h('Four tiles') + ul('<b>Steps:</b> a bar towards 7,000.', '<b>Weight:</b> a small trend line and the change.', '<b>BMI:</b> a marker on the range bar.', '<b>Calories:</b> a bar towards that day’s goal.') +
 p('Only what was recorded appears. A day with nothing shows “No logged activities”. The box always has the height of four tiles, so the page does not jump between a full and an empty day.') +
 h('Changing weeks') + p('Arrows beside the title go to the week before or after. The first version used swiping, but nothing on screen said so. Arrows make the past and the future visible. The title changes with it: This Week, Last Week, Next Week, or dates such as “Dec 6 – 12”.'),
 phones(('week22', 'A full day'), ('weekpast', 'An earlier week'), ('weekempty', 'Nothing yet'))))
page('Calendar: jump to any day', split(
 h('Three years, always current') + p('The calendar covers last year, this year and next year. On January 1 the oldest year disappears and a new one is added at the end, without anyone having to update the app.') +
 h('What it tells people') + ul('A small orange dot marks every day with a record.', 'The chosen day is a filled orange square.', 'The three year buttons jump to January of that year.', 'Today returns to today in one tap.') +
 h('What it does') + p('Tapping a day opens it in This Week on the homepage. The same calendar also opens from the date on Add Food. There, it chooses the day to record on, and the dots mark days with food.') +
 p('It opens as a full page above the menu bar, so people can leave through the menu, like on any other page.'),
 phones(('calendar', 'Calendar, with dots on recorded days'))))
page('Calorie Tracker: goal and meals', split(
 h('Top card') + p('Calories on a line towards the goal, the three macros, a short explanation of typical needs, and a button to change the goal.') +
 h('Changing the goal') + p('The button turns into a field on the same card, so nobody leaves the page. Goals from 1,000 to 6,000 are accepted.') +
 note('A goal change never rewrites the past.', 'A new goal counts from today on. If the goal was 2,200 last week and is 2,300 now, last week’s days are still compared with 2,200. The homepage follows the same rule.') +
 h('Meals') + p('Below, the week and the three meals work like tabs. The meal box shows its total macros first, then each food. It keeps a minimum height, so switching between a full breakfast and an empty dinner is calm.'),
 phones(('caltoday', 'Goal and macros'), ('calgoal', 'Changing the goal'), ('cal22', 'Foods in a meal'))))
page('History: every weight and BMI', split(
 p('The Weight and BMI pages share the same history. Learn it once, use it twice.') +
 table(['Button', 'Shows'], [['This Week', 'Sunday until today'], ['Last Week', 'The whole week before'], ['30 Days', 'Today and the 29 days before'], ['90 Days', 'Today and the 89 days before']]) +
 h('Each row') + p('The date, the record, and the change since the one before: ▼ for less, ▲ for more, or “No change”. Today’s row says “Today”. A trash can is at the end.') +
 h('Eight at a time') + p('A long list would push the chart far down the page. So eight records fit in the box and older ones are a swipe to the left. A written hint, “Swipe left for older records”, and dots make that clear. On the last page the hint turns around.') +
 p('The box keeps its height when there are few records, so changing the period never moves the page.'),
 phones(('weighthist', 'Weight History, 90 Days'), ('bmihist', 'BMI History, 90 Days'))))
page('Progress: the line chart', split(
 h('What it shows') + ul('A line through every record of the period, spaced by real dates, so a gap in time looks like a gap.', 'The newest record, written on the chart.', 'The total change in words, such as “−6.6kg in the last 90 days”.', 'Round numbers up the side, chosen to fit the records.') +
 h('Reading one point') + p('Touching the chart, or moving a mouse over it, shows the date and value of the nearest record. The arrow keys work too.') +
 h('Comparing two periods') + p('The chart has its own four buttons, separate from the history above it. People can keep Last Week in the list and look at 90 Days in the chart, or the other way round.') +
 h('When there is little to show') + p('One record is a single dot, with “Only one record this week”. None gives a message such as “No BMI recorded last week”. The box stays the same size.'),
 phones(('weightchart', 'Weight, 90 Days'), ('bmichart', 'BMI, 90 Days'))))
page('One weight, followed through the app', '<p class="big">Someone types 68.2 once. This is what changes.</p><div class="shots4">' + phones(('weight1', '<b>1. Weight page.</b> New number, new row, a message'), ('homeweight', '<b>2. Homepage.</b> “Previous” becomes “Current Weight”'), ('weektoday', '<b>3. This Week.</b> A tile with −0.3kg since Dec 22'), ('weightchart', '<b>4. Progress.</b> The line reaches Dec 23')) + '</div>' +
 '<p>The calendar also gets a dot on December 23, and the BMI form is filled in with 68.2. If the record is deleted from any of these places, all of them go back to 68.5kg from December 22.</p>')

# ---------- 7 Supporting ----------
part('7', 'Supporting features', 'Reading, reminders and the account: the parts that make a tracker feel like a complete product.')
page('Training Notes', split(
 p('Numbers tell people what happened. Training Notes help with what to do next. There are six articles, each with a photo, topic labels, reading time and date.') +
 h('On the homepage') + p('A row of cards that can be swiped sideways. The next card is always partly visible, as a sign that there is more. <b>See More</b> opens the full page.') +
 h('By topic') + p('Nutrition, Strength Training, Cardio and Recovery each have their own row. An article about two topics, such as “Cardio vs. Strength Training”, is in both.') +
 h('Reading') + p('An article is one light page with large text and even edges. Related articles follow at the end, starting with those on the same topic. The back button returns to the exact place people came from.'),
 phones(('homenotes', 'On the homepage'), ('notes', 'By topic'), ('article', 'An article'))))
page('Notifications', split(
 p('The bell shows a red dot as long as there is a notification that has not been opened.') +
 h('New and opened look different') + ul('New ones are light, with an orange icon and a red dot.', 'Opened ones are dark green and quiet.', 'They are grouped under Today and Earlier, with times such as “7h ago”.') +
 h('Each one leads somewhere') + table(['Notification', 'Opens'], [['What’s for breakfast?', 'Calorie Tracker'], ['Time to weigh in', 'Weight page'], ['You passed 7,000 steps!', 'Homepage'], ['New Training Note', 'The article'], ['Save 20% on coaching', 'The coaching offer'], ['Check your BMI', 'BMI page']]) +
 p('<b>Mark all as read</b> clears them together. The app remembers what was opened, also after a refresh.'),
 phones(('notices', 'Notifications'))))
page('My Account', split(
 p('The last icon opens the person’s own page, with the details from sign-up.') +
 h('Profile card') + p('Initials, name, username, sex and age. The age is worked out from the birthday.') +
 h('Two groups, each with Edit') + p('Personal Details has the name, birthday and sex. Account Details has the username, email and password. Tapping Edit turns the list into a form, with Cancel and Save Changes. It uses the same checks as sign-up.') +
 h('Changes that affect more') + ul('<b>Username:</b> all records move along to the new name.', '<b>Sex:</b> a starting goal of 2,000 or 2,500 follows the change from that day. A goal people chose themselves stays.', '<b>Password:</b> the current one is asked first.') +
 h('Log Out') + p('It used to be in the homepage header, where it took space and could be tapped by accident. Now it is at the bottom of this page.'),
 phones(('account', 'My Account'), ('accountedit', 'Editing details'))))

# ---------- 8 Behind ----------
part('8', 'Behind the scenes', 'How records are kept, how movement is used, and how the design changed along the way.')
page('How records are kept', '<div class="two"><div>' + h('On the person’s own device') + p('The prototype has no server. What people record is saved by their browser, separately for each username. It is still there after a refresh or the next visit in the same browser.') +
 table(['Saved', 'Where'], [['Records and deletions', 'Browser, by day'], ['Calorie goals, with their start date', 'Browser'], ['Own foods and food changes', 'Browser'], ['Units and height', 'Browser'], ['Opened notifications', 'Browser'], ['Account details', 'Browser'], ['New passwords', 'Never saved']]) + '</div><div>' +
 h('What this means') + ul('Records stay on one device and one browser. They do not move to another phone.', 'Clearing the browser’s data removes them.', 'A new sign-up lasts for the visit. Because passwords are never saved, that person cannot log in again after a refresh and a log out.', 'The login shows the experience. It is not real security.') +
 h('Rules that protect the records') + ul('Weights are kept in kilograms and heights in centimetres, and only shown in other units.', 'Totals are worked out from the foods each time, never stored apart, so they cannot get out of step.', 'Goals have a start date, so past days keep theirs.', 'Sample days have fixed dates, so they never slip onto a new day.') + '</div></div>')
page('Movement with a purpose', table(['Movement', 'Where', 'Why'], [
 ['Page swipe', 'Add Food, articles, Training Notes, notifications', 'Shows going deeper and coming back'],
 ['Step swipe', 'Add Food, Create Food, Nutrition Facts', 'Shows progress through the steps'],
 ['List swipe', 'Changing the meal on Add Food', 'The foods come from the side that was tapped'],
 ['Counting numbers', 'Cards and tiles', 'Draws the eye to the number that changed'],
 ['Drawn line', 'Progress charts', 'Leads the eye from the past to today'],
 ['Green row', 'Adding a food', 'Confirms without stopping people'],
 ['Small shake', 'A form with a mistake', 'Points out that something needs attention'],
 ['Fade', 'Loading and logging out', 'A calm start and end']]) +
 '<div class="two"><div>' + h('Kept in check') + p('Movements are short, so nobody has to wait for them. If a phone is set to reduce motion, pages and numbers change without them.') + '</div><div>' + h('Built for more people') + ul('Buttons and icons have names for screen readers.', 'Small buttons have a larger area to tap.', 'Mistakes are explained in words, not only with colour.', 'Changes up and down use arrows as well as colour.') + '</div></div>')
page('How it was made', '<p class="big">Two days, in short rounds: design, try it, react, improve.</p><div class="time">' + ''.join(f'<div><b>{a}</b><h3>{b}</h3><p>{c}</p></div>' for a, b, c in [
 ('Dec 22, midday', 'First version', 'Login, sign-up and the homepage cards from Figma, put online. Sizes corrected after trying it on a phone.'),
 ('Dec 22, afternoon', 'This Week', 'The week view, four tiles, the three-year calendar and the phone frame for computers. New logo and orange.'),
 ('Dec 22, evening', 'Calories', 'Training Notes, menu bar, Calorie Tracker, goals by sex, two-step sign-up and deleting records.'),
 ('Dec 23, morning', 'Adding food', 'Add Food with search and dates. Every day now starts empty. Week arrows replace swiping.'),
 ('Dec 23, midday', 'Own foods', 'Create Food, editing and deleting foods, the loading screen and the log out fade.'),
 ('Dec 23, afternoon', 'Progress', 'Weight and BMI pages with history and charts, notifications, Training Notes by topic and My Account.')]) + '</div>' +
 h('The way of working') + ul('Designs and requests came as Figma screens, screenshots and short comments.', 'Each change was built, tested and put online on its own, so it could be tried on a phone minutes later.', 'More than 60 small published updates make the history easy to follow.', 'Feedback was about what people see and feel: too big, too crowded, not clear that it can be swiped.'))
page('What feedback changed, part 1', table(['What was noticed', 'What changed', 'Why it is better'], [
 ['Too small on a large iPhone, then too big', 'Sizes that follow the width of the phone, with limits', 'Fills large phones and fits small ones'],
 ['The login form sat in the middle', 'Moved up, with a larger logo', 'Better balance, and room for the keyboard'],
 ['The Daily Steps card looked empty', 'A fun fact about the 7,000 mark', 'Gives the number a meaning'],
 ['Nobody could tell that weeks can be swiped', 'Arrows beside the week title', 'Past and future are visible'],
 ['The top cards and the week could show different numbers', 'Both read the same record of the day', 'People can trust the numbers'],
 ['Sample food appeared on a new day', 'Each day starts empty', 'What is shown is what was recorded'],
 ['Weight at 0 on a new day', 'The last record, with its date', 'Useful and still honest'],
 ['Food added to the wrong day', 'A date above the meals', 'The day is clear before recording'],
 ['Small meal buttons looked crowded', 'Inter, with more space', 'Easier to read']]))
page('What feedback changed, part 2', table(['What was noticed', 'What changed', 'Why it is better'], [
 ['The plus in the menu bar opened another menu', 'Moved to the Calories page, straight to Add Food', 'One step less, and a calmer menu bar'],
 ['Boxes changed size when empty', 'Fixed minimum heights', 'The page no longer jumps'],
 ['Long histories', 'Eight per page, with a hint and dots', 'Shorter page, and swiping is explained'],
 ['History rows looked crowded', 'Taller rows with space above and below', 'Easier to read and to tap'],
 ['Typing the height each time', 'Height is remembered and locked', 'Faster, and safe from slips'],
 ['One period for list and chart', 'Separate buttons on the chart', 'Two periods can be compared'],
 ['See More as a filled button was too heavy', 'Plain white text', 'The title and articles lead'],
 ['An empty notifications page', 'Example notifications and a red dot', 'Shows how the feature would work'],
 ['Log Out in the header', 'Moved to the end of My Account', 'Out of the way, but easy to find'],
 ['Account cards too close together', 'Twice the space between them', 'Clear groups']]))
page('Testing', '<div class="two"><div>' + h('How each update was checked') + ul('In a browser at large phone size (440 by 956), small phone size (320 by 568) and in the phone frame.', 'By doing the task for real: recording, reloading, changing days, deleting and going back.', 'With wrong input: empty fields, letters, impossible dates, very large numbers, very long names.', 'With nothing recorded, one record and many records.', 'By comparing totals and the BMI with sums done separately.', 'By checking that no errors appeared, and that the live site matched the tested version.') +
 h('Not tested yet') + ul('The latest version on a real iPhone or Android phone.', 'With people who have not seen it before.', 'With a screen reader from start to finish.') + '</div><div>' +
 h('Problems found and fixed') + table(['Problem', 'Fix'], [
 ['The loading screen briefly overlapped the page behind it', 'The page now fades out completely first'], ['Menu icons appeared late', 'They are now built into the design file'], ['The 0 did not line up with the start of the calorie line', 'Its position was corrected'],
 ['The newest value sat on top of the chart line', 'It moves to the free side of the line'], ['Very long names ran out of their card', 'They now continue on a second line'], ['The sign-up back button pushed the logo down', 'Found while taking the screenshots for this case study, and fixed']]) + '</div></div>')

# ---------- 9 Outcome ----------
part('9', 'Outcome and next steps', 'What the project achieved, where its limits are, and how to find out if it works for people.')
page('The outcome', split(
 '<p class="big">A complete, clickable product instead of a set of pictures.</p>' +
 p('REPWRK began as screens. Now the flows can be tried: a person can sign up, record a day, make a mistake, fix it and watch the numbers follow.') +
 h('Goals and how they were met') + table(['Goal', 'In the prototype'], [
 ['Record in a few taps', 'One tap per food once the meal is chosen. One field for weight'], ['Say it once', 'One record per day feeds up to seven places'], ['Always give context', 'Goal, range, change or trend beside each main number'],
 ['Keep each day honest', 'Empty start, dates on older records'], ['Make mistakes easy to fix', 'Delete anywhere, edit foods, record on other days'], ['Feel like a real app', 'Menu bar, swipes, loading screen, phone frame']]) +
 '<p class="muted">Whether people find it quick and clear is still to be measured with them.</p>',
 phones(('weektoday', 'A recorded day'), ('weightchart', 'A trend over 90 days'))))
page('Limits today', table(['Limit', 'What it means for people', 'What would solve it'], [
 ['No server', 'Records stay in one browser on one device', 'Real accounts and a database'],
 ['No saved passwords', 'New sign-ups cannot log in again later', 'Secure sign-in, with a way to reset a password'],
 ['Steps cannot be recorded', 'The steps card stays at 0 today', 'Reading steps from the phone or watch, or a simple form'],
 ['30 ready-made foods', 'Many foods have to be created by hand', 'A full food database, and scanning barcodes'],
 ['One portion per tap', 'Half a portion needs an edited food', 'Choosing the amount before adding'],
 ['Weight and BMI for today only', 'A forgotten weigh-in cannot be added later', 'The same date picker as Add Food'],
 ['Three meals', 'Snacks have no place of their own', 'A Snacks tab'],
 ['White text on orange', 'Harder to read for some people', 'A darker orange or dark text on buttons'],
 ['Sample notifications', 'No real reminders', 'Messages based on what is missing that day']]))
page('Next steps', '<div class="two"><div>' + h('1. Test with people') + p('Five to eight people who track, or have tried to. Ask them to do these tasks without help:') + ol('Record breakfast with two foods.', 'Add a food that is not in the list.', 'Record a weight, then correct it.', 'Add something eaten yesterday.', 'Find out how their weight changed in the last 30 days.', 'Change their calorie goal.') +
 h('What to watch') + ul('Do they finish, and how long does it take?', 'Where do they stop or go back?', 'Do they find the plus, the swipe and the period buttons?', 'Do they understand serving size and quantity?') + '</div><div>' +
 h('2. Make it real') + ul('Accounts, secure sign-in and saved records on a server.', 'Steps from the phone.', 'A larger food list.', 'Final photos for the articles, with the right licences.', 'Coaching sign-up.', 'Better contrast on orange buttons.') +
 h('3. Measure after launch') + table(['Question', 'Measure'], [['Is recording quick?', 'Time from opening Add Food to the first food'], ['Does it become a habit?', 'Days with a record per week'], ['Do records come back as value?', 'Visits to History and Progress'], ['Is it reliable?', 'Deletions right after adding'], ['Do people stay?', 'People still recording after 7 and 30 days']]) + '</div></div>')
page('What this project taught', cards(
 ('Honest numbers build trust', 'The biggest improvements were not visual. They were rules: a day starts empty, an old weight shows its date, a new goal leaves the past alone.'),
 ('Hidden gestures need a sign', 'Swiping felt natural to the designer and invisible to others. Arrows, dots and a short hint solved it.'),
 ('Empty states are half the design', 'New people see an empty app first. Clear messages and boxes that keep their size made it feel finished.'),
 ('Working beats perfect', 'Trying a rough version on a phone showed size and spacing problems that a Figma screen did not.'),
 ('Repeat good patterns', 'One history and one chart, used for both weight and BMI, saved work and made the app easier to learn.'),
 ('Small comments matter', '“Looks crowded” or “too much space” led to many of the changes that make the app feel calm.')) +
 '<p class="big end">Record it once. See it everywhere it helps.</p>')
part_now[0] = 'Try it'
add(f'''<div class="cover-text"><p class="kicker">Try it yourself</p><h1>Open REPWRK on your phone</h1><p class="lead"><a href="{LIVE}">kadelrosario.github.io/REPWRK</a></p>
<ol class="try"><li>Tap the demo account box, then LOG IN.</li><li>Tap the flame icon, then the plus. Add breakfast.</li><li>Record a weight and calculate a BMI.</li><li>Go to Home and find all three in This Week.</li><li>Open Weight, and compare 30 Days with 90 Days.</li></ol>
<p class="small">The demo is a prototype with sample data. Records stay in your own browser.</p></div><div class="cover-phones">{phone('homeweight')}{phone('foodadded')}{phone('account')}</div>''', 'cover')

# ---------- Contents ----------
rows = []
for kind, number, title, n in toc:
    rows.append(f'<a class="t-{kind}" href="#p{n}"><span>{number + ". " if number else ""}{title}</span><b>{n}</b></a>')
pages[toc_at] = pages[toc_at].replace('<div class="in"></div>', '<div class="in"><p class="kicker">Contents</p><h2>What is inside</h2><div class="toc-list">' + ''.join(rows) + '</div></div>')

CSS = (HERE / 'style.css').read_text(encoding='utf-8')
html = ('<!doctype html><html lang="en"><meta charset="utf-8"><title>REPWRK Case Study</title>'
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600&display=block">'
        f'<style>{CSS}</style><body>' + ''.join(pages))
(HERE / 'case-study.html').write_text(html, encoding='utf-8')
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
    subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={profile}', '--no-pdf-header-footer',
                    '--virtual-time-budget=15000', f'--print-to-pdf={PDF}', (HERE / 'case-study.html').as_uri()], capture_output=True, timeout=100)
print(len(pages), 'pages,', round(os.path.getsize(PDF) / 1e6, 1), 'MB')
