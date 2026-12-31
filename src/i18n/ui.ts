export const ui = {
  zh: {
    'nav.home': '首页',
    'nav.posts': '文章',
    'nav.archive': '归档',
    'nav.projects': '项目',
    'nav.friends': '友链',
    'nav.about': '关于',
    'nav.search': '搜索',
    'nav.menu': '菜单',
    'nav.close': '关闭',
    'nav.langSwitch': 'EN',
    'nav.langSwitchLabel': '切换到英文',

    'theme.label': '切换主题',
    'theme.system': '跟随系统',
    'theme.light': '亮色',
    'theme.dark': '暗色',

    'home.greeting': '你好，我是',
    'home.viewPosts': '浏览全部文章',
    'home.aboutMe': '关于我',
    'home.recentPosts': '最近文章',
    'home.allPosts': '查看全部',
    'home.featuredProjects': '精选项目',
    'home.allProjects': '全部项目',
    'home.emptyPosts': '还没有发布文章，敬请期待。',

    'posts.title': '文章',
    'posts.description': '按时间倒序排列的全部文章。',
    'posts.readMore': '阅读全文',
    'posts.readingTime': '分钟阅读',
    'posts.updatedAt': '更新于',
    'posts.publishedAt': '发布于',
    'posts.translationAvailable': '本文也有英文版本：',
    'posts.readTranslation': 'Read in English',
    'posts.backToList': '返回文章列表',
    'posts.like': '喜欢',
    'posts.liked': '已喜欢',
    'posts.comments': '评论',
    'posts.browseTags': '浏览标签',
    'posts.browseCategories': '浏览分类',

    'tags.title': '标签',
    'tags.description': '按标签筛选文章。',
    'tags.postsTagged': '标签',
    'tags.count': '篇',

    'categories.title': '分类',
    'categories.description': '按分类浏览文章。',
    'categories.postsIn': '分类',

    'archive.title': '归档',
    'archive.description': '按年份整理的文字时间线。',
    'archive.total': '共 {count} 篇文章',

    'projects.title': '项目',
    'projects.description': '一些个人练习、工具与实验作品。',
    'projects.visit': '访问',
    'projects.source': '源码',

    'friends.title': '友链',
    'friends.description': '值得常去逛逛的独立站点与朋友们。',
    'friends.applyHint': '欢迎通过评论或 GitHub Issue 交换友链。',

    'about.title': '关于',
    'about.description': '关于我与这个博客。',
    'about.intro':
      '你好，我是 XHR666。这里是我记录学习笔记、前端实验和日常思考的地方。站点保持轻量与克制，希望能提供一个安静、舒服的阅读体验。',
    'about.stackTitle': '关于本站',
    'about.stackBody':
      '本站使用 Astro 静态构建，首页与文章中按需嵌入 Three.js 3D 组件，托管在 Cloudflare Workers 与 Static Assets 免费套餐上，并预留了 /api/* 后端入口，方便后续按需接入 D1、KV 或其他服务。',
    'about.contactTitle': '找到我',

    'search.title': '搜索文章',
    'search.placeholder': '输入关键词搜索…',
    'search.hint': '按下 Esc 关闭，⌘K / Ctrl+K 随时呼出',
    'search.devNotice': '搜索索引会在执行 pnpm build 后生成，当前开发模式下暂不可用。',

    'footer.poweredBy': '基于 Astro 与 Cloudflare Workers 构建',
    'footer.rss': 'RSS',

    'notFound.title': '页面未找到',
    'notFound.desc': '你要找的页面可能已经移动或不存在。',
    'notFound.back': '返回首页',
  },
  en: {
    'nav.home': 'Home',
    'nav.posts': 'Posts',
    'nav.archive': 'Archive',
    'nav.projects': 'Projects',
    'nav.friends': 'Friends',
    'nav.about': 'About',
    'nav.search': 'Search',
    'nav.menu': 'Menu',
    'nav.close': 'Close',
    'nav.langSwitch': '中文',
    'nav.langSwitchLabel': 'Switch to Chinese',

    'theme.label': 'Toggle theme',
    'theme.system': 'System',
    'theme.light': 'Light',
    'theme.dark': 'Dark',

    'home.greeting': "Hi, I'm",
    'home.viewPosts': 'Read posts',
    'home.aboutMe': 'About me',
    'home.recentPosts': 'Recent posts',
    'home.allPosts': 'View all',
    'home.featuredProjects': 'Selected projects',
    'home.allProjects': 'All projects',
    'home.emptyPosts': 'No posts published yet. Stay tuned.',

    'posts.title': 'Posts',
    'posts.description': 'All published articles, newest first.',
    'posts.readMore': 'Read more',
    'posts.readingTime': 'min read',
    'posts.updatedAt': 'Updated',
    'posts.publishedAt': 'Published',
    'posts.translationAvailable': 'This post is also available in Chinese:',
    'posts.readTranslation': '阅读中文版',
    'posts.backToList': 'Back to posts',
    'posts.like': 'Like',
    'posts.liked': 'Liked',
    'posts.comments': 'Comments',
    'posts.browseTags': 'Tags',
    'posts.browseCategories': 'Categories',

    'tags.title': 'Tags',
    'tags.description': 'Filter posts by tag.',
    'tags.postsTagged': 'Tag',
    'tags.count': 'posts',

    'categories.title': 'Categories',
    'categories.description': 'Browse posts by category.',
    'categories.postsIn': 'Category',

    'archive.title': 'Archive',
    'archive.description': 'A chronological timeline of writing.',
    'archive.total': '{count} posts in total',

    'projects.title': 'Projects',
    'projects.description': 'Side projects, small tools, and visual experiments.',
    'projects.visit': 'Visit',
    'projects.source': 'Source',

    'friends.title': 'Friends',
    'friends.description': 'Independent sites and friends worth visiting.',
    'friends.applyHint': 'Feel free to exchange links via comments or a GitHub issue.',

    'about.title': 'About',
    'about.description': 'About me and this blog.',
    'about.intro':
      "Hi, I'm XHR666. This is a calm space where I share engineering notes, visual experiments, and everyday thoughts. I aim to keep it fast, gentle, and pleasant to read.",
    'about.stackTitle': 'About this site',
    'about.stackBody':
      'Statically built with Astro and optional Three.js islands, hosted on the Cloudflare Workers + Static Assets free tier, with a reserved /api/* backend entry ready for D1, KV, or an external service.',
    'about.contactTitle': 'Find me',

    'search.title': 'Search posts',
    'search.placeholder': 'Type keywords to search…',
    'search.hint': 'Esc to close, ⌘K / Ctrl+K anywhere',
    'search.devNotice':
      'The search index is generated during pnpm build and is unavailable in dev mode.',

    'footer.poweredBy': 'Built with Astro & Cloudflare Workers',
    'footer.rss': 'RSS',

    'notFound.title': 'Page not found',
    'notFound.desc': 'The page you are looking for may have moved or does not exist.',
    'notFound.back': 'Back home',
  },
} as const;

export type Locale = keyof typeof ui;
export type UIKey = keyof (typeof ui)['zh'];
