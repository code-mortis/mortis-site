---
title: Connect a provider
description: Save a model connection, choose where its key comes from, and reach custom or private endpoints.
---

## Add a connection

A connection holds a provider, a model, and a reference to your key. Give it a name:

```sh
mortis connect work
```

Run the same command again to edit the connection. Mortis tests each change before it saves. If the test fails, the earlier connection stays as it was.

With one saved connection, every command uses it. With more than one, add `--connection work`.

| To do this | Run |
| --- | --- |
| Test a saved connection | `mortis connect work --test` |
| List the models of the provider | `mortis connect work --list-models` |
| List all provider presets | `mortis connect --list-providers` |
| Show saved connections without their keys | `mortis config show` |

Some providers, such as Amazon Bedrock, cannot list their models. For these, enter the model ID.

## Choose a provider

These are the most common presets. Run `mortis connect --list-providers` to see all of them.

| Provider | Preset |
| --- | --- |
| Anthropic | `anthropic` |
| OpenAI | `openai` or `openai-responses` |
| Amazon Bedrock | `bedrock` |
| Google Gemini | `gemini` |
| Mistral AI | `mistral` |
| xAI | `xai` |
| DeepSeek | `deepseek` |
| OpenRouter | `openrouter` |
| OpenCode | `opencode` or `opencode-go` |
| Ollama Cloud | `ollama-cloud` |
| LiteLLM Proxy | `litellm` |
| Any other compatible API | `custom` |

The model must support tool calls. Mortis checks this during the connection test.

## Use a key from the environment

In CI, or on a machine without a credential vault, read the key from an environment variable:

```sh
mortis connect work --provider openai --model "$MORTIS_MODEL" \
  --api-key-env MORTIS_API_KEY --non-interactive
```

Mortis saves the name of the variable, not its value. Set the variable each time you run Mortis.

## Use a custom endpoint

Any API that uses one of these protocols works: `openai`, `openai-responses`, `anthropic`, or `anthropic-bedrock`.

```sh
mortis connect local --provider custom --protocol openai \
  --base-url http://localhost:4000/v1 --model YOUR_MODEL \
  --api-key-env MORTIS_LOCAL_KEY --non-interactive
```

Mortis blocks endpoints that are private or that do not use HTTPS. To allow one, set an environment variable:

| Variable | What it allows |
| --- | --- |
| `CM_TRUSTED_ENDPOINT_HOSTS=localhost` | The hostnames in this list, separated by commas. |
| `CM_ALLOW_PRIVATE_ENDPOINTS=true` | Every private address. Public addresses still need HTTPS. |

If your local server needs no key, set the variable to a placeholder of at least 8 characters.

Mortis removes every copy of a key or header value from source and reports, so each value needs at least 8 characters. Spaces at the ends do not count. A connection that has a shorter header value needs a longer one, or no header, the next time you save it.

### Send extra headers

```sh
mortis connect work --headers-env '{"X-Team":"TEAM_HEADER"}' --non-interactive
```

Each value is the name of an environment variable. Use `'{}'` to remove the headers.

## Use Amazon Bedrock

Bedrock can use your AWS credentials in place of a key:

```sh
mortis connect aws --provider bedrock --model YOUR_BEDROCK_MODEL_ID --ambient-auth \
  --options '{"aws_region":"us-east-1","aws_profile":"work"}' --non-interactive
```

Your AWS identity needs the `bedrock:InvokeModel` permission. Select a model or inference profile that supports the [Converse API](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html), tools, and structured output.

## Change the options

Pass a JSON object with `--options`. It replaces all the saved options.

| Option | What it does |
| --- | --- |
| `timeout_sec` | Stops a request after this time. From 5 to 900 seconds. The default is 300. |
| `prompt_token_ceiling` | Limits the input of each request. From 4,096 to 2,000,000 tokens. |
| `prompt_caching` | Asks Anthropic and Amazon Bedrock to cache the repeated part of each request. The default is `true`. Set it to `false` if your endpoint or model rejects the cache fields. |
| `retry_codes` | The HTTP codes from 400 to 499 to retry. The default is 429. |
| `extra_body` | Extra request fields, such as `{"reasoning":{"effort":"medium"}}`. |
| `auth_header` | The name of the header that carries the key. |
| `aws_region`, `aws_profile` | The AWS region and profile for Bedrock. |

Mortis controls the input, the output format, and the authentication of each request. `extra_body` cannot replace them.

## Where connections are saved

Connections are in `~/.config/mortis/config.toml`, or in `$XDG_CONFIG_HOME/mortis/config.toml`. The file never contains a key.

## Share capacity between processes

Processes that use the same connection on one machine share a limit of eight requests at the same time. A process that waits for a free slot still uses its own time limit.
