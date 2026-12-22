import { Check } from 'lucide-react';
import Link from 'next/link';
import { vi } from '@/messages/vi';
import { FilterMenu } from './filter-menu';
import { filtersHref, priceLimits, sorts, type Filters } from './listings';
import styles from './listings.module.css';
import { Pending } from './pending';
import { categories } from './types';

/** Every choice is a link to its own address, so results can be shared. */
export function FilterBar({ filters: current, count }: { filters: Filters; count: number }) {
  const filters = { ...current, page: 1 }; // A new choice starts at the first page.
  return (
    <div className={styles.filters}>
      <FilterMenu
        label={vi.search.price}
        active={!!filters.maxPrice}
        options={[undefined, ...priceLimits].map((maxPrice) => ({
          label: maxPrice ? vi.search.upTo(maxPrice / 1_000_000) : vi.search.anyPrice,
          href: filtersHref({ ...filters, maxPrice }),
          selected: filters.maxPrice === maxPrice,
        }))}
      />
      <FilterMenu
        label={vi.search.sort}
        active={filters.sort !== 'moi'}
        options={sorts.map((sort) => ({
          label: vi.search.sorts[sort],
          href: filtersHref({ ...filters, sort }),
          selected: filters.sort === sort,
        }))}
      />
      <Link
        href={filtersHref({ ...filters, warranty: !filters.warranty })}
        scroll={false}
        className={styles.control}
        data-active={filters.warranty}
        aria-current={filters.warranty ? 'true' : undefined}
      >
        {filters.warranty && <Check aria-hidden size={18} />}
        {vi.search.warranty}
        <Pending />
      </Link>
      <p>
        <span role="status">{vi.search.count(count)}</span>
        {filtersHref(current) !== '/' && (
          <>
            {' '}
            <Link href="/" scroll={false}>
              {vi.search.clear}
              <Pending />
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

export function CategoryLinks({ filters: current }: { filters: Filters }) {
  const filters = { ...current, page: 1 };
  return (
    <nav aria-label={vi.search.categories} className={styles.categories}>
      {[undefined, ...categories].map((category) => (
        <Link
          key={category ?? 'all'}
          href={filtersHref({ ...filters, category })}
          aria-current={filters.category === category ? 'true' : undefined}
          scroll={false}
        >
          {category ? vi.categories[category] : vi.search.all}
          <Pending />
        </Link>
      ))}
    </nav>
  );
}
