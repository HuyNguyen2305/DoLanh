'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { moment } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getSessionToken } from '@/lib/session';
import { vi } from '@/messages/vi';
import { steps, type Step } from './holds';

const signal = () => AbortSignal.timeout(10_000);
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : '';
};

/** Returns what went wrong, or nothing. */
export async function requestHold(
  listingId: string,
  _prev: string | undefined,
  form: FormData,
): Promise<string | undefined> {
  // The buyer means the time in Vietnam, wherever the server or the browser is.
  const pickupAt = moment(text(form, 'day'), text(form, 'time'));
  if (Number.isNaN(pickupAt.getTime())) return vi.hold.wrongTime;
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).POST('/listings/{id}/holds', {
      params: { path: { id: listingId } },
      body: { pickupAt: pickupAt.toISOString() },
      signal: signal(),
    });
    status = response.status;
  } catch (error) {
    console.error('Requesting a hold failed', error);
    return vi.systemDown;
  }
  if (status === 201) {
    revalidatePath('/', 'layout');
    redirect('/dat-giu');
  }
  if (status === 401) redirect(signInPath(`/do/${listingId}?giu=1`));
  switch (status) {
    case 403:
      return vi.hold.notAllowed;
    case 404:
      return vi.hold.gone;
    case 409:
      return vi.hold.taken;
    case 422:
      return vi.hold.wrongTime;
    case 429:
      return vi.hold.tooMany;
  }
  console.error('Requesting a hold failed', status);
  return vi.systemDown;
}

export async function acceptHold(
  id: string,
  _prev: string | undefined,
  form: FormData,
): Promise<string | undefined> {
  const address = text(form, 'address');
  if (!address) return vi.hold.addressNeeded;
  return change(async (token) =>
    apiClient(token).POST('/holds/{id}/accept', {
      params: { path: { id } },
      body: { address },
      signal: signal(),
    }),
  );
}

export async function takeStep(id: string, step: Step): Promise<string | undefined> {
  // The browser sends the step, so it is checked before it becomes part of an address.
  if (!steps.includes(step)) return vi.systemDown;
  return change(async (token) =>
    apiClient(token).POST(`/holds/{id}/${step}`, { params: { path: { id } }, signal: signal() }),
  );
}

async function change(
  ask: (token: string | undefined) => Promise<{ response: Response }>,
): Promise<string | undefined> {
  let status: number;
  try {
    ({ status } = (await ask(await getSessionToken())).response);
  } catch (error) {
    console.error('Changing a hold failed', error);
    return vi.systemDown;
  }
  if (status === 401) redirect(signInPath('/dat-giu'));
  if (status === 403) return vi.hold.notAllowed;
  if (status === 422) return vi.hold.addressNeeded;
  // 409 means the other person was faster or time ran out. The new page shows that.
  if (status !== 204 && status !== 409) {
    console.error('Changing a hold failed', status);
    return vi.systemDown;
  }
  revalidatePath('/', 'layout');
  return undefined;
}
