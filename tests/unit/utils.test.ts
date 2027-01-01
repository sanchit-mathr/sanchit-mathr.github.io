import { describe, expect, it } from 'vitest';
import { assertUniqueSlugs, normalizeSlug, slugify } from '@/utils/slug';
import { calculateReadingTime, countReadableWords } from '@/utils/readingTime';
import { partitionBlogPosts, type BlogListingEntry } from '@/utils/blogListing';
import { formatDate } from '@/utils/dates';
import { isExternalUrl, isSafeHref } from '@/utils/urls';
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildPersonJsonLd,
  resolveCanonicalUrl,
} from '@/utils/seo';

describe('slug utilities', () => {
  it('slugifies titles cleanly into kebab-case', () => {
    expect(slugify('Building Vulnivity — From an Idea to a Platform!')).toBe(
      'building-vulnivity-from-an-idea-to-a-platform',
    );
    expect(slugify("India's Digital Landscape")).toBe('indias-digital-landscape');
  });

  it('normalizes content file IDs by stripping extensions and slashes', () => {
    expect(normalizeSlug('/blog/building-vulnivity.mdx')).toBe('blog-building-vulnivity');
    expect(normalizeSlug('building-vulnivity.md')).toBe('building-vulnivity');
  });

  it('throws clear error on duplicate slugs', () => {
    expect(() =>
      assertUniqueSlugs(
        [
          { slug: 'vulnivity', source: 'a.mdx' },
          { slug: 'vulnivity', source: 'b.mdx' },
        ],
        'blog',
      ),
    ).toThrow(/Duplicate slug "vulnivity"/);
  });

  it('passes when all slugs are unique', () => {
    expect(() =>
      assertUniqueSlugs(
        [
          { slug: 'vulnivity', source: 'a.mdx' },
          { slug: 'soc-lab', source: 'b.mdx' },
        ],
        'projects',
      ),
    ).not.toThrow();
  });
});

describe('reading time utility (225 WPM)', () => {
  it('returns at least 1 min read for short content', () => {
    const result = calculateReadingTime('Short engineering note.');
    expect(result.minutes).toBe(1);
    expect(result.label).toBe('1 min read');
  });

  it('scales cleanly at 225 WPM for medium and long-form prose', () => {
    const medium = Array.from({ length: 1125 }, () => 'architecture').join(' ');
    expect(calculateReadingTime(medium).minutes).toBe(5);

    const longPost = Array.from({ length: 6060 }, () => 'security').join(' ');
    const longResult = calculateReadingTime(longPost);
    expect(longResult.wordCount).toBe(6060);
    expect(longResult.minutes).toBe(27);
    expect(longResult.label).toBe('27 min read');
  });

  it('excludes frontmatter, MDX imports, and Mermaid ArchitectureDiagram blocks without swallowing following prose', () => {
    const sample = `---
title: 'Ignored Title Words'
description: 'Ignored metadata words'
---

import ArchitectureDiagram from '@/components/mdx/ArchitectureDiagram.astro';

First paragraph has five words.

<ArchitectureDiagram
  title="Flowchart Title"
  description="Hidden prop description"
  diagram={\`flowchart TD
    A["Client Node"] --> B["Backend API"]
    B --> C["Database"]\`}
/>

Second paragraph after the diagram must still be counted properly.`;

    expect(countReadableWords(sample)).toBe(15);
  });

  it('excludes fenced code blocks and counts readable table cell text', () => {
    const sample = `
| Question | Answer |
| --- | --- |
| Scope | Verified |

\`\`\`mermaid
flowchart LR
  One --> Two --> Three
\`\`\`

Closing sentence here.`;

    expect(countReadableWords(sample)).toBe(7);
  });
});

