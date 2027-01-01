# Testing Strategy & Acceptance Checklist

## Automated Testing Commands

| Layer                   | Command                | Scope                                                                   |
| ----------------------- | ---------------------- | ----------------------------------------------------------------------- |
| Formatting              | `npm run format:check` | Prettier compliance                                                     |
| Lint                    | `npm run lint`         | ESLint (JS/TS/Astro)                                                    |
| Type Check              | `npm run check`        | `astro check` + `tsc --noEmit`                                          |
| Unit Tests              | `npm run test:unit`    | Vitest (`tests/unit/*.test.ts`)                                         |
| Build & Search Index    | `npm run build`        | `astro build && pagefind --site dist`                                   |
| Links & Draft Exclusion | `npm run test:links`   | Internal href/src integrity, required artifacts, zero draft leakage     |
| E2E & Responsive        | `npm run test:e2e`     | Playwright (`tests/e2e/site.spec.ts`) across 360–1920px viewports       |
| Accessibility           | `npm run test:e2e`     | `@axe-core/playwright` WCAG 2.2 AA (`tests/accessibility/a11y.spec.ts`) |

## Acceptance Targets

- **Accessibility:** WCAG 2.2 AA, zero critical or serious axe violations in both dark and light themes.
- **Performance Targets (local Lighthouse):** Performance >= 95, Accessibility >= 95, SEO >= 95, Best Practices >= 95; LCP <= 2.5s, CLS <= 0.1, INP <= 200ms.
- Measured results are recorded honestly below after running each check (never fabricated).

## Recorded Verification Results (Local Workstation — Node.js v20.12.0, Windows)

| Check                                          | Result            | Notes                                                                                                                                                                                                                                           |
| ---------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`                         | Passed            | Prettier clean (`**/*.mdx` ignored so Prettier does not escape MDX comments)                                                                                                                                                                    |
| `npm run lint`                                 | Passed            | ESLint: 0 errors, 0 warnings                                                                                                                                                                                                                    |
| `npm run check`                                | Passed            | `astro check && tsc --noEmit`: 0 errors, 0 warnings, 1 deprecated `execCommand` hint in clipboard fallback                                                                                                                                      |
| `npm run test:unit`                            | Passed            | Vitest: 14/14 unit tests passing                                                                                                                                                                                                                |
| `npm run build`                                | Passed            | Astro SSG built 12 production pages; Pagefind indexed 10 pages (265 words) in ~0.12s                                                                                                                                                            |
| `npm run test:links`                           | Passed            | 12 HTML files, 7 required artifacts, 1 excluded draft slug (`building-vulnivity`), 0 errors                                                                                                                                                     |
| `npx playwright test`                          | Passed (43/43)    | All E2E routes, draft 404/RSS/sitemap exclusion, resume empty state, theme persistence, Pagefind modal (`Ctrl+K` + `Escape`) & `/search`, mobile menu, 360–1920px overflow checks, and WCAG 2.2 AA axe-core checks (dark & light themes) passed |
| Dev Preview Check (`/blog/building-vulnivity`) | Passed            | Verified draft banner, 24 TOC links, Mermaid SVG rendering in both dark & light themes, fullscreen lightbox modal, copy-code button, comparison table, collapsible details, LinkedIn share link, and 0 console/page errors                      |
| Lighthouse                                     | Pending (Not Run) | `lighthouse` CLI is not installed in this environment; no scores are fabricated. Run `npx lighthouse http://127.0.0.1:4321 --view` against `node scripts/serve-dist.mjs 4321` locally to record measurements.                                   |

### Dependency Audit Note (`npm audit`)

Installing the Node.js 20-compatible Astro 5 / Vitest 3 stack reports transitive advisories in build-time and dev-server tooling (`astro`, `esbuild`, `sharp`, `svgo`, `zod`, `tinypool`). None of these packages ship as runtime code to visitors of the static GitHub Pages output. Upgrading local Node.js to Node 22+ LTS will allow updating to the latest major releases of Astro and Vitest without breaking changes to content.

## Manual UAT Checklist

- [ ] Homepage displays accurate author identity, intro, CTAs, and Vulnivity featured card.
- [ ] Unconfigured social links (LinkedIn, email) remain hidden until populated in `src/config.ts`.
- [ ] Theme toggle switches smoothly between dark and light themes and persists on refresh.
- [ ] Mobile drawer opens/closes via tap and Escape key at 360px and 390px viewports.
- [ ] `Ctrl+K` / `Cmd+K` search modal finds indexed content, highlights matches, and handles no-results.
- [ ] Resume page hides PDF viewer/download controls until `public/resume/sanchit-mathur-resume.pdf` is added.
- [ ] Dev preview of `/blog/building-vulnivity` renders sticky desktop TOC, collapsible mobile TOC, reading progress bar, callouts, comparison table, timeline, collapsible technical explanation, copy-code button, Mermaid SVG (dark & light themes + zoom + fullscreen), copy article URL, and LinkedIn share link.
- [ ] Production build returns 404 for `/blog/building-vulnivity` and omits it from `/blog`, `/archive`, `/rss.xml`, `/sitemap.xml`, `/sitemap-index.xml`, and Pagefind index.
- [ ] Core text remains readable with JavaScript disabled.

## Known Limitations

- Draft articles committed to a public GitHub repo remain viewable in GitHub source history even though excluded from the built website.
- GitHub Pages cannot serve custom HTTP security headers (see `docs/DEPLOYMENT.md`).
- LinkedIn preview crawlers generally prefer PNG/JPEG over SVG for `og:image`.
- Local Lighthouse results reflect local loopback conditions, not real-user Core Web Vitals (CrUX).
