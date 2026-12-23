import { randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { signInPath } from '../../src/lib/next-path';
import { vi } from '../../src/messages/vi';
import { apiLog } from '../../playwright.config';

/** A new number each time, because codes are limited per phone. The fake identity check refuses 0000. */
export function newPhone(lastFour = randomInt(1, 10_000)): string {
  const digits = (n: number, length: number) => n.toString().padStart(length, '0');
  return `09${digits(randomInt(10_000), 4)}${digits(lastFour, 4)}`;
}

/** The fake sender writes codes to the API's log. */
export async function codeFor(phone: string): Promise<string> {
  const international = `+84${phone.slice(1)}`;
  let code: string | undefined;
  await expect(async () => {
    const log = await readFile(apiLog, 'utf8');
    const lines = log.split('\n').filter((line) => line.includes(international));
    code = lines.at(-1)?.match(/code=(\d{6})/)?.[1];
    expect(code).toBeDefined();
  }).toPass({ timeout: 5000 });
  return code!;
}

/** Signs in a new user, by default ending on their account page. */
export async function signIn(
  page: Page,
  phone: string,
  name: string,
  from = signInPath('/tai-khoan'),
) {
  // Codes are limited per visitor too, so each person gets an own address.
  await page.setExtraHTTPHeaders({
    'X-Forwarded-For': `198.18.${randomInt(256)}.${randomInt(256)}`,
  });
  await page.goto(from);
  await page.getByLabel(vi.signIn.phone, { exact: true }).fill(phone);
  await page.getByRole('button', { name: vi.signIn.sendCode }).click();
  await page.getByLabel(vi.signIn.code).fill(await codeFor(phone));
  await page.getByRole('button', { name: vi.signIn.submit, exact: true }).click();
  await page.getByLabel(vi.signIn.name).fill(name);
  await page.getByRole('button', { name: vi.signIn.saveName }).click();
  await expect(page.getByRole('link', { name })).toBeVisible();
}

/** The smallest picture there is. */
export const png = {
  name: 'anh.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
  ),
};

/** Signs in a verified seller and records a lamp with a photo. Ends on the item's page. */
export async function sellerWithItem(page: Page, name: string) {
  const { fields } = vi.items;
  await signIn(page, newPhone(), 'Cô Hạnh');
  await page.goto('/xac-minh');
  await page.getByRole('button', { name: vi.verify.start }).click();
  await expect(page.getByText(vi.verify.done)).toBeVisible();
  await page.goto('/do-cua-toi/them');
  await page.getByRole('radio', { name: vi.categories.den }).check();
  await page.getByLabel(fields.name).fill(name);
  await page.getByLabel(fields.purchasedOn).fill('2026-01-01');
  await page.getByLabel(fields.pricePaid).fill('4.000.000');
  await page.getByRole('button', { name: vi.items.save }).click();
  await expect(page.getByText(vi.sell.needsPhoto)).toBeVisible();
  await page.getByLabel(vi.files.addPhotos).setInputFiles(png);
  await page.getByRole('link', { name: vi.sell.start }).click();
}
