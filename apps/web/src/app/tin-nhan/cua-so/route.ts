import { getConversations } from '@/features/messages/messages';

const headers = { 'Cache-Control': 'private, no-store' };

/** The user's conversations, for the chat window. */
export async function GET() {
  try {
    return Response.json(await getConversations(), { headers });
  } catch (error) {
    console.error('Listing chats failed', error);
    return new Response(null, { status: 502, headers });
  }
}
