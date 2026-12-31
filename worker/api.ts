import type { Env } from './index';

const API_VERSION = '0.1.0';

// List enabled backend capabilities here once implemented.
// The frontend queries /api/health and hides UI gated on missing features.
export const ENABLED_FEATURES: readonly string[] = [];

const BASE_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Cache-Control': 'no-store',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...BASE_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

export async function handleApi(request: Request, _env?: Partial<Env>): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: BASE_HEADERS });
  }

  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  if (path === '/api/health' && request.method === 'GET') {
    return json({
      status: 'ok',
      version: API_VERSION,
      features: [...ENABLED_FEATURES],
    });
  }

  // Stub endpoints reserved for future D1/KV/external backend integration.
  if (/^\/api\/(views|likes)\/[^/]+$/.test(path)) {
    if (request.method === 'GET' || request.method === 'POST') {
      return json({ error: 'not_implemented' }, 501);
    }
    return json({ error: 'method_not_allowed' }, 405);
  }

  return json({ error: 'not_found' }, 404);
}
