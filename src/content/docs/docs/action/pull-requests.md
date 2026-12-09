---
title: PR commands and incremental reviews
description: Ask about a diff in GitHub, review a new head, and reuse coverage as commits arrive.
---

## Review and discuss a pull request

Mortis updates a summary comment with coverage and confirmed findings. It posts inline findings when GitHub can anchor them to added lines. When the Engine can verify an exact replacement, the inline comment may include a GitHub suggestion.

Mortis submits inline findings as GitHub reviews with up to 25 comments each. It leaves verified threads that have replies open. The summary lists findings without a thread first and links overflow to the Actions run. If the overflow exceeds the job summary limit, the run keeps a sanitized Markdown index for seven days.

People with repository write access can post these commands as new comments on an open, non-draft PR, including fork PRs. The comment must contain only the command, or `/mortis ask` followed by a question.

| Comment | What Mortis does |
| --- | --- |
| `/mortis review` | Reviews the current PR head. |
| `/mortis review --full` | Reviews all eligible changes within the configured limits, without incremental or identical-tree reuse. |
| `/mortis preview` | Shows the selected files, exclusions, planned batches and limits. It makes no provider call. |
| `/mortis ask Why does this change the default?` | Answers from the current diff and links to supporting lines. |
| `/mortis describe` | Updates the PR title and Mortis summary block while preserving the rest of the description. |

Action v0.2.3 supports these options for PR workflows.

- A maintainer can request a review of a ready Dependabot PR with `/mortis review` or `/mortis review --full`.
- To ask about a thread, post `/mortis ask` with your question and the review comment permalink on its own final line in **Conversation**. Mortis uses available replies from the thread. A question can have up to 8,000 characters.
- Set `auto-describe: "true"` to copy the review overview into the Mortis block of the PR description when a PR is opened or marked ready for review. It reuses the review result and makes no extra provider calls.
- Set `check-linked-issues: "true"` and grant `issues: read` to assess requirements from linked issues with your provider. Link each issue in the PR description with a closing reference such as `Closes #123`. Mortis reads up to three linked issues in the same repository and assesses up to six requirements. Put separate requirements in a task list or bullets under an **Acceptance criteria** heading. The results are advisory and show **Unverified** or **Unavailable** when Mortis cannot assess a requirement.
- Set `inline-min-severity` to `medium`, `high` or `critical` to send lower-severity findings to the summary. The default is `low`. Since v0.2.10, reviews report more low-severity findings, so `medium` keeps inline comments on larger problems.
- Set `publish-check: "true"` for an advisory **Mortis Review (advisory)** check, or set `fail-on-severity` to `low`, `medium`, `high` or `critical` to enforce a threshold on the PR head. The default is `none`. Since v0.2.10, `low` also blocks a PR on style and documentation findings. For direct merges, select the check matching the branch and threshold, such as **Mortis Review (high) / main**. Keep the check advisory on branches using a merge queue.
- With an enforced threshold, a partial review, an `unevaluated` policy, or a check that GitHub cannot publish fails the job. Mortis cancels a superseded check on its original commit. When a run fails without a published check, Mortis keeps one notice on the PR and clears it after recovery.

## Enable incremental PR reviews

Set these options in the target branch's `mortis.toml`.

```toml
[review]
incremental = true
skip_unchanged = true
```

Generate a key with `openssl rand -base64 32` and save it as the `MORTIS_STATE_KEY` repository secret. The [review workflow](/docs/action/setup/#set-up-pull-request-reviews) passes the key, grants `actions: read` to restore previous artifacts, and queues reviews per PR. Keep the key stable between runs.

The first review and the first review after an Engine upgrade cover the full PR. Subsequent reviews can reuse coverage for unchanged files from the last compatible, fully covered review. Since v0.2.1, deleting or renaming an eligible file triggers a full review so Mortis can check surviving callers. The optional `skip_unchanged` setting skips review analysis when a compatible run already covered an identical head tree. Mortis stores finalized history as an encrypted artifact per PR for your repository's artifact retention period. Missing, expired, or incompatible history triggers a full review.

Action v0.2.2 also rechecks previously reviewed Python importers when a module-level function changes its required parameters or starts or stops accepting `*args` or `**kwargs`. Fully reverting a reviewed file change triggers a fresh review of the remaining PR diff when Mortis would otherwise reuse coverage. [Engine 0.1.7 incremental review behavior](/docs/engine/reviews/#review-subsequent-commits)

If the latest retained history is unreadable, v0.2.3 preserves it for retry. Mortis reviews the diff and reports `unevaluated` for an enforced severity policy until it can evaluate earlier findings.

Action v0.2.4 also rechecks previously reviewed Python importers when a module-level function is removed, switches between sync and async, or changes how existing calls bind arguments. Adding a compatible optional parameter still allows Mortis to reuse importer coverage. When a file is deleted or renamed, Mortis can also find callers through package-relative and multiline Python imports, calls through aliases, and shell paths with escaped spaces. [Engine caller discovery](/docs/engine/reviews/#review-callers-of-deleted-or-renamed-files)

When you upgrade the action, keep the same `MORTIS_STATE_KEY` and workflow permissions. Each release since v0.2.4 installs a new Engine version, which is part of the reuse check. The first incremental review after such an upgrade checks the full PR diff and carries forward open findings from the saved history. Since v0.2.6, names with a `.pem`, `.key`, `.p12` or `.pfx` part, such as `server.key.bak`, stay excluded, but program source such as `src/api.key.ts` is reviewed.

The job summary and PR comment list reviewed and reused files. The PR comment keeps earlier open findings from the saved history. With `auto_resolve = true` under `[review]`, Mortis can resolve a matching inline thread for a finding from the saved history after the Engine verifies the fix at the current PR head. This needs incremental reviews and a readable saved history.
