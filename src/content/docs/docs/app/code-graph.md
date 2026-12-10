---
title: Code graph
description: Index a repository to see which files import each other, and give reviews and chat more context.
---

## Explore a code graph

An administrator turns the graph on:

1. Open **Repository settings → Code graph**.
2. Turn on **Code graph** and save. Indexing starts on the default branch.
3. When indexing finishes, open **Code graph** in the repository.

Then any member with access to the repository can explore it:

- **Select a folder** to open it, or search for a file.
- **Highlight a file** to see its imports. Set **Import direction** and **Connection depth** to show more or fewer files.
- **Open the file** to read its source at the indexed commit.

![The code graph focused on reminders.py and its import relationships.](../../../../../assets/details/code-mortis-graph.webp)

## What the graph improves

| Feature | What the graph adds |
| --- | --- |
| [Reviews](/docs/app/reviews/) | Related source as context for the changed files. |
| [Changes](/docs/app/reviews/#browse-the-changes) | Dependencies, definitions, and source of each changed file. |
| [Chat](/docs/app/chat/) | Code structure, and file suggestions after `@`. |
| [MCP](/docs/app/mcp-and-api/) | Source, definitions, and relations for your coding agent. |

Indexing uses no AI tokens. The context that it adds to a review does. Security scans do not use the graph.

## What the graph knows

| Languages | Definitions | Imports between files |
| --- | --- | --- |
| Python, JavaScript, TypeScript | Yes | Yes |
| Go, Rust, Java, C, C++, C#, PHP, Ruby, Bash | Yes | No |

The graph shows imports at one commit. It does not show which function calls another. A file without imports in the graph can still be in use.

## Keep the index current

The App updates the index when the default branch changes. It skips the same files as reviews. In **Changes**, an administrator can choose **Index selected revision** to index a pull request.

| Limit | Default | Maximum |
| --- | --- | --- |
| Files | 1,000 | 5,000 |
| Size of one file | 1 MiB | 4 MiB |
| Total source | 8 MiB | 32 MiB |

A larger file is skipped with a warning. If the repository has too many files or too much source, indexing fails and the previous index stays.

## If indexing fails

Open **Repository settings → Code graph**. The page shows the cause and how to correct it. Then choose **Retry indexing**.
