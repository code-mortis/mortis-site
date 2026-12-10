// Each cell pairs a documented workflow with a source that covers that specific claim.
function fact(text: string, label: string, href: string) {
  return { text, label, href };
}

const mortis = {
  preview: fact('Preview the files, then review them.', 'Engine preview', '/docs/engine/python/#preview-a-review'),
  revisions: fact('Review staged changes or two Git refs.', 'Engine scopes', '/docs/engine/python/#preview-a-review'),
  models: fact('Use the provider you configure.', 'Model connections', '/docs/app/deployment/#connect-github-and-an-ai-provider'),
  hosting: fact('Run a CLI, an Action or your own App.', 'Setup guides', '/docs/'),
  coverage: fact('Read what the review covered.', 'Review results', '/docs/engine/python/#interpret-the-result'),
  graph: fact('Follow imports at one commit.', 'App code graph', '/docs/app/code-graph/#explore-a-code-graph'),
  rules: fact('Set rules for one path or the full repository.', 'App rules', '/docs/app/reviews/#review-a-pull-request'),
  pull: fact('A summary and findings on the line.', 'Action output', '/docs/action/pull-requests/#review-and-discuss-a-pull-request'),
  edits: fact('Get validated fixes as suggested changes.', 'Action output', '/docs/action/pull-requests/#review-and-discuss-a-pull-request'),
  ask: fact('Ask about the diff with /mortis ask.', 'Action commands', '/docs/action/pull-requests/#review-and-discuss-a-pull-request'),
  verify: fact('Check a finding on a later commit.', 'Saved runs', '/docs/engine/saved-runs/#revisit-a-saved-run'),
  agent: fact('Read saved findings over MCP.', 'App permissions', '/docs/app/mcp-and-api/#connect-scripts-and-agents'),
  indexedAgent: fact('Read indexed code over MCP.', 'App permissions', '/docs/app/mcp-and-api/#connect-scripts-and-agents'),
  scan: fact('Scan one commit, with Trivy checks.', 'App scans', '/docs/app/security/#scan-a-repository'),
  export: fact('Export Markdown or versioned JSON.', 'Saved reports', '/docs/engine/saved-runs/#revisit-a-saved-run'),
};

type Fact = ReturnType<typeof fact>;
interface Comparison {
  id: string;
  name: string;
  short: string;
  focus: string;
  rows: [string, Fact, Fact][];
}

