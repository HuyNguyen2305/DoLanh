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
