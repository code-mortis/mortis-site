---
title: Install the App
description: Start the App with Docker Compose, register your GitHub App, and connect an AI provider.
---

## Before you start

You need:

- A server with Docker Compose, on Linux `amd64` or `arm64`.
- Python 3.12 or newer, to generate the environment file.
- A public HTTPS hostname that GitHub can reach.
- A GitHub account that can register a GitHub App.
- An API key from an [AI provider](#choose-a-provider).

## Deploy with Docker Compose

1. Download `compose.yaml` and `manage.py` from the [v0.1.10 GitHub Release](https://github.com/code-mortis/code-mortis/releases/tag/v0.1.10). Save both files in one directory.

2. Generate the environment file. Use your GitHub login and the exact address that you will open in the browser.

   ```sh
   python3 manage.py init-env --owner YOUR_GITHUB_LOGIN --url https://reviews.example.com
   ```

3. Start the App. Compose pulls `codemortis/code-mortis:0.1.10` from Docker Hub.

   ```sh
   docker compose pull
   docker compose up -d --wait
   ```

4. Point your HTTPS reverse proxy at `127.0.0.1:8080`.

5. Save a copy of `.env` in a private place. Without its `CM_ENCRYPTION_KEY`, you cannot read the saved credentials in a database backup.

### Configure the reverse proxy

- **Send `X-Forwarded-Proto`.** In `.env`, set `FORWARDED_ALLOW_IPS` to the IPs or networks that the proxy connects from. Without this, the App sees HTTP requests and rejects API tokens.
- **Do not buffer responses or close long connections.** Chat answers stream to the browser.

### Deploy with Coolify

Follow the [Coolify instructions in the App README](https://github.com/code-mortis/code-mortis#deploy-with-coolify).

## Connect GitHub and an AI provider

1. **Register the GitHub App.** Open your address, enter the `CM_BOOTSTRAP_TOKEN` value from `.env`, and choose **Register GitHub App**. To register it under an organization, enter the organization name first.
2. **Sign in.** Choose **Continue with GitHub**. The account you passed to `--owner` becomes the first administrator.
3. **Connect repositories.** In **Settings → GitHub**, choose **Install on GitHub**, select the repositories, and connect the installation.
4. **Add a model.** In **Settings → AI connections**, choose **Add connection**. Then use **Test connection** to check it.
5. **Turn on reviews.** Open a repository. In **Repository settings → AI defaults**, select the connection. Under **Pull request reviews**, turn on **Enable pull request reviews** and save.

Next, [review a pull request](/docs/app/reviews/) or [invite your team](/docs/app/team/).

### GitHub App permissions

The registration form requests these permissions:

| Permission | Access | Why the App needs it |
| --- | --- | --- |
| Contents | Read and write | Read the code. Resolve and reopen review threads. |
| Pull requests | Read and write | Read pull requests and post comments. |
| Checks | Read and write | Show the review status in GitHub. |
| Issues | Read and write | Publish a security finding as an issue. |
| Metadata and members | Read | Find repositories and check access. |

### Choose a provider

A connection uses one of these protocols: OpenAI, OpenAI Responses, Anthropic, or Anthropic on Amazon Bedrock. The form includes about 30 presets, such as Anthropic, OpenAI, Gemini, Mistral, DeepSeek, OpenRouter, LiteLLM, and Ollama Cloud. Select **Custom endpoint** for any other compatible API.

Provider URLs must use HTTPS and a public address. To use a model on your own network, set `CM_ALLOW_PRIVATE_ENDPOINTS=true` in `.env`, or list its hostname in `CM_TRUSTED_ENDPOINT_HOSTS`. Then recreate the stack.

Connections are shared. Only administrators can add, test, edit, or delete one. For every field, see [AI connection options](/docs/app/settings/#ai-connections).

## Run a local development instance

Use a separate GitHub App and a [Smee channel](https://smee.io/) that sends GitHub webhooks to your computer. From a checkout of the App repository, run:

```sh
python3 backend/code_mortis/manage.py init-env \
  --output .env.dev --owner YOUR_GITHUB_LOGIN \
  --url http://localhost:5173 --webhook-url https://smee.io/YOUR_CHANNEL
docker compose --env-file .env.dev -f compose.dev.yaml --profile webhooks up -d --build
```

Open `http://localhost:5173` and enter the bootstrap token from `.env.dev`.

## Upgrade an existing deployment

See [Upgrade and troubleshoot](/docs/app/operations/#upgrade-the-app).
