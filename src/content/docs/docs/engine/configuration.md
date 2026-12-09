---
title: Repository configuration
description: Set review and scan policy in mortis.toml and override limits for an individual run.
---

## Configure the repository

Commit a `mortis.toml` at the root of the repository to share defaults. A branch comparison reads settings from the base commit. Staged and working-tree reviews use settings committed at `HEAD`.

```toml
[review]
effort = "medium"
max_files = 40
concurrency = 2

[scan]
effort = "high"
concurrency = 4
```

Check the effective review settings for a branch comparison with `mortis config show --base main`. Override one run with flags such as `--effort high`, `--max-files 80`, or `--concurrency 4`. Concurrency accepts 1–8. See `mortis review --help` for timeout and token budgets, including per-response and assessment limits.

The `[scan]` table also accepts `model`, `language`, `exclusions`, `timeout_seconds`, `token_budget`, `max_output_tokens`, `assessment_token_budget`, and `verification_token_budget`. Without its own `max_output_tokens`, a scan uses the `[review]` value.

Set `review_sensitivity` under `[review]` to `low_noise`, `balanced` (the default), or `broad`. Since Engine 0.1.12, `low_noise` gives each confirmed candidate a second assessment that tries to refute it, and reports only the findings that survive. This uses more assessment requests, so raise a tight `assessment_token_budget`. Since Engine 0.1.17, reviews at every sensitivity also report [low-severity issues](/docs/engine/reviews/#run-a-review) in the changed code.

Eligible analysis, assessment, and AI fix checks start as slots open. Related candidates are assessed in order, and verification returns verdicts in report order. Requests release their execution slot while waiting to retry or for tokens to become available. Waiting still counts toward the run deadline. Mortis processes that share the same local state directory also share a limit of eight active model requests per connection, across repositories. This does not coordinate provider rate limits or other machines.

A discovery result that cannot be parsed gets one repair request when its token usage is known. With unknown usage, the batch fails without a retry. Since Engine 0.1.17, a result that cannot be parsed or fails validation also gets this repair after the model has used every source round.

`--max-output-tokens 0` lets the provider determine the output allowance when the total token budget is unlimited. OpenAI and Bedrock use their service defaults, and Anthropic Messages looks up the selected model's capacity. With a finite token budget, Mortis derives the cap from the remaining budget. Use a positive limit within the model's capacity to fit multiple requests in a finite budget, or when the provider rejects the derived cap or cannot report its capacity.

Since Engine 0.1.14, Anthropic and Bedrock Claude connections work with structured reviews, assessments, verification, and scans. Claude structured outputs do not accept limits such as `minimum`, `maximum`, and `maxItems`, so Mortis moves these limits into the field descriptions and still checks each response against the full schema. When Anthropic reports that a response schema is too large to compile, Mortis sends the request once more without the schema constraint, with the schema in the instructions. That rejection occurs before generation and uses no tokens. Since Engine 0.1.15, Mortis also accepts an unconstrained answer that has text before its JSON object, and still checks the object against the full schema. Unconstrained output can fail the schema check more often, mostly on small models. Known schema rejections fail with the error code `schema_too_large` or `schema_unsupported`. They are never retried, even when `retry_codes` includes 400.

To generate repository background, run `mortis background --ref HEAD` with your AI connection, read the proposal, and save the context you want under `[review].background`. Other `[review]` keys:

- `language`: the language of the model output (default `"English"`).
- `[[review.rules.rules]]`: path-specific rules, each with `path`, `rule`, and optional `merge_system_rule`.
- `exclusions`: extra path patterns to leave out, separated by commas or new lines (at most 4,000 characters). Patterns cannot start with `!`. To leave out test files, which reviews include since Engine 0.1.16, add patterns such as `tests/**, **/test_*.py, **/*.test.ts`. Excluded tests are also not read as supporting evidence.
- `summary_diagram_enabled`: add a structured diagram to the summary.
- `ai_fix_prompts_enabled`: include repair prompts for open findings.
- `auto_resolve`: later reviews of the same scope check earlier open findings against both revisions. A verified fix updates the current local status.
- `second_pass`: turn on the experimental [second pass](/docs/engine/reviews/#read-the-evidence) by default. Use `true` for every unit, or `"candidates"` for units whose first pass proposed a candidate.
- `model`: override the model of the selected connection.

[Repository settings and examples](https://github.com/code-mortis/mortis-engine/tree/v0.1.16#configure-a-branch-review)
