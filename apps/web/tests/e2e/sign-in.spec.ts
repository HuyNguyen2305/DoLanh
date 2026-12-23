import { expect, test } from '@playwright/test';
import { vi } from '../../src/messages/vi';
import { codeFor, newPhone, signIn } from './helpers';

test('a new user signs in, gives a name and signs out', async ({ page, context }) => {
  const phone = newPhone();
  const phoneField = page.getByLabel(vi.signIn.phone, { exact: true });
  const codeField = page.getByLabel(vi.signIn.code);
  const submit = page.getByRole('button', { name: vi.signIn.submit, exact: true });

  await page.goto('/');
  await page.getByRole('link', { name: vi.signIn.title }).click();

  await phoneField.fill('12345');
  await page.getByRole('button', { name: vi.signIn.sendCode }).click();
  await expect(page.locator('#error')).toHaveText(vi.signIn.invalidPhone);
  await expect(phoneField).toHaveValue('12345');

  await phoneField.fill(phone);
  await page.getByRole('button', { name: vi.signIn.sendCode }).click();
  await expect(codeField).toBeFocused();
  const code = await codeFor(phone);

  await page.getByRole('button', { name: vi.signIn.resend }).click();
  await expect(page.locator('#error')).toHaveText(vi.signIn.tooManyCodes);

  await codeField.fill(code === '000000' ? '000001' : '000000');
  await submit.click();
  await expect(page.locator('#error')).toHaveText(vi.signIn.wrongCode);

  await codeField.fill(code);
  await submit.click();
  await page.getByLabel(vi.signIn.name).fill('Chị Hoa');
  await page.getByRole('button', { name: vi.signIn.saveName }).click();
  await expect(page).toHaveURL('/');
  await page.getByRole('link', { name: 'Chị Hoa' }).click();
  await expect(page.getByRole('heading', { name: vi.hello('Chị Hoa') })).toBeVisible();

  const cookie = (await context.cookies()).find((c) => c.name === 'session');
  expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax' });

  await page.goto('/dang-nhap');
  await expect(page).toHaveURL('/');
  await page.goto('/tai-khoan');
  await page.getByRole('button', { name: vi.signOut }).click();
  await expect(page.getByRole('link', { name: vi.signIn.title })).toBeVisible();
  expect((await context.cookies()).find((c) => c.name === 'session')).toBeUndefined();
});

test('the account page shows who you are and changes your name', async ({ page }) => {
  const phone = newPhone();
  await signIn(page, phone, 'Chị Hoa');
  await expect(page.getByText(phone)).toBeVisible();
  const menu = page.getByRole('navigation', { name: vi.account.menu });
  await expect(menu.getByRole('link')).toHaveText([
    vi.items.title,
    vi.hold.link(0),
    vi.chat.title,
    vi.block.title,
  ]);

  await page.getByText(vi.account.rename).click();
  const name = page.getByLabel(vi.signIn.name);
  await expect(name).toHaveValue('Chị Hoa');
  await name.fill(' ');
  await page.getByRole('button', { name: vi.signIn.saveName }).click();
  await expect(page.locator('#error')).toHaveText(vi.signIn.invalidName);
  await name.fill('Hoa Nguyễn');
  await page.getByRole('button', { name: vi.signIn.saveName }).click();
  await expect(page.getByRole('heading', { name: vi.hello('Hoa Nguyễn') })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Hoa Nguyễn' })).toBeVisible();
  await expect(name).toBeHidden();
});
