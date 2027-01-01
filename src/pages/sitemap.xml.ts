import type { APIRoute } from 'astro';
import { SITE } from '@/config';
import {
  getAllProjects,
  getAllSeries,
  getAllTags,
  getBlogSlug,
  getProjectSlug,
  getPublishedBlogPosts,
} from '@/utils/content';

export const GET: APIRoute = async () => {
  const [posts, projects] = await Promise.all([getPublishedBlogPosts(), getAllProjects()]);
  const tags = getAllTags(posts);
  const seriesList = getAllSeries(posts);

  const staticPaths = ['/', '/blog', '/projects', '/about', '/resume', '/search', '/archive'];

  const urls: Array<{ loc: string; lastmod?: string }> = [
    ...staticPaths.map((p) => ({ loc: new URL(p, SITE.url).toString() })),
    ...projects.map((project) => ({
      loc: new URL(`/projects/${getProjectSlug(project)}`, SITE.url).toString(),
      lastmod: (project.data.updatedDate ?? project.data.startDate)?.toISOString().split('T')[0],
    })),
    ...posts.map((post) => ({
      loc: new URL(`/blog/${getBlogSlug(post)}`, SITE.url).toString(),
      lastmod: (post.data.updatedDate ?? post.data.pubDate)?.toISOString().split('T')[0],
    })),
    ...tags.map((tag) => ({
      loc: new URL(`/tags/${tag.slug}`, SITE.url).toString(),
    })),
    ...seriesList.map((series) => ({
      loc: new URL(`/series/${series.slug}`, SITE.url).toString(),
    })),
  ];

  const escapeXml = (str: string) =>
    str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((entry) =>
    entry.lastmod
      ? `  <url><loc>${escapeXml(entry.loc)}</loc><lastmod>${entry.lastmod}</lastmod></url>`
      : `  <url><loc>${escapeXml(entry.loc)}</loc></url>`,
  )
  .join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
