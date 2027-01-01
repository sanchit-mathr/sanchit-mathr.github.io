import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
];

const CORE_ROUTES = [
  '/',
  '/blog',
  '/blog/building-vulnivity',
  '/projects',
  '/projects/vulnivity',
  '/projects/soc-detection-lab',
  '/projects/penetration-testing-lab-reports',
  '/projects/saucedemo-qa-project',
  '/projects/shieldphish',
  '/projects/network-traffic-analyzer',
  '/about',
  '/resume',
  '/search',
  '/archive',
];

test.describe('Core routes & content', () => {
  test('homepage renders compact hero, featured Vulnivity, 3 supporting projects, highlights, and hides phone number', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Sanchit Mathur/);
    await expect(page.getByRole('heading', { level: 1, name: 'Sanchit Mathur' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Explore Projects' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Read My Blog' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'View Resume' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'GitHub profile' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'LinkedIn profile' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Featured Project' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Vulnivity' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Read Development Journey' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'SOC Detection Lab' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Penetration Testing Lab Reports' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'SauceDemo QA Project' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'ShieldPhish' })).toHaveCount(0);
    await expect(page.getByText('ECC7139462850')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Latest Technical Articles' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'View technical background →' })).toHaveAttribute(
      'href',
      '/about#technical-interests',
    );
    await expect(page.locator('body')).not.toContainText('8529396225');
  });

  for (const route of CORE_ROUTES) {
    test(`route ${route} returns 200 with valid metadata`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }

  test('blog page deduplicates featured article and shows accurate 26 min read time', async ({
    page,
  }) => {
    await page.goto('/blog');
    await expect(page.getByRole('link', { name: /Building Vulnivity/i })).toHaveCount(1);
    await expect(page.getByText('26 min read')).toBeVisible();
    await expect(page.locator('[data-regular-section]')).toHaveCount(0);
  });

  test('published Vulnivity retrospective uses short breadcrumb, grouped TOC, 5 diagrams, and 26 min read', async ({
    page,
    request,
  }) => {
    const articleRes = await request.get('/blog/building-vulnivity');
    expect(articleRes.status()).toBe(200);

    await page.goto('/blog/building-vulnivity');
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(
      'Home / Blog / Building Vulnivity',
    );
    await expect(
      page.getByRole('heading', { level: 1, name: /Building Vulnivity/i }),
    ).toBeVisible();
    await expect(page.getByText('26 min read')).toBeVisible();
    await expect(page.locator('[data-toc-group]')).toHaveCount(10);
    await expect(page.locator('[data-mermaid-figure] svg')).toHaveCount(5, { timeout: 15000 });

    const rssRes = await request.get('/rss.xml');
    expect(rssRes.status()).toBe(200);
    expect(await rssRes.text()).toContain('building-vulnivity');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    expect(await sitemapRes.text()).toContain('building-vulnivity');
  });

  test('resume page displays clean HTML resume without filesystem paths or phone number', async ({
    page,
  }) => {
    await page.goto('/resume');
    await expect(page.getByRole('button', { name: 'Print / Save PDF' })).toBeVisible();
    await expect(page.getByText('Sarvika Technologies')).toBeVisible();
    await expect(page.getByText('CGPA: 7.98')).toBeVisible();
    await expect(page.locator('body')).not.toContainText('public/resume/');
    await expect(page.locator('body')).not.toContainText('8529396225');
  });

  test('about page includes verified education, CEH details, technical interests anchor, and publication DOI', async ({
    page,
  }) => {
    await page.goto('/about');
    await expect(page.getByText('VIT Bhopal University').first()).toBeVisible();
    await expect(page.getByText('ECC7139462850').first()).toBeVisible();
    await expect(page.locator('#technical-interests')).toBeVisible();
    await expect(page.getByRole('link', { name: /EC-Council Verification/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Read Research Publication/i })).toHaveAttribute(
      'href',
      'https://doi.org/10.55041/ISJEM02935',
    );
    await expect(page.locator('body')).not.toContainText('8529396225');
  });

  test('invalid routes render custom 404 page with HTTP 404', async ({ page }) => {
    const response = await page.goto('/does-not-exist-route');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  });
});

test.describe('Interactive controls', () => {
  test('theme toggle switches themes and persists across reloads', async ({ page }) => {
    await page.goto('/');
    const initial = await page.locator('html').getAttribute('data-theme');
    await page.locator('[data-theme-toggle]').first().click();
    const toggled = await page.locator('html').getAttribute('data-theme');
    expect(toggled).not.toBe(initial);

    await page.reload();
    expect(await page.locator('html').getAttribute('data-theme')).toBe(toggled);
  });

  test('Ctrl+K search modal queries production Pagefind index and handles no-results', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-search-ready', 'true');
    await page.keyboard.press('Control+k');
    const modal = page.locator('#search-modal');
    await expect(modal).toBeVisible();

    const input = page.locator('#search-modal-input');
    await input.fill('Vulnivity');
    await expect(page.locator('#search-modal-results a').first()).toBeVisible({ timeout: 8000 });
    await expect(page.locator('#search-modal-results')).toContainText('Vulnivity');

    await input.fill('zzzxxyynonexistenttoken999');
    await expect(page.locator('#search-modal-status')).toContainText('No results found', {
      timeout: 8000,
    });

    await page.keyboard.press('Escape');
    await expect(modal).not.toBeVisible();
  });

  test('dedicated /search page queries Pagefind index', async ({ page }) => {
    await page.goto('/search?q=Vulnivity');
    await expect(page.locator('#page-search-results a').first()).toBeVisible({ timeout: 8000 });
    await expect(page.locator('#page-search-results')).toContainText('Vulnivity');
  });

  test('mobile navigation menu opens and closes cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const toggle = page.locator('#mobile-menu-toggle');
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-nav-drawer')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#mobile-nav-drawer')).toBeHidden();
  });
});

test.describe('Responsive layout matrix (no horizontal overflow)', () => {
  for (const vp of VIEWPORTS) {
    test(`key routes avoid horizontal overflow at ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);
      for (const route of [
        '/',
        '/blog',
        '/blog/building-vulnivity',
        '/projects/vulnivity',
        '/about',
        '/resume',
      ]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `Horizontal overflow on ${route} at ${vp.width}px`).toBeLessThanOrEqual(1);
      }
    });
  }
});
