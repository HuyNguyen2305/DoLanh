'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { signInPath } from '@/lib/next-path';
import { getSessionToken } from '@/lib/session';
import { vi } from '@/messages/vi';

const signal = () => AbortSignal.timeout(10_000);

/** Sends the first message about a listing and opens the conversation. Returns what went wrong. */
export async function startConversation(listingId: string, body: string): Promise<string> {
  let status: number;
  let id: string | undefined;
  try {
    const { data, response } = await apiClient(await getSessionToken()).POST(
      '/listings/{id}/messages',
      { params: { path: { id: listingId } }, body: { body }, signal: signal() },
    );
    status = response.status;
    id = data?.conversationId;
  } catch (error) {
    console.error('Starting a conversation failed', error);
    return vi.systemDown;
  }
  if (id) redirect(`/tin-nhan/${id}`);
  if (status === 401) redirect(signInPath(`/tin-nhan/ve/${listingId}`));
  if (status === 404) return vi.hold.gone;
  return explain(status);
}

/** Sends a message in a conversation. Returns what went wrong, or nothing. */
export async function sendMessage(id: string, body: string): Promise<string | undefined> {
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).POST(
      '/conversations/{id}/messages',
      { params: { path: { id } }, body: { body }, signal: signal() },
    );
    status = response.status;
  } catch (error) {
    console.error('Sending a message failed', error);
    return vi.systemDown;
  }
  if (status === 401) redirect(signInPath(`/tin-nhan/${id}`));
  if (status !== 204) return explain(status);
  revalidatePath('/tin-nhan', 'layout');
  return undefined;
}

function explain(status: number): string {
  if (status === 403) return vi.hold.notAllowed;
  if (status === 409) return vi.chat.closed;
  if (status === 422) return vi.chat.wrongLength;
  if (status === 429) return vi.chat.tooMany;
  console.error('Sending a message failed', status);
  return vi.systemDown;
}

/** Marks a conversation as seen. If it fails, it only stays unread until the next visit. */
export async function markConversationRead(id: string, upTo: string): Promise<void> {
  try {
    const { response } = await apiClient(await getSessionToken()).POST('/conversations/{id}/read', {
      params: { path: { id } },
      body: { upTo },
      signal: signal(),
    });
    if (response.status !== 204) console.error('Marking a chat as seen failed', response.status);
  } catch (error) {
    console.error('Marking a chat as seen failed', error);
  }
}
