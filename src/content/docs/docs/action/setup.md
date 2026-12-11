---
title: Set up reviews
description: Add one secret, one variable, and one workflow file to review every pull request.
---

## Set up pull request reviews

1. **Add your API key.** In your repository, open **Settings → Secrets and variables → Actions**. Add a secret named `MORTIS_API_KEY`.

2. **Choose a model.** On the same page, open **Variables**. Add a variable named `MORTIS_MODEL` with the ID of the model.

3. **Add the workflow.** Save this file on your default branch as `.github/workflows/mortis-review.yml`. Change `provider` if you do not use OpenAI.

   ```yaml
   name: Mortis PR review
   on:
     pull_request_target:
       types: [opened, reopened, synchronize, ready_for_review, edited]
     issue_comment:
       types: [created]

   permissions: {}

   jobs:
     review:
       if: >-
         (github.event_name == 'pull_request_target' &&
          !github.event.pull_request.draft &&
          github.event.pull_request.user.login != 'dependabot[bot]' &&
          github.event.sender.login != 'dependabot[bot]' &&
          (github.event.action != 'edited' || github.event.changes.base)) ||
         (github.event_name == 'issue_comment' && github.event.issue.pull_request &&
          github.event.comment.user.type == 'User' && contains(github.event.comment.body, '/mortis '))
       runs-on: ubuntu-latest
       timeout-minutes: 30
       permissions:
         actions: read
         contents: read
         pull-requests: write
       concurrency:
         group: mortis-review-${{ github.event.pull_request.number || github.event.issue.number }}
         queue: max
       steps:
         - uses: code-mortis/mortis-action@2928bf5599f49f6ae3ad5faeab567c4402e8c764 # v0.2.10
           id: mortis
           with:
             provider: openai
             model: ${{ vars.MORTIS_MODEL }}
           env:
             MORTIS_API_KEY: ${{ secrets.MORTIS_API_KEY }}
             MORTIS_STATE_KEY: ${{ secrets.MORTIS_STATE_KEY }}
   ```

4. **Is your repository public?** [Allow the event](#public-repository-event-policy). Private and internal repositories do not need this step.

5. **Open a pull request.** Mortis posts a summary when the review is complete.

`MORTIS_STATE_KEY` is optional. You need it only for [incremental reviews](/docs/action/pull-requests/#enable-incremental-pr-reviews).

### Public repository event policy

Since December 2, 2026, GitHub blocks `pull_request_target` in public repositories. If you do nothing, automatic reviews do not start.

To allow automatic reviews:

1. Open **Settings → Actions → Policies** and create a policy.
2. Apply it only to `.github/workflows/mortis-review.yml`.
3. In **Restrict events**, allow `pull_request_target` and `issue_comment`.

[Policy insights](https://docs.github.com/en/actions/how-tos/administer/control-workflow-execution) shows which runs are blocked.

**To keep the block**, remove `pull_request_target` from the workflow. Then comment `/mortis review` to start each review.

## Choose a provider

Set `provider` to a [provider preset](/docs/engine/providers/#choose-a-provider), such as `anthropic` or `gemini`.

```yaml
with:
  provider: anthropic
  model: ${{ vars.MORTIS_MODEL }}
```

For a different address, add `protocol` and `base-url`:

```yaml
with:
  provider: custom
  protocol: openai
  base-url: https://llm.example.com/v1
  model: ${{ vars.MORTIS_MODEL }}
```

The Action connects with an API key. It does not support AWS credentials, extra headers, or provider options.

## Configure the reviews

Add a [`mortis.toml`](/docs/engine/configuration/) file to your repository to change what Mortis reviews:

```toml title="mortis.toml"
[review]
effort = "medium"
review_sensitivity = "low_noise"
exclusions = "examples/**, docs/archive/**"
```

Mortis reads this file from the **target branch**. A pull request cannot change the rules of its own review.

These settings apply only to pull requests:

| Setting | Default | What it does |
| --- | --- | --- |
| `automatic` | `true` | Reviews each commit. `false` waits for `/mortis review`. |
| `include_bot_prs` | `false` | Reviews pull requests from bots, other than Dependabot. |

If `mortis.toml` sets a `model`, Mortis uses it in place of `MORTIS_MODEL`.

## Is this workflow safe?

`pull_request_target` gives the workflow access to your secrets, so GitHub asks you to be careful with it. Mortis does these things to keep it safe:

- It reads the code of the pull request as data. It never executes it.
- It takes the workflow file and `mortis.toml` from branches that you control.
- It accepts commands only from people with write access.
- It does not review forks automatically, unless you allow it.

Do not add steps that build or test the code to this workflow. Use a separate `pull_request` workflow for those.

## Upgrade

Replace the commit and the version in the `uses` line with the ones from the [latest release](https://github.com/code-mortis/mortis-action/releases/latest). Keep the same `MORTIS_STATE_KEY`. The first review after an upgrade reads the full pull request again.
