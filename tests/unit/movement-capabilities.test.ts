import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const source = await readFile(new URL('../../src/core/movement.ts', import.meta.url), 'utf8');
const profile = JSON.parse(await readFile(new URL('../../data/movement-capabilities.json', import.meta.url), 'utf8'));

function canonicalHash(overrides: Record<string, string | number> = {}): string {
  const config = Object.fromEntries([...source.matchAll(/\n {2}([a-zA-Z]+): (?:'([^']+)'|(\d+(?:\.\d+)?)),/g)].map(([, key, stringValue, numberValue]) => [key, stringValue ?? Number(numberValue)]));
  for (const property of ['standingBox', 'crouchingBox', 'slidingBox']) {
    const match = source.match(new RegExp(`${property}: \\{ width: (\\d+), height: (\\d+) \\}`));
    if (!match) throw new Error(`Missing movement box configuration: ${property}`);
    config[`${property}Width`] = Number(match[1]);
    config[`${property}Height`] = Number(match[2]);
  }
  return createHash('sha256').update(JSON.stringify({ ...config, ...overrides })).digest('hex');
}

describe('movement capability contract', () => {
  it('matches the active configuration hash', () => {
    expect(profile.physicsConfigHash).toBe(canonicalHash());
  });

  it('rejects a changed collision box in the canonical hash', () => {
    expect(profile.physicsConfigHash).not.toBe(canonicalHash({ standingBoxWidth: 999 }));
  });
});
