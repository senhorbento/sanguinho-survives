import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests/e2e',
  testIgnore: ['**/fixtures/**', '**/helpers/**'],
  fullyParallel: true,
  expect: { toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css' } },
  use: { baseURL, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'reduce' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
  projects: [
    { name: 'desktop', testMatch: /desktop\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 1280, height: 720 } } },
    { name: 'mobile-landscape', testMatch: /mobile\/landscape\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } },
    { name: 'mobile-portrait', testMatch: /mobile\/portrait\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'shared-desktop', testMatch: /shared\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 1280, height: 720 } } },
    { name: 'shared-mobile-landscape', testMatch: /shared\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } },
    { name: 'shared-mobile-portrait', testMatch: /shared\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'shared-mobile-landscape', testMatch: /shared\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } },
    { name: 'shared-mobile-portrait', testMatch: /shared\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'visual-desktop', testMatch: /visual\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 1280, height: 720 } } },
    { name: 'visual-mobile-landscape', testMatch: /visual\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } },
    { name: 'visual-mobile-portrait', testMatch: /visual\/.*\.spec\.ts$/, use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