describe('blog listing deduplication', () => {
  const sample: BlogListingEntry[] = [
    { slug: 'post-a', featured: true, draft: false, category: 'Application Security' },
    { slug: 'post-b', featured: false, draft: false, category: 'Security Operations' },
    { slug: 'post-c', featured: true, draft: false, category: 'Engineering' },
    { slug: 'post-draft', featured: true, draft: true, category: 'Application Security' },
  ];

  it('handles one featured article without duplicating it in the regular list', () => {
    const result = partitionBlogPosts([sample[0]]);
    expect(result.featured.map((p) => p.slug)).toEqual(['post-a']);
    expect(result.regular).toEqual([]);
  });

  it('handles multiple featured articles cleanly', () => {
    const result = partitionBlogPosts([sample[0], sample[2]]);
    expect(result.featured.map((p) => p.slug)).toEqual(['post-a', 'post-c']);
    expect(result.regular).toEqual([]);
  });

  it('separates featured and non-featured articles with zero overlap', () => {
    const result = partitionBlogPosts(sample);
    expect(result.featured.map((p) => p.slug)).toEqual(['post-a', 'post-c']);
    expect(result.regular.map((p) => p.slug)).toEqual(['post-b']);
  });

  it('returns empty lists when no published articles exist', () => {
    expect(partitionBlogPosts([])).toEqual({ featured: [], regular: [], allVisible: [] });
  });

  it('excludes draft-only articles in production and allows them in dev mode', () => {
    expect(partitionBlogPosts([sample[3]], { includeDrafts: false }).allVisible).toEqual([]);
    expect(
      partitionBlogPosts([sample[3]], { includeDrafts: true }).featured.map((p) => p.slug),
    ).toEqual(['post-draft']);
  });

  it('retains matching featured articles when filtering by category', () => {
    const filtered = partitionBlogPosts(sample, { category: 'Application Security' });
    expect(filtered.allVisible.map((p) => p.slug)).toEqual(['post-a']);
  });
});

describe('date utility', () => {
  it('formats UTC dates consistently without timezone drift', () => {
    const date = new Date('2026-01-15T00:00:00.000Z');
    expect(formatDate(date, 'long')).toBe('January 15, 2026');
    expect(formatDate(date, 'short')).toBe('Jan 15, 2026');
  });
});

describe('url safety utilities', () => {
  it('allows safe protocols and relative paths', () => {
    expect(isSafeHref('https://github.com/sanchit-mathr')).toBe(true);
    expect(isSafeHref('mailto:test@example.com')).toBe(true);
    expect(isSafeHref('/projects/vulnivity')).toBe(true);
    expect(isSafeHref('#section')).toBe(true);
  });

  it('blocks unsafe schemes and protocol-relative URLs', () => {
    expect(isSafeHref('javascript:alert(1)')).toBe(false);
    expect(isSafeHref('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHref('//evil.example.com')).toBe(false);
  });

  it('distinguishes external HTTP(S) URLs', () => {
    expect(isExternalUrl('https://github.com/sanchit-mathr')).toBe(true);
    expect(isExternalUrl('/about')).toBe(false);
  });
});

describe('seo JSON-LD builders', () => {
  it('resolves canonical URLs against configured site origin', () => {
    expect(resolveCanonicalUrl('/projects')).toBe('https://sanchit-mathr.github.io/projects');
    expect(resolveCanonicalUrl('/blog/a', 'https://example.com/original')).toBe(
      'https://example.com/original',
    );
  });

  it('builds Person schema using only configured social links', () => {
    const person = buildPersonJsonLd();
    expect(person['@type']).toBe('Person');
    expect(person.name).toBe('Sanchit Mathur');
    expect(person.sameAs).toEqual([
      'https://github.com/sanchit-mathr',
      'https://www.linkedin.com/in/sanchit-mathur-',
    ]);
  });

  it('builds BlogPosting and BreadcrumbList schemas', () => {
    const post = buildBlogPostingJsonLd({
      title: 'Test Post',
      description: 'Desc',
      url: 'https://sanchit-mathr.github.io/blog/test-post',
      author: 'Sanchit Mathur',
      pubDate: new Date('2026-02-01T00:00:00Z'),
      category: 'Engineering',
      tags: ['security'],
      wordCount: 500,
    });
    expect(post['@type']).toBe('BlogPosting');
    expect(post.wordCount).toBe(500);

    const crumbs = buildBreadcrumbJsonLd([
      { name: 'Home', url: 'https://sanchit-mathr.github.io/' },
      { name: 'Blog', url: 'https://sanchit-mathr.github.io/blog' },
    ]);
    expect(crumbs['@type']).toBe('BreadcrumbList');
  });
});
