import { formatDate, formatDong } from '@/lib/format';
import { vi } from '@/messages/vi';
import styles from './listings.module.css';
import { Timeline } from './timeline';
import type { Listing } from './types';

/** The timeline and every detail of an item, for its page and for the review. */
export function Facts({ listing }: { listing: Listing }) {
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
    <>
      <Timeline listing={listing} now={new Date()} full />
      <dl>
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** The first photo large and the others small, each opening in full. */
export function Gallery({ listing }: { listing: Listing }) {
  const [first, ...others] = listing.photos;
  if (!first) return null;
  const photo = (src: string, n: number) => (
    <a key={src} href={src} target="_blank">
      {/* eslint-disable-next-line @next/next/no-img-element -- the API already made it small */}
      <img src={src} alt={vi.files.photoOf(n, listing.title)} />
    </a>
  );
  return (
    <div className={styles.gallery}>
      {photo(first, 1)}
      {others.length > 0 && <div>{others.map((src, i) => photo(src, i + 2))}</div>}
    </div>
  );
}
