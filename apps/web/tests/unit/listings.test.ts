import { expect, test } from 'vitest';
import {
  filtersHref,
  parseFilters,
  pickSimilar,
  toListing,
  type Filters,
} from '@/features/listings/listings';
import type { Listing } from '@/features/listings/types';
import { statusOf, type OwnListing } from '@/features/selling/selling';
import { formatDate, formatDong, monthsBetween } from '@/lib/format';
import { safeNextPath, signInPath } from '@/lib/next-path';

const none: Filters = { q: '', warranty: false, sort: 'moi', page: 1 };

test('what the API sends becomes what the pages show', () => {
  const listing = toListing({
    id: 'l1',
    price: 5_200_000,
    condition: 'nhu-moi',
    ward: 'Phường Bình Thạnh',
    city: 'TP. Hồ Chí Minh',
    mustGoBy: '2026-12-31',
    publishedAt: '2026-12-23T03:00:00Z',
    sellerName: 'Chị Hoa',
    held: false,
    item: {
      category: 'sofa',
      name: 'Sofa vải',
      purchasedOn: '2026-03-14',
      pricePaid: 9_800_000,
      warranty: { provider: 'Nhà Mộc', endsOn: '2028-03-14', transferable: true },
      photos: ['p1', 'p2'],
      papers: ['receipt'],
    },
  });
  expect(listing).toMatchObject({
    title: 'Sofa vải',
    publishedAt: '2026-12-23T03:00:00Z',
    condition: 'Như mới',
    photos: ['/do/l1/anh/p1', '/do/l1/anh/p2'],
    papers: ['Hóa đơn'],
    bought: 'Mua ngày 14/03/2026', // No time was given, so none is shown.
    insurance: undefined,
  });
  // The last day counts in full, in Vietnam.
  expect(listing.mustGoBy.toISOString()).toBe('2026-12-31T16:59:59.000Z');
  expect(listing.warranty?.endsAt.toISOString()).toBe('2028-03-14T16:59:59.000Z');
  expect(listing.purchasedAt.toISOString()).toBe('2026-03-14T05:00:00.000Z');
});

test('similar items are the same kind at the nearest price, then the newest of any kind', () => {
  const item = (id: string, price: number, held = false) => ({ id, price, held }) as Listing;
  const [sofa, far, near, held] = [
    item('sofa', 5),
    item('far', 9),
    item('near', 6),
    item('held', 5, true),
  ];
  const newest = [item('new', 1), near, sofa, item('old', 2), item('older', 3)];
  const ids = (listings: Listing[]) => listings.map((l) => l.id);
  expect(ids(pickSimilar(sofa, [sofa, far, held, near], newest))).toEqual([
    'near',
    'far',
    'new',
    'old',
  ]);
  expect(pickSimilar(sofa, [sofa], [sofa])).toEqual([]);
});

test('a listing past its last day has expired', () => {
  const own = { status: 'published', mustGoBy: '2026-12-22' } as OwnListing;
  expect(statusOf(own, new Date('2026-12-22T16:00:00Z'))).toBe('published');
  expect(statusOf(own, new Date('2026-12-22T17:30:00Z'))).toBe('expired');
  expect(statusOf({ ...own, status: 'withdrawn' }, new Date('2027-01-01'))).toBe('withdrawn');
});

test('filters survive the address, and unknown values are ignored', () => {
  const filters: Filters = {
    q: 'tủ & lạnh',
    category: 'tu-lanh',
    maxPrice: 5_000_000,
    warranty: true,
    sort: 'gia-tang',
    page: 3,
  };
  const params = new URL(filtersHref(filters), 'http://x').searchParams;
  expect(parseFilters(Object.fromEntries(params))).toEqual(filters);
  expect(
    parseFilters({ loai: 'xe', gia: '7', 'sap-xep': 'x', trang: '-1', q: ['a', 'b'] }),
  ).toEqual({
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
