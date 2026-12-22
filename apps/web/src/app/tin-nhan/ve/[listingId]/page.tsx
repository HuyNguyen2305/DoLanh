import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getListing } from '@/features/listings/listings';
import { startConversation } from '@/features/messages/actions';
import { MessageForm } from '@/features/messages/message-form';
import { getConversations } from '@/features/messages/messages';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.chat.start };

/** Opens the buyer's conversation about a listing, or starts one. */
export default async function AskSellerPage({ params }: PageProps<'/tin-nhan/ve/[listingId]'>) {
  const { listingId } = await params;
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath(`/tin-nhan/ve/${listingId}`));
  const existing = (await getConversations()).find(
    (c) => c.listingId === listingId && c.role === 'buyer',
  );
  if (existing) redirect(`/tin-nhan/${existing.id}`);
  const listing = await getListing(listingId);
  if (!listing) notFound();
  return (
    <div className="form-page page">
      <nav className="breadcrumb" aria-label={vi.listing.path}>
        <Link href={`/do/${listingId}`}>{listing.title}</Link>
      </nav>
      <h1>{vi.chat.start}</h1>
      <p>{vi.listing.seller(listing.sellerName)}</p>
      <MessageForm send={startConversation.bind(null, listingId)} />
    </div>
  );
}
