// Screen 5 · Ways out: the copy for both lists. The page's lists are built from this file
// (vite.config.js writes them into index.html), so the words live only here and in page-spec.md.
// Row i of suggestions belongs to task i: three ways out of that task.
export const tasks = [
  'Quarterly report',
  'Reply to client email',
  'Prototype for testing',
  'Update the roadmap',
  'Expense report',
  'Self-assessment',
  'Fix the onboarding bug',
  'Prepare sprint demo',
  'Clean up the backlog',
  'Meeting notes',
];

export const suggestions = [
  ['Researching keyboards', 'One more video', 'Coffee number four'],
  ['Video gaming', 'Renaming files', 'Checking the build again'],
  ['Online shopping', 'Reading the whole thread', 'Desk plant care'],
  ['Reorganizing desktop icons', 'Watching Netflix', 'Snack run'],
  ['Scrolling the internet', 'Meeting about the meeting', 'Updating the status to busy'],
  ['Inbox zero, sort of', 'Sharpening pencils', 'Wikipedia rabbit hole'],
  ['Cleaning the keyboard', 'Planning the vacation', 'Changing the wallpaper'],
  ['Testing the new font', 'Watering the plant again', 'Reading the terms'],
  ['Checking the weather', 'Tidying the cables', 'Rewatching a trailer'],
  ['Comparing chairs', 'Water refill', 'One more coffee'],
];

// The big number in the center: every suggestion on the page.
export const count = suggestions.flat().length;
