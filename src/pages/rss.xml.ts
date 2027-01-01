import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '@/config';
import { getBlogSlug, getPublishedBlogPosts } from '@/utils/content';

export async function GET(context: APIContext) {
  const posts = await getPublishedBlogPosts();

  return rss({
    title: `${SITE.title} — Technical Engineering Blog`,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate!,
      link: `/blog/${getBlogSlug(post)}/`,
      categories: [post.data.category, ...post.data.tags],
      author: post.data.author ?? SITE.author.name,
    })),
    customData: `<language>${SITE.language}</language>`,
  });
}
