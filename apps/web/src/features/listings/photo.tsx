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

/** The photo, or an icon of the category without one. */
export function Photo({
  category,
  src,
  caption,
}: {
  category: Category;
  src?: string;
  caption?: string;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- the API already made it small
    return <img src={src} alt="" className={styles.photo} loading="lazy" />;
  }
  const Icon = icons[category];
  return (
    <div className={styles.photo}>
      <Icon aria-hidden strokeWidth={1.25} />
      {caption && <span>{caption}</span>}
    </div>
  );
}
