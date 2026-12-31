import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n/utils';

export type PostEntry = CollectionEntry<'posts'>;

export function getPostLocale(entry: PostEntry): Locale {
  const [first] = entry.id.split('/');
  return first === 'en' ? 'en' : 'zh';
}

export function getPostSlug(entry: PostEntry): string {
  const parts = entry.id.split('/');
  return parts.length > 1 ? parts.slice(1).join('/') : entry.id;
}

export async function getPosts(locale: Locale): Promise<PostEntry[]> {
  const all = await getCollection('posts', (entry) => {
    if (getPostLocale(entry) !== locale) return false;
    if (import.meta.env.PROD && entry.data.draft) return false;
    return true;
  });

  return all.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getFeaturedPosts(locale: Locale, limit = 3): Promise<PostEntry[]> {
  const posts = await getPosts(locale);
  const featured = posts.filter((post) => post.data.featured);
  if (featured.length >= limit) return featured.slice(0, limit);

  const ids = new Set(featured.map((post) => post.id));
  const filler = posts.filter((post) => !ids.has(post.id));
  return [...featured, ...filler].slice(0, limit);
}

export async function getTranslation(entry: PostEntry): Promise<PostEntry | undefined> {
  const targetLocale: Locale = getPostLocale(entry) === 'zh' ? 'en' : 'zh';
  const slug = getPostSlug(entry);
  const candidates = await getPosts(targetLocale);
  return candidates.find((candidate) => getPostSlug(candidate) === slug);
}

export async function getAdjacentPosts(
  entry: PostEntry,
): Promise<{ prev?: PostEntry; next?: PostEntry }> {
  const posts = await getPosts(getPostLocale(entry));
  const index = posts.findIndex((p) => p.id === entry.id);
  if (index === -1) return {};
  return {
    // posts are sorted newest-first: next is newer (index - 1), prev is older (index + 1)
    next: index > 0 ? posts[index - 1] : undefined,
    prev: index < posts.length - 1 ? posts[index + 1] : undefined,
  };
}

export function getAllTags(posts: PostEntry[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'));
}

export function groupByYear(posts: PostEntry[]): { year: number; posts: PostEntry[] }[] {
  const map = new Map<number, PostEntry[]>();
  for (const post of posts) {
    const year = post.data.pubDate.getFullYear();
    const list = map.get(year) ?? [];
    list.push(post);
    map.set(year, list);
  }
  return [...map.entries()]
    .map(([year, items]) => ({ year, posts: items }))
    .sort((a, b) => b.year - a.year);
}

export function estimateReadingTime(body: string | undefined, locale: Locale): number {
  if (!body) return 1;

  // Separate fenced code blocks so code density is measured at ~100 lines/min.
  let codeLines = 0;
  const withoutCode = body.replace(/```[\s\S]*?```/g, (block) => {
    const lines = block.split('\n').length - 2;
    if (lines > 0) codeLines += lines;
    return ' ';
  });

  const cleaned = withoutCode
    .replace(/^import\s.+$/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|\-[\]()]/g, ' ');

  const codeMinutes = codeLines / 100;

  if (locale === 'zh') {
    const cjkChars = (cleaned.match(/[\u4e00-\u9fff]/g) ?? []).length;
    const latinWords = cleaned
      .replace(/[\u4e00-\u9fff]/g, ' ')
      .split(/\s+/)
      .filter(Boolean).length;
    return Math.max(1, Math.ceil(cjkChars / 350 + latinWords / 220 + codeMinutes));
  }

  const words = cleaned.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220 + codeMinutes));
}
