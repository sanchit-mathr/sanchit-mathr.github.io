# Architecture & System Design

**Project:** Sanchit Mathur — Personal Cybersecurity Portfolio & Technical Engineering Blog  
**Repository:** `sanchit-mathr.github.io`  
**Target URL:** `https://sanchit-mathr.github.io`  
**Architecture Style:** Static Site Generation (SSG) with progressive enhancement  
**Hosting / Budget:** GitHub Pages + GitHub Actions (zero-cost infrastructure)

---

## 1. Requirement Analysis

### Core Goals

- Serve as a long-term engineering publication, project showcase, public resume host, and professional identity for Sanchit Mathur.
- Zero backend, zero database, zero auth, zero tracking, zero paid hosting.
- Single-developer maintainability: publishing a new article requires adding one Markdown/MDX file under `src/content/blog/` with zero route or component edits.
- Strictly independent of the Vulnivity application repository; no unrelated files or repositories are modified.
- Strict honesty policy: no fabricated metrics, incidents, work history, certifications, resume PDFs, or unconfigured social links.

### Functional Scope

- Routes: `/`, `/blog`, `/blog/[slug]`, `/projects`, `/projects/[slug]`, `/about`, `/resume`, `/tags/[tag]`, `/series/[slug]`, `/search`, `/archive`, `/rss.xml`, `/sitemap-index.xml` (plus `/sitemap.xml` redirect/copy compatibility if needed), `/404`.
- Dark and light themes with system preference detection, `localStorage` persistence, accessible toggle, and zero initial flash (FOUC).
- Full-text static search via **Pagefind** (`Ctrl+K` / `Cmd+K` dialog + dedicated `/search` route).
- Draft exclusion from all production artifacts (`dist/`, listings, homepage, tags, series, archive, RSS, sitemap, related items, and Pagefind index), with development-only draft previews.
- Long-form technical writing (>10,000 words) with sticky desktop TOC, collapsible mobile TOC, active heading tracking, heading anchor links, reading progress bar, Shiki syntax highlighting, copy code button, Mermaid diagrams (zoom + fullscreen + light/dark aware), image captions/enlargement, callouts, series navigation, prev/next navigation, related items, LinkedIn sharing, copy URL, and back-to-top.
- Build-time checks for duplicate slugs, missing `pubDate` on published posts, invalid frontmatter, and internal link integrity.
- Conditional `/resume` viewer: gracefully hides PDF embed and download controls until `public/resume/sanchit-mathur-resume.pdf` is provided.

### Non-Functional Targets

- **Accessibility:** WCAG 2.2 AA (`@axe-core/playwright` verified, keyboard-first, skip link, `prefers-reduced-motion`).
- **Performance Targets (local Lighthouse acceptance goals):** Performance >= 95, Accessibility >= 95, SEO >= 95, Best Practices >= 95, LCP <= 2.5s, CLS <= 0.1, INP <= 200ms.
- **No-JS Resilience:** All primary text, navigation, code blocks, tables, callouts, and diagram descriptions remain readable with JavaScript disabled.
- **Security:** Self-hosted fonts/assets, no third-party analytics/CDNs, least-privilege GitHub Actions permissions, Dependabot, safe external links (`rel="noopener noreferrer"`), and honest documentation of GitHub Pages header limitations.

---

## 2. Proposed Final Architecture & ADRs

### ADR-001: Astro 5 LTS-Compatible Stack on Node.js 20+

- **Context:** The local environment runs Node.js `v20.12.0`. Astro 6/7 require Node `>=22.22+` and drop Node 20 support.
- **Decision:** Pin **Astro 5.x** (`@astrojs/mdx@4.x`, `@astrojs/sitemap@3.x`, `@astrojs/rss@4.x`) with **Tailwind CSS v4** (`@tailwindcss/vite`). CI uses Node.js 22 LTS (also fully compatible with Astro 5).
- **Trade-off:** Stays compatible with both local Node 20.12 and GitHub Actions Node 22 LTS without requiring an immediate local runtime upgrade.

### ADR-002: Static Content Collections & Centralized Configuration

- **Context:** Repeated author info across components creates drift; bad frontmatter can silently break builds or SEO.
- **Decision:** Centralize all identity, social URLs, navigation, and site metadata in `src/config.ts`. Use Astro Content Collections (`src/content.config.ts`) with strict Zod schemas plus custom build-time validation for duplicate slugs and published `pubDate` requirements.
- **Privacy Note:** Unconfigured social fields (e.g., LinkedIn, email) remain empty strings in `src/config.ts` and are never rendered in header, footer, about, or JSON-LD until populated.

