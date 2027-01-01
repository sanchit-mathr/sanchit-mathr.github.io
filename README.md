# Sanchit Mathur — Personal Portfolio & Technical Engineering Blog

Static-first personal cybersecurity portfolio and long-form technical engineering publication built for [sanchit-mathr.github.io](https://sanchit-mathr.github.io).

## Features

- **Static Site Generation (SSG):** Zero backend, zero database, zero tracking scripts, zero paid infrastructure.
- **Themes:** Dark and light themes using semantic design tokens, system preference detection, `localStorage` persistence, and anti-flash initialization.
- **Blogging Engine:** Markdown/MDX with Zod schema validation, duplicate-slug checks, draft exclusion from all production outputs, reading time, sticky desktop TOC, collapsible mobile TOC, reading progress bar, heading anchors, Shiki syntax highlighting, copy-code buttons, Mermaid diagrams (theme-aware, zoomable, fullscreen modal, readable no-JS fallback), expandable images, series navigation, prev/next navigation, related articles, copy URL, and LinkedIn sharing.
- **Project Showcase:** Separate content collection for Vulnivity, SOC Detection Lab, Penetration Testing Lab Reports, and Aura Voice Assistant.
- **Static Full-Text Search:** Pagefind search index generated at build time (`Ctrl+K` / `Cmd+K` modal + `/search` route).
- **Discoverability & SEO:** Canonical URLs, Open Graph metadata, JSON-LD (`Person`, `WebSite`, `BlogPosting`, `BreadcrumbList`), RSS feed (`/rss.xml`), sitemap (`/sitemap-index.xml` and `/sitemap.xml`), and `robots.txt`.
- **Self-Hosted Typography:** Space Grotesk, Inter, and JetBrains Mono bundled locally via `@fontsource`.
- **Conditional Resume Page:** Automatically displays an inline PDF preview and download button once `public/resume/sanchit-mathur-resume.pdf` is added.

## Technology Stack

- **Framework:** Astro 5 + TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) + CSS custom properties
- **Content:** Markdown / MDX + Astro Content Collections + Zod
- **Diagrams & Highlighting:** Mermaid + Shiki
- **Search:** Pagefind
- **Testing:** Vitest, Playwright, `@axe-core/playwright`, custom link & draft-exclusion checker
- **Code Quality:** ESLint, Prettier, `astro check`, `tsc --noEmit`
- **Deployment:** GitHub Actions + GitHub Pages

## Installation

Prerequisites: Node.js `>=20.12.0` (Node.js 22 LTS used in CI) and `npm`.

```bash
npm ci
```

## Local Development

```bash
npm run dev
```

In development mode, articles with `draft: true` are previewable at `/blog` and `/blog/<slug>` with a prominent draft banner.

## Production Build & Preview

```bash
npm run build
npx astro preview
```

`npm run build` runs `astro build` followed by `pagefind --site dist`.

## Validation Suite

```bash
npm run validate
npm run test:e2e
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md), [docs/PUBLISHING.md](docs/PUBLISHING.md), [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), and [docs/TESTING.md](docs/TESTING.md) for detailed guides.
