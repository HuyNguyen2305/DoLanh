import { expect, test } from '@playwright/test';
import { signInPath } from '../../src/lib/next-path';
import { vi } from '../../src/messages/vi';
import { newPhone, png, signIn } from './helpers';

const { fields, wrong } = vi.items;
const pdf = {
  name: 'phiếu.pdf',
  mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.7\nexample'),
};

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

  await expect(page.getByText(vi.files.next)).toBeVisible();
  await page.getByRole('link', { name: vi.items.title }).first().click();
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

test('photos and papers are added, shown and deleted', async ({ page }) => {
  await signIn(page, newPhone(), 'Cô Hạnh', signInPath('/do-cua-toi/them'));
  await page.getByRole('radio', { name: vi.categories.sofa }).check();
  await page.getByLabel(fields.name).fill('Sofa ảnh');
  await page.getByLabel(fields.purchasedOn).fill('2026-01-01');
  await page.getByLabel(fields.pricePaid).fill('450.000');
  await page.getByRole('button', { name: vi.items.save }).click();
  await expect(page.getByText(vi.sell.needsPhoto)).toBeVisible();

  // The bad file is explained, and the good ones around it still arrive.
  const text = { name: 'ghi-chu.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('hello') };
  const large = { name: 'to.png', mimeType: 'image/png', buffer: Buffer.alloc(11 * 1024 * 1024) };
  await page.getByLabel(vi.files.addPhotos).setInputFiles([png, text, large, png]);
  await expect(page.getByText(`${text.name}: ${vi.files.wrongPhoto}`)).toBeVisible();
  await expect(page.getByText(`${large.name}: ${vi.files.tooLarge}`)).toBeVisible();
  const photo = page.getByRole('img', { name: vi.files.photoOf(2, 'Sofa ảnh') });
  await expect(photo).toHaveJSProperty('naturalWidth', 1);

  await page.getByRole('radio', { name: vi.files.kinds.warranty }).check();
  await page.getByLabel(vi.files.addPaper(vi.files.kinds.warranty)).setInputFiles(pdf);
  await expect(page.getByRole('link', { name: pdf.name })).toBeVisible();

  const remove = page.getByRole('button', { name: `${vi.files.delete} ${pdf.name}`, exact: true });
  await remove.click();
  await expect(page.getByRole('link', { name: pdf.name })).toBeVisible(); // One press is not enough.
  await page.getByRole('button', { name: `${vi.files.deleteSure} ${pdf.name}` }).click();
  await expect(page.getByRole('link', { name: pdf.name })).toHaveCount(0);

  await page.goto('/do-cua-toi');
  await expect(page.getByRole('main').locator('img')).toHaveJSProperty('naturalWidth', 1);
});

test('photos can be chosen while adding an item', async ({ page }) => {
  await signIn(page, newPhone(), 'Cô Hạnh', signInPath('/do-cua-toi/them'));
  const fill = async (name: string, price: string) => {
    await page.getByRole('radio', { name: vi.categories.sofa }).check();
    await page.getByLabel(fields.name).fill(name);
    await page.getByLabel(fields.purchasedOn).fill('2026-01-01');
    await page.getByLabel(fields.pricePaid).fill(price);
  };
  const chosen = (n: number) => page.getByRole('img', { name: vi.files.chosen(n), exact: true });
  const large = { name: 'to.png', mimeType: 'image/png', buffer: Buffer.alloc(11 * 1024 * 1024) };
  await page.getByLabel(vi.files.addPhotos).setInputFiles([png, large]);
  await expect(page.getByText(`${large.name}: ${vi.files.tooLarge}`)).toBeVisible();
  await page.getByLabel(vi.files.addPhotos).setInputFiles([
    { ...png, name: 'hai.png' },
    { ...png, name: 'ba.png' },
  ]);
  await expect(chosen(3)).toHaveJSProperty('naturalWidth', 1);
  await page.getByRole('button', { name: `${vi.files.delete} hai.png` }).click();
  await expect(chosen(3)).toHaveCount(0);

  // A mistake in the form does not lose them.
  await fill('Sofa có ảnh', '9,5');
  await page.getByRole('button', { name: vi.items.save }).click();
  await expect(page.getByText(wrong.pricePaid)).toBeVisible();
  await expect(chosen(2)).toBeVisible();
  await page.getByLabel(fields.pricePaid).fill('450.000');
  await page.getByRole('button', { name: vi.items.save }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Sofa có ảnh' })).toBeVisible();
  await expect(page.getByText(vi.sell.ready)).toBeVisible();
  await expect(
    page.getByRole('img', { name: vi.files.photoOf(2, 'Sofa có ảnh') }),
  ).toHaveJSProperty('naturalWidth', 1);

  // A photo that cannot be used is explained. The item is saved once, with the good photo.
  await page.goto('/do-cua-toi/them');
  await fill('Sofa ảnh hỏng', '450.000');
  const text = { name: 'ghi-chu.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('hello') };
  await page.getByLabel(vi.files.addPhotos).setInputFiles([text, png]);
  await page.getByRole('button', { name: vi.items.save }).click();
  await expect(page.getByText(`${text.name}: ${vi.files.wrongPhoto}`)).toBeVisible();
  await expect(page.getByRole('button', { name: vi.items.save })).toHaveCount(0);
  await page.getByRole('link', { name: vi.files.toItem }).click();
  await expect(page.getByText(vi.sell.ready)).toBeVisible();
  await page.goto('/do-cua-toi');
  await expect(page.getByRole('link', { name: 'Sofa ảnh hỏng' })).toHaveCount(1);
});

test("someone else's item looks like it does not exist", async ({ page, browser }) => {
  await signIn(page, newPhone(), 'Anh Bình', signInPath('/do-cua-toi/them'));
  await page.getByRole('radio', { name: vi.categories.den }).check();
  await page.getByLabel(fields.name).fill('Đèn riêng');
  await page.getByLabel(fields.purchasedOn).fill('2026-01-01');
  await page.getByLabel(fields.pricePaid).fill('450.000');
  await page.getByRole('button', { name: vi.items.save }).click();
  await expect(page.getByText(vi.files.next)).toBeVisible();
  await page.locator('input[type=file]').last().setInputFiles(pdf);
  const paper = page.getByRole('link', { name: pdf.name });
  const addresses = [page.url(), new URL((await paper.getAttribute('href'))!, page.url()).href];

  const context = await browser.newContext();
  const stranger = await context.newPage();
  await signIn(stranger, newPhone(), 'Người lạ');
  expect((await page.request.get(addresses[1])).status()).toBe(200);
  expect((await stranger.request.get(addresses[1])).status()).toBe(404);
  await stranger.goto(addresses[0]);
  await expect(stranger.getByRole('heading', { name: vi.notFound.title })).toBeVisible();
  await expect(stranger.getByText('Đèn riêng')).toHaveCount(0);
  await context.close();
});
