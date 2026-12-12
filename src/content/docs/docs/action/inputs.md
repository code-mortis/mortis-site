---
title: Inputs and outputs
description: Every input, output, secret, and permission of the Action.
---

## Inputs

Set these under `with`. All are optional.

### For every run

| Input | Default | What it does |
| --- | --- | --- |
| `command` | `review` | `review` or `scan`. |
| `provider` | `openai` | The [provider preset](/docs/engine/providers/#choose-a-provider). |
| `model` | — | The model. A `model` in `mortis.toml` replaces it. One of the two is required. |
| `protocol` | — | Replaces the protocol of the preset: `openai`, `openai-responses`, or `anthropic`. |
| `base-url` | — | Replaces the address of the preset. |
| `provider-options` | — | [Provider options](/docs/engine/providers/) as a JSON object, for example `'{"prompt_caching":false}'`. Do not put secrets in it. |

### For pull requests

| Input | Default | What it does |
| --- | --- | --- |
| `review-forks` | `"false"` | Reviews pull requests from forks automatically. |
| `auto-describe` | `"false"` | [Adds a summary](/docs/action/pull-requests/#write-descriptions-automatically) to the description. |
| `check-linked-issues` | `"false"` | [Checks linked issues](/docs/action/pull-requests/#check-linked-issues). Needs `issues: read`. |
| `inline-min-severity` | `low` | The [minimum severity](/docs/action/pull-requests/#get-fewer-comments) for inline comments: `low`, `medium`, `high`, or `critical`. |
| `publish-check` | `"false"` | [Publishes a check](/docs/action/merge-checks/). Needs `checks: write`. |
| `fail-on-severity` | `none` | [Blocks the merge](/docs/action/merge-checks/#block-a-merge): `none`, `low`, `medium`, `high`, or `critical`. Needs `checks: write`. |

### For branches and scans

| Input | Default | What it does |
| --- | --- | --- |
| `base`, `head` | — | The branches to compare. Both are required for a branch review. |
| `ref` | The commit of the run | The branch, tag, or commit to scan. |
| `retain-scan-findings` | `"false"` | [Keeps the list](/docs/action/ci/#scan-your-repository) of scan findings for seven days. |

## Secrets

Set these under `env`.

| Name | What it is |
| --- | --- |
| `MORTIS_API_KEY` | The key of your AI provider. Required, except for `/mortis preview`. |
| `MORTIS_STATE_KEY` | The key that encrypts the history of [incremental reviews](/docs/action/pull-requests/#enable-incremental-pr-reviews). |

## Permissions

| Permission | When you need it |
| --- | --- |
| `contents: read` | Always |
| `contents: write` | `auto_resolve` in `mortis.toml`. GitHub resolves threads only for a token with write access. |
| `pull-requests: write` | Pull request reviews |
| `actions: read` | Incremental reviews |
| `issues: read` | `check-linked-issues` |
| `checks: write` | `publish-check` and `fail-on-severity` |

## Runners

The Action needs Linux. Scans need X64 or ARM64.

## Outputs

Read these in a later step as `steps.mortis.outputs.NAME`.

| Output | What it contains |
| --- | --- |
| `status` | `completed`, `partial`, `failed`, or `skipped`. |
| `run-id` | The ID of the run in Mortis Engine. |
| `report-json`, `report-markdown` | The paths of the [reports](/docs/action/ci/#keep-the-reports) on the runner. |
| `policy-result` | The result of the [merge check](/docs/action/merge-checks/): `advisory`, `passed`, `blocked`, or `unevaluated`. |

For pull requests, these outputs count the findings:

| Output | Findings that |
| --- | --- |
| `inline-posted` | Have a new inline comment. |
| `inline-existing` | Already had an inline comment. |
| `inline-routed` | Are only in the summary, because of `inline-min-severity`. |
| `summary-only` | Are only in the summary, because they are not on an added line. |
| `inline-failed` | GitHub could not post inline. |
