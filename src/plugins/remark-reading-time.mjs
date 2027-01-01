const TECHNICAL_WORDS_PER_MINUTE = 225;

/**
 * Extracts readable prose from the Remark AST while excluding fenced code blocks
 * (including mermaid), imports/exports, JSX/MDX component attributes, and HTML markup.
 * Table cell text, headings, paragraphs, lists, and inline code labels are counted.
 */
function extractAstText(node, acc) {
  if (!node) return;
  const skipTypes = new Set([
    'code',
    'yaml',
    'toml',
    'html',
    'mdxjsEsm',
    'mdxJsxFlowElement',
    'mdxJsxTextElement',
    'mdxFlowExpression',
    'mdxTextExpression',
    'image',
    'definition',
  ]);
  if (skipTypes.has(node.type)) {
    return;
  }
  if (node.type === 'text' || node.type === 'inlineCode') {
    acc.push(String(node.value ?? ''));
    return;
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      extractAstText(child, acc);
    }
  }
}

export function remarkReadingTime() {
  return (tree, file) => {
    const parts = [];
    extractAstText(tree, parts);
    const wordCount = parts
      .join(' ')
      .split(/\s+/)
      .map((token) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
      .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
    const minutes = Math.max(1, Math.ceil(wordCount / TECHNICAL_WORDS_PER_MINUTE));

    if (!file.data.astro) file.data.astro = {};
    if (!file.data.astro.frontmatter) file.data.astro.frontmatter = {};
    file.data.astro.frontmatter.readingTimeMinutes = minutes;
    file.data.astro.frontmatter.wordCount = wordCount;
  };
}
