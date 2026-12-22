import Link from 'next/link';
import { ListingGrid } from '@/features/listings/listing-grid';
import { filtersHref, findListings, parseFilters } from '@/features/listings/listings';
import { SampleNotice } from '@/features/listings/sample-notice';
import { getSavedIds } from '@/features/listings/saved';
import { CategoryLinks, SearchForm } from '@/features/listings/search-form';
import { vi } from '@/messages/vi';

export default async function HomePage({ searchParams }: PageProps<'/'>) {
  const filters = parseFilters(await searchParams);
  const [listings, savedIds] = await Promise.all([findListings(filters), getSavedIds()]);

  return (
    <>
      <section className="band">
        <div className="wrap">
          <h1>{vi.home.title}</h1>
          <p>{vi.home.text}</p>
          <SearchForm filters={filters} />
        </div>
      </section>
      <div className="wrap">
        <CategoryLinks filters={filters} />
        <SampleNotice />
        <p role="status">
          {vi.search.count(listings.length)}
          {filtersHref(filters) !== '/' && (
            <>
              {' '}
              <Link href="/">{vi.search.clear}</Link>
            </>
          )}
        </p>
        {listings.length > 0 ? (
          <ListingGrid listings={listings} savedIds={savedIds} />
        ) : (
          <p>{vi.search.empty}</p>
        )}
      </div>
    </>
  );
}
