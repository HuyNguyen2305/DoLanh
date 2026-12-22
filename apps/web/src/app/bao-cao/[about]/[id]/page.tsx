import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getHolds } from '@/features/handovers/holds';
import { getListing } from '@/features/listings/listings';
import { getConversation } from '@/features/messages/messages';
import { ReportForm } from '@/features/moderation/forms';
import { reasons, toAbout } from '@/features/moderation/reports';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.report.title };

export default async function ReportPage({
  params,
  searchParams,
}: PageProps<'/bao-cao/[about]/[id]'>) {
  const { about: word, id } = await params;
  const about = toAbout(word);
  if (!about) notFound();
  if (!(await getUser())) redirect(signInPath(`/bao-cao/${word}/${id}`));
  // First, because an admin may have taken the listing down already.
  if ((await searchParams).xong === '1') {
    return (
      <div className="form-page page">
        <h1>{vi.report.sent}</h1>
        <p role="status">{vi.report.sentText}</p>
        <Link href="/" className="button">
          {vi.nav.browse}
        </Link>
      </div>
    );
  }
  const item = {
    listing: async () => (await getListing(id))?.title,
    conversation: async () => (await getConversation(id))?.conversation.itemName,
    hold: async () => (await getHolds()).find((hold) => hold.id === id)?.itemName,
  };
  const name = await item[about]();
  if (!name) notFound();
  return (
    <div className="form-page page">
      <h1>{vi.report.title}</h1>
      <p>{vi.report.about[about](name)}</p>
      <p>{vi.report.privacy[about]}</p>
      <ReportForm word={word} id={id} reasons={reasons[about]} />
    </div>
  );
}
