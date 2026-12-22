import { expect, test } from '@playwright/test';
import { signInPath } from '../../src/lib/next-path';
import { vi } from '../../src/messages/vi';
import { newPhone, signIn } from './helpers';

const { fields, wrong } = vi.items;

test('my items need a signed-in user', async ({ page }) => {
  for (const path of ['/do-cua-toi', '/do-cua-toi/them', '/do-cua-toi/x']) {
    await page.goto(path);
    await expect(page).toHaveURL(signInPath(path));
  }
});

test('an owner records an item, corrects it and deletes it', async ({ page }) => {
  await signIn(page, newPhone(), 'Chị Thu', signInPath('/do-cua-toi'));
  await expect(page.getByText(vi.items.empty)).toBeVisible();
  await page.getByRole('link', { name: vi.items.add }).click();

  await page.getByRole('radio', { name: vi.categories['tu-lanh'] }).check();
  await page.getByLabel(fields.name).fill('Tủ lạnh bếp');
  await page.getByLabel(fields.purchasedOn).fill('2026-03-14');
  await page.getByLabel(fields.purchaseTime).fill('14:30');
  await page.getByLabel(fields.pricePaid).fill('9,5');
  await page.getByLabel(vi.items.has.warranty).check();
  await page.getByLabel(fields.provider).fill('Bắc Cực');
  await page.getByLabel(fields.endsOn).fill('2099-03-14');
  await page.getByRole('button', { name: vi.items.save }).click();

  // The mistake is explained, has the focus, and nothing typed is lost.
  await expect(page.getByText(wrong.pricePaid)).toBeVisible();
  await expect(page.getByLabel(fields.pricePaid)).toBeFocused();
  await expect(page.getByLabel(fields.name)).toHaveValue('Tủ lạnh bếp');
  await expect(page.getByRole('radio', { name: vi.categories['tu-lanh'] })).toBeChecked();
  await page.getByLabel(fields.pricePaid).fill('9.500.000');
  await page.getByRole('button', { name: vi.items.save }).click();

  await expect(page).toHaveURL('/do-cua-toi');
  await expect(page.getByText(/Mua lúc 14:30 14\/03\/2026, 9\.500\.000/)).toBeVisible();
  await expect(page.getByText(/^Bảo hành còn/)).toBeVisible();

  await page.getByRole('link', { name: 'Tủ lạnh bếp' }).click();
  await expect(page.getByLabel(fields.pricePaid)).toHaveValue('9.500.000');
  await expect(page.getByLabel(fields.startsOn)).toHaveValue('2026-03-14');
  await page.getByLabel(fields.name).fill('Tủ lạnh lớn');
  await page.getByLabel(vi.items.has.warranty).uncheck();
  await page.getByRole('button', { name: vi.items.save }).click();
  await expect(page.getByText(vi.listing.noWarranty)).toBeVisible();

  await page.getByRole('link', { name: 'Tủ lạnh lớn' }).click();
  await page.getByText(vi.items.delete, { exact: true }).click();
  await page.getByRole('button', { name: vi.items.deleteConfirm }).click();
  await expect(page).toHaveURL('/do-cua-toi');
  await expect(page.getByText(vi.items.empty)).toBeVisible();
});

test("someone else's item looks like it does not exist", async ({ page, browser }) => {
  await signIn(page, newPhone(), 'Anh Bình', signInPath('/do-cua-toi/them'));
  await page.getByRole('radio', { name: vi.categories.den }).check();
  await page.getByLabel(fields.name).fill('Đèn riêng');
  await page.getByLabel(fields.purchasedOn).fill('2026-01-01');
  await page.getByLabel(fields.pricePaid).fill('450.000');
  await page.getByRole('button', { name: vi.items.save }).click();
  const address = await page.getByRole('link', { name: 'Đèn riêng' }).getAttribute('href');

  const context = await browser.newContext();
  const stranger = await context.newPage();
  await signIn(stranger, newPhone(), 'Người lạ');
  await stranger.goto(new URL(address!, page.url()).href);
  await expect(stranger.getByRole('heading', { name: vi.notFound.title })).toBeVisible();
  await expect(stranger.getByText('Đèn riêng')).toHaveCount(0);
  await context.close();
});
