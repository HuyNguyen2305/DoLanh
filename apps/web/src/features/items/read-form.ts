import { categories } from '@/features/listings/types';
import type { Details } from './items';

/** Turns the form into item details. The API checks them, so this only reads. */
export function readForm(form: FormData): Details | undefined {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };
  const optional = (name: string) => text(name) || undefined;
  const coverage = (kind: 'warranty' | 'insurance') =>
    form.has(kind)
      ? {
          provider: text(`${kind}.provider`),
          number: optional(`${kind}.number`),
          startsOn: optional(`${kind}.startsOn`),
          endsOn: text(`${kind}.endsOn`),
          transferable: form.has(`${kind}.transferable`),
        }
      : undefined;

  const category = categories.find((c) => c === text('category'));
  if (!category) return undefined;
  return {
    category,
    name: text('name'),
    brand: optional('brand'),
    model: optional('model'),
    size: optional('size'),
    material: optional('material'),
    purchasedOn: text('purchasedOn'),
    // Some browsers add seconds.
    purchaseTime: optional('purchaseTime')?.slice(0, 5),
    pricePaid: readDong(text('pricePaid')),
    warranty: coverage('warranty'),
    insurance: coverage('insurance'),
  };
}

/** Reads "9.800.000 đ". Anything unclear, such as "9,5 triệu", becomes 0, which the API refuses. */
export function readDong(text: string): number {
  const amount = text.replace(/\s*(₫|đ|đồng|vnd)$/i, '');
  if (!/^\d{1,3}([., ]?\d{3})*$/.test(amount)) return 0;
  const value = Number(amount.replace(/\D/g, ''));
  return Number.isSafeInteger(value) ? value : 0;
}
