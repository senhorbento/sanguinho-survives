import { test as base } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    const consoleErrors: string[] = [];
    const pageErrors: Error[] = [];
    const failedRequests: string[] = [];

    page.on('console', message => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', error => pageErrors.push(error));
    page.on('requestfailed', request => failedRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText ?? 'unknown error'}`));

    await use(page);

    const failures = [
      ...consoleErrors.map(error => `console.error: ${error}`),
      ...pageErrors.map(error => `uncaught exception: ${error.message}`),
      ...failedRequests.map(error => `request failed: ${error}`),
    ];
    if (failures.length > 0) testInfo.attachments.push({ name: 'browser-errors', contentType: 'text/plain', body: Buffer.from(failures.join('\n')) });
    if (failures.length > 0) throw new Error(failures.join('\n'));
  },
});

export { expect } from '@playwright/test';
