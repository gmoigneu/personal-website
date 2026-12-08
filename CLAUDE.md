# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

Prerequisites: `nvm install && nvm use` (reads `.nvmrc`). Use the pnpm version pinned in `package.json`.

```bash
pnpm dev          # Start dev server at localhost:4321
pnpm build        # Build production site to ./dist/
pnpm preview      # Preview production build locally
pnpm astro check  # Run TypeScript type checking
pnpm test         # Build isolated fixtures and verify social previews
```

## Architecture

This is an Astro 7 blog using the official blog template with MDX and sitemap integrations.

### Content Collections

Blog posts live in `src/content/blog/` as Markdown or MDX files. The schema is defined in [src/content.config.ts](src/content.config.ts):
- `title` (required): Post title
- `description` (required): Post description for SEO
- `summary` (optional): Short reader overview shown under article metadata
- `socialTitle` (optional): Shorter title for the generated social card, up to 180 characters
- `socialImage` (optional): Dedicated local PNG/JPEG override with `src` and required `alt`
- `pubDate` (required): Publication date
- `updatedDate` (optional): Last update date
- `heroImage` (optional): Hero image with automatic optimization

### Key Files

- [src/consts.ts](src/consts.ts) - Site-wide constants (SITE_TITLE, SITE_DESCRIPTION)
- [astro.config.mjs](astro.config.mjs) - Astro configuration including the `site` URL for production
- [src/layouts/BlogPost.astro](src/layouts/BlogPost.astro) - Blog post layout template
- [src/pages/blog/[...slug].astro](src/pages/blog/[...slug].astro) - Dynamic route that generates pages from blog collection

### Routing

- `/` - Homepage ([src/pages/index.astro](src/pages/index.astro))
- `/blog` - Blog listing ([src/pages/blog/index.astro](src/pages/blog/index.astro))
- `/blog/:slug` - Individual blog posts (generated from content collection)
- `/about` - About page
- `/rss.xml` - RSS feed

### Styling

Global styles in [src/styles/global.css](src/styles/global.css). Component-scoped styles use `<style>` blocks within `.astro` files.

Articles use a 660 px reading column. Figures may extend to 900 px. Use Instrument Serif for headings, Geist for reading copy and interface text, and Geist Mono for dates, metadata labels, and code. `src/styles/global.css` bundles the web fonts with Fontsource. Article links use `--color-link` for sufficient contrast on the off-white background.

The blog route passes rendered headings to the layout. Articles with at least three level-two headings get section navigation. Keep heading anchors stable when editing published articles. Optional summaries should state the argument before the reader starts the full text.

The software factory article uses `FactoryDiagram.astro` for wide desktop images and readable mobile cards. Keep mobile diagram content consistent with the original SVG, including evidence limits and numerical examples.

### Social previews

`src/pages/social/[card].png.ts` generates the homepage and article cards at build time. Other pages share the homepage card. Hero images only control the article body. All social metadata uses the production URL and includes image dimensions, format, and alt text.

Use `socialTitle` when an article needs a shorter card headline. For a custom image, set `socialImage: { src: '../../assets/my-card.png', alt: 'Description of the card' }` in frontmatter. Prefer 1200 × 630 images. No override is needed for normal articles.

The renderer reads the bundled fonts and portrait from the project directory. Run builds from the repository root. Increment `CARD_VERSION` in `src/lib/social-images.ts` when changing the card design, fonts, or portrait, so social crawlers receive a new image URL. Title changes update URLs automatically. See `docs/adr/0001-static-social-cards.md`.

### Color Palette

The site uses a minimal color palette defined in CSS variables:
- `--color-background`: `#FDFCF9` (off-white)
- `--color-text-primary`: `#1A1A1A` (near-black)
- `--color-text-secondary`: `#666666` (dark gray)
- `--color-text-muted`: `#999999` (gray)
- `--color-divider`: `#E5E2DC` (light gray)
- `--color-accent`: `#FF6B35` (bright orange) - used for links and interactive elements
- `--color-accent-dark`: `#E55A2B` (darker orange) - used for hover states

### Mermaid Diagrams

Mermaid diagrams are supported in blog posts using fenced code blocks with `mermaid` language. The configuration is in [src/layouts/BlogPost.astro](src/layouts/BlogPost.astro).

**Color rules for Mermaid diagrams:**
- Use only: white (`#ffffff`), grays (`#F5F2ED`, `#999999`, `#666666`, `#333333`), black (`#1A1A1A`), and bright orange (`#FF6B35`)
- Node backgrounds: dark gray (`#333333`) with white text
- Borders and lines: bright orange (`#FF6B35`)
- Subgraph/cluster backgrounds: light gray (`#F5F2ED`)
