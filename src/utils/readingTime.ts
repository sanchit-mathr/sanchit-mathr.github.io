const TECHNICAL_WORDS_PER_MINUTE = 225;

export interface ReadingTimeResult {
  minutes: number;
  wordCount: number;
  label: string;
}

/**
 * State-machine stripper for JSX/MDX/HTML tags that accurately tracks
 * single/double quotes, template literals, and nested `{...}` expressions
 * so `>` characters inside Mermaid arrows (`-->`) never prematurely close a tag.
 */
function stripMarkupTags(input: string): string {
  let out = '';
  let i = 0;
  const n = input.length;

  while (i < n) {
    const ch = input[i];
    if (ch === '<' && i + 1 < n) {
      const next = input[i + 1];
      const isClosing = next === '/' && i + 2 < n && /[A-Za-z]/.test(input[i + 2]);
      const isOpening = /[A-Za-z]/.test(next);

      if (isOpening || isClosing) {
        let j = isClosing ? i + 2 : i + 1;
        let braceDepth = 0;
        let quote: '"' | "'" | '`' | null = null;
        let closed = false;

        while (j < n) {
          const c = input[j];
          if (quote) {
            if (c === '\\') {
              j += 2;
              continue;
            }
            if (c === quote) {
              quote = null;
            }
            j += 1;
            continue;
          }
          if (c === '"' || c === "'" || c === '`') {
            quote = c;
            j += 1;
            continue;
          }
          if (c === '{') {
            braceDepth += 1;
            j += 1;
            continue;
          }
          if (c === '}' && braceDepth > 0) {
            braceDepth -= 1;
            j += 1;
            continue;
          }
          if (c === '>' && braceDepth === 0) {
            out += ' ';
            i = j + 1;
            closed = true;
            break;
          }
          j += 1;
        }
        if (closed) continue;
      }
    }
    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Strips YAML frontmatter, imports/exports, fenced code/mermaid blocks,
 * JSX/MDX component tags (including template-literal props such as diagram={`...`}),
 * HTML tags/comments, image syntax, URL targets, and table separator rules while
 * preserving readable headings, paragraphs, lists, table cell text, and inline code terms.
 */
export function extractReadableText(raw: string): string {
  let text = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  // Fenced code blocks (including ```mermaid)
  text = text.replace(/```[\s\S]*?```/g, ' ');
  // MDX comments {/* ... */}
  text = text.replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ');
  // HTML comments
  text = text.replace(/<!--[\s\S]*?-->/g, ' ');
  // Import and export statements
  text = text.replace(/^\s*(?:import|export)\s+.*$/gm, ' ');
  // Opening, self-closing, and closing JSX/MDX/HTML tags
  text = stripMarkupTags(text);
  // Images ![alt](url)
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
  // Markdown links [label](url) -> label
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  // Unwrap inline code backticks so readable identifiers remain counted
  text = text.replace(/`([^`]*)`/g, '$1');
  // Remove markdown table separator lines (| --- | --- |)
  text = text.replace(/^\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/gm, ' ');
  // Remove horizontal rules
  text = text.replace(/^\s*(?:---+|\*\*\*+|___+)\s*$/gm, ' ');
  // Remove markdown formatting markers
  text = text.replace(/[#>*_~|]/g, ' ');
  return text.replace(/\s+/g, ' ').trim();
}

export function countReadableWords(raw: string): number {
  const cleaned = extractReadableText(raw);
  if (!cleaned) return 0;
  return cleaned
    .split(/\s+/)
    .map((token) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

export function calculateReadingTime(rawContent: string): ReadingTimeResult {
  const wordCount = countReadableWords(rawContent);
  const minutes = Math.max(1, Math.ceil(wordCount / TECHNICAL_WORDS_PER_MINUTE));

  return {
    minutes,
    wordCount,
    label: `${minutes} min read`,
  };
}
