---
title: Block merges
description: Publish a GitHub check, and stop a merge when Mortis finds a serious problem.
---

By default, findings do not block a merge. You can publish a check that only informs, or one that blocks.

## Publish a check

Add the `checks: write` permission and one input to your workflow:

```yaml
permissions:
  actions: read
  contents: read
  pull-requests: write
  checks: write
```

```yaml
with:
  publish-check: "true"
```

Mortis publishes a check named **Mortis Review (advisory)**. It shows the number of findings, but it passes even if there are findings.

## Block a merge

1. Choose the lowest severity that blocks:

   ```yaml
   with:
     fail-on-severity: high
   ```

   This also publishes the check, so you need the `checks: write` permission.

2. Open a pull request and wait for the check. Its name contains the severity and the branch, for example **Mortis Review (high) / main**.

3. In the rules of your branch, require that check.

| `fail-on-severity` | Findings that block |
| --- | --- |
| `critical` | Critical |
| `high` | High and critical |
| `medium` | Medium, high, and critical |
| `low` | All, also style and documentation |
| `none` | None |

If you change the severity, the name of the check changes. Update the rule of your branch.

### When the check fails

| Result | Meaning | What to do |
| --- | --- | --- |
| `blocked` | There is an open finding that blocks. | Fix it and push. |
| `unevaluated` | The review is not complete, or the history cannot be read. | Run the job again. |

With `fail-on-severity: none`, a review that is partial only because some verdicts were uncertain gets a neutral check with a warning, when it reviewed every selected file. To unblock a finding that is wrong, [resolve its thread](/docs/action/pull-requests/#dismiss-a-finding).

## Merge queues

Do not require the check on a branch that uses a merge queue. GitHub wants the check on a temporary commit, but Mortis publishes it on the pull request. Use `publish-check` in place of `fail-on-severity`.
