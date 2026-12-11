---
title: Troubleshooting
description: Find out why a review did not start, did not finish, or did not post comments.
---

## The review does not start

| Cause | What to do |
| --- | --- |
| The repository is public, and GitHub blocks the event. | [Allow the event](/docs/action/setup/#public-repository-event-policy). |
| The workflow is not on the default branch. | Merge it first. |
| The pull request is a draft. | Mark it as ready for review. |
| It comes from a fork or Dependabot. | Comment `/mortis review`. |
| It comes from another bot. | Set [`include_bot_prs = true`](/docs/action/setup/#configure-the-reviews). |
| `mortis.toml` contains `automatic = false`. | Comment `/mortis review`. |

If the job runs but reviews nothing, the job summary shows the reason.

## A command does nothing

- The comment must contain only the command, for example `/mortis review`.
- You need write access to the repository.
- Post it in **Conversation**, not on a line of code.
- Post a new comment. Mortis ignores edited comments.

## The job fails

| Message | What to do |
| --- | --- |
| `Set MORTIS_API_KEY from your provider secret.` | Add the [secret](/docs/action/setup/#set-up-pull-request-reviews), and pass it under `env`. |
| `Set a model in mortis.toml or supply the model action input.` | Add the `MORTIS_MODEL` variable. |
| `Provider connection failed.` | Check the key, the model, and `provider`. |
| `Invalid repository configuration.` | Correct `mortis.toml` on the target branch. |
| `A review needs complete Git history and a common ancestor.` | Set `fetch-depth: 0` in the checkout step. |
| `Mortis Action requires a Linux runner.` | Use `runs-on: ubuntu-latest`. |

If the status is `partial`, the job summary lists what is missing. For a file, the last word is an [error code](/docs/engine/python-api/#provider-errors), such as `rate_limit` or `budget`.

## Findings do not appear on the code

Mortis can comment only on added lines. The other findings are in the summary comment. If [`inline-min-severity`](/docs/action/pull-requests/#get-fewer-comments) is set, less severe findings are also there.

## The history cannot be read

If the summary says `This review ran without saved history`, Mortis reviewed the full pull request. Check these two things:

- `MORTIS_STATE_KEY` is the same key as before.
- The job has the `actions: read` permission.

## A merge is blocked with no findings

The check is `unevaluated`, because the review is not complete. Correct the cause and run the job again. See [Block merges](/docs/action/merge-checks/#when-the-check-fails).

## Older releases

Use v0.2.9 or later.

| Release | Problem |
| --- | --- |
| v0.2.3 to v0.2.8 | The job fails with `Unrecognized function: 'cancelled'`. |
| <span id="scan-mode-in-v020"></span>v0.2.0 | Scans fail, because it installs Trivy 0.76.0 and the Engine needs 0.76.2. |
