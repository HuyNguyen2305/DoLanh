'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { signInPath } from '@/lib/next-path';
import { getSessionToken } from '@/lib/session';
import { vi } from '@/messages/vi';
import { reasons, toAbout, type Action } from './reports';

const signal = () => AbortSignal.timeout(10_000);
const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : '';
};

/** Sends a report. word is the one in the page's address. Returns what went wrong. */
export async function sendReport(
  word: string,
  targetId: string,
  _prev: string | undefined,
  form: FormData,
): Promise<string> {
  const about = toAbout(word);
  if (!about) return vi.systemDown;
  const reason = reasons[about].find((r) => r === text(form, 'reason'));
  if (!reason) return vi.report.reasonNeeded;
  const page = `/bao-cao/${word}/${targetId}`;
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).POST('/reports', {
      body: { about, targetId, reason, note: text(form, 'note') || undefined },
      signal: signal(),
    });
    status = response.status;
  } catch (error) {
    console.error('Sending a report failed', error);
    return vi.systemDown;
  }
  if (status === 204) redirect(`${page}?xong=1`);
  if (status === 401) redirect(signInPath(page));
  if (status === 403) return vi.report.own;
  if (status === 404) return vi.hold.gone;
  if (status === 409) return vi.report.already;
  if (status === 422) return vi.report.noteNeeded;
  if (status === 429) return vi.report.tooMany;
  console.error('Sending a report failed', status);
  return vi.systemDown;
}

const actions: Action[] = ['dismiss', 'take_down', 'complete_hold', 'cancel_hold'];

/** Acts on a case and closes it. Returns what went wrong. */
export async function decide(
  id: string,
  _prev: string | undefined,
  form: FormData,
): Promise<string> {
  const action = actions.find((a) => a === text(form, 'action'));
  if (!action) return vi.report.actionNeeded;
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).POST(
      '/admin/reports/{id}/decision',
      {
        params: { path: { id } },
        body: {
          action,
          suspend: text(form, 'suspend') || undefined,
          note: text(form, 'note') || undefined,
        },
        signal: signal(),
      },
    );
    status = response.status;
  } catch (error) {
    console.error('Deciding a report failed', error);
    return vi.systemDown;
  }
  if (status === 401) redirect(signInPath(`/quan-tri/bao-cao/${id}`));
  if (status === 409) return vi.report.changed;
  if (status === 422) return vi.report.whyNeeded;
  // 404 means another admin was faster, which the list shows.
  if (status !== 204 && status !== 404) {
    console.error('Deciding a report failed', status);
    return vi.systemDown;
  }
  revalidatePath('/', 'layout');
  redirect('/quan-tri/bao-cao');
}

/** Ends a suspension. Returns what went wrong, or nothing. */
export async function restore(id: string): Promise<string | undefined> {
  let status: number;
  try {
    const { response } = await apiClient(await getSessionToken()).DELETE('/admin/suspended/{id}', {
      params: { path: { id } },
      signal: signal(),
    });
    status = response.status;
  } catch (error) {
    console.error('Restoring an account failed', error);
    return vi.systemDown;
  }
  if (status === 401) redirect(signInPath('/quan-tri/bao-cao'));
  if (status !== 204 && status !== 404) {
    console.error('Restoring an account failed', status);
    return vi.systemDown;
  }
  revalidatePath('/quan-tri', 'layout');
  return undefined;
}
