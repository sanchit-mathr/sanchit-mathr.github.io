function nodeText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value ?? '';
  if (Array.isArray(node.children)) return node.children.map(nodeText).join('');
  return '';
}

/**
 * Appends accessible anchor links to h2, h3, and h4 elements that already have an id.
 * Runs after Astro's built-in heading slug generation.
 */
export function rehypeHeadingAnchors() {
  const targetTags = new Set(['h2', 'h3', 'h4']);
  return (tree) => {
    const walk = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      for (const child of node.children) {
        if (
          child &&
          child.type === 'element' &&
          targetTags.has(child.tagName) &&
          typeof child.properties?.id === 'string'
        ) {
          const alreadyHasAnchor = child.children?.some(
            (n) =>
              n.type === 'element' &&
              n.tagName === 'a' &&
              Array.isArray(n.properties?.className) &&
              n.properties.className.includes('heading-anchor'),
          );
          if (!alreadyHasAnchor) {
            const label = nodeText(child).trim();
            child.children.push({
              type: 'element',
              tagName: 'a',
              properties: {
                href: `#${child.properties.id}`,
                className: ['heading-anchor'],
                'aria-label': `Link to section: ${label}`,
              },
              children: [{ type: 'text', value: '#' }],
            });
          }
        }
        walk(child);
      }
    };
    walk(tree);
  };
}