### ADR-003: Self-Hosted Typography & Zero-Framework Icons

- **Context:** External font CDNs add privacy exposure, latency, and CSP concerns.
- **Decision:** Self-host **Space Grotesk**, **Inter**, and **JetBrains Mono** via `@fontsource` packages bundled locally by Vite. Render **Lucide** icons as lightweight inline SVGs directly in Astro components (zero client JS and no extra icon runtime dependency).

### ADR-004: Mermaid Diagram Rendering Strategy

- **Context:** The prompt prefers static SVG where practical while requiring responsive sizing, light/dark themes, zoom, fullscreen viewing, and accessible descriptions without heavy infrastructure.
- **Decision:** Use a custom remark plugin (`src/plugins/remark-mermaid.mjs`) to transform fenced ` ```mermaid ` blocks and the `<ArchitectureDiagram>` MDX component into semantic `<figure>` containers holding:
  1. An accessible `<figcaption>` / `aria-label` description.
  2. Raw diagram source inside `<pre class="mermaid-source">` (readable if JS is disabled).
  3. Lazy-loaded client-side Mermaid rendering (loaded **only** on pages containing `.mermaid-diagram` nodes) themed directly from our exact dark/light semantic tokens, re-rendered cleanly on theme toggle, with built-in zoom controls and a fullscreen `<dialog>` modal.
- **Trade-off:** Avoids bundling headless Chromium into `astro build` (faster, more reliable builds) and enables dynamic dark/light re-theming of diagram colors while preserving full no-JS readability. Build-time SVG pre-rendering remains an optional future upgrade if Chromium is added to the build step.

### ADR-005: Pagefind Static Search

- **Context:** Full-text search must work offline/statically with zero external search service and exclude drafts.
- **Decision:** Run `pagefind --site dist` immediately after `astro build`. Both the `Ctrl+K`/`Cmd+K` modal dialog and the `/search` route load Pagefind assets dynamically from `/pagefind/`, keeping initial page bundles tiny.

### ADR-006: Conditional Sitemap URL

- **Context:** `@astrojs/sitemap` emits `sitemap-index.xml` and `sitemap-0.xml` by default.
- **Decision:** Emit standard `@astrojs/sitemap` output (`sitemap-index.xml` + `sitemap-0.xml`), reference `sitemap-index.xml` in `robots.txt`, and expose a static `/sitemap.xml` endpoint redirecting or listing the same entries if requested directly.

---

## 3. System Architecture Diagram

```mermaid
flowchart LR
    subgraph Authoring["Authoring & Source"]
        MD["Markdown / MDX<br/>src/content/blog & projects"]
        CFG["Central Config<br/>src/config.ts"]
        AST["Self-Hosted Assets<br/>Fonts, Images, Resume PDF"]
    end

    subgraph Build["Build-Time Pipeline (Astro SSG)"]
        VAL["Zod Schema Validation<br/>& Duplicate Slug Check"]
        REM["Remark / Rehype Plugins<br/>Mermaid, Heading Anchors,<br/>Reading Time, Shiki"]
        COL["Astro Content Collections<br/>(Draft Filter in PROD)"]
        UI["Layouts & Reusable Components<br/>Tailwind v4 Semantic Tokens"]
        DIST["Static Output (dist/)<br/>HTML, CSS, Minimal JS, RSS, Sitemap"]
        PF["Pagefind Index<br/>(dist/pagefind/)"]
    end

    subgraph QA["Quality Gates (CI)"]
        FMT["Prettier + ESLint"]
        CHK["astro check + tsc"]
        UT["Vitest Unit Tests"]
        LNK["Internal Link Check"]
        PW["Playwright E2E + axe-core<br/>(360px–1920px, Light/Dark)"]
    end

    subgraph Hosting["Deployment (GitHub Pages)"]
        GHA["GitHub Actions<br/>(deploy.yml, main branch)"]
        GHP["GitHub Pages CDN<br/>sanchit-mathr.github.io"]
    end

    MD --> VAL
    CFG --> UI
    AST --> UI
    VAL --> COL --> UI
    REM --> UI
    UI --> DIST --> PF
    PF --> QA
    QA --> GHA --> GHP
