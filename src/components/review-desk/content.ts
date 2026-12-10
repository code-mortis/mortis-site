export const captures = {
  overview: ['Repository overview', 'See recent reviews and security results together before choosing a run to investigate.', 1280, 963],
  activity: ['Activity calendar', 'Select a day in the App to see which reviews and scans ran. Here the team ran five reviews and two security scans.', 916, 518],
  review: ['Pull request findings', 'Open PR #42 to see which findings are still open and the file and line each one affects.', 1280, 645],
  'review-finding': ['Review evidence', 'The evidence drawer shows the exclusive date comparison, the missed reminder and a suggested replacement.', 671, 680],
  'pull-overview': ['Pull request overview', 'Read the saved PR description, then use the change diagram and grouped files to decide which diff to read first.', 1280, 1133],
  scans: ['Scan history', 'Compare saved grades and revisions. A partial scan remains visible alongside completed scans.', 1280, 760],
  'scan-report': ['Scan report', 'Read the coverage for commit fc902bd before interpreting its grade or opening one of its three findings.', 1280, 784],
  'scan-finding': ['Security evidence', 'Open the response-caching finding to inspect the saved lines, remediation and verification guidance.', 671, 1080],
  // Light-theme versions of three views (same layout, the App's "Code Mortis" light palette) for the white tour cards.
  'activity-light': ['Activity calendar', 'Select a day in the App to see which reviews and scans ran. Here the team ran five reviews and two security scans.', 916, 518],
  'pull-overview-light': ['Pull request overview', 'Read the saved PR description, then use the change diagram and grouped files to decide which diff to read first.', 1280, 1133],
  'overview-light': ['Repository overview', 'See recent reviews and security results together before choosing a run to investigate.', 1280, 963],
  'scan-report-light': ['Scan report', 'Read the coverage for commit fc902bd before interpreting its grade or opening one of its four findings.', 1280, 867],
  graph: ['Code graph', 'Follow indexed imports around reminders.py at commit fc902bd to see which files depend on one another.', 1280, 720],
} as const;
export type Capture = keyof typeof captures;
// Vector illustrations of the App drawn for the homepage (fictional data, not screenshots).
const urls = import.meta.glob<string>('../../../assets/landing/code-mortis-*.svg', { eager: true, query: '?url', import: 'default' });
export const captureUrl = (key: Capture) => urls[`../../../assets/landing/code-mortis-${key}.svg`];

export const setups = [
  { key: 'engine', label: 'Engine', title: 'In your terminal', body: 'Find bugs before you push.', href: '/docs/engine/cli/', link: 'Get the Engine' },
  { key: 'action', label: 'Action', title: 'In your pull request', body: 'Get findings on the line.', href: '/docs/action/setup/', link: 'Get the Action' },
  { key: 'app', label: 'App', title: 'On your server', body: 'Share one record with the team.', href: '/docs/app/deployment/', link: 'Get the App' },
] as const;
