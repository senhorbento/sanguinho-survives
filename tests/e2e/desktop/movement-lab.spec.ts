import { test, expect } from '../fixtures';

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
    await page.keyboard.down('Space');
    await expect.poll(() => page.locator('#movement-state').textContent()).toMatch(/Estado (jumping|falling)/);
    await page.keyboard.up('Space');
  });

  test('pauses and resumes the simulation', async ({ page }) => {
    await page.goto('/?lab=movement');
    await page.keyboard.press('Escape');
    await expect(page.locator('#movement-state')).toContainText('PAUSADO');
    await expect(page.locator('canvas')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#movement-state')).not.toContainText('PAUSADO');
  });

  test('enters the climb ladder with contextual W input', async ({ page }) => {
    await page.goto('/?lab=movement&start=climb');
    await page.keyboard.down('KeyW');
    await expect.poll(() => page.locator('#movement-state').textContent()).toContain('Estado climbing');
    const firstState = await page.locator('#movement-state').textContent();
    const firstY = Number(firstState?.match(/Y ([\d.]+)/)?.[1]);
    expect(firstY).toBeLessThan(283);
    expect(firstState).toContain('Estado climbing');
    await page.waitForTimeout(250);
    await page.keyboard.up('KeyW');
  });

  test('exposes a real Arcade body in the isolated POC', async ({ page }) => {
    await page.goto('http://127.0.0.1:4173/?lab=arcade-poc&debug=physics');
    await expect(page.locator('canvas')).toBeVisible();
    await expect(page.locator('#arcade-poc-state')).toContainText('ARCADE PHYSICS POC');
    await expect(page.locator('#arcade-poc-state')).toContainText('Contatos');
    await expect.poll(() => page.evaluate(() => window.__SANGUINHO_ARCADE_POC__)).toMatchObject({ mode: 'arcade-poc', onFloor: true });
    expect(await page.evaluate(() => window.__SANGUINHO_ARCADE_POC__)).toMatchObject({ blocked: expect.any(Object), touching: expect.any(Object), hitbox: { width: 20, height: 34 } });
  });

  test('uses Arcade gravity, jump, crouch, touch and replay controls', async ({ page }) => {
    await page.goto('http://127.0.0.1:4173/?lab=arcade-poc');
    await page.evaluate(() => window.__SANGUINHO_ARCADE_POC_API__?.startRecording());
    const beforeJump = await page.evaluate(() => window.__SANGUINHO_ARCADE_POC__);
    await page.keyboard.press('Space');
    expect(beforeJump?.mode).toBe('arcade-poc');
    expect(beforeJump?.diagnostics.onFloor).toBe(true);
    await expect.poll(() => page.evaluate(() => window.__SANGUINHO_ARCADE_POC__?.diagnostics.spaceEvents)).toBeGreaterThan(0);
    await expect.poll(() => page.evaluate(() => window.__SANGUINHO_ARCADE_POC__?.diagnostics.jumpAccepted)).toBe(true);
    await expect.poll(() => page.evaluate(() => window.__SANGUINHO_ARCADE_POC__?.diagnostics.velocityYAfterJump)).toBeLessThan(0);
    await expect.poll(() => page.evaluate(() => window.__SANGUINHO_ARCADE_POC__?.diagnostics.bodyVelocityY)).toBeLessThan(0);
    await expect.poll(() => page.evaluate(() => window.__SANGUINHO_ARCADE_POC__?.velocityY)).toBeLessThan(0);
    await page.keyboard.down('ArrowDown');
    await expect.poll(() => page.evaluate(() => window.__SANGUINHO_ARCADE_POC__?.hitbox)).toMatchObject({ width: 20, height: 22 });
    await page.keyboard.up('ArrowDown');
    const recording = await page.evaluate(() => window.__SANGUINHO_ARCADE_POC_API__?.stopRecording());
    expect(recording?.length).toBeGreaterThan(0);
    expect(recording).toBeDefined();
    await page.evaluate(frames => window.__SANGUINHO_ARCADE_POC_API__?.replay(frames), recording ?? []);
    await page.evaluate(() => window.__SANGUINHO_ARCADE_POC_API__?.restart());
    const touchResult = await page.evaluate(() => window.__SANGUINHO_ARCADE_POC__?.inputs);
    expect(touchResult).toMatchObject({ left: false, right: false });
  });
});
