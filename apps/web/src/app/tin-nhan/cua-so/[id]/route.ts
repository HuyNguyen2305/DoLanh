import { getConversation } from '@/features/messages/messages';

const headers = { 'Cache-Control': 'private, no-store' };

/** One conversation of the user, for the chat window. */
export async function GET(_request: Request, { params }: RouteContext<'/tin-nhan/cua-so/[id]'>) {
  try {
    const found = await getConversation((await params).id);
    return found ? Response.json(found, { headers }) : new Response(null, { status: 404, headers });
  } catch (error) {
    console.error('Reading a chat failed', error);
    return new Response(null, { status: 502, headers });
  }
}
