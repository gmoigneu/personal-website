# Article presentation

[GitHub issue #6](https://github.com/gmoigneu/personal-website/issues/6)

- `/blog/` shows every article, newest first. The first card spans the grid. The archive uses at most two cards per row and drops to one column on narrow screens. Cards show the title, description, publication date, and estimated reading time.
- The homepage shows up to four of the newest articles using the archive cards. The grid aligns with the homepage content's left edge. The cards form a two-by-two grid on wider screens and stack on narrow screens.
- The homepage and About page lead with how AI agents change work in product and engineering, including experiments with agentic software factories. The archive and talks descriptions, homepage metadata, RSS description, and default social card reflect that focus.
- Article pages place the back link and typographic tile above the title, then show the description or summary, author, publication date, and estimated reading time. Articles with at least three level-two headings have section links in a desktop sidebar and a disclosure on narrow screens. Related articles favor the same category when available.
- Instrument Serif sets headings. Geist sets reading copy and interface text. Geist Mono sets dates, metadata labels, and code. Article prose uses 19–20 px text with 1.6 line spacing, following the [Claude article reference](https://claude.com/resources/articles/zero-data-retention-with-enterprise-frontier-safeguards).
- Existing article URLs, heading IDs, Markdown and MDX rendering, social preview cards, `/rss.xml`, and sitemap remain compatible with the current site.
- “How a software factory earns automatic approval” has its own page at `/blog/earn-automatic-approval/`. Preserve the source prose, original publication date, section anchors, and seven SVGs with their alt text.
- The article and its navigation work with JavaScript disabled. When the Clipboard API is available, the share control copies the canonical URL and reports success or failure.
- Verify the static build, feed and sitemap links, social metadata, and representative Markdown and MDX pages on desktop and mobile. Verify the share control with clipboard access granted and denied.
- After publication and verification on guillaume.id, redirect the original NoSlopFactory article and remove its listing, feed, and sitemap entries in a separately approved change.

[Article content guide](../article-content.md) · [Effect UI decision](../adr/0002-effect-ui-for-article-sharing.md)
