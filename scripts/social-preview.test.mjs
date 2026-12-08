import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

function metadata(html) {
	const values = new Map();
	for (const tag of html.match(/<meta\s[^>]*>/g) ?? []) {
		const attributes = Object.fromEntries([...tag.matchAll(/([\w:]+)="([^"]*)"/g)].map((match) => [match[1], match[2]]));
		values.set(attributes.property ?? attributes.name, attributes.content);
	}
	return values;
}

function structuredData(html) {
	const script = html.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
	assert.ok(script, 'Expected JSON-LD in the built page');
	return JSON.parse(script[1]);
}

test('built pages publish valid branded cards and respect explicit overrides', async () => {
	const root = process.cwd();
	const temporary = await mkdtemp(path.join(tmpdir(), 'social-preview-'));
	try {
		// Fixtures never enter the working site or its deployment output.
		await cp(path.join(root, 'src'), path.join(temporary, 'src'), { recursive: true });
		for (const file of ['package.json', 'astro.config.mjs', 'tsconfig.json']) {
			await cp(path.join(root, file), path.join(temporary, file));
		}
		await symlink(path.join(root, 'public'), path.join(temporary, 'public'), 'dir');
		// Keep Astro and Vite caches local to the fixture build.
		await mkdir(path.join(temporary, 'node_modules'));
		for (const name of await readdir(path.join(root, 'node_modules'))) {
			if (name.startsWith('.')) continue;
			await symlink(path.join(root, 'node_modules', name), path.join(temporary, 'node_modules', name), 'dir');
		}
		await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#AD3C16' } })
			.png().toFile(path.join(temporary, 'src/assets/social-override.png'));
		const fixtures = {
			'social-override-check': 'title: Custom preview\nsocialImage:\n  src: ../../assets/social-override.png\n  alt: A red test card\nheroImage: ../../assets/portrait.jpg',
			'social-hero-check': 'title: A hero image must not become the social preview\nheroImage: ../../assets/portrait.jpg',
			'social-title-check': 'title: A long article title that remains the page title\nsocialTitle: A shorter preview title',
			'social-title-shared-check': 'title: Another article sharing a card title\nsocialTitle: A shorter preview title',
			'social-override-shared-check': 'title: Another article sharing an override\nsocialImage:\n  src: ../../assets/social-override.png\n  alt: A red test card',
			'social-long-check': `title: ${'A practical guide to building and operating reliable software with coding agents and clear human decisions across product discovery, validation, delivery, maintenance, and strategy'}`,
		};
		for (const [slug, frontmatter] of Object.entries(fixtures)) {
			await writeFile(path.join(temporary, `src/content/blog/${slug}.md`), `---\n${frontmatter}\ndescription: Social preview integration check\npubDate: 2026-09-10T12:00:00Z\n---\n\nArticle body stays visible.\n`);
		}
		for (const extension of ['md', 'mdx']) {
			await writeFile(path.join(temporary, `src/content/blog/heading-collision-${extension}.${extension}`),
				'---\ntitle: Heading collision check\ndescription: Stable unique anchors\npubDate: 2026-09-10\n---\n\n## Topic 🚀\n\nFirst section.\n\n## Topic\n\nSecond section.\n\n## Final section\n\nLast section.\n');
		}
		const astroPackageURL = import.meta.resolve('astro/package.json');
		const astroPackage = JSON.parse(await readFile(new URL(astroPackageURL), 'utf8'));
		const astroCLI = fileURLToPath(new URL(astroPackage.bin.astro, astroPackageURL));
		try {
			execFileSync(process.execPath, [astroCLI, 'build'], {
				cwd: temporary,
				env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
				stdio: 'pipe',
			});
		} catch (error) {
			throw new Error(`Fixture build failed\n${error.stdout}\n${error.stderr}`, { cause: error });
		}
		const dist = path.join(temporary, 'dist');
		const homeHTML = await readFile(path.join(dist, 'index.html'), 'utf8');
		const home = metadata(homeHTML);
		assert.match(homeHTML, /<main\b[^>]*>[\s\S]*id="recent-articles"[\s\S]*<\/main>/);
		assert.match(home.get('og:image'), /^https:\/\/guillaume\.id\/social\/home-[a-f0-9]+\.png$/);
		assert.ok(home.get('og:image:alt').includes('Guillaume Moigneu'));
		const description = home.get('description');
		assert.ok(description?.trim());
		assert.equal(home.get('og:description'), description);
		assert.equal(home.get('twitter:description'), description);
		const robots = await readFile(path.join(dist, 'robots.txt'), 'utf8');
		assert.match(robots, /^User-agent: \*\nAllow: \/\n\nSitemap: https:\/\/guillaume\.id\/sitemap-index\.xml\n$/);
		const sitemap = await readFile(path.join(dist, 'sitemap-index.xml'), 'utf8');
		assert.match(sitemap, /<loc>https:\/\/guillaume\.id\/sitemap-0\.xml<\/loc>/);
		const profileHTML = await readFile(path.join(dist, 'whoami/index.html'), 'utf8');
		const profile = structuredData(profileHTML);
		assert.equal(metadata(profileHTML).get('og:type'), 'profile');
		assert.equal(profile['@type'], 'ProfilePage');
		assert.equal(profile.url, 'https://guillaume.id/whoami/');
		assert.equal(profile.mainEntity['@type'], 'Person');
		assert.equal(structuredData(homeHTML)['@id'], profile.mainEntity['@id']);
		assert.equal(new URL(profile.mainEntity.image).origin, 'https://guillaume.id');
		await sharp(path.join(dist, new URL(profile.mainEntity.image).pathname)).metadata();
		const pages = ['index.html', 'blog/index.html', 'whoami/index.html', 'talks/index.html', 'publications/index.html'];
		for (const entry of await readdir(path.join(dist, 'blog'), { withFileTypes: true })) {
			if (entry.isDirectory()) pages.push(`blog/${entry.name}/index.html`);
		}
		for (const page of pages) {
			const html = await readFile(path.join(dist, page), 'utf8');
			const meta = metadata(html);
			const imageURL = new URL(meta.get('og:image'));
			assert.equal(imageURL.origin, 'https://guillaume.id', page);
			assert.equal(meta.get('twitter:image'), imageURL.href, page);
			assert.equal(meta.get('twitter:image:alt'), meta.get('og:image:alt'), page);
			assert.ok(meta.get('og:image:alt')?.trim(), page);
			assert.equal(meta.get('twitter:card'), 'summary_large_image', page);
			assert.equal(meta.get('twitter:url'), meta.get('og:url'), page);
			assert.equal(new URL(meta.get('og:url')).origin, 'https://guillaume.id', page);
			assert.ok(!imageURL.pathname.includes('blog-placeholder'), page);
			const image = await sharp(path.join(dist, decodeURIComponent(imageURL.pathname))).metadata();
			assert.equal(image.width, Number(meta.get('og:image:width')), page);
			assert.equal(image.height, Number(meta.get('og:image:height')), page);
			assert.equal(meta.get('og:image:type'), `image/${image.format}`, page);
			if (meta.get('og:type') === 'article') {
				assert.notEqual(imageURL.href, home.get('og:image'), page);
				const article = structuredData(html);
				assert.equal(article.image, imageURL.href, page);
				assert.equal(article.author['@id'], profile.mainEntity['@id'], page);
				assert.equal(article.author.url, profile.url, page);
				assert.equal(meta.get('article:author'), profile.url, page);
				assert.match(html, /<a href="\/whoami\/">Guillaume Moigneu<\/a>/, page);
			} else {
				assert.equal(imageURL.href, home.get('og:image'), page);
			}
			if (imageURL.pathname.startsWith('/social/')) {
				assert.equal(image.width, 1200, page);
				assert.equal(image.height, 630, page);
				assert.equal(image.format, 'png', page);
			}
		}
		for (const extension of ['md', 'mdx']) {
			const html = await readFile(path.join(dist, `blog/heading-collision-${extension}/index.html`), 'utf8');
			assert.deepEqual([...html.matchAll(/<h2\b[^>]*\bid="([^"]+)"/g)].map((match) => match[1]),
				['topic', 'topic-1', 'final-section'], `${extension} headings have unique normalized IDs`);
			for (const anchor of ['topic', 'topic-1', 'final-section']) {
				assert.ok(html.includes(`href="#${anchor}"`), `${extension} navigation targets ${anchor}`);
			}
		}
		const publishedHTML = await readFile(path.join(dist,
			'blog/setting-up-a-rock-solid-typescript-react-project-with-eslint-and-prettier/index.html'), 'utf8');
		for (const anchor of ['git-hooks-your-code-quality-bouncer', 'pro-tips']) {
			assert.ok(publishedHTML.includes(`id="${anchor}"`), `Published heading anchor stays stable: ${anchor}`);
			assert.ok(publishedHTML.includes(`href="#${anchor}"`), `Section navigation uses the stable anchor: ${anchor}`);
		}
		const migratedPath = '/blog/earn-automatic-approval/';
		const migratedHTML = await readFile(path.join(dist, migratedPath, 'index.html'), 'utf8');
		assert.equal(metadata(migratedHTML).get('article:published_time'), '2026-12-04T00:00:00.000Z');
		const diagrams = [...migratedHTML.matchAll(/<img[^>]*src="(\/articles\/earn-automatic-approval\/[^"/]+\.svg)"[^>]*>/g)];
		assert.equal(diagrams.length, 7);
		for (const [image, src] of diagrams) {
			assert.match(image, /\balt="[^"]+"/);
			assert.match(await readFile(path.join(dist, src), 'utf8'), /<svg\b/);
		}
		for (const file of ['rss.xml', 'sitemap-0.xml']) {
			assert.ok((await readFile(path.join(dist, file), 'utf8')).includes(`https://guillaume.id${migratedPath}`), file);
		}
		const overrideHTML = await readFile(path.join(dist, 'blog/social-override-check/index.html'), 'utf8');
		const override = metadata(overrideHTML);
		assert.match(override.get('og:image'), /social-override/);
		assert.equal(override.get('og:image:alt'), 'A red test card');
		assert.match(overrideHTML, /<img[^>]*class="article-cover"/);
		const heroHTML = await readFile(path.join(dist, 'blog/social-hero-check/index.html'), 'utf8');
		assert.match(heroHTML, /<img[^>]*class="article-cover"/);
		assert.match(metadata(heroHTML).get('og:image'), /\/social\/article-/);
		const shorter = metadata(await readFile(path.join(dist, 'blog/social-title-check/index.html'), 'utf8'));
		assert.equal(shorter.get('og:title'), 'A long article title that remains the page title');
		assert.match(shorter.get('og:image:alt'), /^A shorter preview title\./);
		const sharedTitle = metadata(await readFile(path.join(dist, 'blog/social-title-shared-check/index.html'), 'utf8'));
		assert.equal(sharedTitle.get('og:image'), shorter.get('og:image'), 'Shared display titles reuse their generated card.');
		const sharedOverride = metadata(await readFile(path.join(dist, 'blog/social-override-shared-check/index.html'), 'utf8'));
		assert.equal(sharedOverride.get('og:image'), override.get('og:image'), 'Articles may reuse an explicit image.');
		const longTitle = metadata(await readFile(path.join(dist, 'blog/social-long-check/index.html'), 'utf8'));
		assert.equal(new Set([shorter, metadata(heroHTML), longTitle].map((meta) => meta.get('og:image'))).size, 3,
			'Distinct generated display titles have distinct cards.');
		for (const [src, message] of [
			['https://example.com/card.png', 'Use a relative path to a local social image.'],
			['../../assets/card.svg', 'Social images must use PNG or JPEG.'],
		]) {
			await writeFile(path.join(temporary, 'src/content/blog/social-invalid-check.md'),
				`---\ntitle: Invalid social image\ndescription: Validation regression check\npubDate: 2026-09-10\nsocialImage:\n  src: ${src}\n  alt: Invalid card\n---\n`);
			assert.throws(() => execFileSync(process.execPath, [astroCLI, 'build'], {
				cwd: temporary,
				env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
				stdio: 'pipe',
			}), (error) => `${error.stdout}\n${error.stderr}`.includes(message),
			`Reject invalid social image: ${src}`);
		}
	} finally {
		await rm(temporary, { recursive: true, force: true });
	}
});
