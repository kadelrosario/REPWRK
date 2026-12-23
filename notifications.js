// Mockup notifications, newest first. Each needs its own `id`. `at` is the person's own
// local time, and one with a later time is not shown yet. `page` opens on a tap: a page
// of the app, or 'coaching' for that part of the homepage. `seen` ones start as opened.
const NOTIFICATIONS = [
  { id: 'breakfast-1223', at: '2026-12-23T08:00', icon: 'food', page: 'calories',
    title: 'What’s for breakfast?', text: 'Add your first meal of the day to the Calorie Tracker.' },
  { id: 'weigh-1223', at: '2026-12-23T07:00', icon: 'weight', page: 'weight',
    title: 'Time to weigh in', text: 'Record today’s weight to keep your progress going.' },
  { id: 'steps-1222', at: '2026-12-22T20:10', icon: 'steps', page: 'home',
    title: 'You passed 7,000 steps!', text: 'You walked 12,652 steps on Tuesday. Great work!' },
  { id: 'hydration-1222', at: '2026-12-22T09:30', icon: 'note', page: 'notes/hydration', seen: true,
    title: 'New Training Note', text: 'Hydration and Performance: Drink Your Way to Better Workouts' },
  { id: 'coaching-1221', at: '2026-12-21T10:00', icon: 'offer', page: 'coaching', seen: true,
    title: 'Save 20% on coaching', text: 'Get expert guidance and a workout plan made for you.' },
  { id: 'bmi-1219', at: '2026-12-19T18:30', icon: 'bmi', page: 'bmi', seen: true,
    title: 'Check your BMI', text: 'See how your latest weight changes your BMI.' },
];
