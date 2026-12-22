import { cookies } from 'next/headers';
import { cache } from 'react';
import { apiClient, type User } from './api';

const cookieName = 'session';

export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(cookieName)?.value;
}

/** Keeps the token where page scripts cannot read it. */
export async function saveSession(token: string, expiresAt: string) {
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: new Date(expiresAt),
  });
}

export async function clearSession() {
  (await cookies()).delete(cookieName);
}

/** Returns the signed-in user, or null. An API failure is an error, not a sign-out. */
export const getUser = cache(async (): Promise<User | null> => {
  const token = await getSessionToken();
  if (!token) return null;
  const { data, response } = await apiClient(token).GET('/me', {
    signal: AbortSignal.timeout(5000),
  });
  if (data) return data;
  if (response.status === 401) return null;
  throw new Error(`GET /me returned ${response.status}`);
});

/** Like getUser, for pages that also serve guests: undefined means the API could not tell us. */
export async function getViewer(): Promise<User | null | undefined> {
  try {
    return await getUser();
  } catch (error) {
    console.error('Reading the signed-in user failed', error);
    return undefined;
  }
}
