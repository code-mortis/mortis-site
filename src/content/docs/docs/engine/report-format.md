---
title: Report format
description: The fields of the JSON that mortis prints and that the Python library returns.
---

Every result has a `schema_version`. Check it before you read the other fields.

```sh
mortis review --base main --format json > review.json
```

## Review report

`mortis.review/v1`, from `mortis review` and `review_local`.

```json title="Example, shortened"
{
  "schema_version": "mortis.review/v1",
  "run_id": "e4a0ac9a19d64032be2b9256b442a5b6",
  "status": "completed",
  "mode": "commits",
  "base_sha": "c972a96a1f77e73271f0ab5588360485926d86d3",
  "head_sha": "a7ebe715fd11ffd2c1fe5602513732d4214ea1b2",
  "findings": [
    {
      "id": "finding-59d69c1ea688d90a3a8968452f9c41b4",
      "status": "open",
      "severity": "high",
      "category": "bug",
      "path": "src/billing/reminders.py",
      "start_line": 6,
      "end_line": 6,
      "content": "Invoices due on the last day of the period are skipped.",
      "trigger": "An invoice has a due date equal to period_end.",
      "consequence": "The customer does not receive a reminder.",
      "suggestion_code": "    return [item for item in invoices if item.due <= period_end]"
    }
  ],
  "coverage": {
    "selected": [{ "path": "src/billing/reminders.py" }],
    "completed": [{ "path": "src/billing/reminders.py" }],
    "failed": [],
    "reused": [],
    "waived": []
  },
  "errors": [],
  "stage_errors": [],
  "usage": { "total_tokens": 6120, "budget_exceeded": false }
}
```

