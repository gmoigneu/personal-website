import { getCollection } from 'astro:content';
import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { articlePath, newestFirst } from '../lib/articles';

export async function GET(context) {
	const posts = await getCollection('blog');
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: newestFirst(posts).map((post) => ({
			...post.data,
			link: articlePath(post.id),
		})),
	});
}
