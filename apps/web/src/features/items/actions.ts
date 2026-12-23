'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { signInPath } from '@/lib/next-path';
import { getSessionToken } from '@/lib/session';
import { vi } from '@/messages/vi';
import type { FileKind } from './file-rules';
import { readForm } from './read-form';

export type ItemState = {
  /** A message for each wrong field, by the name of its input. */
  fields?: Record<string, string>;
  error?: string;
  /** The new item, so that the form can send its photos and open it. */
  savedId?: string;
  /** What went wrong with its photos, added by the form. */
  problems?: string[];
};

const list = '/do-cua-toi';
const signal = () => AbortSignal.timeout(10_000);

/** Saves a new item and returns its id, or replaces the details of the item with this id. */
export async function saveItem(
  id: string | undefined,
  _prev: ItemState,
  form: FormData,
): Promise<ItemState> {
  const body = readForm(form);
  if (!body) return { fields: { category: vi.items.wrong.category } };
  let status: number;
  let savedId: string | undefined;
  try {
    const api = apiClient(await getSessionToken());
    const { data, error, response } = id
      ? await api.PUT('/items/{id}', { params: { path: { id } }, body, signal: signal() })
      : await api.POST('/items', { body, signal: signal() });
    status = response.status;
    savedId = data?.id;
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
  if (status === 409) return { error: id ? vi.items.listed : vi.items.tooMany };
  if (status !== 200 && status !== 201) {
    console.error('Saving an item failed', status);
    return { error: vi.systemDown };
  }
  revalidatePath(list);
  if (!id) return { savedId };
  redirect(list);
}

/** Adds one photo or paper. Returns what went wrong, or nothing. */
export async function addFile(
  itemId: string,
  kind: FileKind,
  form: FormData,
): Promise<string | undefined> {
  const file = form.get('file');
  if (!(file instanceof File)) return vi.files.failed;
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).POST('/items/{id}/files', {
      params: { path: { id: itemId }, query: { kind, name: file.name.slice(-200) } },
      // The generated type says text, but this is the file itself.
      body: file as unknown as string,
      bodySerializer: (body) => body,
      headers: { 'Content-Type': 'application/octet-stream' },
      signal: AbortSignal.timeout(60_000),
    });
    status = response.status;
  } catch (error) {
    console.error('Adding a file failed', error);
    return vi.files.failed;
  }
  if (status === 201) {
    revalidatePath(list, 'layout');
    return undefined;
  }
  if (status === 401) redirect(signInPath(`${list}/${itemId}`));
  if (status === 404) return vi.items.gone;
  if (status === 409) return vi.files.tooMany;
  if (status === 413) return vi.files.tooLarge;
  if (status === 415) return kind === 'photo' ? vi.files.wrongPhoto : vi.files.wrongPaper;
  console.error('Adding a file failed', status);
  return vi.files.failed;
}

/** Returns what went wrong, or nothing. */
export async function deleteFile(itemId: string, fileId: string): Promise<string | undefined> {
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).DELETE(
      '/items/{id}/files/{fileId}',
      { params: { path: { id: itemId, fileId } }, signal: signal() },
    );
    status = response.status;
  } catch (error) {
    console.error('Deleting a file failed', error);
    return vi.systemDown;
  }
  if (status === 401) redirect(signInPath(`${list}/${itemId}`));
  if (status === 409) return vi.items.listed;
  // Already gone is what the owner wanted.
  if (status !== 204 && status !== 404) {
    console.error('Deleting a file failed', status);
    return vi.systemDown;
  }
  revalidatePath(list, 'layout');
  return undefined;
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
  if (status === 409) return vi.items.listed;
  // Already gone is what the owner wanted.
  if (status !== 204 && status !== 404) {
    console.error('Deleting an item failed', status);
    return vi.systemDown;
  }
  revalidatePath(list);
  redirect(list);
}
