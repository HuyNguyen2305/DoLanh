import { vi } from '@/messages/vi';
import { sampleListings } from './sample';
import { categories, type Category, type Listing } from './types';

// shortcut: reads made-up items, call the API here once it has listings. Nothing else needs to change.
const all = async () => sampleListings(new Date());

export type Sort = 'moi' | 'gia-tang' | 'gia-giam';
export const sorts: Sort[] = ['moi', 'gia-tang', 'gia-giam'];
export const priceLimits = [2_000_000, 5_000_000, 10_000_000];

export type Filters = {
  q: string;
  category?: Category;
  maxPrice?: number;
  warranty: boolean;
  sort: Sort;
};

type Params = Record<string, string | string[] | undefined>;

/** Reads filters from the address. Values we do not know are ignored. */
export function parseFilters(params: Params): Filters {
  const one = (name: string) => {
    const value = params[name];
    return (Array.isArray(value) ? value[0] : value) ?? '';
  };
  return {
    q: one('q').trim().slice(0, 100),
    category: categories.find((c) => c === one('loai')),
    maxPrice: priceLimits.find((p) => String(p) === one('gia')),
    warranty: one('bao-hanh') === '1',
    sort: sorts.find((s) => s === one('sap-xep')) ?? 'moi',
  };
}

/** The address that shows these filters. */
export function filtersHref(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('loai', filters.category);
  if (filters.maxPrice) params.set('gia', String(filters.maxPrice));
  if (filters.warranty) params.set('bao-hanh', '1');
  if (filters.sort !== 'moi') params.set('sap-xep', filters.sort);
  return params.size ? `/?${params}` : '/';
}

export const categoryHref = (category: Category) =>
  filtersHref({ q: '', category, warranty: false, sort: 'moi' });

/** Lets "tu lanh" find "Tủ lạnh". */
const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd');

export function filterListings(listings: Listing[], filters: Filters, now: Date): Listing[] {
  const words = plain(filters.q).split(/\s+/).filter(Boolean);
  const order: Record<Sort, (a: Listing, b: Listing) => number> = {
    moi: (a, b) => b.postedAt.getTime() - a.postedAt.getTime(),
    'gia-tang': (a, b) => a.price - b.price,
    'gia-giam': (a, b) => b.price - a.price,
  };
  return listings
    .filter((l) => {
      const text = plain([l.title, l.brand, vi.categories[l.category], l.ward, l.city].join(' '));
      return (
        words.every((word) => text.includes(word)) &&
        (!filters.category || l.category === filters.category) &&
        (!filters.maxPrice || l.price <= filters.maxPrice) &&
        (!filters.warranty || (!!l.warranty && l.warranty.endsAt > now))
      );
    })
    .sort(order[filters.sort]);
}

export async function findListings(filters: Filters): Promise<Listing[]> {
  return filterListings(await all(), filters, new Date());
}

export async function getListing(id: string): Promise<Listing | undefined> {
  return (await all()).find((l) => l.id === id);
}

/** Keeps the order of the ids and skips items that are gone. */
export async function getListings(ids: string[]): Promise<Listing[]> {
  const listings = await all();
  return ids.flatMap((id) => listings.find((l) => l.id === id) ?? []);
}
