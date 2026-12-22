'use server';

import { redirect } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { clearSession, getSessionToken, saveSession } from '@/lib/session';
import { vi } from '@/messages/vi';

export type SignInState = {
  phone: string;
  /** Set once a code was sent. */
  challenge?: string;
  error?: string;
  notice?: string;
};

export type NameState = { name: string; error?: string };

// Two channels of 5 seconds each, plus time for the API itself.
const timeout = () => AbortSignal.timeout(15_000);

export async function signIn(prev: SignInState, form: FormData): Promise<SignInState> {
  const intent = form.get('intent');
  if (intent === 'change-phone') return { phone: prev.phone };
  if (intent === 'verify' && prev.challenge) return verifyCode(prev, text(form, 'code'));
  if (intent === 'resend' && prev.challenge) {
    const next = await sendCode(prev.phone);
    // If no new code was sent, the old one still works.
    return next.challenge
      ? { ...next, notice: vi.signIn.codeResent }
      : { ...prev, notice: undefined, error: next.error };
  }
  return sendCode(text(form, 'phone'));
}

async function sendCode(phone: string): Promise<SignInState> {
  try {
    const { data, response } = await apiClient().POST('/auth/codes', {
      body: { phone },
      signal: timeout(),
    });
    if (data) return { phone, challenge: data.challenge };
    if (response.status === 422) return { phone, error: vi.signIn.invalidPhone };
    if (response.status === 429) return { phone, error: vi.signIn.tooManyCodes };
    console.error('Sending a sign-in code failed', response.status);
  } catch (error) {
    console.error('Sending a sign-in code failed', error);
  }
  return { phone, error: vi.signIn.sendFailed };
}

async function verifyCode(prev: SignInState, code: string): Promise<SignInState> {
  const failed = (error: string) => ({ ...prev, notice: undefined, error });
  let hasName: boolean;
  try {
    const { data, response } = await apiClient().POST('/auth/sessions', {
      body: { challenge: prev.challenge ?? '', code: code.replace(/\s/g, '') },
      signal: timeout(),
    });
    if (!data) {
      if (response.status === 401 || response.status === 422) return failed(vi.signIn.wrongCode);
      console.error('Sign-in failed', response.status);
      return failed(vi.systemDown);
    }
    await saveSession(data.token, data.expiresAt);
    hasName = data.user.displayName !== null;
  } catch (error) {
    console.error('Sign-in failed', error);
    return failed(vi.systemDown);
  }
  redirect(hasName ? '/' : '/dang-nhap');
}

export async function saveName(_prev: NameState, form: FormData): Promise<NameState> {
  const name = text(form, 'name');
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).PATCH('/me', {
      body: { displayName: name },
      signal: timeout(),
    });
    status = response.status;
  } catch (error) {
    console.error('Saving a name failed', error);
    return { name, error: vi.systemDown };
  }
  if (status === 200) redirect('/');
  if (status === 401) redirect('/dang-nhap');
  return { name, error: status === 422 ? vi.signIn.invalidName : vi.systemDown };
}

/** Returns what went wrong. Success shows the page again with the new state. */
export async function verifySeller(): Promise<string> {
  let result: string | undefined;
  let status: number;
  try {
    const { data, response } = await apiClient(await getSessionToken()).POST(
      '/me/identity-checks',
      { signal: AbortSignal.timeout(20_000) },
    );
    result = data?.result;
    status = response.status;
  } catch (error) {
    console.error('Identity check failed', error);
    return vi.verify.unavailable;
  }
  if (result === 'verified') redirect('/xac-minh');
  if (result === 'refused') return vi.verify.refused;
  if (status === 401) redirect('/dang-nhap');
  if (status === 409) return vi.verify.running;
  if (status === 429) return vi.verify.tooMany;
  console.error('Identity check failed', status);
  return vi.verify.unavailable;
}

export async function signOut() {
  const token = await getSessionToken();
  // Forget the session on this device even if the API cannot be reached.
  await clearSession();
  if (token) {
    try {
      const { response } = await apiClient(token).DELETE('/auth/sessions/current', {
        signal: timeout(),
      });
      if (!response.ok) console.error('Ending a session failed', response.status);
    } catch (error) {
      console.error('Ending a session failed', error);
    }
  }
  redirect('/');
}

function text(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
}
