import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { BlockForm } from '@/features/accounts/block-form';
import { getBlocks } from '@/features/accounts/blocks';
import { Chat } from '@/features/messages/chat';
import { KeepFresh } from '@/features/messages/live';
import { getConversation } from '@/features/messages/messages';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.chat.title };

export default async function ConversationPage({ params }: PageProps<'/tin-nhan/[id]'>) {
  const { id } = await params;
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath(`/tin-nhan/${id}`));
  const found = await getConversation(id);
  if (!found) notFound();
  const { conversation } = found;
  const blocked = (await getBlocks()).some((person) => person.id === conversation.otherId);
  return (
    <div className="form-page page">
      <nav className="breadcrumb" aria-label={vi.listing.path}>
        <Link href="/tin-nhan">{vi.chat.title}</Link>
      </nav>
      <h1>{conversation.otherName}</h1>
      <p>{vi.chat.about[conversation.role](conversation.itemName)}</p>
      <Chat found={found} stopped={blocked ? vi.block.done : undefined} />
      <KeepFresh />
      <div className="trouble">
        <Link href={`/bao-cao/tin-nhan/${id}`}>{vi.report.links.conversation}</Link>
        <BlockForm id={conversation.otherId} name={conversation.otherName} blocked={blocked} />
      </div>
    </div>
  );
}
