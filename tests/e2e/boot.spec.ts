import { test, expect } from '@playwright/test';
test('boots without horizontal overflow', async ({ page }) => { await page.goto('/'); await expect(page.getByRole('heading', {name: 'Sanguinho Survives'})).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy(); });
test('shows rotation guidance in portrait', async ({ page }, info) => { await page.goto('/'); if (info.project.name === 'mobile-portrait') await expect(page.locator('#rotate')).toBeVisible(); else await expect(page.locator('#rotate')).toBeHidden(); });
