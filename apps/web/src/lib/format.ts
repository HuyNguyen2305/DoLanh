const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const timeZone = 'Asia/Ho_Chi_Minh';
const date = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone,
});
const dateTime = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone,
});
export const formatDong = (amount: number) => money.format(amount);
export const formatDate = (value: Date) => date.format(value);
export const formatDateTime = (value: string) => dateTime.format(new Date(value));

/** +84901234567 as people write it: 0901234567. */
export const localPhone = (phone: string) => phone.replace(/^\+84/, '0');

/** Full calendar months between two moments, as seen in Vietnam. Never negative. */
export function monthsBetween(from: Date, to: Date): number {
  const inVietnam = (d: Date) => new Date(d.getTime() + 7 * 60 * 60 * 1000); // No summer time there.
  const [a, b] = [inVietnam(from), inVietnam(to)];
  const months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  return Math.max(0, b.getUTCDate() < a.getUTCDate() ? months - 1 : months);
}

/** Today's date in Vietnam, such as 2026-03-14. */
export const todayInVietnam = (now = new Date()) =>
  new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** A date and time as written in Vietnam. An unknown time counts as noon. */
export const moment = (day: string, time = '12:00') => new Date(`${day}T${time}:00+07:00`);

/** The last second of a day in Vietnam. */
export const endOfDay = (day: string) => new Date(`${day}T23:59:59+07:00`);
