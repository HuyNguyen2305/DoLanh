import { expect, test } from '@playwright/test';
import { signInPath } from '../../src/lib/next-path';
import { vi } from '../../src/messages/vi';
import { newPhone, signIn } from './helpers';

test('verification needs a signed-in user', async ({ page }) => {
  await page.goto('/xac-minh');
  await expect(page).toHaveURL(signInPath('/xac-minh'));
});

test('a seller gets verified', async ({ page }) => {
  await signIn(page, newPhone(), 'Anh Nam');
  await page.getByRole('link', { name: vi.verify.link }).click();
  await page.getByRole('button', { name: vi.verify.start }).click();
  await expect(page.getByText(vi.verify.done)).toBeVisible();
  await page.goto('/tai-khoan');
  await expect(page.getByText(vi.verify.badge)).toBeVisible();
  await expect(page.getByRole('link', { name: vi.verify.link })).toHaveCount(0);
});

test('a refused seller is told and can try again', async ({ page }) => {
  await signIn(page, newPhone(0), 'Chị Lan');
  await page.goto('/xac-minh');
  await page.getByRole('button', { name: vi.verify.start }).click();
  await expect(page.getByRole('main').getByRole('alert')).toHaveText(vi.verify.refused);
  await expect(page.getByRole('button', { name: vi.verify.start })).toBeEnabled();
});
