import { expect, test } from 'vitest';
import {
  filterListings,
  filtersHref,
  parseFilters,
  type Filters,
} from '@/features/listings/listings';
import { sampleListings } from '@/features/listings/sample';
import { formatDate, formatDateTime, formatDong, monthsBetween } from '@/lib/format';
import { safeNextPath, signInPath } from '@/lib/next-path';

const now = new Date('2026-12-22T05:00:00Z');
const none: Filters = { q: '', warranty: false, sort: 'moi' };
const ids = (filters: Partial<Filters>) =>
  filterListings(sampleListings(now), { ...none, ...filters }, now).map((l) => l.id);

test('search works without Vietnamese marks, in any case and order', () => {
  for (const q of ['tủ lạnh', 'tu lanh', 'TU LANH', 'lanh tu', '  tu   lanh ']) {
    expect(ids({ q })).toEqual(['tu-lanh-inverter-236l']);
  }
  expect(ids({ q: 'den' })).toContain('den-cay-phong-khach');
  expect(ids({ q: 'binh thanh' })).toEqual(['sofa-vai-3-cho', 'may-giat-cua-truoc-9kg']);
  expect(ids({ q: 'máy bay' })).toEqual([]);
});

test('filters combine', () => {
  expect(ids({ category: 'sofa' })).toEqual(['sofa-vai-3-cho', 'sofa-goc-da']);
  expect(ids({ category: 'sofa', maxPrice: 10_000_000 })).toEqual(['sofa-vai-3-cho']);
});

test('the warranty filter leaves out expired and missing warranties', () => {
  const left = ids({ warranty: true });
  expect(left).not.toContain('giuong-go-1m6');
  expect(left).not.toContain('den-cay-phong-khach');
  expect(left).toHaveLength(6);
});

test('sorting', () => {
  expect(ids({})[0]).toBe('sofa-vai-3-cho');
  expect(ids({ sort: 'gia-tang' })[0]).toBe('den-cay-phong-khach');
  expect(ids({ sort: 'gia-giam' })[0]).toBe('sofa-goc-da');
});

test('filters survive the address, and unknown values are ignored', () => {
  const filters: Filters = {
    q: 'tủ & lạnh',
    category: 'tu-lanh',
    maxPrice: 5_000_000,
    warranty: true,
    sort: 'gia-tang',
  };
  const params = new URL(filtersHref(filters), 'http://x').searchParams;
  expect(parseFilters(Object.fromEntries(params))).toEqual(filters);
  expect(parseFilters({ loai: 'xe', gia: '7', 'sap-xep': 'x', q: ['a', 'b'] })).toEqual({
    ...none,
    q: 'a',
    category: undefined,
    maxPrice: undefined,
  });
  expect(filtersHref(none)).toBe('/');
});

test('money and dates are written the Vietnamese way, in Vietnam time', () => {
  expect(formatDong(5_200_000).replace(/\s/g, ' ')).toBe('5.200.000 ₫');
  const lateEvening = new Date('2026-03-14T18:30:00Z'); // Already the 15th in Vietnam.
  expect(formatDate(lateEvening)).toBe('15/03/2026');
  expect(formatDateTime(lateEvening)).toContain('01:30');
});

test.each([
  ['2026-01-15T05:00:00Z', '2026-02-14T05:00:00Z', 0],
  ['2026-01-15T05:00:00Z', '2026-02-15T05:00:00Z', 1],
  ['2025-12-20T05:00:00Z', '2026-12-22T05:00:00Z', 12],
  ['2026-01-31T18:00:00Z', '2026-02-28T18:00:00Z', 1], // The first of the month in Vietnam.
  ['2026-05-01T05:00:00Z', '2026-04-01T05:00:00Z', 0],
])('months from %s to %s', (from, to, months) => {
  expect(monthsBetween(new Date(from), new Date(to))).toBe(months);
});

test('after sign-in people only go to pages of this site', () => {
  expect(safeNextPath('/do/sofa?giu=1')).toBe('/do/sofa?giu=1');
  for (const bad of [
    '//evil.test',
    '/\\evil.test',
    '/\t/evil.test',
    '/.//evil.test',
    'https://evil.test',
    'javascript:alert(1)',
    '',
    null,
    ['/a'],
  ]) {
    expect(safeNextPath(bad)).toBe('/');
  }
  expect(signInPath('/do/sofa?giu=1')).toBe('/dang-nhap?tiep=%2Fdo%2Fsofa%3Fgiu%3D1');
});
