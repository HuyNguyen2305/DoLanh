import Link from 'next/link';
import { formatDong } from '@/lib/format';
import { vi } from '@/messages/vi';
import styles from './listings.module.css';
import { Timeline } from './timeline';
import type { Listing } from './types';

/** The heart of one item's record on the home page, to show what every item here comes with. */
export function RecordPreview({ listing }: { listing: Listing }) {
  return (
    <aside className={styles.preview} aria-label={vi.listing.record}>
      <p className={styles.previewTitle}>
        <Link href={`/do/${listing.id}`}>{listing.title}</Link>
        <strong>{formatDong(listing.price)}</strong>
      </p>
      <Timeline listing={listing} now={new Date()} full />
    </aside>
  );
}
