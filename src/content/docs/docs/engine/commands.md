---
title: CLI reference
description: Every mortis command, its flags, and its exit codes.
---

Run `mortis COMMAND --help` to see the same information for your version. Commands that read a repository use the current directory. To use another one, add `--repo PATH`.

## All commands

| Command | What it does | Uses your AI provider |
| --- | --- | --- |
| [`connect`](#mortis-connect) | Saves and tests a connection | Yes, for the test |
| [`config show`](#mortis-config-show) | Shows connections and settings | No |
| [`review`](#mortis-review) | Reviews changes | Yes, except with `--preview` |
| [`ask`](#mortis-ask-and-mortis-describe) | Answers a question about a diff | Yes |
| [`describe`](#mortis-ask-and-mortis-describe) | Drafts a pull request description | Yes |
| [`scan`](#mortis-scan) | Scans a commit for security problems | Yes |
| [`runs`](#mortis-runs) | Lists saved runs or prints one | No |
| [`report`](#mortis-report) | Saves a report to a file | No |
| [`findings`](#mortis-findings) | Lists the current findings | No |
| [`triage`](#mortis-triage) | Records a decision about a finding | No |
| [`verify`](#mortis-verify) | Checks if findings are fixed | Yes |
| [`summary`](#mortis-summary) | Writes a new summary of a review | Yes |
| [`background`](#mortis-background) | Drafts a description of the project | Yes |
| [`assessments`](#mortis-assessments-and-mortis-assess) | Lists possible findings and their status | No |
| [`assess`](#mortis-assessments-and-mortis-assess) | Retries one failed assessment | Yes |
| [`graph build`](#mortis-graph-build) | Builds the code graph image | No |
| [`agent install`](#mortis-agent-install) | Installs the skill for coding agents | No |

## Analyze code

### mortis review

```sh
mortis review [--base REF | --staged | --all] [--head REF] [options]
```

| Flag | What it does |
| --- | --- |
| `--base REF` | Reviews a branch, from its common ancestor with `REF`. |
| `--staged` | Reviews the staged changes. |
| `--all` | Reviews every file in a commit. |
| `--head REF` | The branch, tag, or commit to review. Use it with `--base` or `--all`. The default is `HEAD`. |
| `--preview` | Lists the files without a review. Of the limits, it accepts only `--max-files`. |
| `--prompt-token-ceiling N` | With `--preview`, plans for a model with this input limit. |
| `--incremental`, `--no-incremental` | Reviews only the files that changed since the last review. Needs `--base`. |
| `--skip-unchanged`, `--no-skip-unchanged` | Skips the review if the files are identical. Needs `--base`. |
| `--second-pass=parallel` | Reads every file twice at the same time, independently. This is the default, except with `--incremental` or `--skip-unchanged`. |
| `--second-pass=candidates` | After the first read, reads again only the files with a possible finding. |
| `--second-pass` | After the first read, reads every file again. |
| `--second-pass=off` | Reads each file once. |
| `--context-package`, `--no-context-package` | Adds related files to each request: package manifests, relative imports, and test support files. On by default. |
| `--graph` | Adds context from the code graph. |
| `--graph-max-files N`, `--graph-max-file-bytes N`, `--graph-max-source-bytes N` | Changes the limits of the code graph. Needs `--graph`. |
| `--output FILE` | Saves the report as `.md`, `.markdown`, or `.json`. You can repeat it. |
| `--max-files N` | The maximum number of files. |

It also accepts the [common flags](#common-flags) and [all the limits](#limits).

### mortis scan

```sh
mortis scan [--ref REF] [options]
```

| Flag | What it does |
| --- | --- |
| `--ref REF` | The branch, tag, or commit to scan. The default is `HEAD`. |
| `--acknowledge-rotation FINDING_ID` | Records that you rotated or revoked a leaked secret. You can repeat it. |
| `--discard-invalid FINDING_ID` | Removes an earlier finding that the scan set aside in `invalid_history`. Later scans do not report it again. You can repeat it. |
| `--output FILE` | Saves the report as `.md`, `.markdown`, or `.json`. You can repeat it. |

It also accepts the [common flags](#common-flags) and these [limits](#limits): `--token-budget`, `--timeout-seconds`, `--max-output-tokens`, `--assessment-token-budget`, and `--verification-token-budget`.

### mortis ask and mortis describe

```sh
mortis ask --base REF --question-file FILE [--path PATH --line START[:END] --side left|right]
mortis describe --base REF
```

| Flag | What it does |
| --- | --- |
| `--base REF` | Compares with this branch. Required. |
| `--head REF` | The branch to read. The default is `HEAD`. |
| `--question-file FILE` | A text file with the question, up to 8,000 characters. Required for `ask`. |
| `--path`, `--line`, `--side` | Asks about specific lines. Use all three together. |
| `--connection NAME` | The saved connection. |
| `--format text` or `json` | The output format. |

### mortis background

```sh
mortis background [--ref REF]
```

Prints a description of the project. [Save it in `mortis.toml`](/docs/engine/configuration/#describe-your-project) to use it. It also accepts the [common flags](#common-flags), except `--progress` and `--concurrency`, and these [limits](#limits): `--token-budget`, `--timeout-seconds`, and `--max-output-tokens`.

## Work with results

### mortis runs

```sh
mortis runs [RUN_ID]
```

Without an ID, lists the saved runs. With an ID, prints the report as JSON.

### mortis report

```sh
mortis report --run RUN_ID --output FILE
```

Saves the report of a review or scan. You can repeat `--output`.

### mortis findings

```sh
mortis findings --run RUN_ID [--history] [--format text|json]
```

Lists the current findings for the branch or scope of that run. `--history` adds the decisions.

### mortis triage

```sh
mortis triage --run RUN_ID --finding FINDING_ID --version N --state STATE --reason TEXT
```

All five flags are required. For a review, `STATE` is `open` or `dismissed`. For a scan, it is `open`, `false_positive`, or `accepted_risk`.

### mortis verify

```sh
mortis verify --run RUN_ID [--ref REF]
```

Checks the findings of a saved review against `REF`. The default is `HEAD`. It also accepts the [common flags](#common-flags), except `--progress` and `--concurrency`, and these [limits](#limits): `--verification-token-budget`, `--timeout-seconds`, and `--max-output-tokens`.

### mortis summary

```sh
mortis summary --run RUN_ID
```

Writes a new summary of a saved review. It also accepts the [common flags](#common-flags), except `--progress` and `--concurrency`, and these [limits](#limits): `--summary-token-budget`, `--summary-timeout-seconds`, and `--max-output-tokens`.

### mortis assessments and mortis assess

```sh
mortis assessments --run RUN_ID [--format text|json]
mortis assess --run RUN_ID --candidate CANDIDATE_ID
mortis assess --resume RETRY_RUN_ID
```

`assessments` lists the possible findings of a run. `assess` retries one that failed. It also accepts `--connection`, `--format`, and `--progress`.

## Set up

### mortis connect

```sh
mortis connect [NAME] [options]
```

| Flag | What it does |
| --- | --- |
| `--provider NAME` | The provider preset, or `custom`. |
| `--model ID` | The model. |
| `--api-key-env VARIABLE` | Reads the key from this environment variable. |
| `--protocol NAME` | `openai`, `openai-responses`, `anthropic`, or `anthropic-bedrock`. |
| `--base-url URL` | The address of the API. |
| `--headers-env JSON` | Extra headers, with their values in environment variables. |
| `--ambient-auth` | Uses your AWS credentials with Bedrock. |
| `--options JSON` | Replaces the [provider options](/docs/engine/providers/#change-the-options). |
| `--advanced` | Asks for the protocol, address, options, and headers. |
| `--non-interactive` | Asks no questions. |
| `--test` | Tests a saved connection. |
| `--list-models` | Lists the models of a saved connection. |
| `--list-providers` | Lists the provider presets. |

### mortis config show

```sh
mortis config show [NAME] [--base REF]
```

Prints the saved connections and the repository settings as JSON. It never prints keys. `--base` shows the settings from that commit.

### mortis graph build

Builds the Docker image for [`review --graph`](/docs/engine/reviews/#add-context-from-the-code-graph).

### mortis agent install

Installs the [skill for coding agents](/docs/engine/cli/#use-with-coding-agents). `--force` replaces a skill that you installed by hand.

## Common flags

| Flag | What it does |
| --- | --- |
| `--repo PATH` | The local repository. The default is the current directory. |
| `--connection NAME` | The saved connection. Not necessary if you have only one. |
| `--format text` or `json` | The output format. The default is `text`. |
| `--effort low`, `medium`, or `high` | How much the model reasons. |
| `--resume RUN_ID` | Continues a run that stopped. |
| `--progress` | Shows live progress. For `review` and `scan`. |
| `--concurrency N` | Requests at the same time, from 1 to 8. For `review` and `scan`. |

## Limits

These flags replace a limit from [`mortis.toml`](/docs/engine/configuration/#set-limits) for one run. Use `0` for no limit.

| Flag | What it limits |
| --- | --- |
| `--token-budget N` | The tokens for analysis. In a scan, the tokens for all stages. |
| `--assessment-token-budget N` | The tokens to check possible findings. |
| `--verification-token-budget N` | The tokens to check fixes. |
| `--summary-token-budget N` | The tokens for the summary. |
| `--timeout-seconds N` | The total time. |
| `--summary-timeout-seconds N` | The time for the summary. |
| `--max-output-tokens N` | The length of one answer. `0` lets the provider decide. |

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | The command is complete. |
| `1` | The command failed. The reason is on the standard error. |
| `2` | The result is partial, or the command is not valid. |
| `130` | You cancelled the command. |

A command that is not valid prints no JSON. Findings do not change the exit code.

## Environment variables

| Variable | What it does |
| --- | --- |
| `XDG_CONFIG_HOME` | The directory for connections. The default is `~/.config`. |
| `XDG_STATE_HOME` | The directory for runs. The default is `~/.local/state`. It must be outside the repository. |
| `CM_TRUSTED_ENDPOINT_HOSTS` | [Provider hostnames that you trust](/docs/engine/providers/#use-a-custom-endpoint), separated by commas. |
| `CM_ALLOW_PRIVATE_ENDPOINTS` | `true` allows providers with a private address. |
