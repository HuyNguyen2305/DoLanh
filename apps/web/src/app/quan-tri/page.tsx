import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Facts, Gallery } from '@/features/listings/facts';
import { toListing } from '@/features/listings/listings';
import listingStyles from '@/features/listings/listings.module.css';
import { AdminNav } from '@/features/moderation/admin-nav';
import { ReviewForm } from '@/features/selling/review-form';
import { getWaitingListings } from '@/features/selling/selling';
import styles from '@/features/selling/selling.module.css';
import { formatDate, formatDong } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.review.title };

export default async function ReviewPage() {
  const user = await getUser();
  if (!user) redirect(signInPath('/quan-tri'));
  if (user.role !== 'admin') notFound();
  const waiting = (await getWaitingListings()).map(toListing);
  return (
    <div className="form-page page">
      <AdminNav here="/quan-tri" />
      <h1>{vi.review.title}</h1>
      <p>{waiting.length > 0 ? vi.review.intro : vi.review.none}</p>
      <ul className={styles.waiting}>
        {waiting.map((listing) => (
          <li key={listing.id}>
            <h2>{listing.title}</h2>
            <p>
              {formatDong(listing.price)}. {listing.ward}. {vi.listing.seller(listing.sellerName)}.{' '}
              {vi.listing.mustGoBy(formatDate(listing.mustGoBy))}.
            </p>
            <Gallery listing={listing} />
            <div className={listingStyles.record}>
              <Facts listing={listing} />
            </div>
            <ReviewForm id={listing.id} />
          </li>
        ))}
      </ul>
    </div>
  );
}
