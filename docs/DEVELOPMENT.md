# Development Guide

## Environment Setup

- **Node.js:** `>=20.12.0` (`.nvmrc` specifies `20` for compatibility with the local workstation; GitHub Actions runs Node `22` LTS, both supported by Astro 5).
- **Package Manager:** `npm` with committed `package-lock.json`. Always use `npm ci` in CI and fresh checkouts.
- **OneDrive Note:** Storing `node_modules/` inside OneDrive can cause slower file operations or transient locks. If you experience `EPERM` lock errors during installs, pause OneDrive syncing briefly or keep a clean clone outside OneDrive for active development.

## Common Commands

| Command                | Purpose                                                                          |
| ---------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`          | Start local Astro dev server (includes `draft: true` previews)                   |
| `npm run build`        | Build static site into `dist/` and generate Pagefind search index                |
| `npm run preview`      | Preview built output via Astro                                                   |
| `npm run check`        | Run `astro check` and `tsc --noEmit` (strict mode)                               |
| `npm run lint`         | Run ESLint across TS, JS, and Astro files                                        |
| `npm run format`       | Format files with Prettier                                                       |
| `npm run format:check` | Verify formatting without rewriting files                                        |
| `npm run test:unit`    | Run Vitest unit tests                                                            |
| `npm run test:links`   | Validate internal links, required artifacts, and draft exclusion in `dist/`      |
| `npm run test:e2e`     | Run Playwright E2E and WCAG 2.2 AA axe-core tests against `dist/`                |
| `npm run validate`     | Run format check, lint, check, unit tests, production build, and link validation |

## Repository Structure

- `src/config.ts` — Single source of truth for identity, social links, navigation, education, certifications, publications, and site URL.
- `src/content.config.ts` — Zod schemas for `blog` and `projects` collections.
- `src/content/blog/` — Markdown/MDX articles.
- `src/content/projects/` — Markdown/MDX project entries.
- `src/components/common/` — Shared header, footer, SEO, breadcrumbs, search modal, lightbox, theme toggle.
- `src/components/home/` — Modular homepage sections.
- `src/components/blog/` — Article cards, TOC, reading progress, actions, series/prev-next/related nav, progressive enhancement script.
- `src/components/projects/` — Project cards, status badges, metadata panel.
- `src/components/mdx/` — Reusable technical writing components (`Note`, `Warning`, `Important`, `TechnicalExplanation`, `ArchitectureDiagram`, `CodeBlock`, `Figure`, `ImageGallery`, `ComparisonTable`, `Timeline`, `ProjectReference`, `GitHubCommit`, `ExternalReference`, `ArticleSeries`, `RelatedContent`).
- `src/plugins/` — Remark/rehype plugins (`remark-mermaid.mjs`, `remark-reading-time.mjs`, `rehype-heading-anchors.mjs`).
- `src/styles/global.css` — Tailwind v4 entry point, semantic dark/light tokens, typography, prose styles.
- `src/utils/` — Pure helpers (`slug`, `readingTime`, `dates`, `urls`, `seo`, `content`).
- `scripts/` — Zero-dependency static server (`serve-dist.mjs`) and post-build link/draft checker (`check-links.mjs`).

## Coding Standards

- Strict TypeScript (`strict: true`, `noUnusedLocals`, `noUnusedParameters`).
- Never suppress type or lint errors merely to make CI green.
- Use CSS custom properties (`var(--color-*)`) rather than hardcoded hex colors in components so both themes stay synchronized.
- Keep JavaScript minimal and progressive — content must remain readable with JS disabled.
- Keep personal data centralized in `src/config.ts`; leave unconfigured social fields empty (`''`).
