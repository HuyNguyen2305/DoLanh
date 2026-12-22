import { expect, test } from '@playwright/test';
import { vi } from '../../src/messages/vi';
import { sql } from './database.mjs';
import { newPhone, png, sellerWithItem, signIn } from './helpers';

const address = '12 Đường Thử, căn 3.04';
const inDays = (n: number) =>
  new Date(Date.now() + n * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

test('a buyer reserves, the seller accepts, and the item changes hands', async ({
  page: seller,
  browser,
}, info) => {
  test.setTimeout(60_000);
  const name = `Đèn giữ ${info.project.name}`;
  await sellerWithItem(seller, name);
  await seller.waitForURL(/\/ban$/);
  const form = seller.url();
  await seller.goBack();
  await seller
    .getByLabel(vi.files.addPaper(vi.files.kinds.receipt))
    .setInputFiles({ ...png, name: 'hoa-don.png' });
  await expect(seller.getByRole('link', { name: 'hoa-don.png' })).toBeVisible();
  await seller.goto(form);
  await seller.getByLabel(vi.sell.price).fill('3.000.000');
  await seller.getByRole('radio', { name: vi.conditions.tot, exact: true }).check();
  await seller.getByLabel(vi.sell.ward).fill('Phường Thử Nghiệm');
  await seller.getByLabel(vi.sell.mustGoBy).fill(inDays(10));
  await seller.getByRole('button', { name: vi.sell.submit }).click();
  await expect(seller.getByRole('heading', { name: vi.sell.status.in_review })).toBeVisible();
  sql(
    `UPDATE listings SET status = 'published', published_at = now() WHERE item->>'name' = '${name}'`,
  );

  const context = await browser.newContext({ viewport: info.project.use.viewport });
  const buyer = await context.newPage();
  await signIn(buyer, newPhone(), 'Anh Minh');
  await buyer.goto(`/?q=${encodeURIComponent(name)}`);
  await buyer.getByRole('link', { name }).click();
  await buyer.getByRole('link', { name: vi.listing.reserve }).click();
  await buyer.getByLabel(vi.hold.day).fill(inDays(2));
  await buyer.getByLabel(vi.hold.time).fill('18:30');
  await buyer.getByRole('button', { name: vi.hold.send }).click();
  await expect(buyer).toHaveURL('/dat-giu');
  await expect(buyer.getByText(vi.hold.waiting)).toBeVisible();
  await expect(buyer.getByText('18:30')).toBeVisible();

  // The count arrives without a reload, and goes away once the news was shown.
  const menu = seller.getByRole('navigation', { name: vi.nav.label });
  await menu.getByRole('link', { name: vi.nav.saved(0) }).click();
  await menu.getByRole('link', { name: vi.news.link(1) }).click();
  await expect(seller.getByText(vi.news.unread)).toBeVisible();
  await expect(menu.getByRole('link', { name: vi.news.link(0), exact: true })).toBeVisible();
  await seller.getByRole('link', { name: vi.news.kinds.hold_requested(name) }).click();
  await expect(seller).toHaveURL('/dat-giu');
  await seller.goto('/tai-khoan');
  await seller.getByRole('link', { name: vi.hold.link(1) }).click();
  await seller.getByLabel(vi.hold.address).fill(address);
  await seller.getByRole('button', { name: vi.hold.accept }).click();
  await expect(seller.getByText(vi.hold.phoneOf('Anh Minh'))).toBeVisible();

  await buyer.reload();
  await expect(buyer.getByText(address)).toBeVisible();
  const paper = await buyer.getByRole('link', { name: 'hoa-don.png' }).getAttribute('href');
  expect((await buyer.request.get(paper!)).status()).toBe(200);
  expect((await seller.request.get(paper!)).status()).toBe(404);
  const guest = await (await browser.newContext()).newPage();
  await guest.goto(`/?q=${encodeURIComponent(name)}`);
  await expect(guest.getByText(vi.listing.held)).toBeVisible();
  await guest.getByRole('link', { name }).click();
  await expect(guest.getByText(vi.listing.heldNote)).toBeVisible();
  await expect(guest.getByRole('link', { name: vi.listing.reserve })).toHaveCount(0);
  await expect(guest.getByText(address)).toHaveCount(0);

  await seller.getByText(vi.hold.confirm.seller).click();
  await expect(seller.getByText(vi.hold.confirmWarning.seller)).toBeVisible();
  await seller.getByRole('button', { name: vi.hold.sure.confirm }).click();
  await expect(seller.getByText(vi.hold.iConfirmed('Anh Minh'))).toBeVisible();
  await buyer.reload();
  await buyer.getByText(vi.hold.confirm.buyer).click();
  await buyer.getByRole('button', { name: vi.hold.sure.confirm }).click();
  await buyer.getByRole('link', { name: vi.hold.nowYours }).click();
  await buyer.getByRole('link', { name }).click();
  await expect(buyer.getByRole('heading', { level: 1 })).toHaveText(name);
  await expect(buyer.getByText(vi.items.locked)).toBeVisible();
  await expect(buyer.getByText('4.000.000')).toBeVisible();
  await expect(buyer.getByRole('button', { name: vi.items.save })).toHaveCount(0);
  await expect(buyer.getByText(vi.items.delete, { exact: true })).toHaveCount(0);
  await expect(buyer.getByRole('main').locator('img')).toHaveJSProperty('naturalWidth', 1);

  await seller.goto('/do-cua-toi');
  await expect(seller.getByText(vi.items.empty)).toBeVisible();
  await context.close();
  await guest.context().close();
});

test('the header fits every width with a long name and unread news', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Sets its own widths.');
  const phone = newPhone();
  await signIn(page, phone, 'Chị Nguyễn Thị Thu Hương');
  sql(`INSERT INTO notifications (user_id, listing_id, kind, item_name)
    SELECT id, '00000000-0000-4000-8000-000000000001', 'hold_accepted', 'Sofa'
    FROM users WHERE phone = '+84${phone.slice(1)}'`);
  for (const width of [320, 767, 768, 1023, 1024]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/da-luu');
    await expect(page.getByRole('link', { name: vi.news.link(1) }).locator('b')).toBeInViewport({
      ratio: 1,
    });
    const overflow = () =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth;
    expect(await page.evaluate(overflow), `at ${width}`).toBe(0);
  }
});

test('guests are asked to sign in before seeing holds or news', async ({ page }) => {
  for (const path of ['/dat-giu', '/thong-bao', '/tin-nhan']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/dang-nhap\?tiep=/);
  }
  await expect(page.getByRole('link', { name: vi.news.title })).toHaveCount(0);
  expect(await (await page.request.get('/thong-bao/so')).json()).toEqual({ unread: 0 });
});
