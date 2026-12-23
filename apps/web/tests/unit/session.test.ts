import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const jar = vi.hoisted(() => new Map<string, string>());
vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }),
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => jar.set(name, value),
    delete: (name: string) => jar.delete(name),
  }),
}));
vi.mock('next/cache', () => ({ revalidatePath: () => {} }));
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
}));

import { signIn, signOut, verifySeller } from '@/features/accounts/actions';
import { apiClient } from '@/lib/api';
import { getUser, getViewer } from '@/lib/session';
import { vi as text } from '@/messages/vi';

function answer(status: number, body: unknown = {}) {
  const fetch = vi.fn<(request: Request) => Promise<Response>>(async () =>
    Response.json(body, { status }),
  );
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

beforeEach(() => {
  jar.clear();
  vi.stubEnv('API_URL', 'http://api.test');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('a missing API_URL is an error, not an outage', () => {
  vi.stubEnv('API_URL', '');
  expect(() => apiClient()).toThrow('API_URL');
});

test('without a session no request is made', async () => {
  const fetch = answer(200);
  expect(await getUser()).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});

test('the session token is sent to the API', async () => {
  jar.set('session', 'token-1');
  const fetch = answer(200, { phone: '+84901234567' });
  expect(await getUser()).toMatchObject({ phone: '+84901234567' });
  expect(fetch.mock.calls[0]![0].headers.get('Authorization')).toBe('Bearer token-1');
});

test('an ended session means signed out, but an API failure does not', async () => {
  jar.set('session', 'token-1');
  answer(401);
  expect(await getUser()).toBeNull();
  answer(500);
  await expect(getUser()).rejects.toThrow('500');
  expect(await getViewer()).toBeUndefined();
});

test.each([
  [422, text.signIn.invalidPhone],
  [429, text.signIn.tooManyCodes],
  [503, text.signIn.sendFailed],
])('asking for a code explains status %i and keeps the phone', async (status, error) => {
  answer(status);
  const state = await signIn({ phone: '' }, form({ intent: 'send', phone: '0901' }));
  expect(state).toEqual({ phone: '0901', error });
});

test("asking for a code passes on the visitor's address", async () => {
  const fetch = answer(200, { challenge: 'c1' });
  await signIn({ phone: '' }, form({ intent: 'send', phone: '0901' }));
  expect(fetch.mock.calls[0]![0].headers.get('X-Forwarded-For')).toBe('203.0.113.9');
});

test('a refused resend keeps the code that was already sent', async () => {
  answer(429);
  const state = await signIn({ phone: '0901', challenge: 'c1' }, form({ intent: 'resend' }));
  expect(state).toMatchObject({ challenge: 'c1', error: text.signIn.tooManyCodes });
});

test('a wrong code can be tried again', async () => {
  answer(401);
  const state = await signIn(
    { phone: '0901', challenge: 'c1' },
    form({ intent: 'verify', code: '1' }),
  );
  expect(state).toMatchObject({ challenge: 'c1', error: text.signIn.wrongCode });
  expect(jar.has('session')).toBe(false);
});

test.each([
  [null, '/dang-nhap?tiep=%2Fdo%2Fsofa'],
  ['Hoa', '/do/sofa'],
])('a right code saves the session (name %s)', async (displayName, target) => {
  answer(200, { token: 't', expiresAt: '2030-01-01T00:00:00Z', user: { displayName } });
  const result = signIn(
    { phone: '0901', challenge: 'c1' },
    form({ intent: 'verify', code: '123 456', next: '/do/sofa' }),
  );
  await expect(result).rejects.toThrow(`redirect ${target}`);
  expect(jar.get('session')).toBe('t');
});

test.each([
  [200, { result: 'refused' }, text.verify.refused],
  [409, {}, text.verify.running],
  [429, {}, text.verify.tooMany],
  [503, {}, text.verify.unavailable],
])('a seller check explains status %i %o', async (status, body, error) => {
  answer(status, body);
  expect(await verifySeller()).toBe(error);
});

test('a seller check moves on when verified or signed out', async () => {
  answer(200, { result: 'verified' });
  await expect(verifySeller()).rejects.toThrow('redirect /xac-minh');
  answer(401);
  await expect(verifySeller()).rejects.toThrow('redirect /dang-nhap?tiep=%2Fxac-minh');
});

test('signing out clears this device even when the API is down', async () => {
  jar.set('session', 'token-1');
  vi.stubGlobal('fetch', async () => {
    throw new TypeError('fetch failed');
  });
  await expect(signOut()).rejects.toThrow('redirect /');
  expect(jar.has('session')).toBe(false);
});
