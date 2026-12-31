import type { Locale } from '@/i18n/utils';

export interface ProjectItem {
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  tags: string[];
  url?: string;
  repo?: string;
  featured?: boolean;
}

export const projects: ProjectItem[] = [
  {
    name: {
      zh: '个人博客',
      en: 'Personal Blog',
    },
    description: {
      zh: '基于 Astro、Three.js 与 Cloudflare Workers 搭建的柔和简约双语博客，预留 /api/* 后端入口。',
      en: 'A gentle, bilingual blog built with Astro, Three.js, and Cloudflare Workers, with a reserved /api/* backend entry.',
    },
    tags: ['Astro', 'Three.js', 'Cloudflare'],
    url: 'https://blog.xferoni66.top',
    repo: 'https://github.com/XHR666/blog',
    featured: true,
  },
  {
    name: {
      zh: '示例项目（待替换）',
      en: 'Sample Project (Placeholder)',
    },
    description: {
      zh: '这里可以展示你的开源工具、小游戏或设计实验。编辑 src/data/projects.ts 即可替换。',
      en: 'Showcase your open-source tools, mini-apps, or visual experiments here. Edit src/data/projects.ts to customize.',
    },
    tags: ['TypeScript', 'WebGL'],
    repo: 'https://github.com/XHR666',
    featured: true,
  },
];
