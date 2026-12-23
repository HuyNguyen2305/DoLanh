import type { components } from '@dolanh/api';
import { apiClient } from '@/lib/api';
import { getSessionToken } from '@/lib/session';

export type Conversation = components['schemas']['Conversation'];

const signal = () => AbortSignal.timeout(5000);

/** The user's conversations, the latest first. Check for a user first. */
export async function getConversations() {
  const { data, response } = await apiClient(await getSessionToken()).GET('/me/conversations', {
    signal: signal(),
  });
  if (data) return data.conversations;
  throw new Error(`GET /me/conversations returned ${response.status}`);
}

/** One conversation with its messages, or undefined if it is not the user's. */
export async function getConversation(id: string) {
  const { data, response } = await apiClient(await getSessionToken()).GET('/conversations/{id}', {
    params: { path: { id } },
    signal: signal(),
  });
  if (data) return data;
  // 422 means the address holds something that is not an id.
  if (response.status === 404 || response.status === 422) return undefined;
  throw new Error(`GET /conversations/{id} returned ${response.status}`);
}
