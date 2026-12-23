import type { components } from '@dolanh/api';
import { apiClient } from '@/lib/api';
import { getSessionToken } from '@/lib/session';

type Notification = components['schemas']['Notification'];

/** The latest news, newest first. Check for a user first. */
export async function getNotifications(): Promise<Notification[]> {
  const { data, response } = await apiClient(await getSessionToken()).GET('/me/notifications', {
    signal: AbortSignal.timeout(5000),
  });
  if (data) return data.notifications;
  throw new Error(`GET /me/notifications returned ${response.status}`);
}

/** Where the person can act on it. A sold item is no longer the seller's, so listings lead to the list. */
export function notificationHref(kind: Notification['kind']): string {
  if (kind === 'message_received') return '/tin-nhan';
  if (kind === 'report_received') return '/quan-tri/bao-cao';
  return kind.startsWith('listing_') ? '/do-cua-toi' : '/dat-giu';
}
