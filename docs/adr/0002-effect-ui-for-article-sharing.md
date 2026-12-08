# Use Effect UI for article sharing

Status: accepted, 2026-12-08

## Context

The article redesign adds a clipboard interaction to a static Astro site hosted on GitHub Pages. Effect UI is an experimental browser UI runtime shipped in the `effect` package.

## Decision

We will keep rendering routes, Markdown and MDX, metadata, feeds, and navigation in Astro. We will mount one Effect UI component in the article metadata for sharing and model clipboard writes and feedback timing as commands. We will pin the exact Effect version.

## Consequences

Readers can browse articles and follow heading links without JavaScript. Article pages ship the UI runtime for the share control. Future Effect upgrades need to check the component against the experimental API.
