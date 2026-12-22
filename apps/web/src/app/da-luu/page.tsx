import type { Metadata } from 'next';
import Link from 'next/link';
import { ListingGrid } from '@/features/listings/listing-grid';
import { getListings } from '@/features/listings/listings';
import { SampleNotice } from '@/features/listings/sample-notice';
import { getSavedIds } from '@/features/listings/saved';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.saved.title };

export default async function SavedPage() {
  const savedIds = await getSavedIds();
  const listings = await getListings(savedIds);
  return (
    <div className="wrap page">
      <h1>{vi.saved.title}</h1>
      {listings.length > 0 ? (
        <>
          <p>{vi.saved.where}</p>
          <SampleNotice />
          <ListingGrid listings={listings} savedIds={savedIds} />
        </>
      ) : (
        <>
          <p>{vi.saved.empty}</p>
          <Link href="/" className="button">
            {vi.nav.browse}
          </Link>
        </>
      )}
    </div>
  );
}
