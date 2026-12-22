import { apiClient } from '@/lib/api';
import { getSessionToken } from '@/lib/session';

/** The people the user blocked, the latest first. Check for a user first. */
export async function getBlocks() {
  const { data, response } = await apiClient(await getSessionToken()).GET('/me/blocks', {
    signal: AbortSignal.timeout(5000),
  });
  if (data) return data.people;
  throw new Error(`GET /me/blocks returned ${response.status}`);
}
