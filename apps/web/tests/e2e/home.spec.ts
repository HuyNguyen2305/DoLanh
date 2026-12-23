import { expect, test } from '@playwright/test';
import { vi } from '../../src/messages/vi';
import { newPhone, signIn } from './helpers';

test('a guest searches, opens, saves and finds an item again', async ({ page }) => {
  const sent = await (await page.goto('/'))!.text();
  // A second one would replace the first while someone types in it.
  expect(sent.match(/type="search"/g)).toHaveLength(1);
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');

  await page.getByLabel(vi.search.label).fill('tu lanh');
  await page.getByRole('button', { name: vi.search.submit, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(vi.search.results('tu lanh'));
  await expect(page.getByLabel(vi.search.label)).toHaveValue('tu lanh');
  await expect(page.getByText(vi.search.count(1))).toBeVisible();
  await page.getByRole('link', { name: 'Tủ lạnh inverter 236 lít' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tủ lạnh inverter 236 lít');
  await expect(page.getByRole('heading', { name: vi.listing.record })).toBeVisible();
  const save = page.getByRole('button', { name: vi.listing.save, exact: true });
  await save.click();
  await expect(page.getByRole('button', { name: vi.listing.saved })).toBeVisible();

  await page.reload();
  await page.getByRole('link', { name: vi.nav.saved(1) }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(vi.saved.title);
  await page
    .getByRole('button', { name: vi.listing.saveNamed('Tủ lạnh inverter 236 lít') })
    .click();
  await expect(page.getByText(vi.saved.empty)).toBeVisible();
});

test('filters narrow the list and can be cleared', async ({ page }) => {
  await page.goto('/?gia=5000000');
  const categories = page.getByRole('navigation', { name: vi.search.categories });
  await categories.getByRole('link', { name: vi.categories.sofa, exact: true }).click();
  await expect(page).toHaveURL('/?loai=sofa&gia=5000000');
  await expect(page.getByText(vi.search.empty)).toBeVisible();
  await page.getByRole('link', { name: vi.search.clear }).click();
  await expect(page).toHaveURL('/');
  // Other tests add listings meanwhile, so at least the eight made-up ones.
  await expect.poll(() => page.locator('main li:has(h2)').count()).toBeGreaterThanOrEqual(8);
  await expect(page.locator('summary', { hasText: vi.search.anyPrice })).toBeVisible();
});

test('every made-up item has a photo, on its card and its own page', async ({ page }) => {
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const src = `/do/00000000-0000-4000-8000-00000000000${n}/anh/00000000-0000-4000-9000-00000000000${n}`;
    await page.goto(src.split('/anh/')[0]);
    await expect(page.getByRole('main').locator(`img[src="${src}"]`)).not.toHaveJSProperty(
      'naturalWidth',
      0,
    );
  }
  await page.goto('/?q=may+giat+cua+truoc');
  await expect(page.locator('main li img')).toHaveJSProperty('complete', true);
  await expect(page.locator('main li img')).not.toHaveJSProperty('naturalWidth', 0);
});

test('the drawing in the banner leaves the text free', async ({ page }) => {
  await page.goto('/');
  const box = async (part: string) => (await page.locator(`.intro ${part}`).boundingBox())!;
  const [text, scene] = [await box('.wrap > div:first-child'), await box('.room')];
  expect(scene.x >= text.x + text.width || scene.y >= text.y + text.height).toBe(true);
});

test('the filter menus apply a choice at once and close', async ({ page }) => {
  await page.goto('/');
  const price = page.locator('summary', { hasText: vi.search.price }).first();
  const option = page.getByRole('link', { name: vi.search.upTo(5) });

  await price.click();
  await expect(option).toBeVisible();
  await page.getByRole('heading', { name: vi.home.newest }).click();
  await expect(option).toBeHidden();

  // By keyboard: Escape closes and returns to the button, Enter chooses.
  await price.focus();
  await page.keyboard.press('Enter');
  await expect(option).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(option).toBeHidden();
  await expect(price).toBeFocused();
  await page.keyboard.press('Enter');
  await option.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/?gia=5000000');
  await expect(option).toBeHidden();
  await expect(price).toContainText(vi.search.upTo(5));

  await page.locator('summary', { hasText: vi.search.sort }).click();
  await page.getByRole('link', { name: vi.search.sorts['gia-tang'] }).click();
  await page.getByRole('link', { name: vi.search.warranty, exact: true }).click();
  await expect(page).toHaveURL('/?gia=5000000&bao-hanh=1&sap-xep=gia-tang');
  await expect(page.locator('main li h2').first()).toHaveText('Ghế làm việc lưng lưới');
});

test('reserving asks for sign-in and returns to the same item', async ({ page }) => {
  await page.goto('/do/00000000-0000-4000-8000-000000000001');
  await page.getByRole('link', { name: vi.listing.reserve }).click();
  await expect(page).toHaveURL(/\/dang-nhap\?tiep=/);
  await signIn(page, newPhone(), 'Chị Mai', page.url());
  await expect(page).toHaveURL('/do/00000000-0000-4000-8000-000000000001?giu=1');
  await expect(page.getByRole('heading', { name: vi.hold.when })).toBeVisible();
});

test('a reservation can be cancelled before and after it is sent', async ({ page }) => {
  const item = '/do/00000000-0000-4000-8000-000000000006';
  await signIn(page, newPhone(), 'Chị Mai');
  await page.goto(`${item}?giu=1`);
  await page.getByRole('link', { name: vi.hold.back, exact: true }).click();
  await expect(page).toHaveURL(item);
  await expect(page.getByRole('heading', { name: vi.hold.when })).toHaveCount(0);

  await page.getByRole('link', { name: vi.listing.reserve }).click();
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  await page.getByLabel(vi.hold.day).fill(tomorrow);
  await page.getByLabel(vi.hold.time).fill('18:30');
  await page.getByRole('button', { name: vi.hold.send }).click();
  await expect(page).toHaveURL('/dat-giu');
  await page.goto(item);
  await expect(page.getByText(vi.hold.waiting)).toBeVisible();
  await expect(page.getByRole('link', { name: vi.listing.reserve })).toHaveCount(0);
  await page.getByRole('button', { name: vi.hold.takeBack }).click();
  await expect(page.getByRole('link', { name: vi.listing.reserve })).toBeVisible();
});

test('an item page leads on to similar items', async ({ page }) => {
  await page.goto('/do/00000000-0000-4000-8000-000000000001');
  const similar = page.getByRole('region', { name: vi.listing.similar });
  await expect(similar.getByRole('listitem')).toHaveCount(4);
  // The other sofa comes first, and the open one is not repeated.
  await expect(similar.getByRole('link').first()).toHaveText('Sofa góc bọc da màu nâu');
  await expect(similar.getByRole('link', { name: 'Sofa vải 3 chỗ màu xám' })).toHaveCount(0);
  await similar.getByRole('link').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sofa góc bọc da màu nâu');
});

test('selling leads through sign-in and verification', async ({ page }) => {
  await page.goto('/dang-ban');
  await signIn(page, newPhone(), 'Anh Sơn', page.url());
  await page.getByRole('button', { name: vi.verify.start }).click();
  await expect(page.getByText(vi.verify.done)).toBeVisible();
  const menu = page.getByRole('navigation', { name: vi.nav.label });
  await menu.getByRole('link', { name: vi.nav.sell }).click();
  await expect(page.getByText(vi.items.sellHint)).toBeVisible();
});

test('every link in the footer leads somewhere', async ({ page, request }) => {
  await page.goto('/');
  const links = page.getByRole('contentinfo').getByRole('link');
  const addresses = await links.evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
  expect(addresses.length).toBeGreaterThan(10);
  for (const address of new Set(addresses)) {
    expect((await request.get(address)).status(), address).toBe(200);
  }
  await expect(page.locator('#cach-hoat-dong')).toBeVisible();
});

test('an unknown item is a proper "not found"', async ({ page }) => {
  for (const id of ['khong-co', '00000000-0000-4000-8000-999999999999']) {
    const response = await page.goto(`/do/${id}`);
    expect(response?.status()).toBe(404);
  }
  await expect(page.getByRole('heading', { name: vi.notFound.title })).toBeVisible();
});

test('all item cards have the same size', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const sizes = await page.locator('main li:has(h2)').evaluateAll((cards) =>
      cards.map((card) => {
        const { width, height } = card.getBoundingClientRect();
        return `${Math.round(width)}x${Math.round(height)}`;
      }),
    );
    expect(sizes.length).toBeGreaterThanOrEqual(8);
    expect(new Set(sizes).size, `${width}px: ${sizes}`).toBe(1);
  }
});

test('nothing sticks out sideways', async ({ page }) => {
  for (const path of ['/', '/do/00000000-0000-4000-8000-000000000005', '/da-luu', '/dang-nhap']) {
    await page.goto(path);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(extra, path).toBeLessThanOrEqual(0);
  }
});
