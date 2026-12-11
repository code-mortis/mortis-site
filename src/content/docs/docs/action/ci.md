---
title: Branch reviews and scans
description: Compare two branches, scan your repository on a schedule, and keep the reports.
---

## Compare branches or scan a revision

Both tasks need a checkout with the full history and only one permission, `contents: read`.

### Scan your repository

This workflow scans your default branch each Monday. Save it as `.github/workflows/mortis-scan.yml`.

```yaml
name: Mortis security scan
on:
  workflow_dispatch:
  schedule:
    - cron: "0 6 * * 1"

permissions:
  contents: read

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: code-mortis/mortis-action@2928bf5599f49f6ae3ad5faeab567c4402e8c764 # v0.2.10
        id: mortis
        with:
          command: scan
          provider: openai
          model: ${{ vars.MORTIS_MODEL }}
        env:
          MORTIS_API_KEY: ${{ secrets.MORTIS_API_KEY }}
```

The Action installs Trivy for you. To scan a different branch, tag, or commit, set `ref`. To understand the results, see [Security scans](/docs/engine/scans/).

For your privacy, the job summary shows only the number of findings of each severity. To get the list, add `retain-scan-findings: "true"`. It saves the title and location of each finding for seven days. Anybody who can read the run can download it.

### Compare two branches

This workflow reviews a branch when you start it from the **Actions** tab.

```yaml
name: Mortis branch review
on:
  workflow_dispatch:
    inputs:
      head:
        description: Branch to review, such as origin/my-branch
        required: true
        type: string

permissions:
  contents: read

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: code-mortis/mortis-action@2928bf5599f49f6ae3ad5faeab567c4402e8c764 # v0.2.10
        id: mortis
        with:
          base: origin/main
          head: ${{ inputs.head }}
          provider: openai
          model: ${{ vars.MORTIS_MODEL }}
        env:
          MORTIS_API_KEY: ${{ secrets.MORTIS_API_KEY }}
```

Use a branch that you trust as `base`, because Mortis reads `mortis.toml` from it.

## Read reports

Open the run in the **Actions** tab. The job summary shows the result and how many files were covered.

| Status | Exit code | Meaning |
| --- | --- | --- |
| `completed` | `0` | The work is complete. There can be findings. |
| `skipped` | `0` | There was nothing to do. |
| `partial` | `2` | Part of the result is missing. The job fails. |
| `failed` | `1` | There is no result. The job fails. |

Findings do not make the job fail. For pull requests, you can [block merges](/docs/action/merge-checks/).

### Keep the reports

The full reports are deleted with the runner. To keep them, add this step after Mortis:

```yaml
- uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
  if: ${{ !cancelled() && steps.mortis.outputs.report-json != '' }}
  with:
    name: mortis-report
    path: |
      ${{ steps.mortis.outputs.report-json }}
      ${{ steps.mortis.outputs.report-markdown }}
    retention-days: 7
```

This also keeps the reports of partial results. **The reports can contain source code.** In a public repository, anybody can download them.

### Use the results in a later step

```yaml
- name: Stop if the grade is D or F
  if: ${{ !cancelled() && steps.mortis.outputs.report-json != '' }}
  env:
    REPORT: ${{ steps.mortis.outputs.report-json }}
  run: jq -e '.grade | IN("D", "F") | not' "$REPORT"
```

The [report format](/docs/engine/report-format/) describes each field, and the [outputs](/docs/action/inputs/#outputs) are the values that the Action gives you.
