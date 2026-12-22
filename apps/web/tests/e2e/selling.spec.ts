import { expect, test, type Page } from '@playwright/test';
import { vi } from '../../src/messages/vi';
import { sql } from './database.mjs';
import { newPhone, png, signIn } from './helpers';

const { fields } = vi.items;
const lastDay = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** Signs in a verified seller and records a lamp with a photo. Ends on the item's page. */
async function sellerWithItem(page: Page, name: string) {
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

async function submit(page: Page, price = '3.000.000') {
  await page.getByLabel(vi.sell.price).fill(price);
  await page.getByRole('radio', { name: vi.conditions.tot, exact: true }).check();
  await page.getByLabel(vi.sell.ward).fill('Phường Thử Nghiệm');
  await page.getByLabel(vi.sell.mustGoBy).fill(lastDay);
  await page.getByRole('button', { name: vi.sell.submit }).click();
}

test('an item is submitted, rejected, corrected, approved, sold in the shop and withdrawn', async ({
  page,
  browser,
}, info) => {
  test.setTimeout(60_000);
  const name = `Đèn thử ${info.project.name}`;
  await sellerWithItem(page, name);
  await submit(page, '3,5');
  await expect(page.getByText(vi.sell.wrong.price)).toBeVisible();
  await expect(page.getByLabel(vi.sell.ward)).toHaveValue('Phường Thử Nghiệm');
  await submit(page);
  await expect(page.getByRole('heading', { name: vi.sell.status.in_review })).toBeVisible();
  await expect(page.getByRole('button', { name: vi.items.save })).toHaveCount(0);

  // A new visitor becomes the admin.
  const context = await browser.newContext();
  const admin = await context.newPage();
  const phone = newPhone();
  await signIn(admin, phone, 'Quản trị');
  expect((await admin.goto('/quan-tri'))?.status()).toBe(404);
  sql(`UPDATE users SET role = 'admin' WHERE phone = '+84${phone.slice(1)}'`);
  await admin.goto('/tai-khoan');
  await admin.getByRole('link', { name: vi.review.title }).click();
  const waiting = admin.getByRole('listitem').filter({ has: admin.getByRole('heading', { name }) });
  await expect(waiting.getByRole('img')).toHaveJSProperty('naturalWidth', 1);
  await waiting.getByRole('button', { name: vi.review.reject }).click();
  await expect(waiting.getByText(vi.review.noteNeeded)).toBeVisible();
  await waiting.getByLabel(vi.review.note).fill('Ảnh mờ');
  await waiting.getByRole('button', { name: vi.review.reject }).click();
  await expect(waiting).toHaveCount(0);

  await page.reload();
  await expect(page.getByText(vi.sell.rejected('Ảnh mờ'))).toBeVisible();
  await page.getByRole('link', { name: vi.sell.start }).click();
  await expect(page.getByLabel(vi.sell.price)).toHaveValue('3.000.000');
  await submit(page);
  await expect(page.getByRole('heading', { name: vi.sell.status.in_review })).toBeVisible();
  await admin.reload();
  await waiting.getByRole('button', { name: vi.review.approve }).click();
  await expect(waiting).toHaveCount(0);
  await context.close();

  await page.reload();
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
});

test('an unverified owner is sent to verification', async ({ page }) => {
  await signIn(page, newPhone(), 'Anh Tư');
  await page.goto('/do-cua-toi/00000000-0000-4000-8000-000000000001/ban');
  await expect(page).toHaveURL('/xac-minh');
});
