import { describe, expect, it } from 'vitest';
import { characterizePhysics, EMPTY_INPUT, INITIAL_ABILITIES, MOVEMENT_CONFIG, simulateMovement, type MovementBody } from '../../src/core/movement';

const grounded: MovementBody = { x: 0, y: 0, velocityX: 0, velocityY: 0, grounded: true, touchingWall: 0, onLadder: false, ceilingBlocked: false, jumpsUsed: 0, coyoteRemainingMs: 0, jumpBufferRemainingMs: 0, slideRemainingMs: 0, state: 'idle' };

describe('movement contracts', () => {
  it('accelerates and decelerates toward the configured run speed', () => {
    const moving = simulateMovement(grounded, { ...EMPTY_INPUT, right: true }, INITIAL_ABILITIES, 100);
    const stopped = simulateMovement(moving, EMPTY_INPUT, INITIAL_ABILITIES, 100);
    expect(moving.velocityX).toBe(63);
    expect(stopped.velocityX).toBe(0);
  });

  it('locks double jump until the ability is enabled', () => {
    const first = simulateMovement(grounded, { ...EMPTY_INPUT, jump: true, jumpPressed: true }, INITIAL_ABILITIES, 16);
    const held = simulateMovement(first, { ...EMPTY_INPUT, jump: true, jumpPressed: false }, { ...INITIAL_ABILITIES, doubleJump: true }, 16);
    const locked = simulateMovement({ ...held, grounded: false, coyoteRemainingMs: 0 }, { ...EMPTY_INPUT, jump: true, jumpPressed: true }, INITIAL_ABILITIES, 200);
    const unlocked = simulateMovement({ ...held, grounded: false, coyoteRemainingMs: 0 }, { ...EMPTY_INPUT, jump: true, jumpPressed: true }, { ...INITIAL_ABILITIES, doubleJump: true }, 16);
    expect(held.jumpsUsed).toBe(1);
    expect(locked.jumpsUsed).toBe(1);
    expect(unlocked.jumpsUsed).toBe(2);
  });

  it('keeps crouching continuous and triggers slide once per activation', () => {
    const crouched = simulateMovement(grounded, { ...EMPTY_INPUT, down: true }, { ...INITIAL_ABILITIES, crouch: true }, 16);
    const sliding = simulateMovement(grounded, { ...EMPTY_INPUT, slide: true, slidePressed: true }, { ...INITIAL_ABILITIES, slide: true }, 16);
    const heldSlide = simulateMovement(sliding, { ...EMPTY_INPUT, slide: true, slidePressed: false }, { ...INITIAL_ABILITIES, slide: true }, 16);
    expect(crouched.box).toEqual(MOVEMENT_CONFIG.crouchingBox);
    expect(sliding.box).toEqual(MOVEMENT_CONFIG.slidingBox);
    expect(heldSlide.slideRemainingMs).toBeLessThan(sliding.slideRemainingMs);
    expect(MOVEMENT_CONFIG.slideSpeed).toBe(276);
  });

  it('produces deterministic measurable capabilities from the active configuration', () => {
    const first = characterizePhysics();
    const second = characterizePhysics();
    expect(first).toEqual(second);
    expect(first.configVersion).toBe(MOVEMENT_CONFIG.version);
    expect(first.safeLimits.maxJumpDistance).toBeLessThan(first.jumps.singleDistance);
  });
});
