# 后端接入指南

站点目前纯静态运行，同时在 Cloudflare Worker 中预留了 `/api/*` 入口（`worker/index.ts` 与 `worker/api.ts`）。`wrangler.jsonc` 配置了 `"run_worker_first": ["/api/*"]`，因此只有 `/api/*` 请求会触发 Worker，普通页面请求直接走静态资源，不占用免费额度。

## 当前内置接口

| 方法与路径 | 当前响应 | 说明 |
| --- | --- | --- |
| `GET /api/health` | `200 {"status":"ok","version":"0.1.0","features":[]}` | 健康检查与能力探测 |
| `GET / POST /api/views/:slug` | `501 {"error":"not_implemented"}` | 文章阅读数接口桩 |
| `GET / POST /api/likes/:slug` | `501 {"error":"not_implemented"}` | 文章点赞接口桩 |
| `OPTIONS /api/*` | `204`（含 CORS 头） | 跨域预检 |
| 其他 `/api/*` | `404 {"error":"not_found"}` | 未匹配路由 |

前端的 `BackendFeature.astro` 组件会在页面加载后查询 `/api/health`，只有当响应的 `features` 数组包含对应功能名时（例如 `"likes"`），才会把默认隐藏的交互按钮显示出来。

## 方式一：在同一个 Cloudflare Worker 中接入 D1 或 KV

1. 创建数据库或 KV（需要本机 `wrangler login` 或在 Cloudflare 控制台操作）：
   ```bash
   npx wrangler d1 create blog-db
   # 或
   npx wrangler kv namespace create BLOG_KV
   ```
2. 取消 `wrangler.jsonc` 底部对应绑定的注释，并填入返回的 `database_id` / `id`。
3. 取消 `worker/index.ts` 中 `Env` 接口里对应类型（`DB?: D1Database` / `KV?: KVNamespace`）的注释。
4. 在 `worker/api.ts` 中实现 `/api/views/:slug` 或 `/api/likes/:slug`，并把功能名加入 `ENABLED_FEATURES`：
   ```ts
   export const ENABLED_FEATURES: readonly string[] = ['likes'];
   ```
5. 如有密钥或 API Token，**切勿写入代码仓库**（本仓库为 Public），请使用：
   ```bash
   npx wrangler secret put MY_SECRET
   ```
6. 补充 `worker/api.test.ts` 的单元测试，运行 `pnpm test` 后推送部署。

## 方式二：接入外部后端服务

如果你已经有其他服务器、Cloudflare 独立后端、Vercel 或 Supabase：

1. 在外部后端实现同样的 `GET /health`、`GET/POST /likes/:slug` 等接口，并配置 CORS 允许来源 `https://blog.xferoni66.top`。
2. 在 Cloudflare 控制台 → Worker `blog` → 设置 → 构建 → 构建变量（或本地 `.env`）中添加：
   ```text
   PUBLIC_API_BASE=https://api.example.com
   ```
3. 重新构建部署即可，前端 `src/lib/api.ts` 会自动把请求切换到外部地址，无需修改业务代码。
