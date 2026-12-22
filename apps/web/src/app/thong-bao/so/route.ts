import { apiClient } from '@/lib/api';
import { getSessionToken } from '@/lib/session';

/** The unread count for the header. Any problem counts as nothing new. */
export async function GET() {
  const headers = { 'Cache-Control': 'private, no-store' };
  const token = await getSessionToken();
  if (!token) return Response.json({ unread: 0 }, { headers });
  try {
    const { data } = await apiClient(token).GET('/me/notifications/unread', {
      signal: AbortSignal.timeout(5000),
    });
    return Response.json({ unread: data?.unread ?? 0 }, { headers });
  } catch (error) {
    console.error('Counting unread news failed', error);
    return Response.json({ unread: 0 }, { headers });
  }
}
