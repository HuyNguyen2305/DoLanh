import type { components, paths } from '@dolanh/api';
import { cache } from 'react';
import { apiClient } from '@/lib/api';
import { endOfDay, formatDate, moment } from '@/lib/format';
import { vi } from '@/messages/vi';
import { categories, type Category, type Listing } from './types';

export type Sort = 'moi' | 'gia-tang' | 'gia-giam';
export const sorts: Sort[] = ['moi', 'gia-tang', 'gia-giam'];
export const priceLimits = [2_000_000, 5_000_000, 10_000_000];

export type Filters = {
  q: string;
  category?: Category;
  maxPrice?: number;
  warranty: boolean;
  sort: Sort;
  /** From 1. */
  page: number;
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
    page: /^[1-9]\d{0,2}$/.test(one('trang')) ? Number(one('trang')) : 1,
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
  if (filters.page > 1) params.set('trang', String(filters.page));
  return params.size ? `/?${params}` : '/';
}

export const categoryHref = (category: Category) =>
  filtersHref({ q: '', category, warranty: false, sort: 'moi', page: 1 });

type ApiListing = components['schemas']['Listing'];
type Query = NonNullable<paths['/listings']['get']['parameters']['query']>;

/** Turns what the API sends into what the pages show. */
export function toListing({ item, ...listing }: ApiListing): Listing {
  const coverage = (c: typeof item.warranty) =>
    c && { provider: c.provider, endsAt: endOfDay(c.endsOn) };
  const purchasedAt = moment(item.purchasedOn, item.purchaseTime);
  return {
    id: listing.id,
    title: item.name,
    category: item.category,
    brand: item.brand,
    size: item.size,
    material: item.material,
    price: listing.price,
    pricePaid: item.pricePaid,
    purchasedAt,
    bought: vi.items.bought(formatDate(purchasedAt), item.purchaseTime),
    warranty: coverage(item.warranty),
    insurance: coverage(item.insurance),
    photos: item.photos.map((photo) => `/do/${listing.id}/anh/${photo}`),
    papers: item.papers.map((paper) => vi.files.kinds[paper]),
    condition: vi.conditions[listing.condition],
    flaws: listing.flaws,
    ward: listing.ward,
    city: listing.city,
    mustGoBy: endOfDay(listing.mustGoBy),
    publishedAt: listing.publishedAt,
    sellerName: listing.sellerName,
    held: listing.held,
  };
}

const signal = () => AbortSignal.timeout(5000);

async function find(query: Query) {
  const { data, response } = await apiClient().GET('/listings', {
    params: { query },
    // The API reads a list as "a,b".
    querySerializer: { array: { style: 'form', explode: false } },
    signal: signal(),
  });
  if (!data) throw new Error(`GET /listings returned ${response.status}`);
  return {
    listings: data.listings.map(toListing),
    total: data.total,
    pages: Math.ceil(data.total / data.pageSize),
  };
}

const apiSorts = { moi: 'newest', 'gia-tang': 'cheapest', 'gia-giam': 'dearest' } as const;

export const findListings = ({ q, category, maxPrice, warranty, sort, page }: Filters) =>
  find({ q, category, maxPrice, warranty, sort: apiSorts[sort], page });

/** The same kind at the nearest price, then the newest of any kind. Never the item itself or a held one. */
export function pickSimilar(listing: Listing, sameKind: Listing[], newest: Listing[]): Listing[] {
  const distance = (l: Listing) => Math.abs(l.price - listing.price);
  const all = [...sameKind.toSorted((a, b) => distance(a) - distance(b)), ...newest];
  const unique = new Map(all.map((l) => [l.id, l]));
  return [...unique.values()].filter((l) => l.id !== listing.id && !l.held).slice(0, 4);
}

// shortcut: looks at the 24 newest of a kind, let the database compare when kinds hold hundreds.
export async function findSimilar(listing: Listing): Promise<Listing[]> {
  const [sameKind, newest] = await Promise.all([find({ category: listing.category }), find({})]);
  return pickSimilar(listing, sameKind.listings, newest.listings);
}

/** One listing, or undefined if it is not for sale. */
export const getListing = cache(async (id: string): Promise<Listing | undefined> => {
  const { data, response } = await apiClient().GET('/listings/{id}', {
    params: { path: { id } },
    signal: signal(),
  });
  if (data) return toListing(data);
  // 422 means the address holds something that is not an id.
  if (response.status === 404 || response.status === 422) return undefined;
  throw new Error(`GET /listings/{id} returned ${response.status}`);
});

/** Keeps the order of the ids and skips listings that are gone. */
export async function getListings(ids: string[]): Promise<Listing[]> {
  if (ids.length === 0) return [];
  const { listings } = await find({ ids });
  return ids.flatMap((id) => listings.find((l) => l.id === id) ?? []);
}
