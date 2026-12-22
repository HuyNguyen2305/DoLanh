import { expect, test } from 'vitest';
import { actionsFor, reasons, toAbout, type Case } from '@/features/moderation/reports';

test('only words we know open a report form', () => {
  expect(toAbout('tin-nhan')).toBe('conversation');
  expect(toAbout('constructor')).toBeUndefined();
  expect(reasons.hold[0]).toBe('handover');
});

test('an admin is offered only what can work', () => {
  const offered = (hold?: Partial<Case['hold']>, status?: string) =>
    actionsFor({ hold, listing: status && { status } } as Case).join(' ');
  expect(offered()).toBe('dismiss');
  expect(offered(undefined, 'published')).toBe('dismiss take_down');
  expect(offered(undefined, 'sold')).toBe('dismiss');
  expect(offered({ status: 'accepted' }, 'published')).toBe('dismiss cancel_hold');
  expect(offered({ status: 'accepted', buyerConfirmed: true }, 'published')).toBe(
    'dismiss complete_hold cancel_hold',
  );
  expect(offered({ status: 'cancelled', buyerConfirmed: true }, 'published')).toBe(
    'dismiss take_down',
  );
});
