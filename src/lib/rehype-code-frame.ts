export interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  value?: string;
  children?: HastNode[];
}

function getLang(pre: HastNode): string {
  const dataLang = pre.properties?.dataLanguage ?? pre.properties?.['data-language'];
  if (typeof dataLang === 'string' && dataLang.trim()) {
    return dataLang.trim().toLowerCase();
  }

  const code = pre.children?.find((child) => child.type === 'element' && child.tagName === 'code');
  const className = code?.properties?.className;
  const classes = Array.isArray(className)
    ? className
    : typeof className === 'string'
      ? className.split(/\s+/)
      : [];

  for (const cls of classes) {
    if (typeof cls === 'string' && cls.startsWith('language-')) {
      const extracted = cls.slice('language-'.length).trim().toLowerCase();
      if (extracted) return extracted;
    }
  }

  return 'text';
}

function isAlreadyWrapped(parent: HastNode): boolean {
  if (parent.type !== 'element' || parent.tagName !== 'figure') return false;
  const cls = parent.properties?.className;
  if (Array.isArray(cls)) return cls.includes('code-frame');
  return typeof cls === 'string' && cls.split(/\s+/).includes('code-frame');
}

function wrapPre(pre: HastNode): HastNode {
  const lang = getLang(pre);
  return {
    type: 'element',
    tagName: 'figure',
    properties: { className: ['code-frame'] },
    children: [
      {
        type: 'element',
        tagName: 'figcaption',
        properties: { className: ['code-frame__bar'] },
        children: [
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['code-lang'] },
            children: [{ type: 'text', value: lang }],
          },
          {
            type: 'element',
            tagName: 'button',
            properties: {
              type: 'button',
              className: ['code-copy'],
              dataCopy: '',
            },
            children: [],
          },
        ],
      },
      pre,
    ],
  };
}

function visit(node: HastNode): void {
  if (!Array.isArray(node.children)) return;
  if (isAlreadyWrapped(node)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child.type === 'element' && child.tagName === 'pre') {
      node.children[i] = wrapPre(child);
    } else {
      visit(child);
    }
  }
}

export function rehypeCodeFrame() {
  return (tree: HastNode) => {
    visit(tree);
  };
}

/**
 * Shiki transformer compatible with Astro 7's default Sätteri markdown processor.
 * Wraps the highlighted <pre> node in <figure class="code-frame"> with a language
 * label and copy button inside <figcaption>.
 */
export function codeFrameTransformer() {
  return {
    name: 'editorial-code-frame',
    root(hast: HastNode) {
      visit(hast);
      return hast;
    },
  };
}
