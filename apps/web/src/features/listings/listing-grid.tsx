import Link from 'next/link';
import { formatDong } from '@/lib/format';
import { vi } from '@/messages/vi';
import styles from './listings.module.css';
import { Photo } from './photo';
import { SaveButton } from './save-button';
import { Timeline } from './timeline';
import type { Listing } from './types';

export function ListingGrid({ listings, savedIds }: { listings: Listing[]; savedIds: string[] }) {
  const now = new Date();
  return (
    <ul className={styles.grid}>
      {listings.map((listing) => (
        <li key={listing.id} className={styles.card}>
          <Photo category={listing.category} src={listing.photos[0]} />
          {listing.held && <span className={styles.held}>{vi.listing.held}</span>}
          <h2>
            <Link href={`/do/${listing.id}`}>{listing.title}</Link>
          </h2>
          <p className={styles.price}>{formatDong(listing.price)}</p>
          <p className={styles.meta}>{vi.listing.pricePaid(formatDong(listing.pricePaid))}</p>
          <Timeline listing={listing} now={now} />
          <p className={styles.meta}>{listing.ward}</p>
          <SaveButton listing={listing} saved={savedIds.includes(listing.id)} />
        </li>
      ))}
    </ul>
  );
}
