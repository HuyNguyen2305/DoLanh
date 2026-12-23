import { RoomScene } from '@/components/room-scene';
import { CategoryLinks, FilterBar } from '@/features/listings/filter-bar';
import { ListingGrid } from '@/features/listings/listing-grid';
import { filtersHref, findListings, parseFilters } from '@/features/listings/listings';
import { Pages } from '@/features/listings/pages';
import { RecordPreview } from '@/features/listings/record-preview';
import { getSavedIds } from '@/features/listings/saved';
import { vi } from '@/messages/vi';

export default async function HomePage({ searchParams }: PageProps<'/'>) {
  const filters = parseFilters(await searchParams);
  const [{ listings, total, pages }, savedIds] = await Promise.all([
    findListings(filters),
    getSavedIds(),
  ]);
  // Someone who is searching wants the results, not the introduction.
  const searching = filtersHref(filters) !== '/';
  const ResultsHeading = searching ? 'h1' : 'h2';

  return (
    <>
      {!searching && (
        <section className="intro">
          <div className="wrap">
            <div>
              <h1>{vi.home.title}</h1>
              <p>{vi.home.text}</p>
              <a href="#mon-do" className="button">
                {vi.home.browse}
              </a>
              <a href="#cach-hoat-dong" className="intro-link">
                {vi.how.title}
              </a>
            </div>
            <div className="intro-scene">
              {listings[0] && <RecordPreview listing={listings[0]} />}
              <RoomScene />
            </div>
          </div>
        </section>
      )}

      <section className="wrap results" id="mon-do">
        <ResultsHeading>{searching ? vi.search.results(filters.q) : vi.home.newest}</ResultsHeading>
        <CategoryLinks filters={filters} />
        <FilterBar filters={filters} count={total} />
        {listings.length > 0 ? (
          <>
            <ListingGrid listings={listings} savedIds={savedIds} />
            <Pages filters={filters} pages={pages} />
          </>
        ) : (
          <p>{searching ? vi.search.empty : vi.home.none}</p>
        )}
      </section>

      {!searching && (
        <section className="wrap how" id="cach-hoat-dong">
          <h2>{vi.how.title}</h2>
          <ol>
            {vi.how.steps.map(({ title, text }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
