import { SITE } from '@/config';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function resolveCanonicalUrl(pathname: string, override?: string): string {
  if (override && override.trim().length > 0) {
    return new URL(override, SITE.url).toString();
  }
  return new URL(pathname, SITE.url).toString();
}

export function buildPersonJsonLd(): Record<string, unknown> {
  const sameAs: string[] = [];
  if (SITE.social.github) sameAs.push(SITE.social.github);
  if (SITE.social.linkedin) sameAs.push(SITE.social.linkedin);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SITE.author.name,
    url: SITE.url,
    description: SITE.author.summary,
    alumniOf: SITE.author.education.map((edu) => ({
      '@type': 'CollegeOrUniversity',
      name: edu.institution,
    })),
    knowsAbout: SITE.author.interests.map((item) => item.title),
  };

  if (sameAs.length > 0) {
    schema.sameAs = sameAs;
  }

  return schema;
}

export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.title,
    url: SITE.url,
    description: SITE.description,
    inLanguage: SITE.language,
    author: {
      '@type': 'Person',
      name: SITE.author.name,
      url: SITE.url,
    },
  };
}

export interface BlogPostingInput {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  author: string;
  pubDate?: Date;
  updatedDate?: Date;
  category: string;
  tags: string[];
  wordCount?: number;
}

export function buildBlogPostingJsonLd(input: BlogPostingInput): Record<string, unknown> {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: input.title,
    description: input.description,
    url: input.url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': input.url,
    },
    author: {
      '@type': 'Person',
      name: input.author,
      url: SITE.url,
    },
    publisher: {
      '@type': 'Person',
      name: SITE.author.name,
      url: SITE.url,
    },
    articleSection: input.category,
    keywords: input.tags.join(', '),
    inLanguage: SITE.language,
  };

  if (input.pubDate) schema.datePublished = input.pubDate.toISOString();
  if (input.updatedDate) schema.dateModified = input.updatedDate.toISOString();
  if (input.imageUrl) schema.image = input.imageUrl;
  if (typeof input.wordCount === 'number' && input.wordCount > 0) {
    schema.wordCount = input.wordCount;
  }

  return schema;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
