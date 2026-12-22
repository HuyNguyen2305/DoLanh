import Link from 'next/link';
import { formatDong } from '@/lib/format';
import { vi } from '@/messages/vi';
import styles from './listings.module.css';
import { Timeline } from './timeline';
import type { Listing } from './types';

/** One item's record on the home page, to show what every item here comes with. */
export function RecordPreview({ listing }: { listing: Listing }) {
  return (
    <aside className={styles.preview} aria-label={vi.listing.record}>
      <p className={styles.previewTitle}>
        <Link href={`/do/${listing.id}`}>{listing.title}</Link>
        <strong>{formatDong(listing.price)}</strong>
      </p>
      <Timeline listing={listing} now={new Date()} full />
      <dl>
        <div>
          <dt>{vi.facts.pricePaid}</dt>
          <dd>{formatDong(listing.pricePaid)}</dd>
        </div>
        <div>
          <dt>{vi.facts.papers}</dt>
          <dd>{listing.papers.join(', ') || vi.facts.none}</dd>
        </div>
        {listing.flaws && (
          <div>
            <dt>{vi.facts.flaws}</dt>
            <dd>{listing.flaws}</dd>
          </div>
        )}
      </dl>
    </aside>
  );
}
