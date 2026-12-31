import { describe, expect, it } from 'vitest';
import { segmentText } from './segment';

describe('segmentText', () => {
  it('preserves exact whitespace/newlines for English text and yields 3 word tokens', () => {
    const input = 'Hello  world\nagain';
    const tokens = segmentText(input, 'en');
    expect(tokens.map((t) => t.text).join('')).toBe(input);
    expect(tokens.filter((t) => t.isWord).map((t) => t.text)).toEqual(['Hello', 'world', 'again']);
  });

  it('segments Chinese text losslessly with multiple word tokens', () => {
    const input = '慢慢写，认真活';
    const tokens = segmentText(input, 'zh');
    expect(tokens.map((t) => t.text).join('')).toBe(input);
    expect(tokens.filter((t) => t.isWord).length).toBeGreaterThanOrEqual(2);
  });

  it('segments mixed Chinese and English text losslessly', () => {
    const input = '用 Astro 7 写一份 克制的 个人期刊。';
    const tokens = segmentText(input, 'zh-CN');
    expect(tokens.map((t) => t.text).join('')).toBe(input);
    expect(tokens.filter((t) => t.isWord).length).toBeGreaterThanOrEqual(4);
  });
});
