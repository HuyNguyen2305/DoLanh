import { expect, test } from '@playwright/test';
import { vi } from '../../src/messages/vi';

test('home page is in Vietnamese and offers sign-in when the system works', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.getByRole('heading', { level: 1, name: vi.name })).toBeVisible();
  await expect(page.getByRole('link', { name: vi.signIn.title })).toBeVisible();
  await expect(page.getByText(vi.systemDown)).toHaveCount(0);
});
