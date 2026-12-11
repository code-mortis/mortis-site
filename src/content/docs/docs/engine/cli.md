---
title: Get started
description: Install the mortis command, preview a review, connect a model, and run your first review.
---

## Before you start

You need:

- macOS or Linux.
- Git.
- Python 3.13, 3.14, or 3.15. [uv](https://docs.astral.sh/uv/) can install it for you.
- An API key from an [AI provider](/docs/engine/providers/). A preview does not need one.

## Install and preview

Install the `mortis` command:

```sh
uv tool install mortis-engine
mortis --version
```

Go to a Git repository that has at least one commit. Change a file, then preview the review:

```sh
mortis review --preview
```

The preview lists the files that a review would read. It sends nothing and needs no API key.

```text title="Output"
Review scope preview (worktree)  c972a96a1f77..a7bedd7da8ea
Selected: 2 files. Excluded: 1. Units: 2. Planned batches: 1.
Assigned source: 414 bytes. Diff: 718 bytes. Assigned unit JSON: 2289 bytes.
Selected: src/billing/reminders.py (1 units; 337 source bytes, 466 diff bytes)
Selected: tests/test_reminders.py (1 units; 77 source bytes, 252 diff bytes)
Excluded: uv.lock (mandatory_exclusion)
Batch 1: 2 units; src/billing/reminders.py, tests/test_reminders.py
```

## Connect a provider

```sh
mortis connect work
```

Select a provider and a model, then paste your API key. Mortis sends two small test requests. If they succeed, it saves the connection as `work` and keeps the key in the credential vault of your system.

For CI, a custom endpoint, or Amazon Bedrock, see [Connect a provider](/docs/engine/providers/).

## Run your first review

```sh
mortis review --progress
```

```text title="Output"
Review completed  c972a96a1f77..a7bedd7da8ea
Coverage: 2 reviewed, 0 reused, of 2 files. Excluded: 1. Findings: 1. Tokens: 6120.
Run: c679226ef59540c0ba95ac19c2e43572

[high] src/billing/reminders.py:6-6
  | Invoices due on the last day of the period are skipped.
Trigger: An invoice has a due date equal to period_end.
Consequence: The customer does not receive a reminder.
  src/billing/reminders.py:6-6      return [item for item in invoices if item.due < period_end]

  | This change excludes invoices due on the last day of the period.
```

Keep the run ID. You can use it later to [export the report or check a fix](/docs/engine/saved-runs/).

Next, learn how to [review a branch](/docs/engine/reviews/) or [set rules for your repository](/docs/engine/configuration/).

## Use with coding agents

Mortis includes a skill that teaches your coding agent to run reviews and scans. Install it once:

```sh
mortis agent install
```

The command installs the skill in `~/.agents/skills/`. It also adds the skill to Claude Code, Codex, Cursor, and OpenCode if it finds them. Then start a new agent session in your repository and ask:

```text
Preview my staged changes with Mortis and explain which files are excluded.
```

To let an agent read findings from a shared server, [connect the App through MCP](/docs/app/mcp-and-api/#connect-your-coding-agent).

## Upgrade

```sh
uv tool upgrade mortis-engine
mortis agent install
```

The second command updates the skill. If you installed the skill by hand, use `mortis agent install --force`.
