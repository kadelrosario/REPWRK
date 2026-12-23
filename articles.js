// The Training Notes articles, in the order the homepage shows them.
// To add one: copy a block, give it a new `id`, and put its photo in assets/notes/.
const ARTICLES = [
  {
    id: 'building-strength',
    title: 'Building Strength: Why Progressive Overload Matters',
    tags: ['Strength training'], minutes: 8, date: 'Dec 2026',
    text: [
      'Your body is very good at adapting. Lift the same weight for the same number of reps every week and it soon has no reason to change. Progressive overload fixes that: you ask your muscles to do slightly more over time, and they respond by getting stronger.',
      'More does not always mean heavier. You can add a rep or two to each set, do one extra set, slow the lift down, or use a fuller range of motion. A simple way to start is to pick a rep range, such as 8 to 12. When you can finish every set at 12 with good form, add the smallest weight available and build back up from 8.',
      'Keep the jumps small. A little extra each week or two adds up over a few months, while a big leap usually costs you your form and raises your risk of injury. If your technique breaks down, the weight is too heavy for today, and dropping back is part of the process.',
      'Write your workouts down. A quick note of the exercise, weight and reps tells you exactly what to beat next time. Progress will not be a straight line, so plan an easier week when you feel worn down, sleep well, and judge yourself by the trend instead of a single session.',
    ],
  },
  {
    id: 'importance-of-protein',
    title: 'Fuel Your Body: The Importance of Protein',
    tags: ['Nutrition'], minutes: 10, date: 'Nov 2026',
    text: [
      'Training gives your muscles a reason to grow, and protein gives them the material to do it. When you work out, you create small amounts of stress in the muscle. Your body uses amino acids, the building blocks of protein, to repair that tissue and make it stronger.',
      'How much you need depends on your size and how active you are. Many sports nutrition guidelines suggest around 1.2 to 2.0 grams of protein per kilogram of body weight a day for people who train regularly. For someone who weighs 70 kg, that is roughly 84 to 140 grams. If you have kidney disease or another medical condition, check with your doctor before raising your intake.',
      'Spreading protein through the day is easier than fitting it all into dinner. Aim for a good source at every meal: eggs or yogurt at breakfast, chicken, fish, tofu or beans at lunch and dinner, and nuts or milk as a snack. Plant-based eaters can cover what they need by mixing sources such as lentils, soy, grains and seeds.',
      'Protein works best as part of a full plate. Carbohydrates fuel your sessions, healthy fats support your hormones, and fruit and vegetables bring the vitamins and fiber that keep everything running. Powders are handy on a busy day, but they are an extra, not a replacement for real food.',
    ],
  },
  {
    id: 'cardio-vs-strength',
    title: 'Cardio vs. Strength Training: Finding the Right Balance',
    tags: ['Strength training', 'Cardio'], minutes: 9, date: 'Nov 2026',
    text: [
      'Cardio or weights? It is one of the most common questions in any gym, and the best answer for most people is both. Cardio trains your heart and lungs and builds stamina. Strength training builds muscle, supports your bones and joints, and makes everyday tasks feel lighter.',
      'A useful starting point is the general guideline for adults: at least 150 minutes of moderate activity a week, such as brisk walking or cycling, plus muscle-strengthening work on two or more days. That could be three 50-minute walks and two short full-body strength sessions.',
      'From there, let your goal set the balance. Training for a 10K? Keep two strength days and give the rest to running. Want to build muscle? Put lifting first and keep cardio to two or three easier sessions. When you do both on the same day, start with the one that matters most to you while you are still fresh.',
      'Whichever way you lean, leave room to recover. Stacking hard runs on top of heavy leg days is a quick route to tired legs and stalled progress. Mix harder days with easier ones, and choose activities you enjoy, because the plan you keep doing is the one that works.',
    ],
  },
  {
    id: 'rest-days',
    title: 'Rest Days Are Part of the Training',
    tags: ['Recovery'], minutes: 8, date: 'Dec 2026',
    text: [
      'It is easy to feel guilty about a day off. But you do not get stronger during a workout. You get stronger afterwards, while your body repairs muscle, refills its energy stores and adapts to the work you did. Skip the recovery and you skip part of the result.',
      'Most people do well with at least one or two rest days a week, and with around 48 hours before training the same muscle group hard again. If you like to train often, split your week so that your legs rest while your upper body works.',
      'Rest does not have to mean the sofa. A relaxed walk, gentle stretching, an easy swim or some mobility work keeps you moving without adding much stress. Sleep matters even more: aim for at least seven hours, since that is when a lot of repair takes place.',
      'Listen for the signs that you need more. Soreness that will not fade, poor sleep, low mood, or weights that suddenly feel heavier than usual all suggest that you should ease off. Take the day, eat well, and come back ready. If pain is sharp or does not settle, get it checked by a professional.',
    ],
  },
  {
    id: 'consistency',
    title: 'Consistency Over Perfection: Building a Fitness Habit',
    tags: ['Strength training'], minutes: 8, date: 'Dec 2026',
    text: [
      'The perfect plan that lasts two weeks will lose to a simple plan that lasts all year. Fitness is built from ordinary sessions repeated many times, including the short ones, the slow ones, and the ones you nearly skipped.',
      'Start smaller than you think you should. Two or three 20-minute workouts a week are enough to build the routine, and you can add more once showing up feels normal. Tie each session to something you already do, such as training right after work, and pack your bag the night before so there is less to decide.',
      'Give it time, too. In one well-known study, a new daily habit took about 66 days on average to feel automatic, and the range between people was wide. If it still takes effort after a month, nothing is wrong with you. You are still building it.',
      'You will miss days, and that is fine. What counts is what you do next, so try not to miss twice in a row. On hard days, do a smaller version: one set, a ten-minute walk, a few stretches. Log it anyway. Watching your record grow is one of the best reasons to keep going.',
    ],
  },
  {
    id: 'hydration',
    title: 'Hydration and Performance: Drink Your Way to Better Workouts',
    tags: ['Recovery'], minutes: 8, date: 'Dec 2026',
    text: [
      'Water does a lot of quiet work while you train. It helps carry nutrients around your body, cushions your joints, and lets you cool down through sweat. Losing more than about 2 percent of your body weight in fluid can make exercise feel harder and slow you down, especially in the heat.',
      'Start before you feel thirsty. Drink regularly through the day, have a glass of water in the hour or two before you train, and take small sips during your session. Afterwards, keep drinking over the next few hours to replace what you lost. The color of your urine is a simple guide: pale yellow usually means you are on track.',
      'For most workouts under an hour, plain water is all you need. If you train longer, sweat heavily or exercise in hot weather, a drink or snack with some sodium and carbohydrate can help. Fruit, soup and vegetables count towards your fluids as well.',
      'More is not always better. Drinking far more than you sweat out during long events can dilute the sodium in your blood, which can be dangerous. Let thirst and conditions guide you, keep a bottle within reach, and make drinking water part of your routine, just like your warm-up.',
    ],
  },
];

