import { MapPin, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import styles from '@/features/listings/listings.module.css';
import { categoryHref, getListing } from '@/features/listings/listings';
import { Photo } from '@/features/listings/photo';
import { SaveButton } from '@/features/listings/save-button';
import { getSavedIds } from '@/features/listings/saved';
import { ShareButton } from '@/features/listings/share-button';
import { Timeline } from '@/features/listings/timeline';
import { formatDate, formatDong } from '@/lib/format';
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
    openGraph: { title: listing.title, description, locale: 'vi_VN', siteName: vi.name },
  };
}

export default async function ListingPage({ params, searchParams }: PageProps<'/do/[id]'>) {
  const listing = await getListing((await params).id);
  if (!listing) notFound();

  const reserving = (await searchParams).giu === '1';
  const reservePath = `/do/${listing.id}?giu=1`;
  let reserveMessage: string | undefined;
  if (reserving) {
    const viewer = await getViewer();
    if (viewer === null) redirect(signInPath(reservePath));
    reserveMessage = viewer ? vi.listing.reserveSample : vi.systemDown;
  }

  const saved = (await getSavedIds()).includes(listing.id);
  const { insurance } = listing;
  const facts = [
    [vi.facts.condition, listing.condition],
    [vi.facts.brand, listing.brand],
    [vi.facts.size, listing.size],
    [vi.facts.material, listing.material],
    [vi.facts.pricePaid, formatDong(listing.pricePaid)],
    [
      vi.facts.insurance,
      insurance && insurance.endsAt > new Date()
        ? vi.listing.coverage(insurance.provider, formatDate(insurance.endsAt))
        : vi.facts.none,
    ],
    [vi.facts.papers, listing.papers.join(', ') || vi.facts.none],
    [vi.facts.flaws, listing.flaws ?? vi.facts.noFlaws],
  ].filter(([, value]) => value);

  return (
    <div className="wrap">
      <nav aria-label={vi.listing.path} className="breadcrumb">
        <Link href="/">{vi.listing.backToList}</Link>
        <Link href={categoryHref(listing.category)}>{vi.categories[listing.category]}</Link>
      </nav>
      <article className={styles.detail}>
        <Photo category={listing.category} caption={vi.listing.noPhoto} />
        <div>
          <h1>{listing.title}</h1>
          <p className={styles.detailPrice}>{formatDong(listing.price)}</p>
          <p className={styles.line}>
            <MapPin aria-hidden size={20} />
            {listing.ward}, {listing.city}
          </p>
          <p className={styles.meta}>{vi.listing.addressLater}</p>
          {listing.mustGoBy && (
            <p className={styles.deadline}>{vi.listing.mustGoBy(formatDate(listing.mustGoBy))}</p>
          )}
          {reserveMessage ? (
            <p role="alert" className={styles.notice}>
              {reserveMessage}
            </p>
          ) : (
            <Link href={reservePath} className="button" prefetch={false}>
              {vi.listing.reserve}
            </Link>
          )}
          <div className={styles.actions}>
            <SaveButton listing={listing} saved={saved} label />
            <ShareButton title={listing.title} />
          </div>
          <p className={styles.line}>
            {vi.listing.seller(listing.seller.name)}
            {listing.seller.verified && (
              <span className={styles.verified}>
                <ShieldCheck aria-hidden size={20} />
                {vi.verify.badge}
              </span>
            )}
          </p>
        </div>
        <section className={styles.record}>
          <h2>{vi.listing.record}</h2>
          <Timeline listing={listing} now={new Date()} full />
          <dl>
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>
    </div>
  );
}
