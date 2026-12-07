import { test, expect } from './fixtures';

test.describe('movement laboratory', () => {
  test('is development-only and exposes the movement overlay', async ({ page }) => {
    await page.goto('/?lab=movement');
    await expect(page.locator('#movement-state')).toContainText('LABORATÓRIO DE MOVIMENTO');
    await expect(page.locator('#game canvas')).toBeVisible();
    await expect(page.locator('#movement-state')).toContainText('Habilidades');
  });

  test('supports held keyboard movement and jump input', async ({ page }) => {
    await page.goto('/?lab=movement');
    await page.keyboard.down('ArrowRight');
    await expect.poll(() => page.locator('#movement-state').textContent()).toMatch(/VX [1-9]/);
    await page.keyboard.press('Space');
    await page.keyboard.up('ArrowRight');
    await expect(page.locator('#movement-state')).toContainText(/Estado (jumping|falling)/);
  });

  test('does not expose the laboratory in the production boot', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#movement-state')).toHaveCount(0);
  });
});
