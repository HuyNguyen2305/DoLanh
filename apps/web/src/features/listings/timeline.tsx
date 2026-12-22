import { formatDate, formatDateTime, monthsBetween } from '@/lib/format';
import { vi } from '@/messages/vi';
import styles from './listings.module.css';
import type { Listing } from './types';

type Dates = Pick<Listing, 'purchasedAt' | 'warranty'>;

export function warrantyText(listing: Dates, now: Date): string {
  if (!listing.warranty) return vi.listing.noWarranty;
  if (listing.warranty.endsAt <= now) return vi.listing.warrantyOver;
  return vi.listing.warrantyLeft(monthsBetween(now, listing.warranty.endsAt));
}

/** From the day it was bought, through today, to the end of the warranty. */
export function Timeline({ listing, now, full }: { listing: Dates; now: Date; full?: boolean }) {
  const { purchasedAt, warranty } = listing;
  const covered = !!warranty && warranty.endsAt > now;
  const start = purchasedAt.getTime();
  const used = covered
    ? ((now.getTime() - start) / (warranty.endsAt.getTime() - start)) * 100
    : 100;

  return (
    <div className={full ? styles.timelineFull : styles.timeline}>
      <div className={styles.track} data-covered={covered} aria-hidden>
        <span style={{ width: `${used}%` }} />
      </div>
      <div className={styles.trackLabels}>
        <span>
          {vi.listing.used(monthsBetween(purchasedAt, now))}
          {full && <small>{vi.listing.boughtAt(formatDateTime(purchasedAt))}</small>}
        </span>
        <span>
          {warrantyText(listing, now)}
          {full && warranty && (
            <small>{vi.listing.coverage(warranty.provider, formatDate(warranty.endsAt))}</small>
          )}
        </span>
      </div>
    </div>
  );
}
