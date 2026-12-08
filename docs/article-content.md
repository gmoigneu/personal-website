# Article content

Write article Markdown or MDX in `src/content/blog/`. Set `title`, `description`, and `pubDate` in frontmatter. Use `summary` when the introduction needs more room than the listing description. `category` and `mark` are optional. The category appears on cards and favors related articles on the same topic. The mark is a short decorative glyph for the title tile.

Filenames determine the published URL under `/blog/`. Preserve heading IDs when editing a published article because the contents links and external links use them.

Keep static diagrams in `public/` with descriptive alt text. The article layout renders fenced Mermaid diagrams in the browser and leaves the source visible when JavaScript is off.
