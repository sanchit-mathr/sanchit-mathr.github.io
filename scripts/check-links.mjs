import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const blogDir = path.join(rootDir, 'src', 'content', 'blog');

const REQUIRED_ARTIFACTS = [
  'index.html',
  '404.html',
  'rss.xml',
  'sitemap.xml',
  'sitemap-index.xml',
  'robots.txt',
  'pagefind/pagefind.js',
];

function walkFiles(dir, extFilter) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extFilter));
    } else if (!extFilter || extFilter.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function getDraftSlugs() {
  const drafts = [];
  for (const file of walkFiles(blogDir, /\.(md|mdx)$/)) {
    const content = fs.readFileSync(file, 'utf8');
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!fmMatch) continue;
    const fm = fmMatch[1];
    if (/^\s*draft\s*:\s*true\s*$/m.test(fm)) {
      const slugMatch = fm.match(/^\s*slug\s*:\s*['"]?([a-z0-9-]+)['"]?\s*$/m);
      const slug = slugMatch
        ? slugMatch[1]
        : path
            .basename(file)
            .replace(/\.(md|mdx)$/i, '')
            .toLowerCase();
      drafts.push(slug);
    }
  }
  return drafts;
}

function existsInDist(rawHref) {
  const clean = rawHref.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(distDir, 'index.html'));
  const rel = clean.replace(/^\/+/, '');
  const full = path.join(distDir, rel);
  if (fs.existsSync(full) && fs.statSync(full).isFile()) return true;
  if (fs.existsSync(path.join(full, 'index.html'))) return true;
  if (fs.existsSync(`${full}.html`)) return true;
  return false;
}

function run() {
  const errors = [];

  if (!fs.existsSync(distDir)) {
    console.error('ERROR: dist/ directory does not exist. Run npm run build first.');
    process.exit(1);
  }

  for (const artifact of REQUIRED_ARTIFACTS) {
    const artifactPath = path.join(distDir, artifact);
    if (!fs.existsSync(artifactPath) || fs.statSync(artifactPath).size === 0) {
      errors.push(`Missing or empty required artifact: dist/${artifact}`);
    }
  }

  const htmlFiles = walkFiles(distDir, /\.html$/i);
  const attrPattern = /\b(?:href|src)=["']([^"']+)["']/gi;

  for (const htmlFile of htmlFiles) {
    const content = fs.readFileSync(htmlFile, 'utf8');
    const relFile = path.relative(distDir, htmlFile);

    let match;
    while ((match = attrPattern.exec(content)) !== null) {
      const target = match[1].trim();
      if (
        !target ||
        target.startsWith('#') ||
        target.startsWith('http://') ||
        target.startsWith('https://') ||
        target.startsWith('mailto:') ||
        target.startsWith('data:') ||
        target.startsWith('javascript:')
      ) {
        continue;
      }
      if (!target.startsWith('/')) continue;
      if (!existsInDist(target)) {
        errors.push(`Broken internal reference in ${relFile}: "${target}"`);
      }
    }
  }

  // Verify draft exclusion across routes, RSS, sitemaps, and Pagefind index metadata
  const draftSlugs = getDraftSlugs();
  for (const slug of draftSlugs) {
    const draftPage = path.join(distDir, 'blog', slug, 'index.html');
    if (fs.existsSync(draftPage)) {
      errors.push(`Draft route leaked into production build: dist/blog/${slug}/index.html`);
    }

    const leakFiles = ['rss.xml', 'sitemap.xml', 'sitemap-0.xml', 'sitemap-index.xml'];
    for (const file of leakFiles) {
      const fullPath = path.join(distDir, file);
      if (!fs.existsSync(fullPath)) continue;
      const text = fs.readFileSync(fullPath, 'utf8');
      if (text.includes(`/blog/${slug}`)) {
        errors.push(`Draft URL "/blog/${slug}" leaked into dist/${file}`);
      }
    }

    for (const htmlFile of htmlFiles) {
      const text = fs.readFileSync(htmlFile, 'utf8');
      if (text.includes(`href="/blog/${slug}`)) {
        errors.push(`Draft link "/blog/${slug}" leaked into ${path.relative(distDir, htmlFile)}`);
      }
    }
  }

  // Ensure no private files leaked
  if (fs.existsSync(path.join(distDir, 'private'))) {
    errors.push('Private directory leaked into dist/private!');
  }

  if (errors.length > 0) {
    console.error(`Link & artifact validation failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Validated ${htmlFiles.length} HTML files, ${REQUIRED_ARTIFACTS.length} required artifacts, and ${draftSlugs.length} excluded draft slug(s). Zero errors.`,
  );
}

run();
