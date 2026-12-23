---
title: Python API reference
description: Every public function of the library, with its parameters, results, and errors.
---

These modules are public. Other modules can change without notice.

| Module | What it contains |
| --- | --- |
| [`mortis_engine.review`](#reviews) | Preview and review changes |
| [`mortis_engine.operations`](#operations) | Scan, verify, summarize, and work with findings |
| [`mortis_engine.config`](#connections) | Load connections and keys |
| [`mortis_engine.llm_http.InferenceError`](#errors) | The error from a provider |
| [`mortis_engine.review.assessment_policy`](#run-reviews-in-your-own-service) | Rules for services that run their own reviews |

All functions are synchronous and return dictionaries that you can save as JSON. A `*` in a signature means that you must name the arguments after it.

To ask questions or draft descriptions, use [`mortis ask` and `mortis describe`](/docs/engine/commands/#mortis-ask-and-mortis-describe). They are not in the library.

## Reviews

### preview_local

Lists what a review would read. It uses no connection, key, or history.

```python
preview_local(
    repository,
    *,
    mode="worktree",
    base=None,
    head="HEAD",
    effort=None,
    overrides=None,
    prompt_token_ceiling=None,
)
```

| Parameter | Type | What it does |
| --- | --- | --- |
| `repository` | path | The local Git repository. |
| `mode` | `str` | [What to review](#modes). |
| `base` | `str` | The branch to compare with. Required when `mode="commits"`. |
| `head` | `str` | The branch, tag, or commit to review. |
| `effort` | `str` | `"low"`, `"medium"`, or `"high"`. |
| `overrides` | `dict` | [Settings](#overrides) for this preview. `incremental` and `skip_unchanged` are not allowed. |
| `prompt_token_ceiling` | `int` | Plans for a model with this input limit, from 4,096 to 2,000,000. |

Returns a [preview](/docs/engine/report-format/#preview), `mortis.review-preview/v1`.

### review_local

Reviews changes and saves the run.

```python
review_local(
    repository,
    *,
    connection,
    get_credentials,
    mode="worktree",
    base=None,
    head="HEAD",
    effort=None,
    graph=False,
    resume=None,
    profile=None,
    on_plan=None,
    progress=lambda value: None,
    concurrency=None,
    overrides=None,
)
```

| Parameter | Type | What it does |
| --- | --- | --- |
| `repository` | path | The local Git repository. |
| `connection` | `dict` | The result of [`config.connection`](#configconnection). |
| `get_credentials` | function | Returns the key. See [`config.credentials`](#configcredentials). |
| `mode` | `str` | [What to review](#modes). |
| `base` | `str` | The branch to compare with. Required when `mode="commits"`. |
| `head` | `str` | The branch, tag, or commit to review. |
| `effort` | `str` | `"low"`, `"medium"`, or `"high"`. |
| `graph` | `bool` | Adds context from the [code graph](/docs/engine/reviews/#add-context-from-the-code-graph). |
| `resume` | `str` | The ID of a run to continue. Do not use it with `concurrency` or `overrides`. |
| `profile` | `str` | The name of the connection. Pass it so that `mortis` can resume this run. |
| `on_plan` | function | Called once before analysis, with the number of files and the model. |
| `progress` | function | Called with each [progress event](#progress-events). |
| `concurrency` | `int` | Requests at the same time, from 1 to 8. |
| `overrides` | `dict` | [Settings](#overrides) for this run. |

Returns a [review report](/docs/engine/report-format/#review-report), `mortis.review/v1`.

### review_commits

A shorter form of `review_local` for branches. It always uses `mode="commits"`.

```python
review_commits(
    repository,
    *,
    base,
    head="HEAD",
    connection,
    get_credentials,
    on_plan=None,
    progress=lambda value: None,
    concurrency=None,
    overrides=None,
)
```

The parameters and the result are the same as in [`review_local`](#review_local). To use `effort`, `graph`, `resume`, or `profile`, call `review_local`.

### Modes

| `mode` | What it reviews | `base` | `head` |
| --- | --- | --- | --- |
| `"worktree"` | Staged, unstaged, and new files | Do not set | Do not set |
| `"staged"` | Only the staged changes | Do not set | Do not set |
| `"commits"` | The changes from the common ancestor with `base` to `head` | Required | Optional |
| `"all"` | Every file in the commit `head` | Optional. The commit to read `mortis.toml` from. | Optional |

### Overrides

`overrides` replaces settings for one call. It accepts the keys of the [`[review]` table](/docs/engine/configuration/):

```python
overrides = {
    "review_sensitivity": "low_noise",
    "max_files": 100,
    "token_budget": 200_000,
    "timeout_seconds": 0,
}
```

- `0` removes a limit.
- `incremental` and `skip_unchanged` need `mode="commits"`.
- `code_graph_limits` needs `graph=True`.
- A key or value that is not valid raises `ValueError`.

## Operations

### run

Runs a scan, a verification, a summary, or a project description.

```python
run(
    repository,
    *,
    kind,
    connection,
    get_credentials,
    ref="HEAD",
    profile=None,
    finding_run=None,
    resume=None,
    effort=None,
    rotations=(),
    concurrency=None,
    progress=lambda value: None,
    overrides=None,
    discarded=(),
)
```

| Parameter | Type | What it does |
| --- | --- | --- |
| `repository` | path | The local Git repository. |
| `kind` | `str` | `"scan"`, `"verify"`, `"summary"`, or `"background"`. |
| `connection` | `dict` | The result of [`config.connection`](#configconnection). |
| `get_credentials` | function | Returns the key. |
| `ref` | `str` | The branch, tag, or commit to read. A summary ignores it. |
| `profile` | `str` | The name of the connection. Pass it so that `mortis` can resume this run. |
| `finding_run` | `str` | The ID of a saved review. Required for `"verify"` and `"summary"`. |
| `resume` | `str` | The ID of a run to continue. |
| `effort` | `str` | `"low"`, `"medium"`, or `"high"`. |
| `rotations` | list | The IDs of secrets that you rotated. Only for `"scan"`. |
| `concurrency` | `int` | Requests at the same time, from 1 to 8. Only for `"scan"`. |
| `discarded` | list | The IDs of set-aside earlier findings to remove, from `invalid_history`. Only for `"scan"`. |
| `progress` | function | Called with each [progress event](#progress-events). |
| `overrides` | `dict` | Settings for this run. For a scan, the keys of the [`[scan]` table](/docs/engine/configuration/#configure-scans) except `model`. |

| `kind` | Returns |
| --- | --- |
| `"scan"` | [`mortis.security/v1`](/docs/engine/report-format/#scan-report) |
| `"verify"` | [`mortis.verification/v1`](/docs/engine/report-format/#verification) |
| `"summary"` | [`mortis.summary/v1`](/docs/engine/report-format/#summary) |
| `"background"` | [`mortis.background/v1`](/docs/engine/report-format/#other-results) |

### list_findings

Lists the current findings for the branch or scope of a run. It includes later runs, retries, and decisions.

```python
list_findings(repository, *, run_id, include_history=False)
```

| Parameter | Type | What it does |
| --- | --- | --- |
| `run_id` | `str` | A saved review or scan. |
| `include_history` | `bool` | Adds every decision, in `history`. |

Returns [`mortis.findings/v1`](/docs/engine/report-format/#other-results).

### triage

Records a decision about a finding.

```python
triage(repository, *, run_id, finding_id, state, version, reason)
```

| Parameter | Type | What it does |
| --- | --- | --- |
| `run_id` | `str` | A saved run that contains the finding. |
| `finding_id` | `str` | The `id` of the finding. |
| `state` | `str` | For a review: `"open"` or `"dismissed"`. For a scan: `"open"`, `"false_positive"`, or `"accepted_risk"`. |
| `version` | `int` | The `version` from `list_findings`. |
| `reason` | `str` | Why you decided this, up to 4,000 characters. |

Returns [`mortis.triage/v1`](/docs/engine/report-format/#other-results). Raises `ValueError` if the version is not current.

### list_assessments

Lists the possible findings of a run, and shows which ones you can retry.

```python
list_assessments(repository, *, run_id)
```

Returns [`mortis.assessments/v1`](/docs/engine/report-format/#other-results).

### retry_assessment

Retries one failed assessment with its original code.

```python
retry_assessment(
    repository,
    *,
    run_id=None,
    candidate_id=None,
    resume=None,
    connection,
    get_credentials,
    profile=None,
    progress=lambda value: None,
)
```

| Parameter | Type | What it does |
| --- | --- | --- |
| `run_id` | `str` | The original run. |
| `candidate_id` | `str` | The `candidate_id` from `list_assessments`. |
| `resume` | `str` | The ID of a retry to continue. Use it without `run_id` and `candidate_id`. |
| `connection` | `dict` | The same connection as the original run. |
| `get_credentials` | function | Returns the key. |
| `profile` | `str` | The name of the connection. |
| `progress` | function | Called with each [progress event](#progress-events). |

Returns [`mortis.assessment/v1`](/docs/engine/report-format/#other-results). Raises `ValueError` if the retry is blocked.

## Connections

### config.profile

Loads a connection that `mortis connect` saved.

```python
config.profile(name)
```

Returns the settings as a dictionary. Raises `ValueError` if the connection does not exist. To load all the connections, use `config.load()["connections"]`.

### config.connection

Checks the settings and returns the `connection` that the other functions need. It does not contact the provider.

```python
config.connection(name, settings)
```

| Setting | Required | What it does |
| --- | --- | --- |
| `provider` | Yes | A [preset](/docs/engine/providers/#choose-a-provider), or a name in lowercase. |
| `protocol` | Yes | `"openai"`, `"openai-responses"`, `"anthropic"`, or `"anthropic-bedrock"`. |
| `model` | Yes | The model. |
| `base_url` | Yes, except for Bedrock | The address of the API. |
| `options` | No | The [provider options](/docs/engine/providers/#change-the-options). |
| `api_key_env` | No | The environment variable that holds the key. |
| `headers_env` | No | A dictionary of headers and environment variables. |

### config.credentials

Reads the key from the environment or from the credential vault.

```python
config.credentials(settings)
```

Returns `{"api_key": str, "extra_headers": dict}`. Raises `ValueError` if the key is missing.

You can replace this function with your own. Your function must return the same two fields. For Bedrock with AWS credentials, set `api_key` to `""`.

## Progress events

`progress` receives a dictionary. `phase` tells you what is in progress:

| `phase` | When | Other fields |
| --- | --- | --- |
| `"snapshot"` | A scan copies the files | — |
| `"trivy"` | A scan runs Trivy | — |
| `"graph"` | A review builds the code graph | — |
| `"analysis"` | The model reads the files | `selected_files`, `completed_files`, `failed_files`, `possible_findings`, `active_requests`, `active_paths` |
| `"postprocess"` | Analysis is complete | — |
| `"assessment"` | Mortis checks possible findings | `selected_candidates`, `assessed_candidates`, `confirmed_findings`, `rejected_candidates`, `uncertain_candidates`, `failed_candidates` |
| `"verification"` | A scan checks earlier findings | The same as `"assessment"` |
| `"summary"` | A review writes the summary | The same as `"assessment"` |
| `"report"` | A scan prepares the report | The same as `"assessment"` |
| `"connection_capacity"` | A request starts, waits, or ends | `active_requests`, `waiting_requests` |

## Errors

| Error | When |
| --- | --- |
| `ValueError` | An argument, setting, branch, or connection is not valid, or a run does not exist. |
| `OSError` | Mortis cannot read or write a file. Also covers `TimeoutError`. |
| `InferenceError` | The provider failed during a summary or a project description. |
| `keyring.errors.KeyringError` | The credential vault is locked. |
| `RuntimeError` | You called a function [from async code](/docs/engine/python/#use-it-with-asyncio). |

### Provider errors

`InferenceError` has these attributes:

| Attribute | Type | What it contains |
| --- | --- | --- |
| `code` | `str` | What failed. |
| `retryable` | `bool` | `True` if you can try again. |
| `retry_after` | number or `None` | The seconds to wait, if the provider gave them. |
| `status_code` | `int` or `None` | The HTTP status. |
| `request_id` | `str` or `None` | The ID of the request at the provider. |

These are the most common codes. Reviews do not raise them. They put them in `report["errors"]`.

| `code` | What to do |
| --- | --- |
| `authentication` | Check the key. |
| `quota` | Add credit to your provider account. |
| `rate_limit` | Wait, or lower `concurrency`. |
| `budget` | Raise the token budget. |
| `deadline`, `timeout` | Raise the time limit. |
| `output_limit` | Raise `max_output_tokens`. |
| `endpoint_dns` | Check the address of the provider. |
| `endpoint_policy` | [Allow the endpoint](/docs/engine/providers/#use-a-custom-endpoint). |
| `schema_too_large`, `schema_unsupported` | Use a different model. |
| `malformed_response` | Try again, or use a different model. |

## Run reviews in your own service

If your service has its own jobs, budgets, and storage, you can use only the assessment rules of the Engine. The Code Mortis App does this. The module sends no requests and writes no files.

```python
from mortis_engine.review import assessment_policy as ap

version = ap.ASSESSMENT_POLICY
instructions = ap.instructions(options, context, snapshot, version=version)
```

| Name | What it does |
| --- | --- |
| `ASSESSMENT_POLICY` | The current version of the rules, `"mortis-assessment/v2"`. Save it with each run. |
| `check(version)` | Raises `ValueError` if a saved version is not known. |
| `instructions(options, context, snapshot, *, version)` | Returns the instructions for the model. |
| `output_schema(context)` | Returns the JSON schema of the answer. |
| `validate_response(value, context)` | Checks the answer against the source. |
| `validate_result(value, context)` | Checks a saved result. |
| `refutation(options, result, *, version)` | Returns a text to add for a second check, or `None`. |
| `exact_repeat(context)` | Returns a result if the finding repeats an earlier one, or `None`. |
| `review_rule(path, *, full_tree, prompt_version)` | Returns the built-in rule for a file. |
| `status_on_recurrence(status)` | Returns the status of an earlier finding that a new review confirms again. A `resolved` finding becomes `open`. Other statuses stay. |

When you continue a run, pass the version that you saved.

To start a run with the same rules as `mortis review`, use `new_run`:

```python
from mortis_engine.review.run_policy import new_run

options = new_run(review_sensitivity="balanced", second_pass=None, context_package=None, compares=False)
```

It returns the rule versions, the second pass, and the context package of a new run. `None` selects the Engine default, so pass the value from `mortis.toml` if there is one. Set `compares=True` for an incremental or unchanged-tree review. It raises `ValueError` for a value that `mortis.toml` does not allow. Save the options with the run and pass them back when the run continues.

To check a key or header value before you save it, call `mortis_engine.security.check_new_secret(value, name)`. It raises `ValueError` if the value has fewer than 8 characters. It accepts an empty value.

Your service can also run the Engine workflows on its own jobs. Subclass `mortis_engine.workflow.Session` and override `send`, which dispatches one prepared request. The Engine keeps the request text, the schema, the validation and the repair attempt. `ask` raises `workflow.StageResultError`, a `ValueError`, when an answer fails validation again after the repair attempt. To cancel a workflow, raise `mortis_engine.review.errors.Cancelled` from its `stopped` callback or from your session. `Cancelled` is not a `ValueError`, and no workflow records it as a failed unit. If your service assesses candidates one at a time with `workflows.assess_candidate`, call `workflows.merge_findings(candidates, options, session, previous=...)` once after the last one. It gives each confirmed candidate a `finding_id` and merges duplicates with the same rules as `mortis review`. Pass every finding of earlier reviews as `previous`, and none of the current review. The [Engine README](https://github.com/code-mortis/mortis-engine#readme) lists the workflow functions and the inputs that they accept.

A service that keeps no history between jobs, such as a CI workflow, can carry a finished review to the next job. `History(repo).export_review(run_id)` returns a record with the review and the finding decisions of its scope. In the next job, `History(repo).import_review(record, base=BASE, head=HEAD)` saves it as a finished review of the comparison `--base BASE --head HEAD`. The next review of that comparison can then reuse its coverage and carry its open findings. Both raise `ValueError` for a record that they cannot use. The record holds source text from the report, so protect it as you protect the report. `History` is in `mortis_engine.history`.

To run the code graph parser in your own process, install `mortis-engine[graph]` and import `enrich` from `mortis_engine.code_graph.enrichment`.
