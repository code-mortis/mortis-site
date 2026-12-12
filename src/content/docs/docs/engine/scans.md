---
title: Security scans
description: Check a commit for vulnerable dependencies, unsafe configuration, secrets, and insecure code.
---

## Before you start

Install [Trivy 0.77.0](https://github.com/aquasecurity/trivy/releases/tag/v0.77.0) and add it to your `PATH`. Engine 0.1.20 accepts only this version.

```sh
trivy --version
```

You also need a [connection to an AI provider](/docs/engine/providers/).

## Scan a committed revision

```sh
mortis scan --progress
```

This scans the current commit. Changes that you did not commit are not included. To scan a different branch, tag, or commit, add `--ref`:

```sh
mortis scan --ref v1.4.0 --connection work
```

| What the scan checks | How |
| --- | --- |
| Dependencies with known vulnerabilities | Trivy |
| Unsafe configuration, such as Dockerfiles | Trivy |
| Secrets in the code | Trivy |
| Insecure code | Your AI model |

Trivy runs on your machine and downloads its vulnerability database first. It does not upload your code. Your AI provider receives the source files that it analyzes.

## Read the grade

The grade comes from the most serious open finding.

| Grade | Most serious open finding |
| --- | --- |
| A | None |
| B | Low |
| C | Medium |
| D | High |
| F | Critical |

A scan has a grade only if it is **complete**. A partial scan shows `Grade: unavailable`, even when it has no findings. Read the problems at the end of the report to see what is missing.

| Problem | What to do |
| --- | --- |
| Dependency inventory is unavailable | Add a lockfile to the directory of the manifest, then scan again. |
| A file could not be analyzed | Scan again, or raise the token budget. |
| Trivy reported a warning | Run Trivy by itself to see the cause. |
| Two paths differ only by letter case | Rename one of the files. Mortis scans neither of them. |
| A path cannot be used as evidence, for example one with a backslash | Rename the file. |
| An earlier finding is not valid | The scan sets it aside in `invalid_history`. Check it, then scan again with `--discard-invalid FINDING_ID`. |
| The scan stopped | [Resume it](/docs/engine/saved-runs/#resume-a-run). |

These manifests need a lockfile in the same directory: `package.json`, `pyproject.toml`, `Cargo.toml`, `composer.json`, and `Gemfile`.

## Close a finding

Commit your fix, then scan again. Mortis checks each earlier finding against the new code. It closes a finding only when the evidence shows the fix and the scan is complete. A finding that does not appear in a later scan stays open.

If a finding is wrong, or you accept the risk, [record a decision](/docs/engine/saved-runs/#decide-about-a-finding):

| Decision | Effect on the grade |
| --- | --- |
| `false_positive` | The finding does not count. |
| `accepted_risk` | The finding still counts. |

### Close a leaked secret

It is not sufficient to delete a secret from the code, because it stays in the Git history.

1. Rotate or revoke the secret at its provider.
2. Remove it from the code and commit.
3. Scan again with the ID of the finding:

   ```sh
   mortis scan --acknowledge-rotation FINDING_ID
   ```

## Use a scan in CI

```sh
mortis scan --format json --output reports/scan.json
```

The exit code is `0` for a complete scan, `2` for a partial scan, and `1` for a failure. **Findings do not change the exit code.** To stop a build because of findings, read `grade` in the [JSON report](/docs/engine/report-format/#scan-report).

On GitHub, the [Mortis Action](/docs/action/ci/) installs Trivy and runs the scan for you.
