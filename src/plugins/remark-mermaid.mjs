function escapeHtml(input) {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function encodeBase64(input) {
  return Buffer.from(input, 'utf8').toString('base64');
}

/**
 * Transforms fenced ```mermaid code blocks into accessible semantic <figure> containers.
 * Raw Mermaid syntax remains readable inside <pre> when JavaScript is disabled,
 * and client-side progressive enhancement replaces it with theme-aware interactive SVG.
 */
export function remarkMermaid() {
  return (tree) => {
    const visitNode = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      for (let i = 0; i < node.children.length; i += 1) {
        const child = node.children[i];
        if (child && child.type === 'code' && child.lang === 'mermaid') {
          const code = child.value ?? '';
          const metaTitle =
            typeof child.meta === 'string' && child.meta.trim().length > 0
              ? child.meta.trim().replace(/^title=["']?|["']?$/g, '')
              : 'Architecture diagram';
          const encoded = encodeBase64(code);
          const safeTitle = escapeHtml(metaTitle);
          const safeCode = escapeHtml(code);

          node.children[i] = {
            type: 'html',
            value: `<figure class="mermaid-figure" data-mermaid-figure data-diagram-title="${safeTitle}">
  <div class="mermaid-toolbar">
    <span>${safeTitle}</span>
    <div class="flex items-center gap-1.5" data-mermaid-controls hidden>
      <button type="button" class="code-copy-btn" data-mermaid-zoom="out" title="Zoom out diagram">-<span class="sr-only"> Zoom out diagram</span></button>
      <button type="button" class="code-copy-btn" data-mermaid-zoom="reset" title="Reset diagram zoom">100%<span class="sr-only"> Reset diagram zoom</span></button>
      <button type="button" class="code-copy-btn" data-mermaid-zoom="in" title="Zoom in diagram">+<span class="sr-only"> Zoom in diagram</span></button>
      <button type="button" class="code-copy-btn" data-mermaid-expand title="Expand diagram fullscreen">Expand<span class="sr-only"> diagram fullscreen</span></button>
    </div>
  </div>
  <div class="mermaid-viewport" data-mermaid-viewport data-mermaid-b64="${encoded}" role="img" aria-label="${safeTitle}">
    <pre class="mermaid-source"><code>${safeCode}</code></pre>
  </div>
</figure>`,
          };
          continue;
        }
        visitNode(child);
      }
    };
    visitNode(tree);
  };
}
