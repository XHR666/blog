import { describe, expect, it } from 'vitest';
import { handleApi } from './api';

describe('worker api', () => {
  it('GET /api/health returns 200 with ok status and empty features', async () => {
    const res = await handleApi(new Request('https://blog.xferoni66.top/api/health'));
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    const body = await res.json();
    expect(body).toEqual({ status: 'ok', version: '0.1.0', features: [] });
  });

  it('GET and POST /api/likes/:slug return 501', async () => {
    const getRes = await handleApi(new Request('https://blog.xferoni66.top/api/likes/hello-world'));
    expect(getRes.status).toBe(501);
    expect(await getRes.json()).toEqual({ error: 'not_implemented' });

    const postRes = await handleApi(
      new Request('https://blog.xferoni66.top/api/likes/hello-world', { method: 'POST' }),
    );
    expect(postRes.status).toBe(501);
    expect(await postRes.json()).toEqual({ error: 'not_implemented' });
  });

  it('GET and POST /api/views/:slug return 501', async () => {
    const res = await handleApi(new Request('https://blog.xferoni66.top/api/views/hello-world'));
    expect(res.status).toBe(501);
    expect(await res.json()).toEqual({ error: 'not_implemented' });
  });

  it('unknown /api/* route returns 404', async () => {
    const res = await handleApi(new Request('https://blog.xferoni66.top/api/unknown'));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'not_found' });
  });

  it('OPTIONS returns 204 with CORS headers', async () => {
    const res = await handleApi(
      new Request('https://blog.xferoni66.top/api/likes/hello-world', { method: 'OPTIONS' }),
    );
    expect(res.status).toBe(204);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect(res.headers.get('access-control-allow-methods')).toContain('POST');
  });
});
