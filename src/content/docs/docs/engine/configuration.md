---
title: Repository configuration
description: Commit a mortis.toml file to set the rules, limits, and files for reviews and scans.
---

## Configure the repository

Add a file named `mortis.toml` to the root of your repository and commit it. All settings are optional.

```toml title="mortis.toml"
[review]
effort = "medium"
review_sensitivity = "balanced"
exclusions = "examples/**, docs/archive/**"
max_files = 40

[[review.rules.rules]]
path = "src/billing/**"
rule = "Store and calculate money with Decimal. Report any float used for an amount."
merge_system_rule = true

[scan]
effort = "high"
```

**Mortis reads the committed file, not your local copy.** This is a security measure: a branch cannot change the rules of its own review.

| When you run | Mortis reads `mortis.toml` from |
| --- | --- |
| `mortis review` or `mortis review --staged` | Your last commit |
| `mortis review --base main` | `main` |
| `mortis review --all` | The commit you review |
| `mortis scan` | The commit you scan |

To see the settings that Mortis uses:

```sh
mortis config show --base main
```

A flag changes a setting for one run. For example, `--effort high` replaces `effort`.

## Tune the review

| Setting | Default | What it does |
| --- | --- | --- |
| `effort` | `"medium"` | How much the model reasons: `"low"`, `"medium"`, or `"high"`. |
| `review_sensitivity` | `"balanced"` | `"low_noise"` reports fewer findings. `"broad"` reports more. |
| `second_pass` | `"parallel"` | `"parallel"` reads every file twice at the same time. `"candidates"` reads again, after the first read, only the files with a possible finding. `true` reads every file again after the first read. `false` reads each file once. |
| `context_package` | `true` | Adds related files to each request: package manifests, relative imports, and test support files. |
| `auto_resolve` | `false` | Closes earlier findings when a later review confirms the fix. |
| `model` | — | Uses a different model from the connection. |
| `language` | `"English"` | The language of the findings. |
| `background` | — | A description of your project, for the model. |
| `summary_diagram_enabled` | `false` | Adds a diagram to the summary. |
| `ai_fix_prompts_enabled` | `false` | Adds a prompt that you can give to a coding agent. |

With `"low_noise"`, each finding gets a second check. This uses more tokens. Mortis also leaves out low-severity issues such as style.

The second read uses more tokens. With `incremental` or `skip_unchanged`, it is off unless you set `second_pass`.

The related files add up to 24 KiB to each request. The model can cite them, but it cannot report findings in them.

### Describe your project

Mortis can write a first description:

```sh
mortis background
```

Read the text, correct it, and save it in `background`:

```toml
[review]
background = """
Ledger sends invoices and payment reminders.
All amounts use Decimal. All dates are in UTC.
"""
```

## Add rules

A rule is an instruction for the files that match a path.

```toml
[[review.rules.rules]]
path = "**/*.py"
rule = "Check that exceptions preserve committed data."
merge_system_rule = true
```

| Field | What it does |
| --- | --- |
| `path` | The files. Use a path or a glob pattern. |
| `rule` | The instruction, or the path of a committed `.md` or `.txt` file. |
| `merge_system_rule` | `true` adds your rule to the built-in rule. `false` replaces the built-in rule. |

Write one requirement that a reviewer can check in the code.

**Each file uses only the first rule that matches it.** Put rules for specific paths before rules for `**/*`.

## Choose the files

```toml
[review]
exclusions = """
tests/**
**/test_*.py
**/*.test.ts
"""
```

Separate the patterns with commas or new lines. A pattern cannot start with `!`. Mortis does not read excluded files for any reason, so an excluded test cannot support a finding.

To review a file type that Mortis does not know, include it:

```toml
[review.rules]
include = ["**/*.mycode"]
exclude = ["src/legacy/**"]
```

Some files are [always excluded](/docs/engine/reviews/#which-files-are-reviewed).

## Review only what is new

| Setting | Default | What it does |
| --- | --- | --- |
| `incremental` | `false` | Reviews only the files that changed since the last complete review of the branch. |
| `skip_unchanged` | `false` | Skips the review if the files are identical. |

These settings apply to reviews with `--base`. See [Review subsequent commits](/docs/engine/reviews/#review-subsequent-commits).

## Set limits

There are no token, time, or file limits by default. The concurrency and the length of each answer are limited.

| Setting | Values | What it limits |
| --- | --- | --- |
| `max_files` | 1 or more | The number of files. A larger review is skipped. |
| `concurrency` | 1–8, default 2 | Requests at the same time. |
| `timeout_seconds` | 60–3,600 | The total time. |
| `max_output_tokens` | 0–1,000,000, default 16,384 | The length of one answer, with its reasoning. |
| `token_budget` | 1,000–5,000,000 | The tokens for analysis. |
| `assessment_token_budget` | 1,000–5,000,000 | The tokens to check possible findings. |
| `verification_token_budget` | 1,000–5,000,000 | The tokens to check fixes. |
| `summary_token_budget` | 1,000–5,000,000 | The tokens for the summary. |
| `summary_timeout_seconds` | 60–3,600 | The time for the summary. |

Use `0` for no limit. Each stage has its own budget.

For `max_output_tokens`, `0` lets the provider decide. If you also set a token budget, set a positive `max_output_tokens`. Otherwise, one request can reserve the full budget and the others must wait.

### Limit the code graph

```toml
[review.code_graph_limits]
max_files = 2000
max_file_bytes = 1048576
max_source_bytes = 16777216
```

| Setting | Default | Maximum |
| --- | --- | --- |
| `max_files` | 1,000 | 5,000 |
| `max_file_bytes` | 1 MiB | 4 MiB |
| `max_source_bytes` | 8 MiB | 32 MiB |

## Configure scans

The `[scan]` table accepts these settings:

| Setting | Default |
| --- | --- |
| `effort` | `"high"` |
| `concurrency` | 4 |
| `timeout_seconds` | No limit. Set a value from 1 to 3,600. |
| `token_budget`, `assessment_token_budget`, `verification_token_budget` | No limit |
| `model`, `language`, `exclusions`, `max_output_tokens` | The value from `[review]` |

A scan budget covers all the stages of the scan.
