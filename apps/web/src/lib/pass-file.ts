import { getSessionToken } from './session';

const passed = [
  'Content-Type',
  'Content-Disposition',
  'Cache-Control',
  'X-Content-Type-Options',
] as const;

/** Passes on a file from the API. The browser cannot ask the API itself. */
export async function passFile(
  ask: (token: string | undefined) => Promise<{ data?: unknown; response: Response }>,
): Promise<Response> {
  try {
    const { data, response } = await ask(await getSessionToken());
    if (response.ok) {
      const headers = new Headers();
      for (const name of passed) {
        const value = response.headers.get(name);
        if (value) headers.set(name, value);
      }
      return new Response(data as ReadableStream, { headers });
    }
    // Signed out, not theirs or not there: all look the same from outside.
    if (response.status < 500) return new Response(null, { status: 404 });
    console.error('Reading a file failed', response.status);
  } catch (error) {
    console.error('Reading a file failed', error);
  }
  return new Response(null, { status: 502 });
}
