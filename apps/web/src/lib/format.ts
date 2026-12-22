const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const timeZone = 'Asia/Ho_Chi_Minh';
const date = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone,
});
const dateTime = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone,
});

export const formatDong = (amount: number) => money.format(amount);
export const formatDate = (value: Date) => date.format(value);
export const formatDateTime = (value: Date) => dateTime.format(value);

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
