---
title: Python library
description: Preview, review, and scan a repository from your own Python program.
---

The `mortis` command is built on this library. Both return the same data and share the same connections and history.

## Install the library

You need Python 3.13, 3.14, or 3.15, and Git on your `PATH`.

```sh
uv add mortis-engine
```

Without uv, run `python -m pip install mortis-engine`.

## Preview a review

A preview needs no API key and sends nothing. It is a good first test:

```python
from mortis_engine.review import preview_local

plan = preview_local(".", mode="commits", base="main")

for file in plan["selected_files"]:
    print("Review:", file["path"])
for file in plan["excluded_files"]:
    print("Skip:", file["path"], file["reason"])
```

```text title="Output"
Review: src/billing/reminders.py
Review: tests/test_reminders.py
Skip: uv.lock mandatory_exclusion
```

The first argument is the path of the repository. `mode` chooses [what to review](/docs/engine/python-api/#modes).

## Connect to your model

Each call that uses a model needs two arguments:

- `connection`: the provider and the model.
- `get_credentials`: a function that returns your key. Mortis calls it only when it needs the key.

### Use a saved connection

If you ran [`mortis connect work`](/docs/engine/providers/), load that connection:

```python
from mortis_engine import config

settings = config.profile("work")
connection = config.connection("work", settings)

def get_credentials():
    return config.credentials(settings)
```

### Use an environment variable

To use no saved files, write the settings in your program:

```python
import os

from mortis_engine import config

settings = {
    "provider": "openai",
    "protocol": "openai",
    "base_url": "https://api.openai.com/v1",
    "model": os.environ["MORTIS_MODEL"],
    "api_key_env": "OPENAI_API_KEY",
}
connection = config.connection("work", settings)

def get_credentials():
    return config.credentials(settings)
```

### Use your own secret manager

Return a dictionary with these two fields:

```python
def get_credentials():
    return {"api_key": read_secret("openai"), "extra_headers": {}}
```

Do not print or save the result.

## Run a review from Python

```python
from mortis_engine.review import review_local

report = review_local(
    ".",
    mode="commits",
    base="main",
    connection=connection,
    get_credentials=get_credentials,
)

for finding in report["findings"]:
    print(f"{finding['severity']}: {finding['path']}:{finding['start_line']}")
    print(finding["content"])
```

```text title="Output"
high: src/billing/reminders.py:6
Invoices due on the last day of the period are skipped.
```

Without `mode`, Mortis reviews the changes that you did not commit.

### Change the settings for one run

```python
report = review_local(
    ".",
    mode="commits",
    base="main",
    connection=connection,
    get_credentials=get_credentials,
    effort="high",
    overrides={"review_sensitivity": "low_noise", "max_files": 100},
)
```

`overrides` accepts the keys of the `[review]` table in [`mortis.toml`](/docs/engine/configuration/).

### Review only what is new

```python
report = review_local(
    ".",
    mode="commits",
    base="main",
    connection=connection,
    get_credentials=get_credentials,
    overrides={"incremental": True, "skip_unchanged": True},
)
print(report["status"], report["comparison"]["strategy"])
```

Use the same branch names each time. Mortis uses them to find the earlier review.

### Show the progress

```python
def show(event):
    if event["phase"] == "analysis":
        print(f"{event['completed_files']} of {event['selected_files']} files")

report = review_local(
    ".",
    mode="commits",
    base="main",
    connection=connection,
    get_credentials=get_credentials,
    progress=show,
)
```

## Interpret the result

A review returns a dictionary. **An empty list of findings does not always mean that the code is correct.** Check `status` first:

```python
if report["status"] == "completed":
    print(len(report["findings"]), "findings")
elif report["status"] == "skipped":
    print("Nothing to review")
else:
    print("Not complete:", report["errors"], report["stage_errors"])
```

| Status | Meaning |
| --- | --- |
| `completed` | Every selected file was reviewed. |
| `partial` | Some work failed. The findings are valid, but some can be missing. |
| `failed` | No file was reviewed. |
| `skipped` | There was nothing to review, nothing changed, or there were too many files. |

If there were too many files, `report["coverage"]["waived"]` is not empty. Keep `report["run_id"]` for later work. The [report format](/docs/engine/report-format/#review-report) describes every field.

## Scan a commit or follow up on a review

All the other operations use one function, `run`:

```python
from mortis_engine.operations import run

scan = run(".", kind="scan", connection=connection, get_credentials=get_credentials)
print(scan["grade"], scan["problems"])
```

A scan needs [Trivy 0.76.2](/docs/engine/scans/#before-you-start). `grade` is `None` if the scan is not complete.

| `kind` | What it does | Needs |
| --- | --- | --- |
| `"scan"` | Scans a commit | Trivy |
| `"verify"` | Checks if the findings of a review are fixed | `finding_run` |
| `"summary"` | Writes a new summary of a review | `finding_run` |
| `"background"` | Describes the project | — |

```python
check = run(
    ".",
    kind="verify",
    finding_run=report["run_id"],
    connection=connection,
    get_credentials=get_credentials,
)
for item in check["verifications"]:
    print(item["finding_id"], item["verdict"])
```

## Read findings and record decisions

These functions read local history. They need no connection.

```python
from mortis_engine.operations import list_findings, triage

current = list_findings(".", run_id=report["run_id"])
finding = current["findings"][0]

triage(
    ".",
    run_id=report["run_id"],
    finding_id=finding["id"],
    version=finding["version"],
    state="dismissed",
    reason="The caller adds one day.",
)
```

If the finding changed after you read it, `triage` raises `ValueError`. Read it again.

## Recover one failed assessment

```python
from mortis_engine.operations import list_assessments, retry_assessment

for item in list_assessments(".", run_id=report["run_id"])["candidates"]:
    if item["retry_eligible"]:
        retry_assessment(
            ".",
            run_id=report["run_id"],
            candidate_id=item["candidate_id"],
            connection=connection,
            get_credentials=get_credentials,
        )
```

## Handle errors

```python
from mortis_engine.llm_http import InferenceError

try:
    summary = run(
        ".",
        kind="summary",
        finding_run=report["run_id"],
        connection=connection,
        get_credentials=get_credentials,
    )
except InferenceError as error:
    print("The provider failed:", error.code)
except (ValueError, OSError) as error:
    print("Mortis cannot run:", error)
```

Reviews and scans do not raise an error when the provider fails. They return a report with the status `partial` or `failed`. See [all the errors](/docs/engine/python-api/#errors).

## Use it with asyncio

The functions are synchronous. In an async program, run them in a thread:

```python
import asyncio

async def main():
    return await asyncio.to_thread(
        review_local, ".", connection=connection, get_credentials=get_credentials,
    )
```

If you call them directly from an async function, Python raises `RuntimeError`.
