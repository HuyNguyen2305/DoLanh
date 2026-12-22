import type { paths } from '@dolanh/api';
import createClient from 'openapi-fetch';

/** Asks the API, from the server, whether it and its database work. */
export async function isApiHealthy(): Promise<boolean> {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) throw new Error('API_URL is required');
  try {
    const { data } = await createClient<paths>({ baseUrl }).GET('/health', {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    return data?.status === 'ok';
  } catch (error) {
    console.error('API health check failed', error);
    return false;
  }
}
