export const docSections = [
  { id: 'engine', label: 'Engine', topics: ['cli', 'providers', 'reviews', 'scans', 'saved-runs', 'configuration', 'commands', 'python', 'python-api', 'report-format'] },
  { id: 'app', label: 'App', topics: ['deployment', 'reviews', 'custom-rules', 'security', 'chat', 'code-graph', 'workspace', 'mcp-and-api', 'team', 'settings', 'operations'] },
  { id: 'action', label: 'Action', topics: ['setup', 'pull-requests', 'merge-checks', 'ci', 'inputs', 'troubleshooting'] },
] as const;

export type ProductId = typeof docSections[number]['id'];
