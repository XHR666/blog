import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { siteConfig } from '@/site.config';
import { getPostSlug, getPosts } from '@/lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPosts('zh');
  return rss({
    title: siteConfig.title.zh,
    description: siteConfig.description.zh,
    site: context.site ?? siteConfig.url,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/posts/${getPostSlug(post)}/`,
    })),
    customData: '<language>zh-cn</language>',
  });
}
