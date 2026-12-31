import type { Locale } from '@/i18n/utils';

export interface FriendItem {
  name: string;
  description: Record<Locale, string>;
  url: string;
  avatar?: string;
}

export const friends: FriendItem[] = [
  {
    name: 'XHR666 on GitHub',
    description: {
      zh: '我的 GitHub 主页，记录日常代码与项目。（可在 src/data/friends.ts 中添加更多友链）',
      en: 'My GitHub profile for code and projects. (Add more friends in src/data/friends.ts.)',
    },
    url: 'https://github.com/XHR666',
    avatar: 'https://github.com/XHR666.png',
  },
  {
    name: 'Astro',
    description: {
      zh: '驱动本站的现代内容型 Web 框架。',
      en: 'The content-focused web framework powering this site.',
    },
    url: 'https://astro.build',
  },
];
