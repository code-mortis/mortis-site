---
title: MCP and REST API
description: Let your coding agent read saved findings, or use the App from a script.
---

## Connect scripts and agents

| You want to | Use |
| --- | --- |
| Ask a coding agent about findings or code | MCP |
| Call the App from a script or CI job | REST API |

## Connect your coding agent

### Turn on MCP

An administrator does this once:

1. Open **Settings → MCP access**.
2. Turn on **Enable MCP** and the tool groups that your team needs.
3. Save.

Leave **Allowed client domains** empty so that Claude Code and Codex CLI can register automatically. If you list domains, include `claude.ai` for Claude Code.

### Add the server

Choose **Installation instructions** to copy your URL, or a prompt that sets up the agent for you.

For Claude Code:

```sh
claude mcp add --transport http codemortis https://your-host/mcp
```

For Codex CLI, add this to `config.toml`:

```toml
[mcp_servers.codemortis]
url = "https://your-host/mcp"
oauth_resource = "https://your-host/mcp"
```

Then sign in:

```sh
codex mcp login codemortis --oauth-client-registration dcr
```

Any other client needs Streamable HTTP and OAuth with PKCE.

### Approve access

The browser opens an approval page. Select permissions and repositories for each tool group. Grant only what the agent needs; you can revoke it later under **MCP access**.

### Ask your agent about saved evidence

Name the repository and the pull request or scan. For example:

```text
Explain the highest-severity open finding in pull request 42 of acme/ledger.
Cite the path and lines, and list any file that the review skipped.
```

## Tool groups and permissions

| Group | Permission | What it allows |
| --- | --- | --- |
| **Reviews** | `reviews:read` | Read pull requests, runs, findings, and coverage. |
| | `reviews:write` | Resolve or reopen findings, and ignore pull requests. |
| | `reviews:run` | Start, retry, or stop reviews. |
| | `reviews:manage` | Change review settings. Administrators only. |
| **Security** | `security:read` | Read scans, findings, and reports. |
| | `security:write` | Change the state of findings. |
| | `security:run` | Start, retry, or stop scans. |
| | `security:issues` | Draft and publish GitHub issues. |
| **Code** | `code:read` | Read indexed source, definitions, and relations. Needs the [code graph](/docs/app/code-graph/). |
| **Management** | `connections:manage` | Manage AI connections. |
| | `instance:manage` | Manage members and GitHub installations for the whole instance. Administrators only. |

Some actions also need your approval in the browser: to publish an issue, remove a member, remove a GitHub installation, or delete an AI connection.

### Workflow guides

The server includes three guides that tell an agent how to use the tools well. The agent calls `get_workflow_guide` to list or read them.

| Guide | What it does | Permission |
| --- | --- | --- |
| `explain-pr-review` | Explains a saved review. | `reviews:read` |
| `prioritize-security-findings` | Ranks the findings of a scan. | `security:read` |
| `trace-change-impact` | Compares two indexed commits. | `code:read` |

### Follow long work

A review, scan, or background draft can finish after your agent disconnects. Grant both read and run permissions so the agent can check the result.

- Clients with MCP Tasks (revision `2026-07-28`) receive a task ID. They can also read the guides as MCP Skills and ask you for missing fields.
- Other clients receive a run, scan, or job ID. They pass it to `reviews_get_run`, `security_get_scan`, or `reviews_get_background_status`.

If the server is busy, it returns HTTP 429 with `Retry-After: 2`. To raise the limit, see [environment variables](/docs/app/operations/#environment-variables).

## Use the REST API

1. Open **Settings → API tokens** and choose **New token**. If you signed in more than 15 minutes ago, sign in again.
2. Select an expiration, permissions, and repositories.
3. Copy the token. The App shows it only once.
4. Send it in each request:

```sh
curl https://reviews.example.com/api/v1/repositories \
  -H "Authorization: Bearer $CODE_MORTIS_TOKEN"
```

A token acts as you, but only for the repositories and permissions that you selected. It expires after 30 days by default and after 365 days at most. You can have 20 active tokens.

| Permission | What it allows |
| --- | --- |
| `repositories:read` | List repositories. |
| `reviews:read`, `reviews:write`, `reviews:run` | Read, update, or start reviews. |
| `security:read`, `security:write`, `security:run` | Read, triage, or start scans. |
| `connections:read` | List AI connections, without their keys. |
| `analytics:read` | Read analytics. |

Settings, chat, members, and GitHub issues need a browser session. Tokens cannot use them.

Your instance serves the full schema at `/api/openapi.json`. The [Noodle collection](https://github.com/code-mortis/code-mortis/tree/main/collections/code-mortis) has ready-made requests.
