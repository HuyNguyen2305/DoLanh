import itemStyles from './items.module.css';
import styles from '@/features/listings/listings.module.css';
import { Timeline } from '@/features/listings/timeline';
import { endOfDay, formatDate, formatDong, moment } from '@/lib/format';
import { vi } from '@/messages/vi';
import { timelineDates, type Item } from './items';

/** The record of an item that came from its previous owner. It is read only, so buyers can trust it. */
export function ItemRecord({ item }: { item: Item }) {
  const { fields } = vi.items;
  const dates = timelineDates(item);
  const cover = (c: Item['warranty']) =>
    c
      ? [
          `${c.provider}, ${formatDate(moment(c.startsOn ?? item.purchasedOn))} - ${formatDate(endOfDay(c.endsOn))}`,
          c.number && `${fields.number}: ${c.number}`,
          c.transferable && vi.items.passesOn,
        ]
          .filter(Boolean)
          .join('\n')
      : vi.facts.none;
  const facts = [
    [vi.items.category, vi.categories[item.category]],
    [fields.brand, item.brand],
    [fields.model, item.model],
    [fields.size, item.size],
    [fields.material, item.material],
    [vi.facts.pricePaid, formatDong(item.pricePaid)],
    [vi.items.warranty, cover(item.warranty)],
    [vi.items.insurance, cover(item.insurance)],
  ].filter(([, value]) => value);
  return (
    <div className={itemStyles.files}>
      <section className={styles.record}>
        <h2>{vi.listing.record}</h2>
        <p>{vi.items.locked}</p>
        <Timeline
          listing={{
            ...dates,
            bought: vi.items.bought(formatDate(dates.purchasedAt), item.purchaseTime),
          }}
          now={new Date()}
          full
        />
        <dl>
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
