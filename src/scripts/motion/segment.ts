export interface TextToken {
  text: string;
  isWord: boolean;
}

const HAS_CJK = /[\u4e00-\u9fff\u3400-\u4dbf]/;
const WHITESPACE_ONLY = /^\s+$/;

export function segmentText(text: string, lang = 'zh'): TextToken[] {
  if (!text) return [];

  if (HAS_CJK.test(text) || lang.toLowerCase().startsWith('zh')) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const segmenter = new Intl.Segmenter(lang.startsWith('zh') ? 'zh' : lang, {
        granularity: 'word',
      });
      const tokens: TextToken[] = [];
      for (const part of segmenter.segment(text)) {
        const isWhitespace = WHITESPACE_ONLY.test(part.segment);
        tokens.push({
          text: part.segment,
          isWord: !isWhitespace && Boolean(part.isWordLike),
        });
      }
      return tokens;
    }

    // Fallback when Intl.Segmenter is unavailable: split per character while preserving whitespace.
    const tokens: TextToken[] = [];
    for (const part of text.split(/(\s+)/)) {
      if (!part) continue;
      if (WHITESPACE_ONLY.test(part)) {
        tokens.push({ text: part, isWord: false });
      } else {
        for (const ch of part) {
          tokens.push({ text: ch, isWord: true });
        }
      }
    }
    return tokens;
  }

  return text
    .split(/(\s+)/)
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      isWord: !WHITESPACE_ONLY.test(part),
    }));
}
