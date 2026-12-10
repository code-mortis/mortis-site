---
title: Settings reference
description: Every repository setting, its default value, and its limits.
---

Administrators with write access change these values in **Repository settings**. The defaults below apply to a new repository, unless your organization sets [its own defaults](/docs/app/team/#set-defaults-for-an-organization).

"Unlimited" removes the App's limit. The limits of your AI provider still apply.

## Pull request reviews

### When reviews run

| Setting | Default | What it does |
| --- | --- | --- |
| **Enable pull request reviews** | Off | Allows reviews in this repository. |
| **Automatically review new commits** | On | Reviews new commits on open pull requests. Drafts and forks are excluded. |
| **Incremental automatic reviews** | Off | Reuses results for unchanged files. Manual reviews and reviews with code graph context still check every file. |
| **Include bot pull requests** | Off | Imports and reviews pull requests from bots. |

### Review behavior

| Setting | Default | What it does |
| --- | --- | --- |
| **Finding sensitivity** | Balanced | **Low noise** reports material bugs. **Balanced** adds edge cases. **Broad** adds minor bugs and rare cases. |
| **Review effort** | Medium | Higher effort gathers more evidence. It takes more time and tokens. |
| **Second pass** | Off | Looks again for missed problems, in all files or in files that already have a finding. |
| **Automatically resolve verified fixes** | Off | Closes a finding when the App verifies its fix. |

### GitHub output

| Setting | Default | What it does |
| --- | --- | --- |
| **Review language** | English | The language of findings and summaries. |
| **Include a diagram in the PR overview** | Off | Adds a collapsed diagram of the change. |
| **Include AI fix prompts** | Off | Adds a prompt for a coding agent to each new comment. |

### Run limits

| Setting | Default | Range |
| --- | --- | --- |
| **Maximum reviewable files** | Unlimited | 1 or more. Above the limit, the whole review is skipped. |
| **Time limit** | Unlimited | 60–3,600 seconds |
| **Parallel review tasks** | 2 | 1–8 |
| **Analysis token budget** | Unlimited | 1,000–5,000,000 |
| **Assessment token budget** | Unlimited | 1,000–5,000,000 |
| **Verification token budget** | Unlimited | 1,000–5,000,000 |
| **Summary time limit** | Unlimited | 60–3,600 seconds |
| **Summary token budget** | Unlimited | 1,000–5,000,000 |

The four token budgets are separate. If a budget runs out, the review stops that stage and keeps the completed results.

## Security scans

| Setting | Default | Range |
| --- | --- | --- |
| **Scan reasoning effort** | High | Low, medium, high |
| **AI path exclusions** | None | Glob patterns. Trivy still checks these files. |
| **Scan time limit** | Unlimited | 60–3,600 seconds |
| **Parallel scan tasks** | 4 | 1–8 |
| **Total scan token budget** | Unlimited | 1,000–5,000,000 |
| **Maximum output tokens per response** | Automatic | 1–1,000,000 |
| **Scan assessment token budget** | No separate cap | 1,000–5,000,000 |
| **Scan verification token budget** | No separate cap | 1,000–5,000,000 |

## Chat

| Setting | Default |
| --- | --- |
| **Enable repository chat** | On |
| **Default connection** and **model** | The repository's AI connection |
| **Total tokens per message** | 1,000,000 |
| **Response timeout** | 1,800 seconds |
| **Active requests** in the repository | 5 |
| **Question length** | 50,000 characters |
| **Prior messages** that the model reads | 20 |
| **Evidence size** | 600,000 bytes |

The other chat limits are unlimited by default. They cover output tokens, queue time, messages, answers, generated files, source files, and saved records.

## AI defaults

Choose the **Default AI connection** for reviews and scans. **Model override** replaces the model of that connection in this repository. You can select a different connection each time you start a scan.

## Project context

See [Custom rules and context](/docs/app/custom-rules/#describe-the-project).

## Code graph

See [Code graph](/docs/app/code-graph/#keep-the-index-current).

## AI connections

Administrators manage connections in **Settings → AI connections**. A connection that a repository or organization uses cannot be deleted.

| Field | What it does |
| --- | --- |
| **Provider** | A preset that fills in the protocol and URL. Choose **Custom endpoint** for any other API. |
| **API key** | Saved encrypted. Bedrock can use the AWS credentials of the worker instead. |
| **Default model** | Used when the repository has no override. |
| **Extra headers JSON** | Additional request headers, saved encrypted. |
| **Provider options JSON** | `extra_body`, `retry_codes`, `auth_header`, `aws_region`, `aws_profile`, and `timeout_sec`. |

Claude models, from Anthropic or Amazon Bedrock, need App v0.1.9 or later.
