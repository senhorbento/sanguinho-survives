import { test, expect } from './fixtures';

test.describe('movement laboratory', () => {
  test('is development-only and exposes the movement overlay', async ({ page }) => {
    await page.goto('/?lab=movement');
    await expect(page.getByText('LABORATÓRIO DE MOVIMENTO')).toBeVisible();
    await expect(page.locator('#game canvas')).toBeVisible();
    await expect(page.getByText(/Habilidades/)).toBeVisible();
  });

  test('supports held keyboard movement and jump input', async ({ page }) => {
    await page.goto('/?lab=movement');
    await page.keyboard.down('ArrowRight');
    await expect.poll(() => page.getByText(/VX [1-9]/).count()).toBeGreaterThan(0);
    await page.keyboard.press('Space');
    await page.keyboard.up('ArrowRight');
    await expect(page.getByText(/Estado (jumping|falling)/)).toBeVisible();
  });

  test('does not expose the laboratory in the production boot', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('LABORATÓRIO DE MOVIMENTO')).toHaveCount(0);
  });
});
