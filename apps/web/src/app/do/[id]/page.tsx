import { MapPin, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { RequestForm, StepForm } from '@/features/handovers/forms';
import { getHolds, isOpen } from '@/features/handovers/holds';
import { Facts, Gallery } from '@/features/listings/facts';
import styles from '@/features/listings/listings.module.css';
import { categoryHref, getListing } from '@/features/listings/listings';
import { Photo } from '@/features/listings/photo';
import { SaveButton } from '@/features/listings/save-button';
import { getSavedIds } from '@/features/listings/saved';
import { ShareButton } from '@/features/listings/share-button';
import { Similar } from '@/features/listings/similar';
import { ChatBubble, ChatWindow } from '@/features/messages/chat-window';
import { formatDate, formatDateTime, formatDong, todayInVietnam } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getViewer } from '@/lib/session';
import { vi } from '@/messages/vi';

export async function generateMetadata({ params }: PageProps<'/do/[id]'>): Promise<Metadata> {
  const listing = await getListing((await params).id);
  if (!listing) return {};
  const description = `${formatDong(listing.price)}. ${listing.condition}. ${listing.ward}, ${listing.city}.`;
  return {
    title: listing.title,
    description,
    openGraph: {
      title: listing.title,
      description,
      locale: 'vi_VN',
      siteName: vi.name,
      images: listing.photos.slice(0, 1),
    },
  };
}

export default async function ListingPage({ params, searchParams }: PageProps<'/do/[id]'>) {
  const listing = await getListing((await params).id);
  if (!listing) notFound();

  const { giu, nhan } = await searchParams;
  const [wantsToReserve, chatting] = [giu === '1', nhan === '1'];
  // Opening one of the two leaves the other as it is.
  const here = (reserve: boolean, chat: boolean) => {
    const open = [reserve && 'giu=1', chat && 'nhan=1'].filter(Boolean).join('&');
    return `/do/${listing.id}${open && `?${open}`}`;
  };
  const viewer = await getViewer();
  const down = viewer === undefined && (wantsToReserve || chatting);
  if ((wantsToReserve || chatting) && !down && !viewer?.displayName) {
    redirect(signInPath(here(wantsToReserve, chatting)));
  }
  // The item must show even when this fails.
  const holds = viewer ? await getHolds().catch(() => []) : [];
  const mine = holds.find((h) => h.listingId === listing.id && h.role === 'buyer' && isOpen(h));
  const reserving = wantsToReserve && !mine;

  const savedIds = await getSavedIds();
  const saved = savedIds.includes(listing.id);
  return (
    <div className="wrap">
      <nav aria-label={vi.listing.path} className="breadcrumb">
        <Link href="/">{vi.listing.backToList}</Link>
        <Link href={categoryHref(listing.category)}>{vi.categories[listing.category]}</Link>
      </nav>
      <article className={styles.detail}>
        {listing.photos.length > 0 ? (
          <Gallery listing={listing} />
        ) : (
          <Photo category={listing.category} caption={vi.listing.noPhoto} />
        )}
        <div>
          <h1>{listing.title}</h1>
          <p className={styles.detailPrice}>{formatDong(listing.price)}</p>
          <p className={styles.line}>
            <MapPin aria-hidden size={20} />
            {listing.ward}, {listing.city}
          </p>
          <p className={styles.meta}>{vi.listing.addressLater}</p>
          <p className={styles.deadline}>{vi.listing.mustGoBy(formatDate(listing.mustGoBy))}</p>
          {mine ? (
            <div className={styles.notice}>
              <p>{mine.status === 'accepted' ? vi.hold.mine : vi.hold.waiting}</p>
              <p>{vi.hold.pickup(formatDateTime(mine.pickupAt))}</p>
              <Link href="/dat-giu">{vi.hold.details}</Link>
              {!mine.otherConfirmed && (
                <StepForm
                  id={mine.id}
                  step="cancel"
                  label={mine.status === 'accepted' ? vi.hold.cancel : vi.hold.takeBack}
                  warning={mine.status === 'accepted' ? vi.hold.cancelWarning : undefined}
                />
              )}
            </div>
          ) : listing.held || down ? (
            <p role={down ? 'alert' : undefined} className={styles.notice}>
              {listing.held ? vi.listing.heldNote : vi.systemDown}
            </p>
          ) : (
            reserving && (
              <RequestForm
                listingId={listing.id}
                firstDay={todayInVietnam()}
                lastDay={todayInVietnam(listing.mustGoBy)}
                backHref={here(false, chatting)}
              />
            )
          )}
          {!mine && !listing.held && !down && !reserving && (
            <Link href={here(true, chatting)} className="button" prefetch={false}>
              {vi.listing.reserve}
            </Link>
          )}
          <div className={styles.actions}>
            <SaveButton listing={listing} saved={saved} label />
            <ShareButton title={listing.title} />
          </div>
          <p className={styles.line}>
            {vi.listing.seller(listing.sellerName)}
            <span className={styles.verified}>
              <ShieldCheck aria-hidden size={20} />
              {vi.verify.badge}
            </span>
          </p>
          <div className="trouble">
            <Link href={`/bao-cao/tin/${listing.id}`} prefetch={false}>
              {vi.report.links.listing}
            </Link>
          </div>
        </div>
        <section className={styles.record}>
          <h2>{vi.listing.record}</h2>
          <Facts listing={listing} />
        </section>
      </article>
      {/* The item itself never waits for the others. */}
      <Suspense>
        <Similar listing={listing} savedIds={savedIds} />
      </Suspense>
      {chatting && viewer ? (
        <ChatWindow
          listingId={listing.id}
          sellerName={listing.sellerName}
          closeHref={here(wantsToReserve, false)}
        />
      ) : (
        <ChatBubble href={here(wantsToReserve, true)} />
      )}
    </div>
  );
}
