import type { components } from '@dolanh/api';
import { apiClient } from '@/lib/api';
import { endOfDay } from '@/lib/format';
import { getSessionToken } from '@/lib/session';

export type OwnListing = components['schemas']['OwnListing'];

const signal = () => AbortSignal.timeout(5000);

/** The latest listing of each of the user's items, by item id. Check for a user first. */
export async function getOwnListings(): Promise<Map<string, OwnListing>> {
  const { data, response } = await apiClient(await getSessionToken()).GET('/me/listings', {
    signal: signal(),
  });
  if (data) return new Map(data.listings.map((l) => [l.itemId, l]));
  throw new Error(`GET /me/listings returned ${response.status}`);
}

/** The status with one more case: published, but its last day is over. */
export function statusOf(listing: OwnListing, now = new Date()): OwnListing['status'] | 'expired' {
  return listing.status === 'published' && endOfDay(listing.mustGoBy) < now
    ? 'expired'
    : listing.status;
}

/** Listings that wait for an admin, oldest first. Check for an admin first. */
export async function getWaitingListings() {
  const { data, response } = await apiClient(await getSessionToken()).GET('/admin/listings', {
    signal: signal(),
  });
  if (data) return data.listings;
  throw new Error(`GET /admin/listings returned ${response.status}`);
}
