import type { components } from '@dolanh/api';
import type { Listing } from '@/features/listings/types';
import { apiClient } from '@/lib/api';
import { endOfDay, moment } from '@/lib/format';
import { getSessionToken } from '@/lib/session';

export type Item = components['schemas']['Item'];
export type Details = Omit<components['schemas']['Details'], '$schema'>;

const signal = () => AbortSignal.timeout(5000);

/** The signed-in user's items, newest first. Check for a user first. */
export async function getItems(): Promise<Item[]> {
  const { data, response } = await apiClient(await getSessionToken()).GET('/items', {
    signal: signal(),
  });
  if (data) return data.items;
  throw new Error(`GET /items returned ${response.status}`);
}

/** One of the user's items, or undefined if it does not exist or is not theirs. */
export async function getItem(id: string): Promise<Item | undefined> {
  const { data, response } = await apiClient(await getSessionToken()).GET('/items/{id}', {
    params: { path: { id } },
    signal: signal(),
  });
  if (data) return data;
  // 422 means the address holds something that is not an id.
  if (response.status === 404 || response.status === 422) return undefined;
  throw new Error(`GET /items/{id} returned ${response.status}`);
}

/** The dates the timeline draws. */
export function timelineDates(item: Details): Pick<Listing, 'purchasedAt' | 'warranty'> {
  const { warranty } = item;
  return {
    purchasedAt: moment(item.purchasedOn, item.purchaseTime),
    warranty: warranty && {
      provider: warranty.provider,
      endsAt: endOfDay(warranty.endsOn),
    },
  };
}
