import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { sendMessage } from '@/features/messages/actions';
import { Live } from '@/features/messages/live';
import { MessageForm } from '@/features/messages/message-form';
import { getConversation } from '@/features/messages/messages';
import styles from '@/features/messages/messages.module.css';
import { formatDateTime } from '@/lib/format';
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
  const { conversation, messages } = found;
  const last = messages.at(-1);
  return (
    <div className="form-page page">
      <nav className="breadcrumb" aria-label={vi.listing.path}>
        <Link href="/tin-nhan">{vi.chat.title}</Link>
      </nav>
      <h1>{conversation.otherName}</h1>
      <p>{vi.chat.about[conversation.role](conversation.itemName)}</p>
      <ol className={styles.chat} aria-live="polite">
        {messages.map(({ id, mine, body, sentAt }) => (
          <li key={id} className={mine ? styles.mine : undefined}>
            <p>{body}</p>
            <small>
              {mine ? vi.chat.you : conversation.otherName}, {formatDateTime(sentAt)}
            </small>
          </li>
        ))}
      </ol>
      {conversation.listingId ? (
        <MessageForm send={sendMessage.bind(null, id)} />
      ) : (
        <p>{vi.chat.closed}</p>
      )}
      {last && <Live id={id} last={last.id} />}
    </div>
  );
}
