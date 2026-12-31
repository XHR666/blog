# XHR666 · 个人期刊

克制的杂志排版风中英双语个人博客，基于 **Astro 7**、**Tailwind CSS v4**、**GSAP ScrollTrigger + Lenis** 与按需动态加载的 **Three.js** 构建，托管在 **Cloudflare Workers + Static Assets** 免费套餐上，并预留 `/api/*` 后端入口。

- 线上地址：`https://blog.xferoni66.top`
- GitHub：`https://github.com/XHR666/blog`

## 设计与工程特性

- **杂志排版系统**：Newsreader 衬线标题 + 系统无衬线正文 + JetBrains Mono 代码，暖纸底色（`#f6f3ec`）与深墨暗色（`#141412`），单一印章朱红点缀
- **首页墨水溶解封面**：仅在首页动态导入 Three.js，使用 5 层 fBm + Domain Warping 着色器实现无裁切边界的全出血滚动溶解转场，并支持 WebGL / `prefers-reduced-motion` 自动降级
- **零付费依赖滚动动效**：Lenis 与 GSAP Ticker 单一循环同步，手写无障碍逐词显现（`Intl.Segmenter`）、动态测量 `getTotalLength()` 的 SVG 路径绘制、遮罩上浮及 View Transitions 平滑切页
- **深度阅读体验**：桌面右侧固定 TOC 滚动高亮 + 移动端目录弹窗、顶部阅读进度条、代码块语言标签与一键复制、按中英/代码行权重计算的阅读时长、GFM 脚注与极简横线表格
- **纯静态功能闭环**：`/posts/` 年份归档 + 标签筛选、Pagefind 中英分语种全文搜索（`⌘K` / `Ctrl+K`）、双语 RSS + Sitemap、自动 `og:image` 与 `astro:assets` 图片优化
- **预留后端入口**：`worker/` 提供 `/api/health` 与 501 接口桩，前端 `src/lib/api.ts` 支持 `PUBLIC_API_BASE` 切换后端

## 文档

- [写作与排版指南](docs/WRITING.md)
- [后端接入指南](docs/BACKEND.md)
- [部署指南](docs/DEPLOY.md)

## 本地开发

```bash
pnpm install
pnpm dev      # 开发服务器
pnpm check    # astro check 类型检查
pnpm test     # Vitest 单元测试
pnpm build    # 构建静态站点并生成 Pagefind 索引
pnpm preview  # wrangler dev 本地模拟
```
