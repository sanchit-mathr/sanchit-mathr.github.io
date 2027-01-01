# Deployment Guide

This repository deploys to GitHub Pages (`https://sanchit-mathr.github.io`) via GitHub Actions. No remote repository creation, push, or deployment should occur until explicitly authorized.

## 1. GitHub Repository Setup

1. Create a public GitHub repository named `sanchit-mathr.github.io` under the `sanchit-mathr` account.
2. Add it as `origin` and push the `main` branch only after authorization:
   ```bash
   git remote add origin https://github.com/sanchit-mathr/sanchit-mathr.github.io.git
   git push -u origin main
   ```

## 2. GitHub Pages Setup

1. Open **Repository Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Ensure the `github-pages` environment permits deployments from `main`.

## 3. Workflows Overview

- **`.github/workflows/ci.yml`** (PRs targeting `main` and non-`main` pushes):
  Runs `npm ci`, formatting check, ESLint, `astro check` + `tsc`, Vitest unit tests, production build + Pagefind indexing, link & draft-exclusion check, Playwright E2E + responsive matrix, and WCAG 2.2 AA axe-core checks.
- **`.github/workflows/deploy.yml`** (pushes to `main` and manual dispatch):
  Runs validation + build + Pagefind + artifact verification, uploads `./dist` with `actions/upload-pages-artifact@v3`, deploys via `actions/deploy-pages@v4`, and performs HTTP 200 smoke checks across core routes, RSS, and sitemap.
- **`.github/dependabot.yml`**:
  Weekly dependency update PRs for `npm` and `github-actions`.

Security controls applied:

- Top-level `permissions: contents: read`; `pages: write` and `id-token: write` scoped exclusively to the `deploy` job.
- Serialized production deployments (`concurrency.cancel-in-progress: false`).
- Pull requests never receive deployment permissions or Pages tokens.

## 4. Security Limitations of GitHub Pages

GitHub Pages does **not** let site owners configure custom HTTP response headers such as:

- `Content-Security-Policy` (CSP)
- `Strict-Transport-Security` (custom directives beyond GitHub's HTTPS enforcement)
- `X-Frame-Options` / `frame-ancestors`
- `X-Content-Type-Options`
- `Permissions-Policy`

Mitigations used within static hosting limits:

- Zero third-party analytics, ad scripts, or external font CDNs.
- `<meta name="referrer" content="strict-origin-when-cross-origin" />`.
- Explicit `rel="noopener noreferrer"` on external links.
- Strict build-time frontmatter validation and URL sanitization helpers.
- Disabled production source maps (`vite.build.sourcemap: false`).

## 5. Deployment Verification

After a deployment succeeds:

1. Check workflow logs for HTTP 200 smoke-check results on `/`, `/blog/`, `/projects/`, `/about/`, `/resume/`, `/search/`, `/archive/`, `/rss.xml`, and `/sitemap-index.xml`.
2. Confirm draft URLs (e.g., `/blog/building-vulnivity`) return HTTP 404.
3. Verify HTTPS padlock and canonical URLs point to `https://sanchit-mathr.github.io`.
4. Test LinkedIn Post Inspector after publishing an article with a PNG `og:image`.

## 6. Troubleshooting

- **404 on routes:** Confirm **Pages → Source** is set to **GitHub Actions** and the repo name is exact (`sanchit-mathr.github.io`).
- **Search returns empty or fails to load:** Confirm `npm run build` executed both `astro build` and `pagefind --site dist` so `dist/pagefind/pagefind.js` exists in the uploaded artifact.
- **Build fails on Node version:** Confirm workflow uses `node-version: '22'` (or `'20'`).

## 7. Rollback Procedure

1. Identify the last known-good commit on `main`.
2. Revert the bad commit safely (preserving history):
   ```bash
   git revert <bad-commit-sha>
   git push origin main
   ```
3. Alternatively, open the **Actions** tab, select the last successful **Deploy to GitHub Pages** workflow run, and click **Re-run all jobs** for an immediate restore while investigating the regression.
