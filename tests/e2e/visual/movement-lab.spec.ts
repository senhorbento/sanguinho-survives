import { test, expect } from '../fixtures';

test('@visual movement laboratory', async ({ page }) => {
  await page.goto('/?lab=movement&telemetry=off');
  await expect(page.locator('#movement-debug')).toContainText('LABORATÓRIO DE MOVIMENTO');
  await expect(page).toHaveScreenshot('movement-lab.png', { animations: 'disabled', maxDiffPixels: 150 });
});
