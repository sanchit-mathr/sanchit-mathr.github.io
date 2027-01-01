export interface BlogListingEntry {
  slug: string;
  featured: boolean;
  draft: boolean;
  category: string;
}

export interface PartitionedBlogListing<T extends BlogListingEntry> {
  featured: T[];
  regular: T[];
  allVisible: T[];
}

/**
 * Partitions visible blog posts into Featured and non-featured lists
 * without duplicating any article across both sections (keyed by stable slug).
 */
export function partitionBlogPosts<T extends BlogListingEntry>(
  posts: T[],
  options: { includeDrafts?: boolean; category?: string } = {},
): PartitionedBlogListing<T> {
  const { includeDrafts = false, category = 'all' } = options;

  const visible = posts.filter((post) => includeDrafts || !post.draft);
  const categoryFiltered =
    category === 'all' ? visible : visible.filter((post) => post.category === category);

  const seen = new Set<string>();
  const uniqueVisible: T[] = [];
  for (const post of categoryFiltered) {
    if (seen.has(post.slug)) continue;
    seen.add(post.slug);
    uniqueVisible.push(post);
  }

  const featured: T[] = [];
  const regular: T[] = [];
  for (const post of uniqueVisible) {
    if (post.featured) {
      featured.push(post);
    } else {
      regular.push(post);
    }
  }

  return {
    featured,
    regular,
    allVisible: uniqueVisible,
  };
}
