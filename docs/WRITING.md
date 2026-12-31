# 写作指南

所有文章以 Markdown（`.md`）或 MDX（`.mdx`）文件存放在仓库中，`git push` 到 `main` 分支后由 Cloudflare Workers Builds 自动构建并发布。

## 目录与双语规则

- 中文文章：`src/content/posts/zh/<slug>.mdx`（访问 `/posts/<slug>/`）
- 英文文章：`src/content/posts/en/<slug>.mdx`（访问 `/en/posts/<slug>/`）

中英文使用相同的 `<slug>` 会自动关联为互译文章，页面底部显示语言切换入口并自动输出 `hreflang`。

## Frontmatter 字段

```yaml
---
title: 文章标题
description: 一句话摘要（用于目录页、SEO 与 RSS）
pubDate: 2026-12-28
updatedDate: 2026-12-30   # 可选
tags:
  - Cloudflare
  - 工程
featured: true            # 可选：标记为首页精选
draft: false              # 可选：为 true 时生产构建跳过
cover: ../../../assets/posts/desk.jpg   # 可选：需同时提供 coverAlt
coverAlt: 清晨窗光下的书桌
---
```

## 正文配图（自动优化）

将图片放在 `src/assets/posts/` 下，通过 `Figure.astro` 引入即可自动生成多尺寸响应式 WebP：

```mdx
import Figure from '@/components/Figure.astro';
import desk from '@/assets/posts/desk.jpg';

<Figure
  image={desk}
  alt="木质书桌上的笔记本与咖啡"
  caption="图 1 · 工具退到幕后之后，留出来的才是写作本身。"
/>
```

## 代码块

围栏代码块会在构建期自动通过 `rehypeCodeFrame` 包裹语言标签与一键复制按钮，并使用 Shiki 双主题高亮（亮色 `github-light`，暗色 `vesper`）。

## 标签筛选与归档

所有文章集中展示在 `/posts/`（英文 `/en/posts/`），按年份分组并支持 `?tag=<标签>` 纯前端即时筛选；文章页内的 `#tag` 链接也会直接跳至筛选后的归档视图。
