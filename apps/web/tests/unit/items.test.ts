import { expect, test } from 'vitest';
import { timelineDates } from '@/features/items/items';
import { readDong, readForm } from '@/features/items/read-form';
import { todayInVietnam } from '@/lib/format';

test.each([
  ['9800000', 9_800_000],
  ['9.800.000', 9_800_000],
  ['9,800,000 đ', 9_800_000],
  ['9 800 000 VND', 9_800_000],
  ['450.000₫', 450_000],
  ['9,5', 0],
  ['9.5 triệu', 0],
  ['1.23.456', 0],
  ['-500000', 0],
  ['', 0],
  ['9'.repeat(30), 0],
])('price "%s" is %d', (text, amount) => {
  expect(readDong(text)).toBe(amount);
});

test('the form becomes item details, without what was left empty or unticked', () => {
  const form = new FormData();
  for (const [name, value] of Object.entries({
    category: 'tu-lanh',
    name: ' Tủ lạnh ',
    brand: '',
    purchasedOn: '2026-03-14',
    purchaseTime: '14:30:00',
    pricePaid: '7.490.000',
    warranty: 'on',
    'warranty.provider': 'Bắc Cực',
    'warranty.endsOn': '2028-03-14',
    'insurance.provider': 'left behind',
  })) {
    form.set(name, value);
  }
  expect(readForm(form)).toEqual({
    category: 'tu-lanh',
    name: 'Tủ lạnh',
    purchasedOn: '2026-03-14',
    purchaseTime: '14:30',
    pricePaid: 7_490_000,
    warranty: { provider: 'Bắc Cực', endsOn: '2028-03-14', transferable: false },
  });
  form.set('category', 'xe');
  expect(readForm(form)).toBeUndefined();
});

test('dates follow Vietnam', () => {
  expect(todayInVietnam(new Date('2026-03-14T18:00:00Z'))).toBe('2026-03-15');
  const dates = timelineDates({
    category: 'den',
    name: 'Đèn',
    purchasedOn: '2026-03-14',
    purchaseTime: '06:00',
    pricePaid: 1000,
    warranty: { provider: 'A', endsOn: '2027-03-14', transferable: false },
  });
  expect(dates.purchasedAt.toISOString()).toBe('2026-03-13T23:00:00.000Z');
  expect(dates.warranty?.endsAt.toISOString()).toBe('2027-03-14T16:59:59.000Z');
});
