import type { CollectionEntry } from 'astro:content';

export const articlePath = (id: string) => `/blog/${id}/`;

export function newestFirst(posts: ReadonlyArray<CollectionEntry<'blog'>>) {
	return [...posts].sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.id.localeCompare(b.id));
}

export function relatedArticles(current: CollectionEntry<'blog'>, posts: ReadonlyArray<CollectionEntry<'blog'>>) {
	const others = newestFirst(posts.filter((post) => post.id !== current.id));
	const category = current.data.category;
	if (category === undefined) return others.slice(0, 3);

	return [
		...others.filter((post) => post.data.category === category),
		...others.filter((post) => post.data.category !== category),
	].slice(0, 3);
}

export function readingMinutes(body = '') {
	// Exclude diagram markup and MDX imports from the estimate.
	const text = body
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/<FactoryDiagram\b[\s\S]*?\/>/g, ' ')
		.replace(/^import .*;?$/gm, '')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
	const words = text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word));
	return Math.max(1, Math.ceil(words.length / 200));
}

export function formatArticleDate(date: Date, month: 'long' | 'short' = 'long') {
	return date.toLocaleDateString('en-US', { year: 'numeric', month, day: 'numeric', timeZone: 'UTC' });
}
