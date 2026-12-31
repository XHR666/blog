const API_BASE = (import.meta.env.PUBLIC_API_BASE ?? '/api').replace(/\/+$/, '');
const CACHE_KEY = 'blog:backend-features:v1';
const DEFAULT_TIMEOUT_MS = 2500;

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string };

interface HealthResponse {
  status: string;
  version?: string;
  features?: unknown;
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<ApiResult<T>> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE}${normalizedPath}`, {
      ...init,
      signal: init?.signal ?? controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
    });

    if (!response.ok) {
      let errorMessage = response.statusText || 'request_failed';
      try {
        const body = (await response.json()) as { error?: unknown };
        if (typeof body?.error === 'string') {
          errorMessage = body.error;
        }
      } catch {
        // Ignore non-JSON error bodies.
      }
      return { ok: false, status: response.status, error: errorMessage };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch (err) {
    const message =
      err instanceof Error ? (err.name === 'AbortError' ? 'timeout' : err.message) : 'network_error';
    return { ok: false, status: 0, error: message };
  } finally {
    clearTimeout(timer);
  }
}

let inFlightFeatures: Promise<string[]> | null = null;

export async function getBackendFeatures(): Promise<string[]> {
  if (typeof window === 'undefined') return [];

  try {
    const cached = window.sessionStorage.getItem(CACHE_KEY);
    if (cached !== null) {
      const parsed = JSON.parse(cached) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === 'string');
      }
    }
  } catch {
    // sessionStorage unavailable or corrupted; fall through to network fetch.
  }

  if (inFlightFeatures) return inFlightFeatures;

  inFlightFeatures = (async () => {
    const res = await apiFetch<HealthResponse>('/health');
    if (!res.ok || res.data?.status !== 'ok' || !Array.isArray(res.data?.features)) {
      return [];
    }
    const features = res.data.features.filter((item): item is string => typeof item === 'string');
    try {
      window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(features));
    } catch {
      // Ignore storage quota errors.
    }
    return features;
  })().finally(() => {
    inFlightFeatures = null;
  });

  return inFlightFeatures;
}
