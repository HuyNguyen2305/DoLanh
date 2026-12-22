import { vi } from '@/messages/vi';
import styles from './listings.module.css';

/** Remove together with sample.ts. */
export function SampleNotice() {
  return <p className={styles.sample}>{vi.listing.sample}</p>;
}
