import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getItems, timelineDates } from '@/features/items/items';
import styles from '@/features/items/items.module.css';
import { Timeline } from '@/features/listings/timeline';
import { formatDate, formatDong } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.items.title };

export default async function MyItemsPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/do-cua-toi'));
  const items = await getItems();
  return (
    <div className="form-page page">
      <h1>{vi.items.title}</h1>
      <p>{items.length > 0 ? vi.items.intro : vi.items.empty}</p>
      <Link href="/do-cua-toi/them" className="button">
        {vi.items.add}
      </Link>
      {items.length > 0 && (
        <ul className={styles.list}>
          {items.map((item) => {
            const dates = timelineDates(item);
            return (
              <li key={item.id}>
                <h2>
                  <Link href={`/do-cua-toi/${item.id}`}>{item.name}</Link>
                </h2>
                <p>
                  {vi.items.bought(formatDate(dates.purchasedAt), item.purchaseTime)},{' '}
                  {formatDong(item.pricePaid)}
                </p>
                <Timeline listing={dates} now={new Date()} />
              </li>
            );
          })}
        </ul>
      )}
      <p>{user.verified ? vi.sellSoon : <Link href="/xac-minh">{vi.verify.link}</Link>}</p>
    </div>
  );
}
