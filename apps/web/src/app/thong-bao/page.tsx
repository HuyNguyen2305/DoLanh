import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { MarkRead } from '@/features/notifications/mark-read';
import { getNotifications, notificationHref } from '@/features/notifications/notifications';
import styles from '@/features/notifications/notifications.module.css';
import { formatDateTime } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.news.title };

export default async function NotificationsPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/thong-bao'));
  const news = await getNotifications();
  return (
    <div className="form-page page">
      <h1>{vi.news.title}</h1>
      {news[0] ? <MarkRead upTo={news[0].id} /> : <p>{vi.news.empty}</p>}
      {news.length > 0 && (
        <ul className={styles.list}>
          {news.map(({ id, kind, itemName, createdAt, read }) => (
            <li key={id} className={read ? undefined : styles.unread}>
              <Link href={notificationHref(kind)}>
                {vi.news.kinds[kind](itemName)}
                <small>
                  {!read && <span className={styles.new}>{vi.news.unread} </span>}
                  {formatDateTime(createdAt)}
                </small>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
