export const siteConfig = {
  url: 'https://blog.xferoni66.top',
  title: {
    zh: 'XHR666 的博客',
    en: "XHR666's Blog",
  },
  author: 'XHR666',
  description: {
    zh: '记录代码、设计与日常思考的个人角落。',
    en: 'A quiet corner for notes on code, design, and everyday thoughts.',
  },
  avatar: 'https://github.com/XHR666.png',
  location: {
    zh: '互联网某处',
    en: 'Somewhere on the web',
  },
  social: {
    github: 'https://github.com/XHR666',
    // 留空时不显示邮箱链接，需要时填写例如 'you@example.com'
    email: '',
  },
  // Giscus 评论配置：部署完成后填入 repoId 与 categoryId（留空时不渲染评论区）
  giscus: {
    repo: 'XHR666/blog',
    repoId: 'R_kgDOWouBBQ',
    category: 'Announcements',
    categoryId: 'DIC_kwDOWouBBc4DO0nj',
  },
  // Cloudflare Web Analytics：若控制台给出 JS snippet，将 token 填在这里（留空时不注入脚本）
  analytics: {
    cfBeaconToken: '07435553cd7948699831b98ae30be19b',
  },
} as const;
