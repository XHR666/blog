# 写作指南

所有文章以 Markdown（`.md`）或 MDX（`.mdx`）文件形式存放在仓库中，提交并 `git push` 到 GitHub `main` 分支后，Cloudflare Workers Builds 会自动重新构建并发布。

## 目录与双语规则

- 中文文章放在：`src/content/posts/zh/<slug>.mdx`（或 `.md`），访问路径为 `/posts/<slug>/`
- 英文文章放在：`src/content/posts/en/<slug>.mdx`（或 `.md`），访问路径为 `/en/posts/<slug>/`

只要中英文文件使用相同的 `<slug>`，站点就会自动识别它们互为译文，并在文章头部提示语言切换链接、同时生成 `hreflang` 标签。如果只写其中一种语言也没关系，语言切换按钮会自动跳到另一种语言的首页。

## Frontmatter 字段

```yaml
---
title: 文章标题
description: 一句话摘要（用于列表卡片、SEO 与 RSS）
pubDate: 2026-12-31
updatedDate: 2027-01-05   # 可选
category: 随笔             # 可选
tags:                     # 可选，默认为空数组
  - Astro
  - 随笔
draft: false              # 可选；为 true 时生产构建不会发布
cover: /images/demo.png   # 可选
---
```

## 在文章中嵌入 3D 组件

使用 `.mdx` 后缀即可引入 React Three Fiber 组件。请务必加上 `client:visible`，确保滚动到该区域时才加载 Three.js：

```mdx
import FloatingShapes from '@/components/three/FloatingShapes';

<FloatingShapes client:visible />
```

新增自定义 3D 组件建议放在 `src/components/three/` 目录下，并复用 `webgl.ts` 中的 `canUseWebGL()` 和 `prefersReducedMotion()` 做降级处理。

## 更新个人信息、项目与友链

- 站点标题、简介、头像、社交链接、Giscus 与统计配置：`src/site.config.ts`
- 项目作品集：`src/data/projects.ts`
- 友链列表：`src/data/friends.ts`
