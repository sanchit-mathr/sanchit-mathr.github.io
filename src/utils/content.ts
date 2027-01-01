import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE } from '@/config';
import { assertUniqueSlugs, normalizeSlug, slugify } from './slug';

export type BlogEntry = CollectionEntry<'blog'>;
export type ProjectEntry = CollectionEntry<'projects'>;

export function getBlogSlug(entry: BlogEntry): string {
  return normalizeSlug(entry.data.slug ?? entry.id);
}

export function getProjectSlug(entry: ProjectEntry): string {
  return normalizeSlug(entry.data.slug ?? entry.id);
}

export function sortPostsByDateDesc(posts: BlogEntry[]): BlogEntry[] {
  return [...posts].sort((a, b) => {
    const aTime = a.data.pubDate ? a.data.pubDate.getTime() : 0;
    const bTime = b.data.pubDate ? b.data.pubDate.getTime() : 0;
    if (bTime !== aTime) return bTime - aTime;
    return a.data.title.localeCompare(b.data.title);
  });
}

export async function getAllBlogEntries(): Promise<BlogEntry[]> {
  const entries = await getCollection('blog');
  assertUniqueSlugs(
    entries.map((entry) => ({
      slug: getBlogSlug(entry),
      source: entry.id,
    })),
    'blog',
  );
  return entries;
}

/**
 * Published entries only — always excludes drafts regardless of mode.
 * Use this for RSS, sitemap, search, tags, series, archive, and homepage.
 */
export async function getPublishedBlogPosts(): Promise<BlogEntry[]> {
  const entries = await getAllBlogEntries();
  return sortPostsByDateDesc(entries.filter((entry) => !entry.data.draft));
}

/**
 * Route-visible entries: excludes drafts in production builds,
 * includes drafts during local `astro dev` for previewing.
 */
export async function getVisibleBlogPosts(): Promise<BlogEntry[]> {
  const entries = await getAllBlogEntries();
  const filtered = import.meta.env.PROD ? entries.filter((entry) => !entry.data.draft) : entries;
  return sortPostsByDateDesc(filtered);
}

export async function getAllProjects(): Promise<ProjectEntry[]> {
  const entries = await getCollection('projects');
  assertUniqueSlugs(
    entries.map((entry) => ({
      slug: getProjectSlug(entry),
      source: entry.id,
    })),
    'projects',
  );
  return [...entries].sort((a, b) => {
    if (a.data.order !== b.data.order) return a.data.order - b.data.order;
    return a.data.name.localeCompare(b.data.name);
  });
}

export interface TagSummary {
  name: string;
  slug: string;
  count: number;
}

export function getAllTags(posts: BlogEntry[]): TagSummary[] {
  const counts = new Map<string, TagSummary>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = slugify(tag);
      const existing = counts.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(slug, { name: tag, slug, count: 1 });
      }
    }
  }
  return [...counts.values()].sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.name.localeCompare(b.name);
  });
}

export function getPostsByTag(posts: BlogEntry[], tagSlug: string): BlogEntry[] {
  return sortPostsByDateDesc(
    posts.filter((post) => post.data.tags.some((t) => slugify(t) === tagSlug)),
  );
}

export interface SeriesSummary {
  name: string;
  slug: string;
  posts: BlogEntry[];
}

export function getAllSeries(posts: BlogEntry[]): SeriesSummary[] {
  const map = new Map<string, SeriesSummary>();
  for (const post of posts) {
    if (!post.data.series) continue;
    const slug = slugify(post.data.series);
    const existing = map.get(slug);
    if (existing) {
      existing.posts.push(post);
    } else {
      map.set(slug, {
        name: post.data.series,
        slug,
        posts: [post],
      });
    }
  }
  for (const series of map.values()) {
    series.posts.sort((a, b) => {
      const ao = a.data.seriesOrder ?? Number.MAX_SAFE_INTEGER;
      const bo = b.data.seriesOrder ?? Number.MAX_SAFE_INTEGER;
      if (ao !== bo) return ao - bo;
      const at = a.data.pubDate ? a.data.pubDate.getTime() : 0;
      const bt = b.data.pubDate ? b.data.pubDate.getTime() : 0;
      return at - bt;
    });
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getPrevNextPosts(
  posts: BlogEntry[],
  currentSlug: string,
): { prev: BlogEntry | null; next: BlogEntry | null } {
  const index = posts.findIndex((p) => getBlogSlug(p) === currentSlug);
  if (index === -1) return { prev: null, next: null };
  // posts are sorted newest-first: next is newer (index - 1), prev is older (index + 1)
  return {
    next: index > 0 ? posts[index - 1] : null,
    prev: index < posts.length - 1 ? posts[index + 1] : null,
  };
}

export function getRelatedPosts(posts: BlogEntry[], current: BlogEntry, limit = 3): BlogEntry[] {
  const currentSlug = getBlogSlug(current);
  const explicitSlugs = new Set(current.data.relatedArticles.map(normalizeSlug));
  const currentTags = new Set(current.data.tags.map(slugify));

  const scored = posts
    .filter((p) => getBlogSlug(p) !== currentSlug && !p.data.draft)
    .map((candidate) => {
      const candidateSlug = getBlogSlug(candidate);
      let score = explicitSlugs.has(candidateSlug) ? 100 : 0;
      if (candidate.data.category === current.data.category) score += 2;
      for (const tag of candidate.data.tags) {
        if (currentTags.has(slugify(tag))) score += 3;
      }
      return { candidate, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const at = a.candidate.data.pubDate?.getTime() ?? 0;
      const bt = b.candidate.data.pubDate?.getTime() ?? 0;
      return bt - at;
    });

  return scored.slice(0, limit).map((item) => item.candidate);
}

export interface ResumeFileInfo {
  exists: boolean;
  publicPath: string;
  fileName: string;
  lastUpdated: Date | null;
}

export function getResumeFileInfo(): ResumeFileInfo {
  const relative = SITE.resume.publicPath.replace(/^\/+/, '');
  const fullPath = path.join(process.cwd(), 'public', relative);
  try {
    const stat = fs.statSync(fullPath);
    if (stat.isFile() && stat.size > 0) {
      return {
        exists: true,
        publicPath: SITE.resume.publicPath,
        fileName: SITE.resume.fileName,
        lastUpdated: stat.mtime,
      };
    }
  } catch {
    // File not yet supplied; UI hides download controls gracefully.
  }
  return {
    exists: false,
    publicPath: SITE.resume.publicPath,
    fileName: SITE.resume.fileName,
    lastUpdated: null,
  };
}
