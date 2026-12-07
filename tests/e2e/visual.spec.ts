import { test, expect } from '@playwright/test';
test('@visual boot screen', async ({ page }) => { await page.goto('/'); await expect(page.locator('h1')).toBeVisible(); await expect(page).toHaveScreenshot('boot.png'); });
