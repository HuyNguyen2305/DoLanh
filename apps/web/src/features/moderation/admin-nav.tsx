import Link from 'next/link';
import { vi } from '@/messages/vi';
import styles from './moderation.module.css';

/** Between the two admin pages. */
export function AdminNav({ here }: { here: '/quan-tri' | '/quan-tri/bao-cao' }) {
  return (
    <nav className={styles.nav} aria-label={vi.report.admin}>
      <Link href="/quan-tri" aria-current={here === '/quan-tri' ? 'page' : undefined}>
        {vi.review.title}
      </Link>
      <Link
        href="/quan-tri/bao-cao"
        aria-current={here === '/quan-tri/bao-cao' ? 'page' : undefined}
      >
        {vi.report.list}
      </Link>
    </nav>
  );
}
