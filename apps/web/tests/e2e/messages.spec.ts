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
  const chatWindow = buyer.getByRole('complementary', { name: vi.chat.title });
  await buyer.getByRole('button', { name: vi.chat.close }).click();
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

test('the chat window follows a seller from page to page', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: vi.chat.open(0) })).toHaveCount(0);

  // Two people ask about something this seller has.
  const phone = newPhone();
  await signIn(page, phone, 'Cô Hạnh');
  const seller = `(SELECT id FROM users WHERE phone = '+84${phone.slice(1)}')`;
  const [one, two] = info.project.name === 'phone' ? [1, 3] : [2, 4];
  for (const [n, text] of [
    [one, 'Kệ còn không ạ?'],
    [two, 'Cho em xem kệ nhé'],
  ] as const) {
    const listing = `00000000-0000-4000-8000-00000000000${n}`;
    sql(`WITH chat AS (
        INSERT INTO conversations (listing_id, seller_id, buyer_id, item_name)
        SELECT '${listing}', ${seller}, seller_id, 'Kệ ${n}' FROM listings WHERE id = '${listing}'
        RETURNING id, buyer_id
      )
      INSERT INTO messages (conversation_id, sender_id, body) SELECT id, buyer_id, '${text}' FROM chat`);
  }

  await page.goto('/');
  await page.getByRole('button', { name: vi.chat.open(2) }).click();
  const chat = page.getByRole('complementary', { name: vi.chat.title });
  await chat.getByRole('button', { name: 'Kệ còn không ạ?' }).click();
  const field = chat.getByLabel(vi.chat.message);
  await field.fill('Còn em nhé');
  await chat.getByRole('button', { name: vi.chat.send }).click();
  await expect(chat.getByText('Còn em nhé')).toBeVisible();
  await expect(field).toHaveValue('');

  // Another page keeps the window, and what was being typed.
  await field.fill('Chiều nay');
  await page.getByRole('link', { name: vi.nav.sell, exact: true }).first().click();
  await expect(page).not.toHaveURL('/');
  await expect(chat.getByText('Còn em nhé')).toBeVisible();
  await expect(field).toHaveValue('Chiều nay');

  // Words meant for one person never show up in the chat with another.
  await chat.getByRole('button', { name: vi.chat.all }).click();
  await chat.getByRole('button', { name: 'Cho em xem kệ nhé' }).click();
  await expect(chat.getByRole('list').getByText('Cho em xem kệ nhé')).toBeVisible();
  await expect(field).toHaveValue('');
  await chat.getByRole('button', { name: vi.chat.close }).click();
  await page.getByRole('button', { name: vi.chat.open(0), exact: true }).click();
  await expect(chat.getByRole('button', { name: 'Còn em nhé' })).toBeVisible();

  // On an item's page there is also a way to that item's seller.
  await page.goto('/do/00000000-0000-4000-8000-000000000005');
  await page.getByRole('link', { name: vi.chat.start }).click();
  await expect(chat.getByRole('heading', { name: vi.chat.start })).toBeVisible();
  await chat.getByRole('button', { name: vi.chat.all }).click();
  await expect(chat.getByRole('button', { name: 'Còn em nhé' })).toBeVisible();
  await chat.getByRole('button', { name: vi.chat.start }).click();
  await expect(chat.getByRole('heading', { name: vi.chat.start })).toBeVisible();
});

test('a first message goes to the seller of the item on screen', async ({ page }) => {
  const phone = newPhone();
  await signIn(page, phone, 'Anh Minh');
  await page.goto('/do/00000000-0000-4000-8000-000000000001');
  await page.getByRole('link', { name: vi.chat.start }).click();
  const chat = page.getByRole('complementary', { name: vi.chat.title });
  await chat.getByLabel(vi.chat.message).fill('Sofa còn không ạ?');

  // Moving on to another item must not leave a form that still writes to the first seller.
  const similar = page.getByRole('region', { name: vi.listing.similar }).getByRole('link').first();
  const next = await similar.getAttribute('href');
  await similar.focus();
  await page.keyboard.press('Enter');
  await page.waitForURL(`**${next}`);
  await expect(chat.getByLabel(vi.chat.message)).toHaveCount(0);
  await chat.getByRole('button', { name: vi.chat.start }).click();
  await chat.getByLabel(vi.chat.message).fill('Món này còn không ạ?');
  await chat.getByRole('button', { name: vi.chat.send }).click();
  await expect(chat.getByText('Món này còn không ạ?')).toBeVisible();
  const title = await page.getByRole('heading', { level: 1 }).innerText();
  await expect(chat.getByText(vi.chat.about.buyer(title))).toBeVisible();

  // Searching and filtering keep the window and the draft too.
  const field = chat.getByLabel(vi.chat.message);
  await field.fill('Chiều nay');
  await page.getByRole('searchbox').fill('sofa');
  await page.getByRole('searchbox').press('Enter');
  await page.waitForURL(/\?.*q=sofa/);
  await expect(field).toHaveValue('Chiều nay');
  const chip = page.getByRole('link', { name: vi.categories.sofa, exact: true }).first();
  await chip.focus();
  await page.keyboard.press('Enter');
  await page.waitForURL(/loai=sofa/);
  await expect(field).toHaveValue('Chiều nay');
});

test('sellers see their chats on the page of their own item', async ({ page }, info) => {
  const phone = newPhone();
  await signIn(page, phone, 'Cô Hạnh');
  const listing = info.project.name === 'phone' ? 7 : 8;
  const id = `00000000-0000-4000-8000-00000000000${listing}`;
  sql(`WITH chat AS (
      INSERT INTO conversations (listing_id, seller_id, buyer_id, item_name)
      SELECT '${id}', (SELECT id FROM users WHERE phone = '+84${phone.slice(1)}'), seller_id, 'Đồ của tôi'
      FROM listings WHERE id = '${id}' RETURNING id, buyer_id
    )
    INSERT INTO messages (conversation_id, sender_id, body) SELECT id, buyer_id, 'Còn không cô?' FROM chat`);
  await page.goto(`/do/${id}`);
  await page.getByRole('link', { name: vi.chat.start }).click();
  const chat = page.getByRole('complementary', { name: vi.chat.title });
  await expect(chat.getByRole('button', { name: 'Còn không cô?' })).toBeVisible();
  await expect(chat.getByLabel(vi.chat.message)).toHaveCount(0);
});
