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

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

test('saves, removes and keeps the newest first', async () => {
  expect(await getSavedIds()).toEqual([]);
  await toggleSavedId(id(1));
  await toggleSavedId(id(2));
  expect(await getSavedIds()).toEqual([id(2), id(1)]);
  await toggleSavedId(id(1));
  expect(await getSavedIds()).toEqual([id(2)]);
});

test('ignores a damaged cookie and bad ids', async () => {
  jar.set('saved', `${id(1)}..<script>.sofa-vai-3-cho.${id(1)}.%00`);
  expect(await getSavedIds()).toEqual([id(1)]);
  await toggleSavedId('no spaces');
  expect(await getSavedIds()).toEqual([id(1)]);
});

test('never outgrows a cookie', async () => {
  for (let i = 0; i < 60; i++) await toggleSavedId(id(i));
  const saved = await getSavedIds();
  expect(saved).toHaveLength(50);
  expect(saved[0]).toBe(id(59));
});
