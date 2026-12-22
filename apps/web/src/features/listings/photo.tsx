import { Armchair, BedDouble, LampDesk, Refrigerator, Sofa, WashingMachine } from 'lucide-react';
import styles from './listings.module.css';
import type { Category } from './types';

const icons = {
  sofa: Sofa,
  'ban-ghe': Armchair,
  giuong: BedDouble,
  'tu-lanh': Refrigerator,
  'may-giat': WashingMachine,
  den: LampDesk,
} satisfies Record<Category, unknown>;

/** Shown while an item has no photo. Photos arrive together with file uploads. */
export function Photo({ category, caption }: { category: Category; caption?: string }) {
  const Icon = icons[category];
  return (
    <div className={styles.photo}>
      <Icon aria-hidden strokeWidth={1.25} />
      {caption && <span>{caption}</span>}
    </div>
  );
}
