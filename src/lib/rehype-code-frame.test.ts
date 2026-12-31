import { describe, expect, it } from 'vitest';
import { rehypeCodeFrame, type HastNode } from './rehype-code-frame';

describe('rehypeCodeFrame', () => {
  it('wraps <pre> in <figure class="code-frame"> with language label and copy button', () => {
    const tree: HastNode = {
      type: 'root',
      children: [
        {
          type: 'element',
          tagName: 'pre',
          properties: { dataLanguage: 'ts', className: ['astro-code'] },
          children: [
            {
              type: 'element',
              tagName: 'code',
              properties: {},
              children: [{ type: 'text', value: 'const x = 1;' }],
            },
          ],
        },
      ],
    };

    rehypeCodeFrame()(tree);

    const figure = tree.children?.[0];
    expect(figure?.tagName).toBe('figure');
    expect(figure?.properties?.className).toEqual(['code-frame']);

    const figcaption = figure?.children?.[0];
    expect(figcaption?.tagName).toBe('figcaption');

    const langSpan = figcaption?.children?.[0];
    expect(langSpan?.children?.[0]?.value).toBe('ts');

    const copyBtn = figcaption?.children?.[1];
    expect(copyBtn?.tagName).toBe('button');
    expect(copyBtn?.properties).toHaveProperty('dataCopy');

    const pre = figure?.children?.[1];
    expect(pre?.tagName).toBe('pre');
  });

  it('extracts language from code className when dataLanguage is absent and falls back to text', () => {
    const tree: HastNode = {
      type: 'root',
      children: [
        {
          type: 'element',
          tagName: 'pre',
          properties: {},
          children: [
            {
              type: 'element',
              tagName: 'code',
              properties: { className: ['language-glsl'] },
              children: [{ type: 'text', value: 'void main() {}' }],
            },
          ],
        },
        {
          type: 'element',
          tagName: 'pre',
          properties: {},
          children: [
            {
              type: 'element',
              tagName: 'code',
              properties: {},
              children: [{ type: 'text', value: 'plain' }],
            },
          ],
        },
      ],
    };

    rehypeCodeFrame()(tree);

    expect(tree.children?.[0].children?.[0].children?.[0].children?.[0].value).toBe('glsl');
    expect(tree.children?.[1].children?.[0].children?.[0].children?.[0].value).toBe('text');
  });
});
