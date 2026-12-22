import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { DeleteForm } from '@/features/items/delete-form';
import { PaperSection, PhotoSection } from '@/features/items/file-sections';
import { ItemForm } from '@/features/items/item-form';
import { ItemRecord } from '@/features/items/item-record';
import { getItem } from '@/features/items/items';
import { getOwnListings, statusOf, type OwnListing } from '@/features/selling/selling';
import styles from '@/features/selling/selling.module.css';
import { WithdrawForm } from '@/features/selling/withdraw-form';
import { endOfDay, formatDate, formatDong, todayInVietnam } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.items.edit };

export default async function MyItemPage({ params }: PageProps<'/do-cua-toi/[id]'>) {
  const { id } = await params;
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath(`/do-cua-toi/${id}`));
  const [item, listings] = await Promise.all([getItem(id), getOwnListings()]);
  if (!item) notFound();
  const listing = listings.get(id);
  const hasPhoto = item.files.some((file) => file.kind === 'photo');
  return (
    <div className="form-page page">
      <nav className="breadcrumb" aria-label={vi.listing.path}>
        <Link href="/do-cua-toi">{vi.items.title}</Link>
      </nav>
      <h1>{item.name}</h1>
      {item.listed && listing ? (
        <ListedPanel listing={listing} />
      ) : (
        <>
          {item.files.length === 0 && !item.handedOver && <p>{vi.files.next}</p>}
          <section className={styles.panel}>
            <h2>{vi.sell.title}</h2>
            {listing?.status === 'rejected' && (
              <p className="status-down">{vi.sell.rejected(listing.reviewNote ?? '')}</p>
            )}
            <p>{hasPhoto ? vi.sell.ready : vi.sell.needsPhoto}</p>
            {hasPhoto && (
              <Link href={`/do-cua-toi/${id}/ban`} className="button">
                {vi.sell.start}
              </Link>
            )}
          </section>
          <PhotoSection item={item} />
          <PaperSection item={item} />
          {item.handedOver ? (
            <ItemRecord item={item} />
          ) : (
            <>
              <ItemForm item={item} today={todayInVietnam()} />
              <DeleteForm id={item.id} />
            </>
          )}
        </>
      )}
    </div>
  );
}

function ListedPanel({ listing }: { listing: OwnListing }) {
  const status = statusOf(listing);
  return (
    <section className={styles.panel}>
      <h2>{listing.held ? vi.listing.held : vi.sell.status[status]}</h2>
      <p>
        {formatDong(listing.price)}, {listing.ward}.{' '}
        {vi.listing.mustGoBy(formatDate(endOfDay(listing.mustGoBy)))}.
      </p>
      <p>{listing.held ? vi.sell.heldFirst : vi.sell.explain[status]}</p>
      {(status === 'published' || listing.held) && (
        <p>
          <Link href="/dat-giu">{vi.hold.title}</Link>
        </p>
      )}
      <div>
        {status === 'published' && (
          <Link href={`/do/${listing.id}`} className="button">
            {vi.sell.view}
          </Link>
        )}
        {!listing.held && <WithdrawForm id={listing.id} />}
      </div>
    </section>
  );
}
