---
title: Repository chat
description: Ask about your code and findings, get answers with sources, and turn an answer into an action.
---

## Ask about a repository

1. Open **Repository chat** in a repository.
2. Type a question and press `Enter`. Press `Shift+Enter` for a new line.
3. Open a source below the answer to check it.

Any member who can read the repository on GitHub can use chat. Your chats are private to you.

### Questions to try

- "Explain this repository's architecture and main entry points."
- "Draw a flow diagram of the login process."
- "Which critical and high findings are still open, and how do I fix them?"
- "Summarize the changes in this pull request. What could break?"
- "Plan how to add export to CSV."

Type `@` to mention a file or an open pull request. File suggestions need the [code graph](/docs/app/code-graph/).

## Choose what the chat reads

Select the scope before your first message:

| Scope | How to start |
| --- | --- |
| The repository | Start a new chat. |
| One pull request | Choose **Ask about this PR**, or select it in the scope menu. |
| One branch | Select it in the scope menu. |
| One finding | Choose **Ask about this finding** in the finding. |

A chat reads the code at one commit and keeps that commit. If the repository moves on, choose **New chat on latest revision**.

You can also choose the model and the reasoning effort for each message. The chat remembers your last choice in this browser.

## What an answer can contain

| Result | What you can do with it |
| --- | --- |
| **Sources** | Open the code, review, or scan behind the answer. |
| **Plan or file** | Download it, or ask for a revision. |
| **Chart or diagram** | Copy or download it. |
| **Review rules** | Apply them to [Custom rules](/docs/app/custom-rules/). Administrators only. |
| **Action** | Confirm it, as described below. |

Find everything that your chats created in this repository under **All artifacts**.

## Act from an answer

Chat can propose three actions:

- Start a review of a pull request.
- Run a security scan.
- Change the status of a finding.

**Nothing happens until you confirm.** The App then checks your GitHub permissions again. To dismiss a finding or change a security finding, write your own reason.

## Turn chat on or off

Chat is on for new repositories. It is off for repositories that the App knew before v0.1.5.

Administrators change this in **Repository settings → Chat**. The same page sets the default model and [the chat limits](/docs/app/settings/#chat). When chat is turned off, active answers stop. Saved chats return when chat is turned on again.

## If a chat disappears

A chat is hidden when the repository's file exclusions change, because it used the earlier rules. The same applies after an upgrade that changes the file policy. Start a new chat.
