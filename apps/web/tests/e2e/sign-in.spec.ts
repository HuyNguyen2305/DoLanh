import { randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { vi } from '../../src/messages/vi';
import { apiLog } from '../../playwright.config';

/** The fake sender writes codes to the API's log. */
async function codeFor(phone: string): Promise<string> {
  let code: string | undefined;
  await expect(async () => {
    const lines = (await readFile(apiLog, 'utf8')).split('\n').filter((l) => l.includes(phone));
    code = lines.at(-1)?.match(/code=(\d{6})/)?.[1];
    expect(code).toBeDefined();
  }).toPass({ timeout: 5000 });
  return code!;
}

test('a new user signs in, gives a name and signs out', async ({ page, context }) => {
  // A new number each time, because codes are limited per phone.
  const digits = `90${randomInt(10_000_000).toString().padStart(7, '0')}`;
  const phoneField = page.getByLabel(vi.signIn.phone, { exact: true });
  const codeField = page.getByLabel(vi.signIn.code);
  const submit = page.getByRole('button', { name: vi.signIn.submit, exact: true });

  await page.goto('/');
  await page.getByRole('link', { name: vi.signIn.title }).click();

  await phoneField.fill('12345');
  await page.getByRole('button', { name: vi.signIn.sendCode }).click();
  await expect(page.locator('#error')).toHaveText(vi.signIn.invalidPhone);
  await expect(phoneField).toHaveValue('12345');

  await phoneField.fill(`0${digits}`);
  await page.getByRole('button', { name: vi.signIn.sendCode }).click();
  await expect(codeField).toBeFocused();
  const code = await codeFor(`+84${digits}`);

  await page.getByRole('button', { name: vi.signIn.resend }).click();
  await expect(page.locator('#error')).toHaveText(vi.signIn.tooManyCodes);

  await codeField.fill(code === '000000' ? '000001' : '000000');
  await submit.click();
  await expect(page.locator('#error')).toHaveText(vi.signIn.wrongCode);

  await codeField.fill(code);
  await submit.click();
  await page.getByLabel(vi.signIn.name).fill('Chị Hoa');
  await page.getByRole('button', { name: vi.signIn.saveName }).click();
  await expect(page.getByText(vi.hello('Chị Hoa'))).toBeVisible();

  const cookie = (await context.cookies()).find((c) => c.name === 'session');
  expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax' });

  await page.goto('/dang-nhap');
  await expect(page.getByText(vi.hello('Chị Hoa'))).toBeVisible();
  await page.getByRole('button', { name: vi.signOut }).click();
  await expect(page.getByRole('link', { name: vi.signIn.title })).toBeVisible();
  expect((await context.cookies()).find((c) => c.name === 'session')).toBeUndefined();
});
