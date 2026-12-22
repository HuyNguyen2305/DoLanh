import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { isApiHealthy } from '@/lib/api';

beforeEach(() => {
  vi.stubEnv('API_URL', 'http://api.test');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('is healthy when the API says ok', async () => {
  const fetch = vi.fn(async (request: Request) => {
    expect(request.url).toBe('http://api.test/health');
    return Response.json({ status: 'ok' });
  });
  vi.stubGlobal('fetch', fetch);
  expect(await isApiHealthy()).toBe(true);
  expect(fetch).toHaveBeenCalledOnce();
});

test('is not healthy when the API reports a database problem', async () => {
  vi.stubGlobal('fetch', async () =>
    Response.json({ title: 'Service Unavailable' }, { status: 503 }),
  );
  expect(await isApiHealthy()).toBe(false);
});

test('is not healthy when the API cannot be reached', async () => {
  vi.stubGlobal('fetch', async () => {
    throw new TypeError('fetch failed');
  });
  expect(await isApiHealthy()).toBe(false);
});

test('a missing API_URL is an error, not an outage', async () => {
  vi.stubEnv('API_URL', '');
  await expect(isApiHealthy()).rejects.toThrow('API_URL');
});
