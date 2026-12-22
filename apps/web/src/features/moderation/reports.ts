import type { components } from '@dolanh/api';
import { apiClient } from '@/lib/api';
import { getSessionToken } from '@/lib/session';

type NewReport = components['schemas']['NewReport'];
export type Case = components['schemas']['Case'];
export type Action = components['schemas']['Decision']['action'];
type About = NewReport['about'];
type Reason = NewReport['reason'];

/** The word in the address of a report form, and what it stands for. */
const abouts: Record<string, About> = {
  tin: 'listing',
  'tin-nhan': 'conversation',
  'dat-giu': 'hold',
};
export const toAbout = (word: string): About | undefined =>
  Object.hasOwn(abouts, word) ? abouts[word] : undefined;

export const reasons: Record<About, Reason[]> = {
  listing: ['scam', 'wrong_info', 'prohibited', 'other'],
  conversation: ['scam', 'abuse', 'other'],
  hold: ['handover', 'wrong_info', 'scam', 'abuse', 'other'],
};

/** What an admin can do about a case besides suspending someone. The API checks it again. */
export function actionsFor({ hold, listing }: Case): Action[] {
  const confirmed = !!hold && (hold.sellerConfirmed || hold.buyerConfirmed);
  const running = hold?.status === 'accepted';
  const actions: Action[] = ['dismiss'];
  if (running && confirmed) actions.push('complete_hold');
  if (running) actions.push('cancel_hold');
  else if (listing?.status === 'in_review' || listing?.status === 'published') {
    actions.push('take_down');
  }
  return actions;
}

const signal = () => AbortSignal.timeout(5000);

/** What waits for a decision, the longest waiting first. Check for an admin first. */
export async function getReports() {
  const { data, response } = await apiClient(await getSessionToken()).GET('/admin/reports', {
    signal: signal(),
  });
  if (data) return data.reports;
  throw new Error(`GET /admin/reports returned ${response.status}`);
}

/** A reported thing, or undefined once it is decided. Reading a conversation is logged. */
export async function getCase(id: string): Promise<Case | undefined> {
  const { data, response } = await apiClient(await getSessionToken()).GET('/admin/reports/{id}', {
    params: { path: { id } },
    signal: signal(),
  });
  if (data) return data;
  if (response.status === 404 || response.status === 422) return undefined;
  throw new Error(`GET /admin/reports/{id} returned ${response.status}`);
}

/** Everyone who is suspended. Check for an admin first. */
export async function getSuspended() {
  const { data, response } = await apiClient(await getSessionToken()).GET('/admin/suspended', {
    signal: signal(),
  });
  if (data) return data.people;
  throw new Error(`GET /admin/suspended returned ${response.status}`);
}
