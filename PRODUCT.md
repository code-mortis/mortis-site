# Code Mortis

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro with Starlight documentation and the existing React integration. The production landing and comparison page use Astro components and CSS.

## Product Purpose

Introduce Code Mortis, explain Mortis Engine through review evidence and practical examples, and document the CLI, Python library, GitHub Action, and self-hosted Code Mortis App.

## Users

Developers evaluating code review and repository security tools, and developers integrating or running Mortis Engine.

## Capabilities and Constraints

Current site content describes local Git reviews, source evidence, security scans, review coverage, saved runs, Markdown and JSON exports, fix verification, triage, resumability, optional code graphs, and saved AI connections. Previews run locally. Analysis sends eligible source and diffs to the selected AI provider.

Engine facts must be checked against the sibling mortis-engine repository when changing product claims. The CLI and Python library are published on PyPI. The website's comparisons have dated source links and do not establish benchmark results.

The blog is not available. Its navigation links and article placeholder were removed at the user's request.

## Brand Commitments

Code Mortis is an English-language website built around the orange crow logo. The Review Desk homepage opens with a light, centered hero: "Every finding points to the line." A sample pull request shows Mortis pointing to the exact line, with an animated orange crow on its frame that eats the ladybugs crawling around the card. The setup guides and the repository tour with native App captures follow.

The user requests simple, focused changes and rejects overengineering. Preserve the established typography, open rows, and shared navigation when extending existing pages.

## Evidence on Hand

- Engine README and implementation in ../mortis-engine, plus the linked PyPI package.
- Populated guides under src/content/docs/docs/.
- Dated comparisons in src/content/comparison.md and src/content/comparison-tools.ts.
- Orange crow wordmarks under src/assets/orange/ and brand assets under public/brand/orange/.
- The animated left-facing crow and simple two-spotted ladybug in src/components/RavenHunt.astro.
- Browser captures from this conversation covering the landing, comparison, docs, mobile navigation, and crow animation.

Customer endorsements, performance rankings, and cost or speed benchmarks require new evidence.
