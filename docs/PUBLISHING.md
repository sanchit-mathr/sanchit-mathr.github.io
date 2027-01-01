# Publishing Guide

Adding or updating content never requires editing routes or layout components.

## Creating a New Article

Create a `.md` or `.mdx` file inside `src/content/blog/`, e.g. `src/content/blog/my-article.mdx`:

```yaml
---
title: 'Clear Technical Title'
subtitle: 'Optional concise subtitle'
description: 'One- or two-sentence summary used in cards and SEO metadata.'
slug: 'my-article'
pubDate: 2026-03-15
category: 'Application Security'
tags:
  - 'appsec'
  - 'architecture'
draft: false
featured: false
relatedProjects:
  - 'vulnivity'
---
```

Allowed categories: `Application Security`, `Cybersecurity`, `Security Operations`, `Software Quality`, `Engineering`, `Development Journal`.

Rules enforced at build time:

- Every slug must be unique (lowercase kebab-case).
- Published articles (`draft: false`) **must** include `pubDate`.
- Whenever `cover` is set, `coverAlt` is required.
- Whenever `seriesOrder` is set, `series` is required.

## Managing Drafts

- Set `draft: true` while writing.
- Drafts appear during `npm run dev` with a yellow development-only banner.
- Drafts are automatically excluded from `dist/`, `/blog`, homepage, `/tags/*`, `/series/*`, `/archive`, `/rss.xml`, `/sitemap.xml`, `/sitemap-index.xml`, related article lists, and the Pagefind search index.

> **Security Warning:** Do **not** commit confidential drafts, private logs, credentials, or internal vulnerability details to a public GitHub repository. Even with `draft: true`, committed files are visible in GitHub source history. Store private work inside the git-ignored `private/` directory.

## Adding Images & Screenshots

1. Place public article images under `public/images/blog/<slug>/`.
2. Use the `<Figure>` or `<ImageGallery>` MDX component with descriptive `alt` text:

```mdx
import Figure from '@/components/mdx/Figure.astro';

<Figure
  src="/images/blog/my-article/diagram.png"
  alt="Descriptive alternative text for screen readers"
  caption="Optional visible caption below the image."
/>
```

Clicking any `<Figure>` or `<ImageGallery>` image opens the zoomable lightbox viewer.

## Adding Mermaid Diagrams

Use either a fenced ` ```mermaid ` code block or `<ArchitectureDiagram>`:

```mdx
import ArchitectureDiagram from '@/components/mdx/ArchitectureDiagram.astro';

<ArchitectureDiagram
  title="Request Flow"
  description="High-level flow from client request to static response."
  diagram={`flowchart LR
    A["Client"] --> B["Static CDN"]`}
/>
```

Diagrams automatically adapt to dark and light themes, support zooming and fullscreen modal viewing, and keep an accessible fallback source block when JavaScript is disabled.

## Adding Code Blocks

Standard fenced code blocks receive build-time Shiki dual-theme syntax highlighting and an automatic Copy button. For labeled headers, use `<CodeBlock>`:

```mdx
import CodeBlock from '@/components/mdx/CodeBlock.astro';

<CodeBlock title="example.ts" lang="ts" code={`console.log('sanitized example');`} />
```

## Updating Existing Articles

Add or update `updatedDate: YYYY-MM-DD` in frontmatter. Both the publication date and last-updated date appear on the article header, structured JSON-LD, and sitemap `<lastmod>`.

## Adding a Project

Add a `.mdx` file under `src/content/projects/`. Allowed `status` values: `Planning`, `In Development`, `Under Validation`, `Completed`, `Maintained`, `Archived`. Only include verified technologies in `techStack`; leave `techStack: []` to hide empty badges.

## Adding Your Public Resume PDF

Place a sanitized public PDF at `public/resume/sanchit-mathur-resume.pdf`. The `/resume` page automatically detects it at build time and enables the embedded viewer, fallback link, last-updated date, and download button.

## Configuring Social Links & Open Graph Image

- Edit `src/config.ts` to populate `social.linkedin` and `social.email` when ready. Empty values stay hidden automatically.
- For LinkedIn link previews, consider supplying a 1200×630 PNG image at `public/og/default.png` and updating `defaultOgImage` in `src/config.ts`, since some social crawlers do not render SVG preview images.
