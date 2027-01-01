export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeSlug(raw: string): string {
  const cleaned = raw.replace(/\.(md|mdx)$/i, '').replace(/^\/+|\/+$/g, '');
  return slugify(cleaned);
}

export function assertUniqueSlugs<T extends { slug: string; source: string }>(
  items: T[],
  collectionLabel: string,
): void {
  const seen = new Map<string, string>();
  for (const item of items) {
    const existing = seen.get(item.slug);
    if (existing) {
      throw new Error(
        `Duplicate slug "${item.slug}" detected in ${collectionLabel} collection: "${existing}" and "${item.source}". Every entry must define a unique slug.`,
      );
    }
    seen.set(item.slug, item.source);
  }
}
