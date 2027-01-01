import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { BLOG_CATEGORIES, PROJECT_STATUSES } from './config';

const referenceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  note: z.string().optional(),
});

const blogCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z
    .object({
      title: z.string().min(1, 'Article title is required.'),
      subtitle: z.string().optional(),
      description: z.string().min(1, 'Article description is required.'),
      slug: z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case.')
        .optional(),
      breadcrumbTitle: z.string().min(1).optional(),
      author: z.string().min(1).optional(),
      pubDate: z.coerce.date().optional(),
      updatedDate: z.coerce.date().optional(),
      category: z.enum(BLOG_CATEGORIES),
      tags: z.array(z.string().min(1)).default([]),
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
      cover: z.string().min(1).optional(),
      coverAlt: z.string().min(1).optional(),
      series: z.string().min(1).optional(),
      seriesOrder: z.number().int().positive().optional(),
      canonicalURL: z.string().url().optional(),
      relatedProjects: z.array(z.string().min(1)).default([]),
      relatedArticles: z.array(z.string().min(1)).default([]),
      references: z.array(referenceSchema).default([]),
    })
    .superRefine((data, ctx) => {
      if (!data.draft && !data.pubDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['pubDate'],
          message: 'Published articles (draft: false) must define a pubDate.',
        });
      }
      if (data.cover && !data.coverAlt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['coverAlt'],
          message: 'coverAlt is required whenever a cover image is specified.',
        });
      }
      if (data.seriesOrder !== undefined && !data.series) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['series'],
          message: 'series must be defined when seriesOrder is set.',
        });
      }
    }),
});

const projectsCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z
    .object({
      name: z.string().min(1, 'Project name is required.'),
      slug: z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case.')
        .optional(),
      subtitle: z.string().optional(),
      shortDescription: z.string().min(1, 'Short description is required.'),
      longDescription: z.string().optional(),
      cover: z.string().min(1).optional(),
      coverAlt: z.string().min(1).optional(),
      techStack: z.array(z.string().min(1)).default([]),
      category: z.string().min(1),
      status: z.enum(PROJECT_STATUSES),
      statusLabel: z.string().min(1).optional(),
      startDate: z.coerce.date().optional(),
      updatedDate: z.coerce.date().optional(),
      githubUrl: z.string().url().optional(),
      liveDemoUrl: z.string().url().optional(),
      featured: z.boolean().default(false),
      showOnHome: z.boolean().default(false),
      order: z.number().int().nonnegative().default(99),
      relatedArticles: z.array(z.string().min(1)).default([]),
    })
    .superRefine((data, ctx) => {
      if (data.cover && !data.coverAlt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['coverAlt'],
          message: 'coverAlt is required whenever a cover image is specified.',
        });
      }
    }),
});

export const collections = {
  blog: blogCollection,
  projects: projectsCollection,
};
