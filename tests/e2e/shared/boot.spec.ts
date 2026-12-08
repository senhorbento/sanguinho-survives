import { test, expect } from '../fixtures';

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

test('renders a centered 16:9 gameplay area without stretching', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Custom aspect-ratio characterization runs on desktop only');
  await page.setViewportSize({ width: 1920, height: 1200 });
  await page.goto('/');
  await expect(page.locator('#game canvas')).toBeVisible();
  const layout = await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#game canvas');
    if (!canvas) throw new Error('Game canvas was not found');
    const rect = canvas.getBoundingClientRect();
    return { canvasWidth: canvas.width, canvasHeight: canvas.height, rectWidth: rect.width, rectHeight: rect.height, left: rect.left, top: rect.top, viewportWidth: innerWidth, viewportHeight: innerHeight };
  });
  expect(layout.canvasWidth).toBe(640);
  expect(layout.canvasHeight).toBe(360);
  expect(layout.rectWidth).toBeCloseTo(1920, 0);
  expect(layout.rectHeight).toBeCloseTo(1080, 0);
  expect(layout.left).toBeCloseTo(0, 0);
  expect(layout.top).toBeCloseTo(60, 0);
  expect(layout.rectWidth / layout.rectHeight).toBeCloseTo(16 / 9, 2);
  await expect(page.locator('#game')).toHaveAttribute('data-gameplay-width', '1920');
  await expect(page.locator('#game')).toHaveAttribute('data-gameplay-height', '1080');
  await expect(page.locator('#game')).toHaveAttribute('data-gameplay-left', '0');
  await expect(page.locator('#game')).toHaveAttribute('data-gameplay-top', '60');
});

test('recalculates the gameplay area after viewport resize', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Custom aspect-ratio characterization runs on desktop only');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.setViewportSize({ width: 2560, height: 1080 });
  await expect(page.locator('#game')).toHaveAttribute('data-gameplay-width', '1920');
  await expect(page.locator('#game')).toHaveAttribute('data-gameplay-height', '1080');
  await expect(page.locator('#game')).toHaveAttribute('data-gameplay-left', '320');
  await expect(page.locator('#game')).toHaveAttribute('data-gameplay-top', '0');
});

test('renders the portrait guidance inside the game UI', async ({ page }, info) => {
  await page.goto('/');
  const guidance = page.getByText('Gire o celular para jogar.');
  if (info.project.name.includes('mobile-portrait')) {
    await expect(guidance).toBeVisible();
    expect(await guidance.evaluate(element => element.closest('canvas') !== null || element.closest('#game') !== null)).toBeTruthy();
  } else {
    await expect(guidance).toBeHidden();
  }
});
