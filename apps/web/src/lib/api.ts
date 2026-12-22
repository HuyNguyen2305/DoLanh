import type { components, paths } from '@dolanh/api';
import createClient from 'openapi-fetch';

export type User = components['schemas']['User'];

/** Calls the API from the server. Never import this in a client component. */
export function apiClient(token?: string) {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) throw new Error('API_URL is required');
  return createClient<paths>({
    baseUrl,
    cache: 'no-store',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}
