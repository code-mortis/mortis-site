---
title: Branch comparisons and CI reports
description: Compare two Git refs, scan a committed revision, and retain runner reports as artifacts.
---

## Compare branches or scan a revision

Use a separate job with `contents: read` and a checkout. For a branch comparison, use a full checkout and supply the base and head refs. Use a trusted base ref because the Engine reads its review settings there.

```yaml
steps:
  - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
    with:
      fetch-depth: 0
      persist-credentials: false
  - uses: code-mortis/mortis-action@2928bf5599f49f6ae3ad5faeab567c4402e8c764 # v0.2.10
    id: mortis
    with:
      base: origin/main
      head: origin/my-branch
      provider: openai
      model: ${{ vars.MORTIS_MODEL }}
    env:
      MORTIS_API_KEY: ${{ secrets.MORTIS_API_KEY }}
```

To scan the commit that triggered the workflow, use the same steps with `command: scan` in place of `base` and `head`. To select another checked-out revision, set `ref`. Scans read `mortis.toml` from the scanned commit. Action v0.2.8 installs checksum-verified Trivy 0.76.2 on Linux X64 and ARM64 runners.

<span id="scan-mode-in-v020"></span>Scans fail with Action v0.2.0 because it installs Trivy 0.76.0 and the Engine requires 0.76.2; v0.2.1 and later fix this.

## Read reports

The GitHub Actions job summary shows the result and coverage. The action exposes `status` (`completed`, `partial`, `failed`, or `skipped`), `run-id`, `report-json`, and `report-markdown`. Report paths are local to the runner. Upload them as artifacts from a later step in the same job if you need to keep them. The bundled review workflow in the action repository does this for seven days when the `MORTIS_UPLOAD_REPORTS` repository variable is `true`. Reports can contain source evidence.

Scan summaries in v0.2.3 include severity counts. Set `retain-scan-findings: true` to keep a sanitized index of finding titles and locations for seven days. For PR reviews, `policy-result` reports the severity decision (`advisory`, `passed`, `blocked`, or `unevaluated`) separately from `status`. An enforced check can block a completed review.

Published PR reviews also expose delivery counts. `inline-posted` counts new inline comments, `inline-existing` counts findings that already have an inline comment, and `summary-only` counts findings without an eligible inline location. `inline-failed` counts failed inline deliveries, and `inline-routed` counts findings that `inline-min-severity` sent to the summary.

Since v0.2.5, each supported dependency manifest needs inventory from the same directory and package ecosystem. If inventory is missing, the scan returns a partial report with available findings and no grade. Read `problems` in the JSON report for the affected path. [Engine scan coverage](/docs/engine/scans/#scan-a-committed-revision)

A completed review can exit successfully with findings. Partial results keep their available reports and return exit code 2. A report upload step can run after a partial or failed result with `if: ${{ !cancelled() && steps.mortis.outputs.report-json != '' }}`.
