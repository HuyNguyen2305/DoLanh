import { cookies } from 'next/headers';

const cookieName = 'saved';
const maxSaved = 50; // A cookie holds about 4,000 characters.
const validId = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Ids saved on this device, newest first. Works without an account. */
export async function getSavedIds(): Promise<string[]> {
  const value = (await cookies()).get(cookieName)?.value ?? '';
  return [...new Set(value.split('.'))].filter((id) => validId.test(id)).slice(0, maxSaved);
}

/** Only for server actions, because pages cannot set cookies. */
export async function toggleSavedId(id: string) {
  if (!validId.test(id)) return;
  const saved = await getSavedIds();
  const next = saved.includes(id) ? saved.filter((s) => s !== id) : [id, ...saved];
  (await cookies()).set(cookieName, next.slice(0, maxSaved).join('.'), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 365 * 24 * 60 * 60,
  });
}