| Field | What it contains |
| --- | --- |
| `run_id` | The ID of the run. |
| `status` | `completed`, `partial`, `failed`, or `skipped`. |
| `mode` | `worktree`, `staged`, `commits`, or `all`. |
| `base_sha`, `merge_base`, `head_sha` | The commits that were compared. |
| `settings_sha` | The commit that `mortis.toml` came from. |
| `provider`, `model` | The model that did the review. |
| `findings` | The confirmed [findings](#finding). |
| `history` | Earlier findings of the same scope, with their status. |
| `open_findings` | Every open finding as `{"id", "severity"}`: the open findings of this run, then earlier findings that are still open. |
| `earlier_open_findings` | The saved finding of each earlier open finding, with `source_sha`, the commit where it was seen. |
| `fully_covered` | `true` when every selected file was reviewed or reused, and no file, step, or caller review failed. |
| `verified_fixes` | Earlier findings that this run resolved after a verified fix, as `{"id", "source_sha"}`. |
| `coverage` | The [files](#coverage) that were reviewed. |
| `excluded_files` | The files that were left out, each with a `reason`. |
| `errors` | The files that failed, each with a `path` and a `message`. |
| `stage_errors` | The steps that failed after analysis, such as the summary. If the step is `deduplication`, duplicate findings can remain in its `path`. |
| `warnings` | Other messages. |
| `candidates` | Every possible finding, with the reason it was confirmed or rejected. If it was merged into another finding, `duplicate_of` has the ID of that finding. |
| `summary` | The [summary](#summary) of the change. |
| `settings` | The settings of the run. |
| `usage` | The [tokens](#token-usage) that were used. |
| `elapsed_seconds` | How long the review took. |

Some fields appear only when you use a feature:

| Field | When |
| --- | --- |
| `comparison` | `incremental` or `skip_unchanged` is on. It contains the `strategy`, the `reason`, and the `baseline_run_id`. |
| `affected_callers` | You [deleted or renamed a file](/docs/engine/reviews/#review-callers-of-deleted-or-renamed-files). It contains `triggers`, `sites`, and `limits_reached`. |
| `second_pass` | `second_pass` is on, as it is by default. It contains `status`, `units`, and `added_candidates`. `selection` is `parallel` or `candidates`, and is absent for `true`. A unit has `first_look_error` if only the second read succeeded. |
| `context_package_omissions` | Some requests ran without the [related files](/docs/engine/configuration/#tune-the-review). Each item has the `reason` and the `unit_keys`. |
| `code_graph` | `graph` is on. It contains the `status` and, if it failed, the `reason`. |
| `verification` | `auto_resolve` is on. It contains the [verification](#verification) of earlier findings. |
| `fix_prompts` | `ai_fix_prompts_enabled` is on. It contains text for a coding agent. |

### Finding

| Field | What it contains |
| --- | --- |
| `id` | The ID of the finding. |
| `status` | `open`, `dismissed`, or `resolved`. |
| `severity` | `critical`, `high`, `medium`, or `low`. |
| `category` | The type of problem, such as `bug`. |
| `path`, `start_line`, `end_line` | Where the problem is. |
| `content` | What the problem is. |
| `trigger` | What makes the problem occur. |
| `consequence` | What goes wrong. |
| `existing_code` | The current lines. |
| `suggestion_code` | The replacement lines, or an empty text. |
| `evidence` | The source lines that prove the problem. Each one has a `path`, `start_line`, `end_line`, and `quote`. |
| `assessment` | Why Mortis confirmed the problem. |
| `triage` | Your decision, if you made one. |

### Coverage

Each field is a list of files. Each file has a `path`.

| Field | Files that |
| --- | --- |
| `selected` | Mortis selected for review. |
| `completed` | Mortis reviewed in this run. |
| `reused` | Mortis reviewed in an earlier run and did not need to review again. |
| `failed` | Mortis could not review. |
| `waived` | Mortis did not review because there were too many files. |

### Token usage

| Field | What it contains |
| --- | --- |
| `total_tokens` | The tokens used, or `null` if the provider did not report them. |
| `reserved_tokens` | The tokens counted against the budget. |
| `budget_exceeded` | `true` if a budget stopped some work. |
| `requests` | Each request, with its `stage`, `status`, and `usage`. `queued_at`, `started_at`, and `finished_at` are Unix times in seconds. |

## Scan report

`mortis.security/v1`, from `mortis scan` and `run(kind="scan")`.

| Field | What it contains |
| --- | --- |
| `run_id` | The ID of the run. |
| `status` | `completed`, `partial`, or `failed`. |
| `grade` | `A`, `B`, `C`, `D`, or `F`. It is `null` unless the status is `completed`. |
| `commit`, `ref` | What was scanned. |
| `findings` | The [findings](#scan-finding). |
| `problems` | Why the scan is not complete. |
| `problem_details` | One `{"code", "message"}` item for each entry in `problems`, in the same order. For example, `code` is `snapshot`, `scanner` or `grade_unknown`. |
| `invalid_history` | Earlier findings that failed their checks, as `{"id", "reason", "record"}`. The scan does not use them and is partial. |
| `coverage` | `selected_files` and `completed_files`, the number of files for the model. `inventory` and `excluded` list all the files. |
| `stages` | The status of each step: `snapshot`, `trivy`, `analysis`, `assessment`, `verification`, and `report`. |
| `candidates` | Every possible finding from the model, with the reason it was confirmed or rejected. |
| `verifications` | If the earlier findings are fixed. |
| `scanner` | The versions of Trivy and its database. |
| `provider`, `model`, `usage`, `elapsed_seconds` | The same as in a review. |

### Scan finding

| Field | What it contains |
| --- | --- |
| `id` | The ID of the finding. |
| `kind` | `code`, `dependency`, `infrastructure`, or `secret`. |
| `state` | `open`, `resolved`, `false_positive`, or `accepted_risk`. |
| `outcome` | What this scan saw: `present`, `fixed`, or `not_observed`. |
| `severity` | `critical`, `high`, `medium`, `low`, or `unknown`. |
| `title`, `explanation` | What the problem is. |
| `path` | Where the problem is. |
| `remediation` | How to fix it. |
| `verification` | How to check the fix. |
| `sources` | Who found it: `trivy`, `mortis`, or both. |

Each kind has more fields:

| `kind` | Fields |
| --- | --- |
| `code` | `category`, `trigger`, `impact`, `evidence`, `assessment` |
| `dependency` | `rule_id`, `package`, `installed_version`, `fixed_version`, `references` |
| `infrastructure` | `rule_id`, `resource`, `start_line`, `end_line`, `references` |
| `secret` | `rule_id`, `start_line`, `end_line` |

## Preview

`mortis.review-preview/v1`, from `mortis review --preview` and `preview_local`.

| Field | What it contains |
| --- | --- |
| `selected_files` | The files to review, each with a `path`, a `status`, and its size. |
| `excluded_files` | The files to leave out, each with a [`reason`](/docs/engine/reviews/#which-files-are-reviewed). |
| `units` | The parts of each file. |
| `batches` | How the parts are grouped into requests. |
| `totals` | The number of files, parts, batches, and bytes. |
| `limit_reason` | Why the review would not start, or `null`. |
| `errors` | The files that Mortis cannot read. |
| `warnings` | Other messages. |
| `affected_callers` | Files that use a deleted or renamed file. Only if there are any. |

## Verification

`mortis.verification/v1`, from `mortis verify` and `run(kind="verify")`. `status` is `completed` or `partial`. Each item in `verifications` has these fields:

| Field | What it contains |
| --- | --- |
| `finding_id` | The finding. |
| `verdict` | `fixed`, `still_present`, or `uncertain`. |
| `result` | The explanation and the evidence, or `null` if the check failed. |
| `error` | Why the check failed. |

## Summary

`mortis.summary/v1`, from `mortis summary` and `run(kind="summary")`. The text is in `result`:

| Field | What it contains |
| --- | --- |
| `narrative` | The summary of the change. |
| `groups` | Related changes, each with a `title`, a `description`, and `paths`. |
| `diagram` | `nodes` and `edges`, if `summary_diagram_enabled` is on. |

## Other results

| `schema_version` | From | Main fields |
| --- | --- | --- |
| `mortis.ask/v1` | `mortis ask` | `status`, `result.answer`, `result.citations` |
| `mortis.describe/v1` | `mortis describe` | `status`, `result.title`, `result.narrative`, `result.groups` |
| `mortis.background/v1` | `mortis background` | `status`, `background` |
| `mortis.findings/v1` | `mortis findings` | `findings`, `counts`, `history`. Each finding adds its `version` and `decision`. |
| `mortis.triage/v1` | `mortis triage` | `finding`, `state`, `previous`, `version`, `reason` |
| `mortis.assessments/v1` | `mortis assessments` | `candidates`, each with a `candidate_id`, `status`, `retry_eligible`, and `blocked_reason` |
| `mortis.assessment/v1` | `mortis assess` | `status`, `result.verdict`, `finding`, `error` |

For `ask` and `describe`, `status` is `completed` or `insufficient_context`. If `limited_context` is `true`, part of the diff was too large to read.
