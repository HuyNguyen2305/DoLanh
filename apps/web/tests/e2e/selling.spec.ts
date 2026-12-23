import { expect, test, type Page } from '@playwright/test';
import { vi } from '../../src/messages/vi';
import { newPhone, sellerWithItem, signIn } from './helpers';

const lastDay = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

async function submit(page: Page, price = '3.000.000') {
  await page.getByLabel(vi.sell.price).fill(price);
  await page.getByRole('radio', { name: vi.conditions.tot, exact: true }).check();
  await page.getByLabel(vi.sell.ward).fill('Phường Thử Nghiệm');
  await page.getByLabel(vi.sell.mustGoBy).fill(lastDay);
  await page.getByRole('button', { name: vi.sell.submit }).click();
}

test('an item is for sale at once, withdrawn and put up again', async ({ page, browser }, info) => {
  test.setTimeout(60_000);
  const name = `Đèn thử ${info.project.name}`;
  await sellerWithItem(page, name);
  await submit(page, '3,5');
  await expect(page.getByText(vi.sell.wrong.price)).toBeVisible();
  await expect(page.getByLabel(vi.sell.ward)).toHaveValue('Phường Thử Nghiệm');
  await submit(page);
  await expect(page.getByRole('heading', { name: vi.sell.status.published })).toBeVisible();
  await expect(page.getByRole('button', { name: vi.items.save })).toHaveCount(0);

  await page.getByRole('link', { name: vi.sell.view }).click();
  await page.waitForURL(/\/do\/[0-9a-f-]+$/);
  const address = page.url();
  const guest = await (await browser.newContext()).newPage();
  await guest.goto(`/?q=${encodeURIComponent(name)}`);
  await guest.getByRole('link', { name }).click();
  await expect(guest).toHaveURL(address);
  await expect(guest.getByRole('main').getByRole('img')).toHaveJSProperty('naturalWidth', 1);

  await page.goBack();
  await page.getByRole('button', { name: vi.sell.withdraw }).click();
  await expect(page.getByRole('button', { name: vi.items.save })).toBeVisible();
  expect((await guest.goto(address))?.status()).toBe(404);
  await guest.context().close();

  await page.getByRole('link', { name: vi.sell.start }).click();
  await expect(page.getByLabel(vi.sell.price)).toHaveValue('3.000.000');
  await submit(page);
  await expect(page.getByRole('heading', { name: vi.sell.status.published })).toBeVisible();
});

test('an unverified owner is sent to verification', async ({ page }) => {
  await signIn(page, newPhone(), 'Anh Tư');
  await page.goto('/do-cua-toi/00000000-0000-4000-8000-000000000001/ban');
  await expect(page).toHaveURL('/xac-minh');
});
