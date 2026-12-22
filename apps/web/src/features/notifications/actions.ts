'use server';

import { apiClient } from '@/lib/api';
import { getSessionToken } from '@/lib/session';

/** Marks the news up to this one as seen. If it fails, it only stays unread until the next visit. */
export async function markRead(upTo: string): Promise<void> {
  try {
    const { response } = await apiClient(await getSessionToken()).POST('/me/notifications/read', {
      body: { upTo },
      signal: AbortSignal.timeout(5000),
    });
    if (response.status !== 204) console.error('Marking news as seen failed', response.status);
  } catch (error) {
    console.error('Marking news as seen failed', error);
  }
}
