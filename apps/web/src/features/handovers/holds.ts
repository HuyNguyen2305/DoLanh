import type { components } from '@dolanh/api';
import { apiClient } from '@/lib/api';
import { getSessionToken } from '@/lib/session';

export type Hold = components['schemas']['Hold'];
export const steps = ['decline', 'cancel', 'confirm'] as const;
export type Step = (typeof steps)[number];

export const isOpen = ({ status }: Hold) => status === 'requested' || status === 'accepted';

/** The item's page is sure to exist: a listing hides after its last day, which is never before the pickup. */
export const isPublic = (hold: Hold, now = new Date()) =>
  (hold.available || hold.status === 'accepted') && new Date(hold.pickupAt) > now;

/** True while the user has something to do or to collect. */
export const isWaitingFor = (hold: Hold) =>
  hold.status === 'accepted'
    ? !hold.iConfirmed
    : hold.status === 'requested' && hold.role === 'seller';

/** The user's holds as buyer and as seller, newest first. Check for a user first. */
export async function getHolds(): Promise<Hold[]> {
  const { data, response } = await apiClient(await getSessionToken()).GET('/me/holds', {
    signal: AbortSignal.timeout(5000),
  });
  if (data) return data.holds;
  throw new Error(`GET /me/holds returned ${response.status}`);
}
