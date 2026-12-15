import { getCollection } from 'astro:content';

/** Published posts, newest first. */
export async function getPublishedPosts() {
    const posts = await getCollection('posts', ({ data }) => !data.draft);
    return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf() || a.data.title.localeCompare(b.data.title));
}

export function formatDate(date: Date) {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}
