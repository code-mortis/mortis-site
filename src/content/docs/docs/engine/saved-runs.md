---
title: Saved runs and findings
description: Find an earlier run, export its report, check a fix, and record decisions about findings.
---

## Revisit a saved run

Every run stays in the history of your machine. List the runs of the current repository:

```sh
mortis runs
```

```text title="Output"
c679226ef59540c0ba95ac19c2e43572  review  worktree refs/heads/main  finished
002e9155a4514c0d838f1457e2c98b59  review  refs/heads/main...refs/heads/fix/reminders  finished
```

Use the ID from the first column in place of `RUN_ID`:

| To do this | Run |
| --- | --- |
| Read the original report as JSON | `mortis runs RUN_ID` |
| Save the report to a file | `mortis report --run RUN_ID --output review.md` |
| See the current findings | `mortis findings --run RUN_ID` |
| Check if a fix works | `mortis verify --run RUN_ID` |
| Write a new summary | `mortis summary --run RUN_ID` |

Only `verify` and `summary` use your AI provider.

## Use reports in scripts

```sh
mortis review --base main --format json --output reports/review.md
```

This prints JSON on the standard output and also saves a Markdown file. Progress messages go to the standard error, so the JSON stays valid.

- Use `.md` or `.markdown` for Markdown, and `.json` for JSON.
- Repeat `--output` to save more than one file.
- Mortis does not replace a file that exists. Use a new name each time.
- If you save reports in the repository, add their directory to `.gitignore`.

The [report format](/docs/engine/report-format/) describes each JSON field. [Exit codes](/docs/engine/commands/#exit-codes) tell you if the report is complete.

## Check a fix

Commit your fix, then run:

```sh
mortis verify --run RUN_ID
```

Mortis reads the original code and the new code for each finding in that review.

| Verdict | Meaning |
| --- | --- |
| `fixed` | The change removes the cause of the problem. |
| `still_present` | The problem is still there. |
| `uncertain` | The evidence is not sufficient. |

This command does not close findings. To close fixed findings during your next review, set [`auto_resolve`](/docs/engine/configuration/#tune-the-review).

## Decide about a finding

First, list the findings. You need the ID and the version:

```sh
mortis findings --run RUN_ID
```

```text title="Output"
Current findings: 1  Scope: worktree refs/heads/main
finding-4286652faec010f7556fbaf806edb802  src/billing/reminders.py  open (version 0)  Invoices due on the last day of the period are skipped.
```

Then record your decision with a reason:

```sh
mortis triage --run RUN_ID --finding FINDING_ID --version 0 \
  --state dismissed --reason "The caller adds one day."
```

| Finding from | Decisions |
| --- | --- |
| A review | `dismissed`, `open` |
| A security scan | `false_positive`, `accepted_risk`, `open` |

The decision also applies to later runs of the same branch. To undo it, set the state to `open`. If somebody else changed the finding first, the version is different and Mortis rejects your command. List the findings again.

To see every decision, add `--history` to `mortis findings`.

## Resume a run

If a run stops before it finishes, continue it:

```sh
mortis review --resume RUN_ID
mortis scan --resume RUN_ID
```

The run continues with its original code, settings, and connection, even if your files changed. It does not repeat the work that is complete. Do not add other settings.

`verify`, `summary`, and `background` also accept `--resume`.

## Retry one failed assessment

Sometimes a review is complete except for one possible finding that Mortis could not check. You can retry only that one:

```sh
mortis assessments --run RUN_ID
mortis assess --run RUN_ID --candidate CANDIDATE_ID
```

The first command shows which candidates failed and if you can retry them. A retry uses the original code and the same connection. It does not change the original report.

If a retry is blocked, the list shows the reason. For example, you changed a decision after the run, or the provider did not report how many tokens it used.

## Where runs are saved

Runs are in `~/.local/state/mortis`, or in `$XDG_STATE_HOME/mortis`. Only your user can read them. They can contain source code.
