import { beforeEach, expect, test, vi } from 'vitest';

const jar = vi.hoisted(() => new Map<string, string>());
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => jar.set(name, value),
  }),
}));

import { getSavedIds, toggleSavedId } from '@/features/listings/saved';

beforeEach(() => jar.clear());

test('saves, removes and keeps the newest first', async () => {
  expect(await getSavedIds()).toEqual([]);
  await toggleSavedId('a');
  await toggleSavedId('b');
  expect(await getSavedIds()).toEqual(['b', 'a']);
  await toggleSavedId('a');
  expect(await getSavedIds()).toEqual(['b']);
});

test('ignores a damaged cookie and bad ids', async () => {
  jar.set('saved', 'ok..<script>.OK.ok.%00');
  expect(await getSavedIds()).toEqual(['ok']);
  await toggleSavedId('no spaces');
  expect(await getSavedIds()).toEqual(['ok']);
});

test('never outgrows a cookie', async () => {
  for (let i = 0; i < 60; i++) await toggleSavedId(`item-${i}`);
  const saved = await getSavedIds();
  expect(saved).toHaveLength(50);
  expect(saved[0]).toBe('item-59');
});
