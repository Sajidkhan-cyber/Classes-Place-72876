import type { APIRoute } from 'astro';
import { fetchData } from '@data/page';
import { getPublishedPosts } from '@data/posts';

// Lists every page and published post. Needs SITE_URL, because a sitemap must use full addresses.
export const GET: APIRoute = async ({ site }) => {
    if (!site) {
        return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n', {
            headers: { 'Content-Type': 'application/xml; charset=utf-8' }
        });
    }
    const pages = await fetchData();
    const posts = await getPublishedPosts();
    const entries: Array<{ path: string; lastmod?: Date }> = [
        ...pages.map((page) => ({ path: page.slug.current === '/' ? '/' : `/${page.slug.current.replace(/^\/|\/$/g, '')}/` })),
        { path: '/blog/', lastmod: posts[0]?.data.updatedDate ?? posts[0]?.data.pubDate },
        ...posts.map((post) => ({ path: `/blog/${post.id}/`, lastmod: post.data.updatedDate ?? post.data.pubDate }))
    ];
    const urls = entries
        .map(({ path, lastmod }) => {
            const loc = new URL(path, site).toString();
            return `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`;
        })
        .join('\n');
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
    return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
