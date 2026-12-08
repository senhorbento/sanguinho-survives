import { existsSync } from 'node:fs';

const snapshots = [
  'tests/e2e/visual.spec.ts-snapshots/boot-desktop-linux.png',
  'tests/e2e/visual.spec.ts-snapshots/boot-mobile-landscape-linux.png',
  'tests/e2e/visual.spec.ts-snapshots/boot-mobile-portrait-linux.png',
];

const missing = snapshots.filter(snapshot => !existsSync(snapshot));
if (missing.length > 0) {
  throw new Error(`Approved visual baselines are missing:\n${missing.join('\n')}`);
}

console.log(`Found ${snapshots.length} approved visual baselines.`);
