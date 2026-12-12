---
title: Pull request reviews
description: What Mortis posts on a pull request, the commands you can use, and the options you can turn on.
---

## Review and discuss a pull request

Mortis reviews a pull request when:

- It opens, reopens, or leaves draft.
- Someone pushes a commit.
- Its target branch changes.

| Pull request | What Mortis does |
| --- | --- |
| From your repository | Reviews it automatically. |
| From a fork | Waits for [`/mortis review`](#use-commands). To review forks automatically, set `review-forks: "true"`. Forks can then use your AI provider. |
| From Dependabot | Waits for `/mortis review`. |
| From another bot | Skips it, unless [`include_bot_prs`](/docs/action/setup/#configure-the-reviews) is on. |
| A draft | Skips it. |

### What appears on the pull request

- **One summary comment.** It describes the change, shows how many files were reviewed, and lists the findings. Mortis updates the same comment after each review.
- **Inline comments.** There is one for each finding on an added line. If Mortis knows the exact fix, you can select **Commit suggestion** to apply it.
- **A link to the run**, with the full results.

If a finding is not on an added line, it appears only in the summary.

## Use commands

Post a comment in the **Conversation** tab. It must contain only the command. You need write access to the repository.

| Comment | What Mortis does |
| --- | --- |
| `/mortis review` | Reviews the latest commit. |
| `/mortis review --full` | Reviews every file again, even if nothing changed. |
| `/mortis preview` | Lists the files that a review would read. It does not use your AI provider. |
| `/mortis ask Why does the default change?` | Answers a question about the change, with links to the lines. |
| `/mortis describe` | Writes the title and a summary in the description. It keeps the text that you wrote. |

Commands also work on pull requests from forks. They do not work on drafts.

### Ask about a comment

To ask about one review comment:

1. In **Files changed**, copy the link of the comment.
2. In **Conversation**, write your question.
3. Put the link on its own line at the end.

```text
/mortis ask Is this problem still here?
https://github.com/acme/ledger/pull/42#discussion_r123456
```

Mortis also reads the earlier replies. A question can have up to 8,000 characters.

## Get fewer comments

To keep small problems out of the code view, set a minimum severity for inline comments:

```yaml
with:
  inline-min-severity: medium
```

The other findings stay in the summary. To report fewer findings, set [`review_sensitivity = "low_noise"`](/docs/engine/reviews/#get-fewer-or-more-findings).

## Write descriptions automatically

```yaml
with:
  auto-describe: "true"
```

When a pull request opens or leaves draft, Mortis adds its summary to the description. This makes no extra requests to your AI provider.

## Check linked issues

Mortis can check if a pull request does what its issue asks. Add an input and a permission to your workflow:

```yaml
permissions:
  actions: read
  contents: read
  pull-requests: write
  issues: read
```

```yaml
with:
  check-linked-issues: "true"
```

Then link the issue in the description of the pull request, for example `Closes #123`.

Mortis reads each task list, and each list under an **Acceptance criteria** heading. If there is none, it checks the issue as one requirement. It checks up to three issues and six requirements. Each check uses your AI provider.

| Result | Meaning |
| --- | --- |
| An answer with links | What the change does for this requirement. |
| **Unverified** | The change does not contain sufficient evidence. |
| **Unavailable** | Mortis could not do the check. |

These results never block a merge.

## Enable incremental PR reviews

By default, Mortis reviews the full pull request after each push. An incremental review reads only the files that changed since the last one. It also remembers open findings.

1. Create a key:

   ```sh
   openssl rand -base64 32
   ```

2. Save it as a repository secret named `MORTIS_STATE_KEY`. Do not change it later.

3. Add these settings to `mortis.toml` on the target branch:

   ```toml
   [review]
   incremental = true
   skip_unchanged = true
   ```

The [workflow](/docs/action/setup/#set-up-pull-request-reviews) already has the permissions that you need. Mortis saves the history of each pull request as an encrypted artifact. GitHub deletes it after the artifact retention period of your repository.

Sometimes Mortis [reviews everything again](/docs/engine/reviews/#when-mortis-reviews-everything-again) to be safe, for example after you delete a file or upgrade the Action.

### Close fixed findings automatically

```toml
[review]
incremental = true
auto_resolve = true
```

After each push, Mortis checks if you fixed the earlier findings. If the evidence shows the fix, it resolves the thread on GitHub. A thread with replies stays open. This needs the `contents: write` permission, because GitHub resolves threads only for a token with write access.

A review that is partial only because some verdicts were uncertain still resolves verified fixes, when it reviewed every selected file and no file or step failed.

### Dismiss a finding

To dismiss a finding, resolve its Mortis thread. The resolver must have write access to the repository. The finding leaves the summary and the `fail-on-severity` count. A thread that another user resolves, such as the author of a pull request from a fork, does not dismiss the finding. To list the finding again, unresolve the thread.
