'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { signInPath } from '@/lib/next-path';
import { getSessionToken } from '@/lib/session';
import { vi } from '@/messages/vi';
import { readForm } from './read-form';

export type ItemState = {
  /** A message for each wrong field, by the name of its input. */
  fields?: Record<string, string>;
  error?: string;
};

const list = '/do-cua-toi';
const signal = () => AbortSignal.timeout(10_000);

/** Saves a new item, or replaces the details of the item with this id. */
export async function saveItem(
  id: string | undefined,
  _prev: ItemState,
  form: FormData,
): Promise<ItemState> {
  const body = readForm(form);
  if (!body) return { fields: { category: vi.items.wrong.category } };
  let status: number;
  try {
    const api = apiClient(await getSessionToken());
    const { error, response } = id
      ? await api.PUT('/items/{id}', { params: { path: { id } }, body, signal: signal() })
      : await api.POST('/items', { body, signal: signal() });
    status = response.status;
    if (status === 422) {
      const fields: Record<string, string> = {};
      for (const { location } of error?.errors ?? []) {
        const name = location?.replace(/^body\./, '') ?? '';
        const field = name.split('.').at(-1) as keyof typeof vi.items.wrong;
        fields[name] = vi.items.wrong[field] ?? vi.items.wrong.other;
      }
      return { fields, error: vi.items.checkFields };
    }
  } catch (error) {
    console.error('Saving an item failed', error);
    return { error: vi.systemDown };
  }
  if (status === 401) redirect(signInPath(id ? `${list}/${id}` : `${list}/them`));
  if (status === 404) return { error: vi.items.gone };
  if (status === 409) return { error: vi.items.tooMany };
  if (status !== 200 && status !== 201) {
    console.error('Saving an item failed', status);
    return { error: vi.systemDown };
  }
  revalidatePath(list);
  redirect(list);
}

/** Returns what went wrong. */
export async function deleteItem(id: string): Promise<string> {
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).DELETE('/items/{id}', {
      params: { path: { id } },
      signal: signal(),
    });
    status = response.status;
  } catch (error) {
    console.error('Deleting an item failed', error);
    return vi.systemDown;
  }
  if (status === 401) redirect(signInPath(`${list}/${id}`));
  // Already gone is what the owner wanted.
  if (status !== 204 && status !== 404) {
    console.error('Deleting an item failed', status);
    return vi.systemDown;
  }
  revalidatePath(list);
  redirect(list);
}
