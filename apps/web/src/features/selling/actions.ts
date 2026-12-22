'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { readDong } from '@/features/items/read-form';
import { conditions } from '@/features/listings/types';
import { apiClient } from '@/lib/api';
import { signInPath } from '@/lib/next-path';
import { getSessionToken } from '@/lib/session';
import { vi } from '@/messages/vi';

export type SellState = { fields?: Record<string, string>; error?: string };

const signal = () => AbortSignal.timeout(10_000);
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : '';
};

export async function submitListing(
  itemId: string,
  _prev: SellState,
  form: FormData,
): Promise<SellState> {
  const condition = conditions.find((c) => c === text(form, 'condition'));
  if (!condition) return { fields: { condition: vi.sell.wrong.condition } };
  let status: number;
  try {
    const { error, response } = await apiClient(await getSessionToken()).POST('/listings', {
      body: {
        itemId,
        condition,
        price: readDong(text(form, 'price')),
        flaws: text(form, 'flaws') || undefined,
        ward: text(form, 'ward'),
        mustGoBy: text(form, 'mustGoBy'),
      },
      signal: signal(),
    });
    status = response.status;
    if (status === 422) {
      const fields: Record<string, string> = {};
      for (const { location } of error?.errors ?? []) {
        const name = (location?.replace(/^body\./, '') ?? '') as keyof typeof vi.sell.wrong;
        fields[name] = vi.sell.wrong[name] ?? vi.sell.failed;
      }
      // The photo is not a field here, so it is explained at the button.
      return { fields, error: fields.itemId ?? vi.items.checkFields };
    }
  } catch (error) {
    console.error('Submitting a listing failed', error);
    return { error: vi.systemDown };
  }
  if (status === 401) redirect(signInPath(`/do-cua-toi/${itemId}/ban`));
  // The account page says what is missing: the check, or that the account is suspended.
  if (status === 403) redirect('/tai-khoan');
  if (status === 404) return { error: vi.items.gone };
  // 409 means it is already up, which its page shows.
  if (status !== 201 && status !== 409) {
    console.error('Submitting a listing failed', status);
    return { error: vi.systemDown };
  }
  revalidatePath('/do-cua-toi', 'layout');
  redirect(`/do-cua-toi/${itemId}`);
}

/** Returns what went wrong, or nothing. */
export async function withdrawListing(id: string): Promise<string | undefined> {
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).POST('/listings/{id}/withdraw', {
      params: { path: { id } },
      signal: signal(),
    });
    status = response.status;
  } catch (error) {
    console.error('Withdrawing a listing failed', error);
    return vi.systemDown;
  }
  if (status === 401) redirect(signInPath('/do-cua-toi'));
  if (status === 409) return vi.sell.heldFirst;
  // 404 means it is no longer up, which is what the seller wanted.
  if (status !== 204 && status !== 404) {
    console.error('Withdrawing a listing failed', status);
    return vi.systemDown;
  }
  revalidatePath('/', 'layout');
  return undefined;
}

/** Publishes a listing, or rejects it with a reason. Returns what went wrong, or nothing. */
export async function reviewListing(
  id: string,
  _prev: string | undefined,
  form: FormData,
): Promise<string | undefined> {
  const approve = form.get('decision') === 'approve';
  const note = text(form, 'note');
  if (!approve && !note) return vi.review.noteNeeded;
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).POST(
      '/admin/listings/{id}/review',
      {
        params: { path: { id } },
        body: { approve, note: approve ? undefined : note },
        signal: signal(),
      },
    );
    status = response.status;
  } catch (error) {
    console.error('Reviewing a listing failed', error);
    return vi.systemDown;
  }
  if (status === 401) redirect(signInPath('/quan-tri'));
  if (status === 422) return vi.review.noteNeeded;
  // 409 means the seller withdrew it or another admin was faster. The new list shows that.
  if (status !== 204 && status !== 409) {
    console.error('Reviewing a listing failed', status);
    return vi.systemDown;
  }
  revalidatePath('/', 'layout');
  return undefined;
}
