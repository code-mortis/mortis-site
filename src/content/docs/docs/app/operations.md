---
title: Upgrade and troubleshoot
description: Keep your instance current, back it up, and solve common problems.
---

## Upgrade the App

1. Wait until running reviews, chats, and index jobs finish.
2. Back up PostgreSQL and `CM_ENCRYPTION_KEY`.
3. Download `compose.yaml` and `manage.py` from the [v0.1.10 release](https://github.com/code-mortis/code-mortis/releases/tag/v0.1.10). Replace the old files. Keep `.env` and the volumes.
4. Restart the stack. Database migrations run at startup.

   ```sh
   docker compose pull
   docker compose up -d --wait --remove-orphans
   ```

For Coolify, set the image version in `compose.coolify.yaml` and redeploy the same resource.

### What changes in each version

Find your current version. Read its row and every row above it.

| Upgrading from | What to expect |
| --- | --- |
| **v0.1.9** | Reviews include test files. Every code graph indexes again. If **Incremental automatic reviews** lost findings, retry the assessment of that run. |
| **v0.1.8** or **v0.1.7** | Fixes for Claude connections. |
| **v0.1.6** | The first incremental review checks all files. Reviews already in progress keep their earlier rules. |
| **v0.1.5** | Adds organization settings. The file policy changes: earlier chats are hidden, code graphs index again, and an interrupted review must start again. |
| **v0.1.4** | Adds the `chat-worker` service. Chat stays off in existing repositories. On Coolify, use the updated `compose.coolify.yaml`. |
| **v0.1.3** | Adds a table for MCP tasks. Existing MCP access continues to work. |
| **v0.1.2** or earlier | MCP is turned off, its access is revoked, and its unfinished work is canceled. Let that work finish first. Then turn MCP on and [connect each client again](/docs/app/mcp-and-api/#connect-your-coding-agent). |

## Back up the App

Save these two together. One is not useful without the other.

- The **PostgreSQL** database.
- The **`CM_ENCRYPTION_KEY`** value in `.env`.

You do not need to save the code graph, because the App can index again. If you do save it, keep the `code-graph-data` volume and the database from the same time.

## Services

| Service | What it does |
| --- | --- |
| `api` | Serves the web app, the API, MCP, and webhooks. |
| `review-worker` | Runs reviews. |
| `security-worker` | Runs scans. |
| `verification-worker` | Checks whether findings are fixed. |
| `summary-worker` | Writes summaries. |
| `chat-worker` | Answers chats. |
| `sync-worker` | Syncs GitHub and indexes code graphs. |
| `scheduler` | Starts periodic jobs. |
| `migrate` | Upgrades the database, then stops. |
| `postgres`, `redis` | Store data and queues. |

For monitoring, `/health/live` checks that the API runs. `/health/ready` also checks PostgreSQL and Redis.

## Environment variables

Set these in `.env`, then recreate the stack. `init-env` creates the required values.

| Variable | Default | What it does |
| --- | --- | --- |
| `CM_PUBLIC_URL` | Required | The exact address of the App in the browser. |
| `CM_ENCRYPTION_KEY` | Generated | Encrypts saved credentials. Never change it. |
| `CM_BOOTSTRAP_TOKEN` | Generated | Unlocks the first setup. |
| `CM_OWNER_GITHUB_LOGIN` | Required | The first administrator. |
| `CM_PORT` | `8080` | The local port of the App. |
| `FORWARDED_ALLOW_IPS` | — | The IPs or networks of your proxy. |
| `CM_SESSION_DAYS` | `7` | How long a sign-in lasts, 1–30 days. |
| `CM_CHAT_CONCURRENCY` | `4` | Chats that run at the same time. Each repository runs two at most. |
| `CM_ALLOW_PRIVATE_ENDPOINTS` | `false` | Allows AI providers on your private network. |
| `CM_TRUSTED_ENDPOINT_HOSTS` | — | Hostnames of AI providers that you trust. |
| `CM_MCP_MAX_CONCURRENT_REQUESTS` | `2` | MCP requests at the same time, for each API process. |
| `CM_MCP_DB_POOL_SIZE` | `6` | Database connections for MCP, for each API process. Include them when you size PostgreSQL. |
| `CM_SENTRY_DSN`, `CM_SENTRY_FRONTEND_DSN` | — | Optional error reports from the server and the browser. |
| `CM_SENTRY_ENVIRONMENT`, `CM_SENTRY_RELEASE` | `production`, — | Labels for those reports. |

## Solve common problems

Administrators can also read **Recent background errors** at the bottom of **Settings**.

| Problem | What to do |
| --- | --- |
| A person cannot sign in | Add their GitHub login in **Settings → Team**. |
| A repository is missing | Check that the GitHub App is installed on it. Then sync the installation in **Settings → GitHub**. |
| A review does not start | Check that reviews are on and a connection is selected. Then check that the pull request is not [a draft, fork, bot, or ignored](/docs/app/reviews/#when-a-review-starts). |
| A review is skipped because it has too many files | Raise **Maximum reviewable files**, or [review it once without the limit](/docs/app/reviews/#when-a-review-stops). |
| Fixed findings stay open on GitHub | Give the GitHub App **Contents: Read and write** and approve the change on GitHub. |
| The App does not receive GitHub events | Compare the webhook endpoint in **Settings → GitHub** with your public address. |
| Chat answers appear all at once | Turn off response buffering in the proxy. |
| An API token is rejected | [Configure the proxy](/docs/app/deployment/#configure-the-reverse-proxy) to send `X-Forwarded-Proto`. |
| A model on your network is blocked | Set `CM_ALLOW_PRIVATE_ENDPOINTS` or `CM_TRUSTED_ENDPOINT_HOSTS`. |
