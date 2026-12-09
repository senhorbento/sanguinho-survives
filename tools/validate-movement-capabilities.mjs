import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const sourcePath = new URL('../src/core/movement.ts', import.meta.url);
const profilePath = new URL('../data/movement-capabilities.json', import.meta.url);
const source = await readFile(sourcePath, 'utf8');
const profile = JSON.parse(await readFile(profilePath, 'utf8'));
const version = source.match(/MOVEMENT_CONFIG_VERSION = '([^']+)'/)?.[1];
if (!version || profile.configVersion !== version) throw new Error(`Movement capability version mismatch: ${profile.configVersion} !== ${version}`);
const config = Object.fromEntries([...source.matchAll(/\n  ([a-zA-Z]+): (?:'([^']+)'|(\d+(?:\.\d+)?)),/g)].map(([, key, stringValue, numberValue]) => [key, stringValue ?? Number(numberValue)]));
for (const [name, property] of [['standingBox', 'standingBox'], ['crouchingBox', 'crouchingBox'], ['slidingBox', 'slidingBox']]) {
  const match = source.match(new RegExp(`${property}: \\{ width: (\\d+), height: (\\d+) \\}`));
  if (!match) throw new Error(`Missing movement box configuration: ${name}`);
  config[`${name}Width`] = Number(match[1]);
  config[`${name}Height`] = Number(match[2]);
}
const canonicalConfig = JSON.stringify(config);
const hash = createHash('sha256').update(canonicalConfig).digest('hex');
if (profile.physicsConfigHash !== hash) throw new Error(`Movement capability hash mismatch: ${profile.physicsConfigHash} !== ${hash}`);
const expected = {
  movement: { speed: config.runSpeed, acceleration: config.acceleration, deceleration: config.deceleration, gravity: config.gravity, climbSpeed: config.climbSpeed },
  timing: { coyoteTimeMs: config.coyoteTimeMs, jumpBufferMs: config.jumpBufferMs, slideDurationMs: config.slideDurationMs },
  slide: { speed: config.slideSpeed },
  collisionBoxes: { standing: { width: config.standingBoxWidth, height: config.standingBoxHeight }, crouching: { width: config.crouchingBoxWidth, height: config.crouchingBoxHeight }, sliding: { width: config.slidingBoxWidth, height: config.slidingBoxHeight } },
  safeLimits: { margin: config.safeMargin },
};
for (const [section, values] of Object.entries(expected)) for (const [key, value] of Object.entries(values)) {
  const actual = profile[section]?.[key];
  if (typeof value === 'object' ? JSON.stringify(actual) !== JSON.stringify(value) : actual !== value) throw new Error(`Movement capability mismatch at ${section}.${key}`);
}
console.log(`Validated movement capabilities ${version} (${hash}).`);
