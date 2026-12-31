import { handleApi } from './api';

export interface Env {
  ASSETS: Fetcher;
  // Future bindings (uncomment after adding them to wrangler.jsonc):
  // DB?: D1Database;
  // KV?: KVNamespace;
  // MEDIA?: R2Bucket;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env);
    }
    // Fallback; non-/api/* requests are served directly by Static Assets in production.
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
