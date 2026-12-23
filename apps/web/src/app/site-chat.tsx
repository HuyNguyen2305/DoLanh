import { connection } from 'next/server';
import { ChatWindow } from '@/features/messages/chat-window';
import { getViewer } from '@/lib/session';

export async function SiteChat() {
  await connection(); // Before getViewer, which would report a page built ahead of time as a failure.
  const viewer = await getViewer();
  // A new person must not see what the last one had open.
  return <ChatWindow key={viewer?.id} signedIn={!!viewer?.displayName} />;
}
