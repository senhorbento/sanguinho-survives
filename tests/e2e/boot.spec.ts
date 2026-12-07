import { test, expect } from './fixtures';

test('hosts the game without an external page shell', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#game canvas')).toBeVisible();
  await expect(page.locator('body > *:not(script)')).toHaveCount(1);
  await expect(page.locator('body > *:not(#game):not(script) h1, body > *:not(#game):not(script) p')).toHaveCount(0);
  await expect(page.locator('#game')).toHaveCSS('position', 'fixed');
  expect(await page.locator('#game').evaluate(element => {
    const rect = element.getBoundingClientRect();
    return rect.left === 0 && rect.top === 0 && rect.width === innerWidth && rect.height === innerHeight;
  })).toBeTruthy();
});

test('keeps the page within the viewport without scrolling', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth && document.documentElement.scrollHeight === innerHeight)).toBeTruthy();
});

test('renders the portrait guidance inside the game UI', async ({ page }, info) => {
  await page.goto('/');
  const guidance = page.getByText('Gire o celular para jogar.');
  if (info.project.name === 'mobile-portrait') {
    await expect(guidance).toBeVisible();
    expect(await guidance.evaluate(element => element.closest('canvas') !== null || element.closest('#game') !== null)).toBeTruthy();
  } else {
    await expect(guidance).toBeHidden();
  }
});
