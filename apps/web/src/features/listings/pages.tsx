import Link from 'next/link';
import { vi } from '@/messages/vi';
import { filtersHref, type Filters } from './listings';
import styles from './listings.module.css';

export function Pages({ filters, pages }: { filters: Filters; pages: number }) {
  if (pages < 2) return null;
  const { page } = filters;
  return (
    <nav aria-label={vi.search.pages} className={styles.pages}>
      {page > 1 && (
        <Link href={filtersHref({ ...filters, page: page - 1 })}>{vi.search.previous}</Link>
      )}
      <span>{vi.search.pageOf(page, pages)}</span>
      {page < pages && (
        <Link href={filtersHref({ ...filters, page: page + 1 })}>{vi.search.next}</Link>
      )}
    </nav>
  );
}
