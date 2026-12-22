import { expect, test } from 'vitest';
import { isWaitingFor, type Hold } from '@/features/handovers/holds';
import { formatDateTime, localPhone } from '@/lib/format';

test('only what the user can act on counts as waiting', () => {
  const hold = (h: Partial<Hold>) => isWaitingFor({ iConfirmed: false, ...h } as Hold);
  expect(hold({ status: 'requested', role: 'seller' })).toBe(true);
  expect(hold({ status: 'requested', role: 'buyer' })).toBe(false);
  expect(hold({ status: 'accepted', role: 'buyer' })).toBe(true);
  expect(hold({ status: 'accepted', role: 'buyer', iConfirmed: true })).toBe(false);
  expect(hold({ status: 'expired', role: 'seller' })).toBe(false);
});

test('pickup times show as in Vietnam, phones as people write them', () => {
  expect(formatDateTime('2026-03-14T18:30:00Z')).toMatch(/01:30.*15\/03\/2026/);
  expect(localPhone('+84901234567')).toBe('0901234567');
});
