import { expect, test } from '@playwright/test';
import { signInPath } from '../../src/lib/next-path';
import { vi } from '../../src/messages/vi';
import { sql } from './database.mjs';
import { newPhone, signIn } from './helpers';

const international = (phone: string) => `+84${phone.slice(1)}`;

test('a buyer blocks and reports a seller, and an admin reads, takes down and suspends', async ({
  page: buyer,
  browser,
}, info) => {
  test.setTimeout(60_000);
  const name = `Tủ báo cáo ${info.project.name}`;
  const open = async () =>
    (await browser.newContext({ viewport: info.project.use.viewport })).newPage();
  const [seller, admin] = [await open(), await open()];
  const [sellerPhone, adminPhone] = [newPhone(), newPhone()];
  await signIn(seller, sellerPhone, 'Cô Gian');
  sql(`WITH owner AS (SELECT id FROM users WHERE phone = '${international(sellerPhone)}'),
    thing AS (
      INSERT INTO items (owner_id, category, name, purchased_on, price_paid, listed)
      SELECT id, 'tu-lanh', '${name}', '2026-01-01', 2000000, true FROM owner RETURNING id, owner_id
    )
    INSERT INTO listings (item_id, seller_id, status, price, condition, ward, city, must_go_by, item, category, search_text, published_at)
    SELECT thing.id, thing.owner_id, 'published', price, condition, ward, city, must_go_by,
      item || jsonb_build_object('name', '${name}', 'photos', '[]'::jsonb), category, 'tu bao cao ${info.project.name}', now()
    FROM thing, listings WHERE listings.id = '00000000-0000-4000-8000-000000000007'`);

  // A guest who reports a listing signs in first and comes back.
  await buyer.goto(`/?q=${encodeURIComponent(name)}`);
  await buyer.getByRole('link', { name }).click();
  const listing = await buyer.waitForURL(/\/do\/[0-9a-f-]+$/).then(() => buyer.url());
  await buyer.getByRole('link', { name: vi.report.links.listing }).click();
  await buyer.waitForURL(/\/dang-nhap\?tiep=/);
  await signIn(buyer, newPhone(), 'Anh Minh', buyer.url());
  await buyer.getByRole('radio', { name: vi.report.reasons.other }).check();
  await buyer.getByRole('button', { name: vi.report.send }).click();
  await expect(buyer.getByText(vi.report.noteNeeded)).toBeVisible();
  await expect(buyer.getByRole('radio', { name: vi.report.reasons.other })).toBeChecked();
  await buyer.getByLabel(vi.report.note).fill('Giá khác lúc hỏi');
  await buyer.getByRole('button', { name: vi.report.send }).click();
  await expect(buyer.getByRole('heading', { name: vi.report.sent })).toBeVisible();

  await buyer.goto(listing);
  await buyer.getByRole('link', { name: vi.chat.start }).click();
  await buyer.getByLabel(vi.chat.message).fill('Sao phải cọc trước?');
  await buyer.getByRole('button', { name: vi.chat.send }).click();
  await buyer.getByRole('link', { name: vi.chat.full }).click();
  await buyer.waitForURL(/\/tin-nhan\/[0-9a-f-]+$/);
  const chat = buyer.url();
  await buyer.getByRole('link', { name: vi.report.links.conversation }).click();
  await expect(buyer.getByText(vi.report.privacy.conversation)).toBeVisible();
  await buyer.getByRole('radio', { name: vi.report.reasons.scam }).check();
  await buyer.getByRole('button', { name: vi.report.send }).click();
  await expect(buyer.getByRole('heading', { name: vi.report.sent })).toBeVisible();

  await buyer.goto(chat);
  await buyer.getByText(vi.block.start('Cô Gian')).click();
  await buyer.getByRole('button', { name: vi.block.sure }).click();
  await expect(buyer.getByText(vi.block.done)).toBeVisible();
  await expect(buyer.getByLabel(vi.chat.message)).toHaveCount(0);
  await seller.goto(chat);
  await expect(seller.getByText(vi.chat.stopped)).toBeVisible();
  await expect(seller.getByLabel(vi.chat.message)).toHaveCount(0);

  const wide = () =>
    admin.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  await signIn(admin, adminPhone, 'Quản trị');
  for (const page of ['/quan-tri', '/quan-tri/bao-cao']) {
    expect((await admin.goto(page))?.status()).toBe(404);
  }
  sql(`UPDATE users SET role = 'admin' WHERE phone = '${international(adminPhone)}'`);
  await admin.goto('/tai-khoan');
  await admin.getByRole('main').getByRole('link', { name: vi.admin.title }).click();
  await expect(admin.getByRole('link', { name })).toHaveAttribute(
    'href',
    new URL(listing).pathname,
  );
  expect(await wide()).toBe(0);
  await admin.getByRole('link', { name: vi.admin.open }).click();
  await admin
    .getByRole('listitem')
    .filter({ hasText: vi.report.kinds.conversation })
    .getByRole('link', { name })
    .click();
  await expect(admin.getByText('Sao phải cọc trước?')).toBeVisible();
  expect(await wide()).toBe(0);
  await admin.getByRole('radio', { name: vi.report.actions.dismiss.label }).check();
  await admin
    .getByRole('radio', {
      name: vi.report.suspendOne('Cô Gian', sellerPhone, vi.report.role.seller),
    })
    .check();
  await admin.getByRole('button', { name: vi.report.decide }).click();
  await expect(admin.getByText(vi.report.whyNeeded)).toBeVisible();
  await admin.getByLabel(vi.report.why).fill('Đòi cọc trước khi xem');
  await admin.getByRole('button', { name: vi.report.decide }).click();
  await expect(admin).toHaveURL('/quan-tri/bao-cao');

  // Gone from the shop, and the seller reads why.
  expect((await buyer.goto(listing))?.status()).toBe(404);
  await seller.goto('/tai-khoan');
  await expect(seller.getByText(vi.report.youAreSuspended('Đòi cọc trước khi xem'))).toBeVisible();
  await seller.getByRole('link', { name: vi.news.link(1) }).click();
  await expect(
    seller.getByRole('link', { name: vi.news.kinds.listing_removed(name) }),
  ).toBeVisible();
  await admin.goto('/quan-tri');
  await admin
    .getByRole('listitem')
    .filter({ hasText: 'Đòi cọc trước khi xem' })
    .filter({ hasText: sellerPhone })
    .getByRole('button', { name: vi.report.restore })
    .click();
  await expect(admin.getByText(sellerPhone)).toHaveCount(0);
  await seller.goto('/tai-khoan');
  await expect(seller.getByText('Đòi cọc trước khi xem')).toHaveCount(0);

  await buyer.goto('/da-chan');
  await buyer.getByRole('button', { name: vi.block.undo('Cô Gian') }).click();
  await expect(buyer.getByText(vi.block.none)).toBeVisible();
  await seller.context().close();
  await admin.context().close();
});

test('a guest signs in before the admin pages', async ({ page }) => {
  await page.goto('/quan-tri');
  await expect(page).toHaveURL(signInPath('/quan-tri'));
});

test('a report form needs an account and a thing to report', async ({ page }) => {
  await page.goto('/bao-cao/dat-giu/00000000-0000-4000-8000-000000000001');
  await expect(page).toHaveURL(signInPath('/bao-cao/dat-giu/00000000-0000-4000-8000-000000000001'));
  await signIn(page, newPhone(), 'Anh Tư', page.url());
  await expect(page.getByRole('heading', { name: vi.notFound.title })).toBeVisible();
  expect((await page.goto('/bao-cao/khac/1'))?.status()).toBe(404);
});
