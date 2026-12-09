---
title: Deployment and setup
description: Start the Docker Compose stack, install your GitHub App, and connect an AI provider.
---

## Deploy with Docker Compose

You need Docker Compose, Python 3.12 or newer to generate the environment file, a GitHub account that can register a GitHub App, and a public HTTPS hostname that GitHub can reach.

Download `compose.yaml` and `manage.py` from the [v0.1.10 GitHub Release](https://github.com/code-mortis/code-mortis/releases/tag/v0.1.10) and save them in one directory. The Compose file pulls `codemortis/code-mortis:0.1.10` from Docker Hub for Linux `amd64` and `arm64`.

```sh
python3 manage.py init-env --owner YOUR_GITHUB_LOGIN --url https://reviews.example.com
docker compose pull
docker compose up -d --wait
```

Point your HTTPS reverse proxy at `127.0.0.1:8080` on the Compose host. The proxy must not buffer or time out long-lived streaming responses, because chat answers stream to the browser. Have the proxy send `X-Forwarded-Proto`, and set `FORWARDED_ALLOW_IPS` in `.env` to the IPs or networks the proxy connects from. Without this, the API treats requests as HTTP and rejects personal API tokens. Use the exact browser origin in `--url` so GitHub sign-in, installation callbacks, and webhooks reach the instance. Keep the generated `.env` private and preserve `CM_ENCRYPTION_KEY` with your PostgreSQL backups so saved credentials can be decrypted after a restore. For a Git-based Coolify deployment, follow the [Coolify instructions in the app README](https://github.com/code-mortis/code-mortis#deploy-with-coolify).

### Upgrade an existing deployment

If you use MCP on v0.1.2 or earlier, let any work authorized by an existing MCP grant finish before upgrading if you want to keep its results. The migration disables MCP, revokes grants for the legacy endpoints, and cancels unfinished work authorized by those grants.

Back up PostgreSQL and `CM_ENCRYPTION_KEY`. Replace `compose.yaml` and `manage.py` in the existing project directory and keep its `.env` and volumes. Run `docker compose pull` followed by `docker compose up -d --wait --remove-orphans`. The migration service applies database upgrades at startup. The `--remove-orphans` flag removes the retired graph containers from older source deployments.

Upgrading from v0.1.9 adds no migrations and no environment variables. Drain review, chat and code graph work first. v0.1.10 fixes reviews that saved no findings when **Incremental automatic reviews** was on. For an affected run, retry its assessment after the upgrade. New reviews include test files, and every repository with Code Graph enabled indexes again.

Upgrading from v0.1.6 adds no migrations and no environment variables. Drain review, chat and code graph work first. v0.1.8 and v0.1.9 fix reviews, scans, and chat on Claude connections. Reviews started before the upgrade keep their assessment rules, and the first incremental review analyzes all eligible files.

Upgrading from v0.1.5 adds the organization settings, custom rules and budget tables, and does not change existing repository settings. Drain review, chat and code graph work first. The file policy changes in this release, so a review that resumes after the upgrade stops and keeps its saved results, saved repository chats are hidden but kept in the database, and every repository with Code Graph enabled indexes again.

Upgrading from v0.1.4 adds a `chat-worker` service and the repository chat tables. Repository chat stays off for existing repositories until an administrator turns it on. Upgrading from v0.1.3 also adds the `mcp_tasks` table and keeps existing MCP grants. If you upgraded from v0.1.2 or earlier, enable MCP again and authorize one connection per client. See the [MCP setup guide](/docs/app/mcp-and-api/#connect-scripts-and-agents).

For Coolify, set the shared image anchor in `compose.coolify.yaml` to the published version and redeploy the same resource. From v0.1.4 or earlier, use the updated `compose.coolify.yaml` for the chat worker and for worker and scheduler health checks.

### Size MCP database connections

Each API process has a separate MCP database pool with six connections by default, zero overflow, and a one-second checkout timeout. If you change `CM_MCP_DB_POOL_SIZE`, include that many connections for each API process when sizing PostgreSQL alongside the regular web and worker pools.

### Set chat concurrency

The `chat-worker` runs four chats at a time, with at most two for each repository. To change it, set `CM_CHAT_CONCURRENCY` in `.env` so the worker and the dispatcher use the same value, then recreate the stack.

### Configure optional Sentry reporting

Starting with App v0.1.1, set the public `CM_SENTRY_FRONTEND_DSN` in `.env` and recreate the API container to change browser reporting at runtime. In Coolify, set it in the runtime environment and redeploy. Set `CM_SENTRY_DSN` separately for backend reporting. `CM_SENTRY_ENVIRONMENT` and `CM_SENTRY_RELEASE` apply to both.

### Run a local development instance

Use a separate GitHub App and a dedicated [Smee channel](https://smee.io/) to relay GitHub webhooks to localhost. From a checkout of the App repository, run:

```sh
python3 backend/code_mortis/manage.py init-env \
  --output .env.dev --owner YOUR_GITHUB_LOGIN \
  --url http://localhost:5173 --webhook-url https://smee.io/YOUR_CHANNEL
docker compose --env-file .env.dev -f compose.dev.yaml --profile webhooks up -d --build
```

Open `http://localhost:5173` for the same setup flow, using the bootstrap token from `.env.dev`.

## Connect GitHub and an AI provider

1. Open the instance, enter `CM_BOOTSTRAP_TOKEN` from the generated environment file, and choose **Register GitHub App**. Finish registration on GitHub, then use **Continue with GitHub** to sign in.
2. In **Settings → GitHub**, choose **Install on GitHub** and select the repositories the app can access. Connect the installation so Code Mortis can sync them.
3. In **Settings → AI connections**, choose **Add connection** and configure a shared connection for OpenAI-compatible APIs, Anthropic, or Amazon Bedrock. Use **Test connection** to verify that the instance can use the provider. Use App v0.1.9 or later with Claude connections (Anthropic or Bedrock): v0.1.8 added support for reviews, scans, and chat, and v0.1.9 fixed chat answers that failed as malformed. By default, provider URLs must use HTTPS and a public address. For a trusted provider on a private network or plain HTTP, set `CM_ALLOW_PRIVATE_ENDPOINTS=true` in `.env`, or list its hostname in `CM_TRUSTED_ENDPOINT_HOSTS`, then recreate the stack.
4. Open a repository. Under **Repository settings → AI defaults**, select the shared connection. Under **Pull request reviews**, turn on **Enable pull request reviews** and save.
