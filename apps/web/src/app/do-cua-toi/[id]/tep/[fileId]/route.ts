import { apiClient } from '@/lib/api';
import { getSessionToken } from '@/lib/session';

/** Passes on a file of the signed-in user's item. The browser cannot ask the API itself. */
export async function GET(
  _request: Request,
  { params }: RouteContext<'/do-cua-toi/[id]/tep/[fileId]'>,
) {
  try {
    const { data, response } = await apiClient(await getSessionToken()).GET(
      '/items/{id}/files/{fileId}',
      { params: { path: await params }, parseAs: 'stream', signal: AbortSignal.timeout(30_000) },
    );
    if (response.ok) {
      const headers = new Headers();
      for (const name of [
        'Content-Type',
        'Content-Disposition',
        'Cache-Control',
        'X-Content-Type-Options',
      ]) {
        const value = response.headers.get(name);
        if (value) headers.set(name, value);
      }
      return new Response(data as unknown as ReadableStream, { headers });
    }
    // Signed out, not theirs or not there: all look the same from outside.
    if (response.status < 500) return new Response(null, { status: 404 });
    console.error('Reading a file failed', response.status);
  } catch (error) {
    console.error('Reading a file failed', error);
  }
  return new Response(null, { status: 502 });
}
