import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getConversations } from '@/features/messages/messages';
import styles from '@/features/messages/messages.module.css';
import { formatDateTime } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.chat.title };

export default async function ConversationsPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/tin-nhan'));
  const conversations = await getConversations();
  return (
    <div className="form-page page">
      <h1>{vi.chat.title}</h1>
      {conversations.length === 0 && <p>{vi.chat.empty}</p>}
      {conversations.length > 0 && (
        <ul className={styles.list}>
          {conversations.map((c) => (
            <li key={c.id} className={c.unread ? styles.unread : undefined}>
              <Link href={`/tin-nhan/${c.id}`}>
                <strong>{c.otherName}</strong>
                <small>{c.itemName}</small>
                <p>
                  {c.unread && `${vi.news.unread} `}
                  {c.lastMessage}
                </p>
                <small>{formatDateTime(c.lastAt)}</small>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