// Where long words may split at the end of a line, so the evenly aligned text has
// no wide gaps. Words that are missing here simply stay whole.
const SPLITS = `
activ-i-ties activ-ity adapt-ing after-wards arti-cles auto-matic avail-able aver-age bal-ance
break-fast build-ing car-bo-hy-drate car-bo-hy-drates con-di-tion con-di-tions con-sis-tency
cush-ions dan-ger-ous dis-ease drink-ing drop-ping espe-cially every-day every-thing exer-cise
find-ing fit-ness fit-ting gen-eral get-ting guide-line guide-lines heav-ier heav-ily hor-mones
hydra-tion impor-tance includ-ing kilo-gram len-tils lift-ing mate-rial mat-ters med-i-cal min-utes
mobil-ity mod-er-ate mus-cles noth-ing nutri-ents nutri-tion ordi-nary over-load per-cent per-fect
per-fec-tion per-for-mance pow-ders pro-cess pro-fes-sional prog-ress pro-gres-sive pro-tein
ques-tions rais-ing rea-sons recov-ery reg-u-larly replace-ment rou-tine run-ning ses-sion ses-sions
show-ing small-est some-one some-thing sore-ness spread-ing stack-ing stam-ina start-ing
strength-en-ing stretch-ing sud-denly sug-gest sup-port sup-ports tech-nique train-ing usu-ally
veg-eta-bles ver-sion vita-mins walk-ing watch-ing which-ever with-out work-out work-outs your-self
`.trim().split(/\s+/);
