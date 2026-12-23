---
title: Review changes
description: Choose what to review, read the findings, and review only what changed since the last time.
---

## Run a review

```sh
mortis review
```

Without flags, Mortis reviews everything you changed since the last commit. Use a flag to choose something else:

| Command | What it reviews |
| --- | --- |
| `mortis review` | Staged, unstaged, and new files |
| `mortis review --staged` | Only the staged changes |
| `mortis review --base main` | The current branch, compared with `main` |
| `mortis review --base main --head feature` | A different branch, compared with `main` |
| `mortis review --all` | Every file in the current commit |
| `mortis review --all --head main` | Every file at the tip of `main` |

A branch review starts at the point where the branch left `main`. It does not include changes that you did not commit. The branches must exist in your local clone.

Add `--preview` to any of these commands to see the files first. Add `--progress` to see live progress.

## Read the evidence

```text title="Output"
[high] src/billing/reminders.py:6-6
  | Invoices due on the last day of the period are skipped.
Trigger: An invoice has a due date equal to period_end.
Consequence: The customer does not receive a reminder.
  src/billing/reminders.py:6-6      return [item for item in invoices if item.due < period_end]
```

| Part | Meaning |
| --- | --- |
| `[high]` | The severity: `critical`, `high`, `medium`, or `low` |
| **Trigger** | What makes the problem occur |
| **Consequence** | What goes wrong |
| Last line | The source line that proves it |

The last part of the output is a summary of the change. A finding can also include a replacement for the lines, in the [JSON report](/docs/engine/report-format/#finding).

**Read the coverage before you trust a clean result.** `Coverage: 2 reviewed, 0 reused, of 2 files` means that Mortis read every selected file. If a file failed, its name is in a line that starts with `Incomplete`.

| Exit code | Meaning |
| --- | --- |
| `0` | The review is complete, or there was nothing to review. |
| `1` | The review failed. |
| `2` | Part of the review is missing, or the command is not valid. |
| `130` | You cancelled the review. |

Findings do not change the exit code.

## Which files are reviewed

Reviews read source code, configuration, documentation, and tests. Tests are read, but never executed.

These files are always excluded:

- Lockfiles, images, fonts, archives, and compiled files.
- Dependencies, build output, caches, and minified or generated files.
- Test fixtures and snapshots.
- Files whose names suggest a secret, a credential, or a private key, such as `.npmrc`, `id_rsa`, and `prod.env`.
- Instructions for agents, such as `AGENTS.md` and `CLAUDE.md`.

A preview shows the reason for each excluded file:

| Reason | Meaning |
| --- | --- |
| `mandatory_exclusion` | Mortis never reads this file. |
| `configured_exclusion` | Your `exclusions` leave it out. |
| `rule_exclusion` | Your `rules.exclude` leaves it out. |
| `unsupported_source` | Mortis does not know this file type. |
| `default_directory`, `default_pattern` | The file is a fixture, a snapshot, or generated. |

To exclude more files, set [`exclusions`](/docs/engine/configuration/#choose-the-files).

## Get fewer or more findings

| You want | Do this |
| --- | --- |
| Fewer findings | Set [`review_sensitivity = "low_noise"`](/docs/engine/configuration/#tune-the-review). Mortis tries to disprove each finding before it reports it. |
| More findings | Set [`review_sensitivity = "broad"`](/docs/engine/configuration/#tune-the-review). |
| A faster, cheaper review | Add `--second-pass=off`. By default, Mortis reads every file twice at the same time. |
| Deeper reasoning | Add `--effort high`. |
| Findings about your conventions | [Add rules](/docs/engine/configuration/#add-rules). |

Reviews also report low-severity issues, such as style, naming, and documentation problems. `low_noise` leaves them out.

## Review subsequent commits

When you push more commits to a branch, you can review only what is new:

```sh
mortis review --base main --incremental --skip-unchanged
```

- `--incremental` reviews only the files that changed since your last complete review of this branch.
- `--skip-unchanged` sends nothing to the model if the files are identical to that review.

```text title="Output"
Review completed  c972a96a1f77..b1d70ceecb27
Coverage: 1 reviewed, 2 reused, of 3 files. Excluded: 1. Findings: 0. Tokens: 4080.
Run: 6184c99736724efc9cbe46134172c966
Comparison: incremental (compatible ancestor). Reused coverage: 2 files. Previous run: 073c7cc5fb4848e5940c63740d784f25.
```

This report lists only new findings. To see the earlier ones too, run `mortis findings --run RUN_ID`.

To make this the default, set [`incremental` and `skip_unchanged`](/docs/engine/configuration/#review-only-what-is-new). To force a full review once, add `--no-incremental --no-skip-unchanged`.

### When Mortis reviews everything again

Mortis runs a full review when it cannot safely reuse the earlier result:

- There is no earlier review of this branch, or it was not complete.
- The base branch, your configuration, the connection, or the Engine version changed.
- You rebased the branch.
- A file was deleted or renamed.
- You added `--graph` or `--second-pass`.

It also reviews Python files again when a function that they import changes its parameters.

## Review callers of deleted or renamed files

If you delete or rename a file, other files can still use it. Mortis searches the repository for those references and reviews them, even if you did not change them.

For example, if you move `src/billing/tax.py`, Mortis finds an unchanged file that still contains `from billing.tax import rate`.

```text title="Output"
Affected callers (completed) across 1 deleted or renamed files
  src/billing/tax.py → src/billing/rates.py
  src/orders/total.py:1-7 (completed)
```

Mortis cannot find names that the program builds at run time. The search reads up to 512 files and 8 MiB. If it reaches a limit, the exit code is `2`.

## Ask about or describe a branch comparison

Write a question in a file, then ask it:

```sh
echo "Can this change skip a reminder?" > question.txt
mortis ask --base main --question-file question.txt
```

```text title="Output"
Yes. The new comparison excludes the last day of the period.
src/billing/reminders.py:3-9
```

To ask about specific lines, add all three of these flags:

```sh
mortis ask --base main --question-file question.txt \
  --path src/billing/reminders.py --line 4:6 --side right
```

Use `--side right` for the new code and `--side left` for the old code.

To draft a title and a description for a pull request:

```sh
mortis describe --base main
```

Both commands read only the diff. With `--format json`, the exit code is `0` even if the diff does not contain the answer. In that case, `status` is `insufficient_context`.

## Add context from the code graph

The code graph finds the files that your changed files import, and gives them to the model as extra context. It needs Docker.

```sh
mortis graph build
mortis review --base main --graph
```

Build the image once, and again after each upgrade that changes it. The parser runs without network access.

If the graph is not available, the review continues without it. This occurs in repositories with more than 1,000 source files or 8 MiB of source. You can [raise the limits](/docs/engine/configuration/#limit-the-code-graph).