export const comparisons: Comparison[] = [
  {
    id: 'coderabbit', name: 'CodeRabbit', short: 'CodeRabbit',
    focus: 'Both tools review code before a push and work with coding agents.',
    rows: [
      ['Before a push', mortis.preview, fact('Review staged and unstaged changes.', 'CodeRabbit CLI', 'https://www.coderabbit.ai/cli')],
      ['In the pull request', mortis.pull, fact('Review feedback and pre-merge checks.', 'CodeRabbit Review', 'https://www.coderabbit.ai/review')],
      ['Repository security', mortis.scan, fact('Scan a PR or the full repository.', 'CodeRabbit Security', 'https://www.coderabbit.ai/secure')],
      ['Agent handoff', mortis.agent, fact('Use MCP tools and a local CLI.', 'CodeRabbit review skill', 'https://github.com/coderabbitai/skills/blob/main/skills/code-review/SKILL.md')],
    ],
  },
  {
    id: 'qodo', name: 'Qodo', short: 'Qodo',
    focus: 'Qodo can follow a contract across repositories. Mortis maps one repository at one commit.',
    rows: [
      ['Before a pull request', mortis.revisions, fact('Let your agent request a local review.', 'Qodo Agentic Toolbox', 'https://www.qodo.ai/blog/introducing-qodos-agentic-toolbox/')],
      ['Dependency context', mortis.graph, fact('Follow a contract across repositories (beta).', 'Cross-repository review', 'https://docs.qodo.ai/governance/cross-repo-code-review')],
      ['Repository rules', mortis.rules, fact('Read your guidance from REVIEW.md.', 'Qodo REVIEW.md settings', 'https://docs.qodo.ai/governance/use-review-md')],
      ['Agent handoff', mortis.agent, fact('Bring PR issues into a coding session.', 'Agentic Toolbox workflow', 'https://www.qodo.ai/blog/introducing-qodos-agentic-toolbox/')],
    ],
  },
  {
    id: 'kodus', name: 'Kodus', short: 'Kodus',
    focus: 'Both tools support self-hosting and your own model key.',
    rows: [
      ['Deployment', mortis.hosting, fact('Use Kodus Cloud or host it yourself.', 'Kodus deployment and integrations', 'https://github.com/kodustech/kodus-ai')],
      ['Before a push', mortis.preview, fact('Review your staged changes.', 'Kodus CLI options', 'https://github.com/kodustech/cli')],
      ['Team rules', mortis.rules, fact('Share rules across an organization.', 'Kody Rules', 'https://github.com/kodustech/kodus-ai#readme')],
      ['After the PR closes', mortis.verify, fact('Keep open suggestions as issues.', 'Kody Issues', 'https://github.com/kodustech/kodus-ai#readme')],
    ],
  },
  {
    id: 'greptile', name: 'Greptile', short: 'Greptile',
    focus: 'Both tools use repository context and offer MCP.',
    rows: [
      ['Deployment', mortis.hosting, fact('Use Greptile Cloud or host it yourself.', 'Greptile deployment options', 'https://www.greptile.com/docs/introduction')],
      ['Before a push', mortis.preview, fact('Review a local branch in the terminal.', 'Greptile CLI', 'https://www.greptile.com/cli')],
      ['Dependency context', mortis.graph, fact('Follow dependencies beyond the diff.', 'How Greptile reviews code', 'https://www.greptile.com/docs/introduction')],
      ['Inside the editor', mortis.indexedAgent, fact('Read PR comments and team standards.', 'Greptile MCP tools', 'https://www.greptile.com/docs/mcp/overview')],
    ],
  },
  {
    id: 'pr-agent', name: 'PR-Agent', short: 'PR-Agent',
    focus: 'PR-Agent is a community project, first developed by Qodo.',
    rows: [
      ['Deployment', mortis.hosting, fact('Run a CLI, an Action or a webhook.', 'PR-Agent project and history', 'https://github.com/The-PR-Agent/pr-agent')],
      ['Large diffs', mortis.coverage, fact('Fit the patches to the token budget.', 'PR-Agent patch compression', 'https://docs.pr-agent.ai/core-abilities/compression_strategy/')],
      ['Questions on the PR', mortis.ask, fact('Ask about the PR or one line with /ask.', 'PR-Agent commands', 'https://docs.pr-agent.ai/commands/')],
      ['Suggested edits', mortis.edits, fact('Get committable fixes with /review.', 'Review and improvement commands', 'https://docs.pr-agent.ai/commands/')],
    ],
  },
  {
    id: 'ocr', name: 'Alibaba Open Code Review', short: 'Alibaba OCR',
    focus: 'OCR exports SARIF. Mortis can check a finding on a later commit.',
    rows: [
      ['Local scope', mortis.revisions, fact('Review local changes, a commit or a branch.', 'OCR review modes', 'https://github.com/alibaba/open-code-review#readme')],
      ['Model execution', mortis.models, fact('Use its provider or your agent’s model.', 'OCR execution modes', 'https://github.com/alibaba/open-code-review#readme')],
      ['Follow-up', mortis.verify, fact('Compare two saved sessions.', 'OCR session comparison', 'https://github.com/alibaba/open-code-review/blob/main/internal/session/compare.go')],
      ['Report formats', mortis.export, fact('Export SARIF for code scanning.', 'OCR SARIF exporter', 'https://github.com/alibaba/open-code-review/blob/main/cmd/opencodereview/sarif.go')],
    ],
  },
];