```

---

## 4. Component Hierarchy

```text
BaseLayout.astro
├── SkipToContent (inline in layout)
├── SEOHead.astro (title, description, canonical, OG/Twitter, JSON-LD)
├── ThemeScript (inline head script preventing FOUC)
├── SiteHeader.astro
│   ├── Brand link
│   ├── Desktop navigation links (Home, Blog, Projects, About, Resume)
│   ├── SearchTrigger.astro (Ctrl+K / Cmd+K)
│   ├── ThemeToggle.astro (Light / Dark / System persistence)
│   └── MobileMenu.astro (accessible drawer + focus trap)
├── <main id="main-content">
│   ├── Home sections (src/components/home/)
│   │   ├── HeroSection.astro
│   │   ├── FeaturedProjectSection.astro
│   │   ├── LatestArticlesSection.astro (hidden when 0 published)
│   │   ├── SelectedProjectsSection.astro
│   │   ├── BackgroundSummarySection.astro
│   │   └── InterestsAndContactSection.astro
│   ├── Blog views (src/components/blog/)
│   │   ├── ArticleCard.astro
│   │   ├── CategoryFilterBar.astro
│   │   ├── ArticleHeader.astro
│   │   ├── TableOfContents.astro (desktop sticky + mobile collapsible)
│   │   ├── ReadingProgress.astro
│   │   ├── ArticleActions.astro (Copy URL, LinkedIn share, Back to top)
│   │   ├── SeriesNav.astro
│   │   ├── PrevNextNav.astro
│   │   └── RelatedArticles.astro
│   ├── Project views (src/components/projects/)
│   │   ├── ProjectCard.astro
│   │   ├── StatusBadge.astro
│   │   └── ProjectMetaPanel.astro
│   ├── MDX Technical Blocks (src/components/mdx/)
│   │   ├── Callout.astro (backing Note, Warning, Important)
│   │   ├── Note.astro, Warning.astro, Important.astro
│   │   ├── TechnicalExplanation.astro
│   │   ├── ArchitectureDiagram.astro
│   │   ├── CodeBlock.astro
│   │   ├── Figure.astro
│   │   ├── ImageGallery.astro
│   │   ├── ComparisonTable.astro
│   │   ├── Timeline.astro
│   │   ├── ProjectReference.astro
│   │   ├── GitHubCommit.astro
│   │   ├── ExternalReference.astro
│   │   ├── ArticleSeries.astro
│   │   └── RelatedContent.astro
│   └── Shared UI (src/components/common/)
│       ├── Icon.astro
│       ├── Breadcrumbs.astro
│       ├── TagList.astro
│       ├── SearchModal.astro
│       ├── LightboxModal.astro (images & Mermaid fullscreen zoom)
│       └── EmptyState.astro
└── SiteFooter.astro (configured social links only, RSS, copyright, back-to-top)
```

---

## 5. Content Data Model

### Blog Collection (`src/content/blog/*.{md,mdx}`)

| Field             | Type                      | Required     | Notes                                                                                                                    |
| ----------------- | ------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `title`           | string                    | Yes          | Article title                                                                                                            |
| `subtitle`        | string                    | No           | Optional subtitle                                                                                                        |
| `description`     | string                    | Yes          | Summary & meta description                                                                                               |
| `slug`            | string                    | No           | Overrides filename slug; uniqueness enforced                                                                             |
| `author`          | string                    | No           | Defaults to `SITE.author.name`                                                                                           |
| `pubDate`         | date                      | If `!draft`  | Required for published articles (validated via `.superRefine`)                                                           |
| `updatedDate`     | date                      | No           | Last updated date                                                                                                        |
| `category`        | enum                      | Yes          | `Engineering`, `Cybersecurity`, `Security Operations`, `Application Security`, `Software Quality`, `Development Journal` |
| `tags`            | string[]                  | No           | Lowercase kebab-case recommended; generates `/tags/[tag]`                                                                |
| `draft`           | boolean                   | No (`false`) | Excluded from all production builds and indexes                                                                          |
| `featured`        | boolean                   | No (`false`) | Highlighted on `/blog` and homepage                                                                                      |
| `cover`           | string                    | No           | Public or asset path to cover image                                                                                      |
| `coverAlt`        | string                    | No           | Required visually when `cover` is set                                                                                    |
| `series`          | string                    | No           | Series slug or title; generates `/series/[slug]`                                                                         |
| `seriesOrder`     | number                    | No           | Integer sort order within series                                                                                         |
| `canonicalURL`    | url                       | No           | Custom canonical URL override                                                                                            |
| `relatedProjects` | string[]                  | No           | Project slugs                                                                                                            |
| `relatedArticles` | string[]                  | No           | Blog slugs                                                                                                               |
| `references`      | `{ title, url, note? }[]` | No           | Optional structured reference list                                                                                       |

### Projects Collection (`src/content/projects/*.{md,mdx}`)

| Field                | Type     | Required     | Notes                                                                                              |
| -------------------- | -------- | ------------ | -------------------------------------------------------------------------------------------------- |
| `name`               | string   | Yes          | Display name                                                                                       |
| `slug`               | string   | No           | Unique slug                                                                                        |
| `shortDescription`   | string   | Yes          | Card & meta summary                                                                                |
| `longDescription`    | string   | No           | Extended overview                                                                                  |
| `cover` / `coverAlt` | string   | No           | Optional screenshot                                                                                |
| `techStack`          | string[] | No (`[]`)    | Only verified technologies; empty hides badges                                                     |
| `category`           | string   | Yes          | e.g., `Application Security`, `Security Operations`, `Penetration Testing`, `Software Engineering` |
| `status`             | enum     | Yes          | `Planning`, `In Development`, `Under Validation`, `Completed`, `Maintained`, `Archived`            |
| `startDate`          | date     | No           | Optional start date                                                                                |
| `updatedDate`        | date     | No           | Optional last updated date                                                                         |
| `githubUrl`          | url      | No           | Repository link                                                                                    |
| `liveDemoUrl`        | url      | No           | Live deployment link                                                                               |
| `featured`           | boolean  | No (`false`) | Highlighted on homepage (Vulnivity)                                                                |
| `order`              | number   | No (`99`)    | Display order                                                                                      |
| `relatedArticles`    | string[] | No           | Blog slugs                                                                                         |

---

## 6. UI/UX Design Plan

- **Visual Direction:** Quiet, high-trust engineering publication (inspired by Cloudflare, GitHub, Vercel, PortSwigger Research, Netflix TechBlog). Clean grid lines, crisp contrast, restrained teal accent, zero hacker tropes.
- **Color Tokens (`src/styles/global.css`):**
  - Dark: bg `#0B0F14`, surface `#111821`, text `#E6EDF3`, muted `#94A3B8`, accent `#2DD4BF`, link `#60A5FA`, border `#253041`, code `#080C12`.
  - Light: bg `#F8FAFC`, surface `#FFFFFF`, text `#111827`, muted `#475569`, accent `#0F766E`, link `#1D4ED8`, border `#E2E8F0`, code `#F1F5F9`.
  - Note on contrast: verify every accent/link/muted pair against WCAG 2.2 AA (`>= 4.5:1` body text, `>= 3:1` UI components) via `axe-core` and manual contrast audit.
- **Typography:** Space Grotesk (headings), Inter (body, `18px` desktop / `17px` mobile article prose, `1.75` line-height, `~740px` max measure), JetBrains Mono (code/metadata). Max site container `1200px`.
- **Motion:** Subtle opacity/border transitions only; fully disabled under `prefers-reduced-motion: reduce`.

---

## 7. Development Roadmap

| Phase | Goal                    | Exit Criteria                                                                                                                  |
| ----- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 0     | Planning & Architecture | `ARCHITECTURE.md` complete, risks identified                                                                                   |
| 1     | Foundation              | Astro 5, TS strict, Tailwind v4, fonts, tokens, ESLint, Prettier, `config.ts`                                                  |
| 2     | Core Interface          | Header, Footer, Theme toggle, Homepage, About, Resume, 404                                                                     |
| 3     | Project Showcase        | Projects schema, 4 verified project entries, `/projects`, `/projects/[slug]`                                                   |
| 4     | Blogging Engine         | Blog schema, draft exclusion, `/blog`, `/blog/[slug]`, MDX blocks, TOC, Mermaid, lightbox, `building-vulnivity` draft skeleton |
| 5     | Discoverability         | Pagefind search (`Ctrl+K` + `/search`), `/tags/[tag]`, `/series/[slug]`, `/archive`, RSS, Sitemap, SEO/JSON-LD, OG image       |
| 6     | Quality Assurance       | Vitest unit tests, link checker, Playwright E2E + responsive matrix (360–1920px) + axe-core + Lighthouse check                 |
| 7     | Deployment Prep         | `ci.yml`, `deploy.yml`, `dependabot.yml`, complete `docs/`, production build verified locally                                  |
| 8     | Content & Release       | Author supplies real Vulnivity article, screenshots, resume PDF, LinkedIn URL, final UAT, authorized push                      |

---

## 8. Testing Strategy

1. **Static Checks:** Prettier (`format:check`), ESLint (`lint`), `astro check` + TypeScript strict mode.
2. **Unit Tests (Vitest):** Reading time calculation, slug/series helpers, draft filtering, duplicate slug validator, URL sanitization, date formatting, JSON-LD builders.
3. **Production Build & Artifact Checks:**
   - `npm run build` (Astro SSG + Pagefind indexing).
   - `scripts/check-links.mjs` verifies internal href/src targets in `dist/` and asserts no draft slug leaks into HTML, RSS, sitemap, or Pagefind.
4. **Browser E2E & Accessibility (Playwright + `@axe-core/playwright`):**
   - Tests run against the served **production `dist/`** bundle (verifying routes, theme persistence, mobile nav, search, draft 404 exclusion, resume empty state, social link visibility, RSS/sitemap/meta tags, responsive overflow across `360`, `390`, `768`, `1024`, `1440`, `1920px`, keyboard nav, and WCAG 2.2 AA axe checks).
   - Additional targeted verification against the **dev preview server** exercises every article component in `building-vulnivity.mdx` (sticky TOC, reading progress, copy code, Mermaid SVG + zoom + fullscreen, lightbox enlargement, callouts) without publishing draft content.
5. **Performance Audit:** Local Lighthouse run against the served production build; actual measured scores recorded honestly in `docs/TESTING.md`.

---

## 9. Deployment Strategy

- **Two Workflows:**
  - `.github/workflows/ci.yml`: Runs on PRs to `main` and non-`main` pushes (format, lint, check, unit tests, build, Pagefind, link check, Playwright + axe).
  - `.github/workflows/deploy.yml`: Runs on push to `main` or manual dispatch; executes validation + build + Pagefind + artifact check, deploys via official `actions/upload-pages-artifact` + `actions/deploy-pages`, and runs post-deploy HTTP smoke checks.
- **Security Controls:** `permissions: contents: read` (and `pages: write` / `id-token: write` strictly scoped to the deploy job), concurrency serialization (`cancel-in-progress: false`), Dependabot weekly updates for npm and GitHub Actions.
- **Rollback:** Revert offending commit on `main` or re-run the previous green workflow run; documented in `docs/DEPLOYMENT.md`.
- **No Unauthorized Actions:** Remote repository creation, pushes, and deployments are never performed without explicit user authorization.

---

## 10. Identified Risks & Unnecessary Requirements

### Architectural Risks & Mitigations

1. **Node.js 20 vs. Astro 6/7 incompatibility:** Mitigated by pinning Astro 5.x (ADR-001).
2. **GitHub Pages HTTP security headers limitation:** GitHub Pages does not allow custom HTTP response headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`). We use safe `<meta>` referrer policies where applicable, eliminate third-party scripts, self-host fonts, and clearly document this hosting constraint instead of claiming server-enforced CSP/HSTS.
3. **Public repository draft exposure:** Committing `draft: true` files to a public GitHub repo hides them from the built website but **not** from anyone browsing GitHub source history. Clearly documented in `docs/PUBLISHING.md`.
4. **Parent directory Git repository interference:** Earlier `git status` detected an outer `.git` context referencing an unrelated desktop path. Initializing a standalone repository (`git init -b main`) inside `website/` isolates this project completely.
5. **Zero published articles initially:** Because the Vulnivity retrospective must remain `draft: true` until supplied, `/blog`, `/tags`, `/series`, `/archive`, and homepage article sections handle zero-published-content gracefully with no empty broken sections.
6. **Missing personal assets (resume PDF, LinkedIn URL, email, screenshots, project tech stacks):** Handled with centralized configuration placeholders and conditional UI hiding rather than fabricated content.
7. **OneDrive file syncing overhead:** `node_modules` inside OneDrive can occasionally trigger transient locks or slow I/O; documented in `docs/DEVELOPMENT.md`.

### Unnecessary Requirements Explicitly Excluded

- Backend API server, database, ORM, authentication, CMS, admin UI
- Docker, Kubernetes, microservices, SSR runtime
- Client-side SPA frameworks (React/Vue/Svelte) — Astro + tiny vanilla TS scripts suffice
- Heavy animation libraries (GSAP/Framer Motion)
- Third-party analytics, trackers, cookie banners, visitor counters, chatbots
