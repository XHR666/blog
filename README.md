# XHR666 的博客

柔和简约风格的中英双语个人博客，基于 **Astro 7**、**Three.js / React Three Fiber** 与 **Tailwind CSS v4** 构建，托管在 **Cloudflare Workers + Static Assets** 免费套餐上，并预留 `/api/*` 后端入口。

- 线上地址：`https://blog.xferoni66.top`
- GitHub：`https://github.com/XHR666/blog`

## 特性

- 中英双语（中文无前缀 `/posts/...`，英文 `/en/posts/...`），共享一套视图组件
- 柔和简约主题（亮色暖白 + 雾蓝/浅杏，暗色深蓝灰），三态切换（跟随系统 / 亮 / 暗）
- 首页柔光流体 3D Hero 与可嵌入 MDX 的 3D 岛屿，按需加载并自动降级
- Shiki 双主题代码高亮、Pagefind 纯静态搜索（⌘K / Ctrl+K）、RSS 与 sitemap
- Giscus 评论与 Cloudflare Web Analytics（按配置自动启用）
- 预留 `worker/` 后端入口与前端 `src/lib/api.ts` 客户端，可通过 `PUBLIC_API_BASE` 切换后端

## 文档

- [写作与内容定制指南](docs/WRITING.md)
- [后端接入指南（Cloudflare D1/KV 或外部后端）](docs/BACKEND.md)
- [部署指南](docs/DEPLOY.md)

## 本地开发

```bash
pnpm install
pnpm dev      # 开发模式
pnpm check    # 类型检查
pnpm test     # Worker API 测试
pnpm build    # 构建站点 + 生成 Pagefind 搜索索引
pnpm preview  # 使用 wrangler dev 本地预览完整 Worker + 静态资源
```
