import { expect, test } from '@playwright/test';
import { vi } from '../../src/messages/vi';
import { sql } from './database.mjs';
import { newPhone, signIn } from './helpers';

test('a buyer and a seller write to each other without reloading', async ({
  page: buyer,
  browser,
}, info) => {
  test.setTimeout(60_000);
  // A copy of a made-up listing, owned by someone who can sign in.
  const name = `Ghế nhắn ${info.project.name}`;
  const context = await browser.newContext({ viewport: info.project.use.viewport });
  const seller = await context.newPage();
  const phone = newPhone();
  await signIn(seller, phone, 'Cô Hạnh');
  sql(`WITH owner AS (SELECT id FROM users WHERE phone = '+84${phone.slice(1)}'),
    thing AS (
      INSERT INTO items (owner_id, category, name, purchased_on, price_paid, listed)
      SELECT id, 'ban-ghe', '${name}', '2026-01-01', 2000000, true FROM owner RETURNING id, owner_id
    )
    INSERT INTO listings (item_id, seller_id, status, price, condition, ward, city, must_go_by, item, category, search_text, published_at)
    SELECT thing.id, thing.owner_id, 'published', price, condition, ward, city, must_go_by,
      item || jsonb_build_object('name', '${name}', 'photos', '[]'::jsonb), category, 'ghe nhan ${info.project.name}', now()
    FROM thing, listings WHERE listings.id = '00000000-0000-4000-8000-000000000007'`);

  await buyer.goto(`/?q=${encodeURIComponent(name)}`);
  await buyer.getByRole('link', { name }).click();
  await buyer.getByRole('link', { name: vi.chat.start }).click();
  await buyer.waitForURL(/\/dang-nhap\?tiep=/);
  await signIn(buyer, newPhone(), 'Anh Minh', buyer.url());
  await buyer.getByLabel(vi.chat.message).fill('Ghế còn không ạ?\nEm ở <b>Tân Bình</b>');
  await buyer.getByRole('button', { name: vi.chat.send }).click();
  await expect(buyer.getByText('Em ở <b>Tân Bình</b>')).toBeVisible();
  // It all happens in a window on the item's page.
  await expect(buyer).toHaveURL(/\/do\/[0-9a-f-]+\?nhan=1$/);
  await expect(buyer.getByRole('heading', { level: 1 })).toHaveText(name);

  await seller.goto('/');
  await seller.getByRole('link', { name: vi.news.link(1) }).click();
  await seller.getByRole('link', { name: vi.news.kinds.message_received(name) }).click();
  await seller.getByRole('link', { name: 'Anh Minh' }).click();
  await expect(seller.getByText('Ghế còn không ạ?')).toBeVisible();
  await seller.getByLabel(vi.chat.message).fill('Còn nhé');
  await seller.getByRole('button', { name: vi.chat.send }).click();
  await expect(seller.getByLabel(vi.chat.message)).toHaveValue('');

  // The answer arrives by itself, and does not disturb what is being typed.
  const field = buyer.getByLabel(vi.chat.message);
  await field.fill('Vậy chiều nay');
  await expect(buyer.getByText('Còn nhé')).toBeVisible({ timeout: 10_000 });
  await expect(field).toHaveValue('Vậy chiều nay');
  await expect(buyer.getByRole('link', { name: vi.news.title, exact: true })).toBeVisible();

  // The chat opens at its end, with the button in view and not behind the phone's tab bar.
  for (let i = 0; i < 8; i++) {
    sql(`INSERT INTO messages (conversation_id, sender_id, body)
      SELECT id, seller_id, 'Dòng ${i}' FROM conversations WHERE item_name = '${name}'`);
  }
  // On a slow page the browser goes back to the old place late, and must not win.
  await buyer.route('**/*.woff2', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await buyer.reload();
  const send = buyer.getByRole('button', { name: vi.chat.send });
  await expect
    .poll(() =>
      send.evaluate((button) => {
        const { left, top, bottom, width } = button.getBoundingClientRect();
        const seen = (y: number) => button.contains(document.elementFromPoint(left + width / 2, y));
        return seen(top + 2) && seen(bottom - 2);
      }),
    )
    .toBe(true);

  // Closed and opened again, it is the same conversation. A stranger cannot open it.
  const chatWindow = buyer.getByRole('complementary', { name: vi.chat.start });
  await buyer.getByRole('link', { name: vi.chat.close }).click();
  await expect(chatWindow).toHaveCount(0);
  await buyer.getByRole('link', { name: vi.chat.start }).click();
  await expect(chatWindow.getByText('Còn nhé')).toBeVisible();
  await chatWindow.getByRole('link', { name: vi.chat.full }).click();
  await buyer.waitForURL(/\/tin-nhan\/[0-9a-f-]+$/);
  await expect(buyer.getByText('Còn nhé')).toBeVisible();
  const chat = buyer.url();
  await context.close();
  const stranger = await (await browser.newContext()).newPage();
  await signIn(stranger, newPhone(), 'Người lạ');
  expect((await stranger.goto(chat))?.status()).toBe(404);
  await stranger.context().close();
});
