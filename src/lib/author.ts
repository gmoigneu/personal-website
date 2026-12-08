import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';

export const AUTHOR_PROFILE_PATH = '/whoami/';

export function authorIdentity(site: URL) {
	const url = new URL(AUTHOR_PROFILE_PATH, site).href;
	return {
		'@type': 'Person',
		'@id': `${url}#author`,
		name: SITE_TITLE,
		url,
	};
}

export function authorProfile(site: URL) {
	return {
		...authorIdentity(site),
		alternateName: 'G/',
		description: SITE_DESCRIPTION,
		jobTitle: 'Field CTO',
		worksFor: {
			'@type': 'Organization',
			name: 'Upsun',
			url: 'https://upsun.com',
		},
		sameAs: [
			'https://github.com/gmoigneu',
			'https://linkedin.com/in/guillaumemoigneu',
			'https://bsky.app/profile/nls.io',
		],
		knowsAbout: ['AI Agents', 'Product Development', 'Software Engineering', 'Cloud Computing', 'Sustainability'],
	};
}
