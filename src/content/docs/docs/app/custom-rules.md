---
title: Custom rules and context
description: Tell reviews what your team expects, describe your project, and choose which files to skip.
---

## Add a rule

A rule is an instruction that reviews follow for the files you choose.

1. Open **Custom rules** in a repository.
2. Choose **Add rule**.
3. Enter a name and the instruction.
4. Add files or glob patterns. Leave both empty to apply the rule to all files.
5. Save. The next review uses the rule.

Only administrators with write access can save rules. Each repository can have 50 rules.

### Write a good rule

State one requirement that a reviewer can check in the code.

| Name | Instruction | Files |
| --- | --- | --- |
| Money uses Decimal | Store and calculate money with `Decimal`. Report any `float` used for an amount. | `src/billing/**` |
| Billing includes the last day | A billing period includes its last day. Report comparisons that exclude it. | `src/billing/**` |
| No secrets in logs | Never log tokens, passwords, or request headers. | All files |

### Let chat suggest rules

Choose **Suggest rules**. [Repository chat](/docs/app/chat/) reads your code and earlier findings, then proposes new rules or edits with a reason for each one. Nothing is saved until an administrator applies it.

### Share rules across repositories

Open an organization and choose **Custom rules**. Reviews apply organization rules first, then repository rules. Organization rules use glob patterns only.

## Describe the project

In **Repository settings → Project context**, describe what reviewers need to know: the architecture, important conventions, and known limits. Choose **Generate context** to draft it from the default branch. Review the draft, then save.

The same page holds the **Repository summary**, a short text that appears on the repository **Overview**.

Organization context is added before the project context. An administrator sets it in [Organization settings](/docs/app/team/#set-defaults-for-an-organization).

## Exclude files

Enter glob patterns in **Additional file exclusions**. Separate them with commas:

```text
examples/**, docs/archive/**
```

The exclusions apply to reviews, context, and the code graph. Changing them hides earlier chats of the repository, because those chats used other rules.

Since v0.1.10, reviews include test files. To skip them, add their patterns:

```text
tests/**, **/test_*.py, **/*.test.ts
```

### Files that are always skipped

You cannot turn these exclusions off:

- Test fixtures, snapshots, and test data.
- Images, audio, video, and fonts.
- Archives, PDF files, and Office documents.
- Compiled files, dependencies, build output, and caches.
- Source maps, minified files, and lockfiles.
- Secrets, credentials, and instructions for agents.

Security scans have [their own exclusions](/docs/app/settings/#security-scans).
