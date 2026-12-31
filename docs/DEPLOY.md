# 部署指南

本站通过 **GitHub + Cloudflare Workers Builds** 实现推送即自动构建与部署，无需服务器。

## 1. 连接 Cloudflare Workers Builds

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com)。
2. 进入 **Workers 和 Pages（Compute / Workers & Pages）** → **创建（Create）** → **导入存储库（Import a repository）**。
3. 连接 GitHub 并授权 Cloudflare Workers & Pages App 访问 `XHR666/blog`。
4. 配置构建选项：
   - **项目名称（Worker Name）**：`blog`（必须与 `wrangler.jsonc` 中的 `"name"` 一致）
   - **构建命令（Build command）**：`pnpm run build`
   - **部署命令（Deploy command）**：`npx wrangler deploy`
5. 点击部署（Deploy）。如果构建时提示 pnpm 版本问题，可在构建变量中设置 `PNPM_VERSION=12.18.0`。

> 注：本站点目前采用 **Workers + Static Assets** 部署（非旧版 Pages）。静态页面不计入 Worker 免费请求额度，仅 `/api/*` 触发 Worker。

## 2. 绑定自定义域名 `blog.xferoni66.top`

`wrangler.jsonc` 已配置 `custom_domain: true`。如果首次部署后尚未自动绑定：

1. 确认域名 DNS 列表中没有与 `blog` 冲突的旧 A/CNAME 记录。
2. 进入 Worker `blog` → **设置（Settings）** → **域和路由（Domains & Routes）** → **添加（Add）** → **自定义域（Custom Domain）**。
3. 输入 `blog.xferoni66.top` 并确认，Cloudflare 会自动创建 DNS 记录与 SSL 证书。

## 3. 配置 Giscus 评论

1. 确认仓库 `XHR666/blog` 为 **Public** 且已开启 **Discussions**。
2. 前往 [github.com/apps/giscus](https://github.com/apps/giscus) 安装应用，选择 **Only select repositories** → `XHR666/blog`。
3. 通过 GitHub GraphQL API 或 [giscus.app](https://giscus.app/zh-CN) 获取 `repoId` 和 `Announcements` 分类的 `categoryId`。
4. 填入 `src/site.config.ts` 的 `giscus` 字段并推送，触发自动部署。

## 4. 开启 Cloudflare Web Analytics

1. 进入 Cloudflare 控制台 → **分析和日志（Analytics & Logs）** → **Web Analytics** → **添加站点（Add a site）**。
2. 输入 `blog.xferoni66.top`。
3. 如果启用了自动注入，无需修改代码；如果控制台给出 JS snippet，把其中的 `token` 填入 `src/site.config.ts` 的 `analytics.cfBeaconToken` 并推送。

## 5. 本地命令速查

```bash
pnpm dev      # 启动本地开发服务器（注意 dev 模式不含 Pagefind 搜索索引）
pnpm check    # 运行 astro check 类型检查
pnpm test     # 运行 Worker API 单元测试
pnpm build    # 构建静态站点并生成 Pagefind 搜索索引
pnpm preview  # 构建并使用 wrangler dev 在本地模拟 Cloudflare Workers
```
