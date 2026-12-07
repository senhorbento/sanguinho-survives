import { test, expect } from '../fixtures';

test('@visual boot screen', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#game canvas')).toBeVisible();
  await expect(page).toHaveScreenshot('boot.png');
});
