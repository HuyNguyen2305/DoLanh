import { Search } from 'lucide-react';
import Form from 'next/form';
import Link from 'next/link';
import { formatDong } from '@/lib/format';
import { vi } from '@/messages/vi';
import { filtersHref, priceLimits, sorts, type Filters } from './listings';
import styles from './listings.module.css';
import { categories } from './types';

/** A plain address-based form, so results can be shared and it works without scripts. */
export function SearchForm({ filters }: { filters: Filters }) {
  return (
    // The key resets the fields when the address changes, for example after "clear filters".
    <Form action="/" className={styles.search} key={filtersHref(filters)} role="search">
      <div className={styles.searchBox}>
        <label htmlFor="q">{vi.search.label}</label>
        <input id="q" name="q" type="search" maxLength={100} defaultValue={filters.q} />
        <button>
          <Search aria-hidden size={20} />
          {vi.search.submit}
        </button>
      </div>
      <div className={styles.options}>
        <div>
          <label htmlFor="gia">{vi.search.price}</label>
          <select id="gia" name="gia" defaultValue={filters.maxPrice ?? ''}>
            <option value="">{vi.search.anyPrice}</option>
            {priceLimits.map((limit) => (
              <option key={limit} value={limit}>
                {vi.search.upTo(formatDong(limit))}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sap-xep">{vi.search.sort}</label>
          <select id="sap-xep" name="sap-xep" defaultValue={filters.sort}>
            {sorts.map((sort) => (
              <option key={sort} value={sort}>
                {vi.search.sorts[sort]}
              </option>
            ))}
          </select>
        </div>
        <label className={styles.check}>
          <input type="checkbox" name="bao-hanh" value="1" defaultChecked={filters.warranty} />
          {vi.search.warranty}
        </label>
      </div>
      {filters.category && <input type="hidden" name="loai" value={filters.category} />}
    </Form>
  );
}

export function CategoryLinks({ filters }: { filters: Filters }) {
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
        </Link>
      ))}
    </nav>
  );
}
