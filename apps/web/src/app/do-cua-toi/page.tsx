import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { fileHref } from '@/features/items/file-rules';
import { getItems, timelineDates } from '@/features/items/items';
import styles from '@/features/items/items.module.css';
import { Photo } from '@/features/listings/photo';
import { Timeline } from '@/features/listings/timeline';
import { getOwnListings, statusOf } from '@/features/selling/selling';
import { formatDate, formatDong } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.items.title };

export default async function MyItemsPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/do-cua-toi'));
  const [items, listings] = await Promise.all([getItems(), getOwnListings()]);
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
            const listing = listings.get(item.id);
            const photo = item.files.find((file) => file.kind === 'photo');
            return (
              <li key={item.id}>
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- private, so it must not pass through the shared image cache
                  <img src={fileHref(item.id, photo.id)} alt="" />
                ) : (
                  <Photo category={item.category} />
                )}
                <div>
                  <h2>
                    <Link href={`/do-cua-toi/${item.id}`}>{item.name}</Link>
                  </h2>
                  <p>
                    {vi.items.bought(formatDate(dates.purchasedAt), item.purchaseTime)},{' '}
                    {formatDong(item.pricePaid)}
                  </p>
                  <Timeline listing={dates} now={new Date()} />
                  {listing && !['withdrawn', 'sold'].includes(listing.status) && (
                    <p className={styles.status}>
                      {listing.held ? vi.listing.held : vi.sell.status[statusOf(listing)]}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p>{user.verified ? vi.items.sellHint : <Link href="/xac-minh">{vi.verify.link}</Link>}</p>
    </div>
  );
}
