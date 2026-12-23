import { vi } from '@/messages/vi';
import { ListingGrid } from './listing-grid';
import styles from './listings.module.css';
import { findSimilar } from './listings';
import type { Listing } from './types';

/** Other items for someone looking at this one. Without any, or when the search fails, nothing. */
export async function Similar({ listing, savedIds }: { listing: Listing; savedIds: string[] }) {
  const listings = await findSimilar(listing).catch((error: unknown) => {
    console.error('Finding similar items failed', error);
    return [];
  });
  if (listings.length === 0) return null;
  return (
    <section className={styles.similar} aria-labelledby="similar">
      <h2 id="similar">{vi.listing.similar}</h2>
      <ListingGrid listings={listings} savedIds={savedIds} />
    </section>
  );
}
