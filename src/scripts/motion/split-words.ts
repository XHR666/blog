import { segmentText } from './segment';

export interface SplitWordsResult {
  words: HTMLElement[];
  revert: () => void;
}

/**
 * Lightweight zero-dependency word splitter that preserves inline markup,
 * original whitespace/newlines, and accessible text via aria-label.
 */
export function splitWords(el: HTMLElement): SplitWordsResult {
  const originalHTML = el.innerHTML;
  const originalAriaLabel = el.getAttribute('aria-label');
  const fullText = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  const lang = el.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || 'zh';

  if (fullText) {
    el.setAttribute('aria-label', fullText);
  }

  const textNodes: Text[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let current = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE && current.nodeValue && current.nodeValue.length > 0) {
      textNodes.push(current as Text);
    }
    current = walker.nextNode();
  }

  const words: HTMLElement[] = [];

  for (const node of textNodes) {
    const value = node.nodeValue ?? '';
    const tokens = segmentText(value, lang);
    if (tokens.length === 0) continue;

    const fragment = document.createDocumentFragment();
    for (const token of tokens) {
      if (token.isWord) {
        const span = document.createElement('span');
        span.className = 'sw';
        span.setAttribute('aria-hidden', 'true');
        span.textContent = token.text;
        fragment.appendChild(span);
        words.push(span);
      } else {
        fragment.appendChild(document.createTextNode(token.text));
      }
    }

    node.parentNode?.replaceChild(fragment, node);
  }

  return {
    words,
    revert: () => {
      el.innerHTML = originalHTML;
      if (originalAriaLabel === null) {
        el.removeAttribute('aria-label');
      } else {
        el.setAttribute('aria-label', originalAriaLabel);
      }
    },
  };
}
