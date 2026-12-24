"""Builds the 15-slide portfolio deck (16:9 PDF) with Edge.
Run from the repository's main folder: python case-study/source/deck.py"""
import pathlib, subprocess, tempfile

HERE = pathlib.Path(__file__).resolve().parent
PDF = HERE.parent / 'REPWRK-Portfolio-Deck.pdf'
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
LIVE = 'https://kadelrosario.github.io/REPWRK/'
slides = []

def slide(title, body, cls='', lead=''):
    n = len(slides) + 1
    head = f'<h2>{title}</h2>' if title else ''
    lead = f'<p class="lead">{lead}</p>' if lead else ''
    foot = '' if 'cover' in cls else f'<footer>REPWRK case study<b>{n}</b></footer>'
    slides.append(f'<section class="{cls}" id="s{n}">{head}{lead}<div class="body">{body}</div>{foot}</section>')

def phone(name, cap='', w=''):
    style = f' style="width:{w}px"' if w else ''
    return f'<figure{style}><img src="images/{name}.jpg" alt="">' + (f'<figcaption>{cap}</figcaption>' if cap else '') + '</figure>'
def phones(*items, w=290): return '<div class="phones">' + ''.join(phone(n, c, w) for n, c in items) + '</div>'
def ul(*items): return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'
def ol(*items): return '<ol>' + ''.join(f'<li>{i}</li>' for i in items) + '</ol>'
def h(t): return f'<h3>{t}</h3>'
def table(head, rows, cls=''):
    return (f'<table class="{cls}"><tr>' + ''.join(f'<th>{c}</th>' for c in head) + '</tr>'
            + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</table>')
def split(text, shots): return f'<div class="split"><div class="text">{text}</div>{shots}</div>'

# 1
slide('', f'''<div class="ct"><img class="logo" src="../../assets/logo.png" alt="REPWRK">
<h1>Record it once. See it everywhere it helps.</h1>
<p>A mobile fitness tracker for food, weight and BMI, from Figma design to working prototype.</p>
<p class="count"><b>16</b> screens</p>
<p class="small">Product design case study, December 2026<br><a href="{LIVE}">kadelrosario.github.io/REPWRK</a></p></div>
<div class="cp">{phone('weight1')}{phone('homecal')}{phone('calmeals')}</div>''', 'cover')

# 2
slide('REPWRK at a glance', split(
 '''<p class="big">People record what they eat, what they weigh and their BMI. The app then shows each record wherever it is useful: today’s cards, a week view, a calendar, a history list and a progress chart.</p>
<div class="stats"><div><b>16</b>screens, from loading to account</div><div><b>3</b>things to record: food, weight, BMI</div><div><b>30</b>ready-made foods, plus your own</div><div><b>90</b>days of progress on one chart</div></div>
<p>It runs in any phone browser with nothing to install. A demo account lets anyone log in and try it with one tap.</p>''',
 '''<dl><div><dt>Product</dt><dd>Mobile fitness tracker</dd></div><div><dt>Work covered</dt><dd>Visual design, user flows, interaction, copy, prototype, testing</dd></div>
<div><dt>Timeline</dt><dd>December 22 to 23, 2026</dd></div><div><dt>Tools</dt><dd>Figma, HTML, CSS, JavaScript and GitHub Pages</dd></div><div><dt>Status</dt><dd>Working prototype, live online</dd></div></dl>'''))

# 3
slide('The problem and the goals', f'''<div class="two"><div>{h('Why tracking is hard to keep up')}{ul(
 '<b>Scattered numbers.</b> Food in one app, weight on paper, BMI on a website.',
 '<b>Numbers without meaning.</b> “68.2kg” says little without last week’s weight.',
 '<b>Unclear days.</b> Did that lunch count for today or yesterday?',
 '<b>Fear of mistakes.</b> One wrong entry makes the whole record feel unreliable.')}
<p class="muted">These are design assumptions, not interview findings. Testing them with people is the first next step.</p></div>
<div>{h('What the design had to do')}{table(['Goal', 'How it shows in the app'], [
 ['Record in a few taps', 'Choose a meal, then one tap per food'], ['Say it once', 'One entry updates every page that needs it'],
 ['Always give context', 'A goal, range, change or trend beside the number'], ['Keep each day honest', 'New days start empty, older records show their date'],
 ['Make mistakes easy to fix', 'Edit foods, fill in past days, delete with a question first']])}</div></div>''', '',
 'How might we make recording a day so quick, and seeing it so clear, that people want to keep going?')

# 4
SCREENS = [('loading', 'Loading'), ('login', 'Log In'), ('signup1', 'Sign Up, step 1'), ('signup2', 'Sign Up, step 2'), ('homecal', 'Home'), ('calendar', 'Calendar'), ('caltoday', 'Calorie Tracker'), ('foodlist', 'Add Food'),
 ('create1', 'Create Food'), ('create2', 'Nutrition Facts'), ('bmi1', 'BMI'), ('weight1', 'Weight'), ('notes', 'Training Notes'), ('article', 'Article'), ('notices', 'Notifications'), ('account', 'My Account')]
assert len(SCREENS) == 16
slide('', '''<div class="side"><p class="huge">16</p><h2>screens in one connected app</h2><p>The menu bar links the six main pages: Home, Calendar, Calories, BMI, Weight and My Account.</p><p>Every main page is one tap from every other. Only focused tasks, such as adding food or reading an article, go a level deeper and get a back button.</p></div>
<div class="grid">''' + ''.join(phone(n, f'{i}. {c}') for i, (n, c) in enumerate(SCREENS, 1)) + '</div>', 'dark gallery')

# 5
slide('A dark, sporty look with one loud colour', f'''<div class="swatches"><div style="background:#101713"><b>Night</b>#101713</div><div style="background:#183829"><b>Forest</b>#183829</div><div style="background:#f4f5f0;color:#101713;border:2px solid #10171333"><b>Off-white</b>#F4F5F0</div><div style="background:#e97936;color:#101713"><b>Button orange</b>#E97936</div><div style="background:#ff7133;color:#101713"><b>Accent orange</b>#FF7133</div></div>''' + split(
 f'''<div class="two tight"><div><p class="anton">Anton 68.2</p><p>Titles, buttons and the one number that matters on each card.</p></div><div><p class="inter">Inter for reading</p><p>Labels, lists and articles. It replaced heavier type where small text looked crowded.</p></div></div>''' +
 ul('<b>Orange means action, or “you are here”.</b> Buttons, the open page, the chosen day.', '<b>Dark and light cards alternate,</b> so blocks are easy to tell apart.', '<b>Weight and BMI share one layout,</b> so learning one teaches the other.', '<b>Cards keep their height</b> when empty, so pages never jump.'),
 phones(('week22', ''), ('weighthist', ''), ('calconfirm', ''), w=245)))

# 6
slide('Getting in takes two short steps', split(
 h('Sign-up is split in two') + '<p>First about you, then your account. Going back keeps everything filled in, and each message says exactly what to fix, such as “That day isn’t in that month.”</p>' +
 h('The form sets a first calorie goal') + '<p>Choosing a goal at sign-up is a hard question, so the app starts people at 2,000 calories a day for women and 2,500 for men. They can change it at any time.</p>' +
 h('Visitors can skip it') + '<p>A demo account sits under the login button. One tap fills in both fields.</p>',
 phones(('login', 'Log in, with a demo account'), ('signup1', 'Step 1, about you'), ('signuperr', 'A message that helps'), w=310)))

# 7
slide('How recording works', '''<div class="flow"><div><b>Enter</b>A food, a weight or a BMI</div><i></i><div><b>Save to a day</b>Today, or another day for food</div><i></i><div><b>Add up</b>Calories, macros, change, range</div><i></i><div><b>Show everywhere</b>Cards, week, calendar, history, chart</div></div>''' + table(
 ['Record', 'Where', 'How', 'If entered again that day'], [
 ['<b>Food</b>', 'Calories page, plus button', 'Choose breakfast, lunch or dinner, then tap the plus beside a food', 'Counts as another portion'],
 ['<b>Weight</b>', 'Weight page', 'Type a number in kg or lbs, tap Record Weight', 'Replaces today’s weight'],
 ['<b>BMI</b>', 'BMI page', 'Height once, weight filled in, tap Calculate BMI', 'Replaces today’s BMI'],
 ['<b>Calories and macros</b>', 'Nothing to enter', 'Added up from the foods', 'Updates by itself'],
 ['<b>Steps</b>', 'Not recordable yet', 'Shown with sample data in this prototype', 'Planned']], 'roomy'), 'dark',
 'Every record belongs to a day. Enter it once, and every page reads it from that day.')

# 8
slide('Recording food: one tap per food', split(
 ol('<b>Check the day.</b> It starts on today. Arrows or the calendar change it, to fill in last night’s dinner or plan ahead.',
 '<b>Choose a meal.</b> Each one opens with 10 foods that suit it.', '<b>Find the food.</b> Scroll, or search all meals at once.',
 '<b>Tap the plus.</b> The row turns green and says “Added to breakfast”. The page stays open for the next food.') +
 h('An example day') + '<p>Eight foods add up to 1,528 calories, with 129g protein, 104g carbs and 63g fat. With a goal of 2,200, the homepage shows 672 calories left.</p>',
 phones(('foodlist', 'Choose a food'), ('foodadded', 'Added, and confirmed'), ('calmeals', 'Listed in the tracker'), w=310)))

# 9
slide('Create a food when it isn’t listed', split(
 h('Step 1: what it is') + '<p>Name, description, serving size and quantity. A short note explains the difference between the last two.</p>' +
 h('Step 2: nutrition facts') + '<p>There are 20 possible values. Only calories are required, with protein, carbs and fat beside them. The other 16 stay folded in four groups.</p>' +
 h('Then it is one tap, like any other') + '<p>It appears first in the list with a “My food” label. Every food can be edited or deleted, and meals already recorded never change.</p>',
 phones(('create1', 'Step 1'), ('create3', 'Step 2, one group open'), ('created', 'Saved as “My food”'), w=310)))

# 10
slide('Recording weight and BMI', split(
 h('Weight: one number, one button') + ul('Today’s record appears at once, with the change since last time.', 'One switch changes kg to lbs across the whole app.', 'Limits catch slips, such as 682 instead of 68.2.') +
 h('BMI: height only once') + ul('Height is remembered and locked until someone taps Edit.', 'The newest weight is already filled in.', 'The result always sits beside the four ranges, with the current one highlighted.') +
 '<p class="formula">68.2kg ÷ (1.74m × 1.74m) = <b>22.5, Normal weight</b></p><p class="muted">BMI is a general guide for adults, not medical advice.</p>',
 phones(('weight1', 'Weight, just recorded'), ('weightlbs', 'The same records in lbs'), ('bmi1', 'BMI, just calculated'), w=310)))

# 11
Y, N = '<b class="yes">Yes</b>', '<span class="no">–</span>'
M = lambda *v: [Y if x else N for x in v]
slide('Where people see their records', split(table(['Place', 'Food', 'Calories', 'Weight', 'BMI', 'It answers'], [
 ['Homepage cards', *M(0, 1, 1, 1), 'How am I doing today?'], ['This Week tiles', *M(0, 1, 1, 1), 'What did I record that day?'], ['Calendar dots', *M(1, 1, 1, 1), 'Which days have records?'],
 ['Calorie Tracker', *M(1, 1, 0, 0), 'What did I eat, meal by meal?'], ['Weight page', *M(0, 0, 1, 0), 'What do I weigh now?'], ['BMI page', *M(0, 0, 0, 1), 'Which range am I in?'],
 ['History lists', *M(0, 0, 1, 1), 'What were my earlier records?'], ['Progress charts', *M(0, 0, 1, 1), 'Which way is it going?']], 'matrix') +
 '<p>Broad pages show a summary, and detail pages show everything. Delete a record in one place and it is gone from all of them.</p>',
 phones(('homeweight', 'Homepage'), ('weektoday', 'This Week'), w=310)), '', 'Someone types 68.2 once. The card, tile, calendar, history and chart all follow.')

# 12
slide('From single records to progress', split(
 h('This Week') + '<p>Up to four tiles show everything recorded on a day. Arrows move to earlier or later weeks.</p>' +
 h('Calendar') + '<p>Last year, this year and next year. A dot marks each day with a record, and a tap opens it.</p>' +
 h('History and Progress') + '<p>Weight and BMI each have a list and a line chart, for This Week, Last Week, 30 Days or 90 Days. The two are set separately, so people can compare periods.</p>',
 phones(('calendar', 'Calendar'), ('weighthist', 'Weight History'), ('weightchart', 'Progress, 90 days'), w=310)), 'dark')

# 13
slide('Rules that keep the numbers honest', split(table(['Situation', 'What the app does'], [
 ['<b>A new day starts</b>', 'Calories go back to 0 at midnight, local time. Yesterday is kept.'],
 ['<b>No weight or BMI today</b>', 'The last one is shown with its date, never as if it were today’s.'],
 ['<b>The calorie goal changes</b>', 'It counts from today. Past days keep the goal they had.'],
 ['<b>A food is edited</b>', 'Meals already recorded stay as they were.'],
 ['<b>Something is deleted</b>', 'A question names exactly what will go. Then totals and charts update.'],
 ['<b>Nothing is recorded</b>', 'A clear message, in a box that keeps its size.']], 'roomy'),
 phones(('homeweight0', 'Last weight, with its date'), ('calswipe', 'Swipe to delete a food'), ('calconfirm', 'Ask first'), w=290)))

# 14
slide('What feedback changed', table(['What was noticed', 'What changed', 'Why it is better'], [
 ['Too small on a large iPhone, then too big', 'Sizes follow the width of the phone, with limits', 'Fills large phones and fits small ones'],
 ['Nothing showed that weeks could be swiped', 'Arrows beside the week title', 'Past and future are visible'],
 ['Sample food appeared on a new day', 'Every day starts empty', 'What is shown is what was recorded'],
 ['Food could land on the wrong day', 'A date above the meal buttons', 'The day is clear before recording'],
 ['The add button opened another menu', 'It now goes straight to Add Food', 'One step less'],
 ['Long histories pushed the chart down', 'Eight records at a time, with a swipe hint', 'A shorter page that explains itself'],
 ['Log Out sat in the header', 'Moved to the end of My Account', 'Harder to tap by accident']], 'roomy') +
 '<p>Each round was built, checked at large and small phone sizes, and put online the same day, so it could be tried on a phone before the next round.</p>', '',
 'Two days of short rounds: design, try it, react, improve.')

# 15
slide('Where it stands, and what comes next', split(f'''<div class="two"><div>{h('What works today')}{ul('All 16 screens are connected and usable.', 'Records are saved, totalled, charted and deletable.', 'One link works on phones and computers.')}
{h('What it does not do yet')}{ul('Records stay in one browser. There are no real accounts.', 'Steps, notifications and past records are sample content.', 'It has not been tested with users, so there are no results to claim.')}</div>
<div>{h('Next steps')}{ol('Test with five to eight people: record a meal, fix a weight, find a 30-day change.', 'Add secure accounts and saved records.', 'Read steps from the phone.', 'Improve the contrast of white text on orange buttons.')}
{h('What I learned')}<p>Small rules build trust. A day that starts empty and an old weight that shows its date did more than any decoration.</p></div></div>
<p class="try">Try the prototype: <a href="{LIVE}">kadelrosario.github.io/REPWRK</a></p>''', phones(('homecal', ''), w=345)), 'dark')

assert len(slides) == 15
CSS = '''
@page { size: 1920px 1080px; margin: 0; }
* { box-sizing: border-box; margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { color: #101713; font: 28px/1.45 Inter, sans-serif; }
a { color: inherit; }
section { position: relative; width: 1920px; height: 1080px; padding: 70px 90px 0; overflow: hidden; break-after: page; background: #f4f5f0; }
h1, h2, h3 { font-family: Anton; font-weight: 400; }
h2 { font-size: 62px; line-height: 1.2; color: #183829; }
h3 { margin: 32px 0 8px; font-size: 35px; line-height: 1.3; color: #183829; }
.text > h3:first-child, .two > div > h3:first-child { margin-top: 0; }
.lead { margin-top: 10px; font-size: 33px; line-height: 1.4; }
.body { margin-top: 38px; }
p + p { margin-top: 16px; }
ul, ol { padding-left: 32px; }
li { margin-bottom: 12px; padding-left: 4px; }
li::marker { color: #d9601c; font-weight: 600; }
footer { position: absolute; left: 90px; right: 90px; bottom: 32px; display: flex; justify-content: space-between; font-size: 19px; color: #5f6a64; }
.muted { margin-top: 18px; font-size: 23px; color: #5f6a64; }
.big { font-size: 38px; line-height: 1.45; }
.split { display: flex; gap: 70px; align-items: flex-start; }
.text { flex: 1; min-width: 0; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 70px; }
.phones { flex: none; display: flex; gap: 26px; }
figure img { display: block; width: 100%; border: 5px solid #101713; border-radius: 30px; }
figcaption { margin-top: 12px; font-size: 21px; line-height: 1.3; text-align: center; }
table { width: 100%; border-collapse: collapse; line-height: 1.35; }
th { padding: 0 20px 10px 0; border-bottom: 3px solid #183829; text-align: left; font-weight: 600; color: #183829; }
td { padding: 14px 20px 14px 0; border-bottom: 1px solid #10171333; vertical-align: top; }
.roomy td { padding: 18px 24px 18px 0; }
table + p { margin-top: 28px; }
.matrix th:nth-child(n+2):nth-child(-n+5), .matrix td:nth-child(n+2):nth-child(-n+5) { width: 112px; padding-right: 0; text-align: center; }
.matrix td:first-child { font-weight: 600; }
.matrix th:last-child, .matrix td:last-child { padding-left: 24px; }
.yes { padding: 2px 14px; border-radius: 20px; background: #183829; color: #fff; font-size: 20px; }
.no { color: #8b9690; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 26px; margin: 54px 0; font-size: 25px; line-height: 1.35; }
.stats b { display: block; font: 400 104px/1.15 Anton; color: #d9601c; }
dl { flex: none; width: 620px; padding: 22px 44px; border-radius: 28px; background: #183829; color: #fff; }
dl div { padding: 22px 0; border-bottom: 1px solid #ffffff33; }
dl div:last-child { border: 0; }
dt { font-size: 21px; color: #b3bdb7; }
dd { margin: 0; font-weight: 600; }
.swatches { display: grid; grid-template-columns: repeat(5, 1fr); gap: 20px; margin-bottom: 40px; }
.swatches div { position: relative; height: 128px; padding: 22px 26px; border-radius: 20px; color: #fff; overflow: hidden; }
.swatches b { position: relative; display: block; font: 400 30px/1.3 Anton; }
.tight { gap: 44px; margin-bottom: 26px; }
.anton { font: 56px/1.25 Anton; color: #183829; }
.inter { font-size: 40px; line-height: 70px; }
.tight p + p { margin-top: 4px; }
.flow { display: flex; align-items: stretch; margin-bottom: 46px; }
.flow div { flex: 1; padding: 22px 28px; border-radius: 20px; background: #f4f5f0; color: #101713; font-size: 25px; }
.flow b { display: block; font: 400 32px/1.35 Anton; color: #183829; }
.flow i { align-self: center; margin: 0 13px; border: 14px solid transparent; border-left-color: #ff7133; border-right: 0; }
.formula { margin-top: 28px; padding: 16px 24px; border-radius: 16px; background: #fff; }
.dark, .cover { background: #183829; color: #fff; }
.dark h2, .dark h3 { color: #fff; }
.dark footer, .dark .muted { color: #b3bdb7; }
.dark th { color: #fff; border-color: #ff7133; }
.dark td { border-color: #ffffff30; }
.dark li::marker { color: #ff7133; }
.try { margin-top: 34px; font-size: 32px; font-weight: 600; }
.gallery .body { display: flex; gap: 56px; margin-top: 0; }
.side { flex: none; width: 330px; font-size: 25px; }
#s7, #s11, #s14 { font-size: 25px; }
#s13 .split { gap: 50px; }
.side h2 { margin-bottom: 26px; font-size: 44px; }
.huge { font: 230px/1.05 Anton; color: #ff7133; }
.grid { flex: 1; display: grid; grid-template-columns: repeat(8, 1fr); gap: 24px 16px; }
.grid img { border-width: 3px; border-radius: 17px; }
.grid figcaption { margin-top: 8px; font-size: 17px; }
.cover { background: #101713; padding: 0 0 0 90px; }
.cover .body { display: flex; align-items: center; gap: 80px; height: 1080px; margin: 0; }
.ct { flex: none; width: 740px; font-size: 29px; }
.logo { width: 430px; margin-left: -14px; }
h1 { margin: 34px 0 24px; font-size: 80px; line-height: 1.2; }
.count { margin-top: 26px; font-size: 36px; }
.count b { margin-right: 6px; font: 400 92px/1.1 Anton; color: #ff7133; }
.small { margin-top: 26px; font-size: 23px; color: #b3bdb7; }
.cp { display: flex; gap: 24px; }
.cp figure { width: 300px; }
.cp img { border-color: #2b3a33; }
.cp figure:nth-child(odd) { margin-top: 130px; }
'''
html = ('<!doctype html><html lang="en"><meta charset="utf-8"><title>REPWRK Case Study</title>'
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600&display=block">'
        f'<style>{CSS}</style><body>' + ''.join(slides))
page = HERE / 'deck.html'
page.write_text(html, encoding='utf-8')
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
    subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={profile}', '--no-pdf-header-footer',
                    '--virtual-time-budget=15000', f'--print-to-pdf={PDF}', page.as_uri()], capture_output=True, timeout=100)
print(len(slides), 'slides,', round(PDF.stat().st_size / 1e6, 1), 'MB')
