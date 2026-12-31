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
      zh: '克制的杂志排版风中英双语个人期刊，首页按需动态加载 Three.js 实现 fBm 墨水溶解转场，预留 /api/* 后端入口。',
      en: 'A restrained, editorial bilingual journal with a lazy Three.js fBm ink-dissolve cover and a reserved /api/* backend entry.',
    },
    tags: ['Astro', 'GSAP', 'Three.js', 'Cloudflare'],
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
