---
title: Team and organizations
description: Invite people, understand who can do what, and share settings across repositories.
---

## Add a person

1. Open **Settings → Team**.
2. Choose **Add member** and enter their GitHub login.
3. Select **Member** or **Administrator**.

The person signs in with GitHub. They see only the repositories that they can access there.

To remove a person, choose **Remove** in their actions menu. This ends their sessions and cancels their unfinished reviews.

## Who can do what

Two things decide what a person can do: their **role** in the App and their **access** to the repository on GitHub.

| Task | Role | GitHub access |
| --- | --- | --- |
| Read reviews, scans, and analytics | Any | Read |
| Use repository chat | Any | Read |
| Connect an agent or create an API token | Any | Read |
| Start or stop a review or scan | Any | Write |
| Change the status of a finding | Any | Write |
| Publish a GitHub issue | Any | Write |
| Change repository settings and rules | Administrator | Write |
| Change organization settings and rules | Administrator | — |
| Manage AI connections, GitHub, members, and MCP | Administrator | — |

## Set defaults for an organization

Open an organization and choose **Organization settings**. Some values are copied once. Others apply all the time.

| Values | How they apply |
| --- | --- |
| Review, scan, and chat defaults, AI connection, model | **Copied** to each new repository. Later changes do not affect it. |
| Project context and file exclusions | **Added** to every repository, always. |
| Custom rules | **Added** before the rules of every repository, always. |

Reviews stay off in a new repository until an administrator turns them on.

### Apply defaults to existing repositories

1. Save the organization settings.
2. Choose **Apply to existing repositories**.
3. Read the preview. It shows what changes in each repository.
4. Confirm.

Repositories that you cannot write to on GitHub are skipped.

## Watch the token budget

In **Organization settings → Budget**, set a **Monthly token cap**. Administrators receive a notification at 80% and at 100%. The budget never stops a review, scan, or chat.

The month starts on day 1 in UTC. The total includes reviews, summaries, scans, chat, and context drafts.
