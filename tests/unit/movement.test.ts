import { describe, expect, it } from 'vitest';
import { characterizePhysics, EMPTY_INPUT, INITIAL_ABILITIES, MOVEMENT_CONFIG, resolveMovementCollisions, simulateMovement, type MovementBody } from '../../src/core/movement';

const grounded: MovementBody = { x: 0, y: 0, velocityX: 0, velocityY: 0, grounded: true, touchingWall: 0, onLadder: false, ceilingBlocked: false, jumpsUsed: 0, coyoteRemainingMs: 0, jumpBufferRemainingMs: 0, slideRemainingMs: 0, state: 'idle' };

describe('movement contracts', () => {
  it('accelerates and decelerates toward the configured run speed', () => {
    const moving = simulateMovement(grounded, { ...EMPTY_INPUT, right: true }, INITIAL_ABILITIES, 100);
    const stopped = simulateMovement(moving, EMPTY_INPUT, INITIAL_ABILITIES, 100);
    expect(moving.velocityX).toBe(63);
    expect(stopped.velocityX).toBe(0);
  });

  it('preserves coyote time and consumes buffered jumps on landing', () => {
    const airborne = { ...grounded, grounded: false, coyoteRemainingMs: MOVEMENT_CONFIG.coyoteTimeMs };
    const coyote = simulateMovement(airborne, { ...EMPTY_INPUT, jumpPressed: true, jump: true }, INITIAL_ABILITIES, 16);
    const buffered = simulateMovement({ ...grounded, grounded: true, jumpBufferRemainingMs: MOVEMENT_CONFIG.jumpBufferMs }, { ...EMPTY_INPUT }, INITIAL_ABILITIES, 16);
    expect(coyote.state).toBe('jumping');
    expect(buffered.state).toBe('jumping');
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

  it('keeps crouching stable across consecutive frames and preserves feet', () => {
    const crouched = simulateMovement(grounded, { ...EMPTY_INPUT, down: true }, { ...INITIAL_ABILITIES, crouch: true }, 16);
    const held = simulateMovement(crouched, { ...EMPTY_INPUT, down: true }, { ...INITIAL_ABILITIES, crouch: true }, 5000);
    expect(crouched.state).toBe('crouching');
    expect(held.state).toBe('crouching');
    expect(held.box).toEqual(MOVEMENT_CONFIG.crouchingBox);
    expect(held.y + held.box.height / 2).toBe(crouched.y + crouched.box.height / 2);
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

  it('resolves platform, wall, ceiling, boundary, and moving-platform collisions', () => {
    const world = {
      solids: [
        { x: 40, y: 100, width: 120, height: 12 },
        { x: 180, y: 40, width: 12, height: 120 },
        { x: 40, y: 20, width: 120, height: 12 },
      ],
      movingPlatforms: [{ x: 260, y: 180, width: 80, height: 12 }],
      bounds: { left: 0, right: 400, top: 0, bottom: 300 },
    };
    const landing = resolveMovementCollisions({ previousX: 80, previousY: 80, nextX: 80, nextY: 100, snapshot: { ...grounded, x: 80, y: 100, velocityY: 120, grounded: false, box: MOVEMENT_CONFIG.standingBox }, world });
    const wall = resolveMovementCollisions({ previousX: 170, previousY: 150, nextX: 190, nextY: 150, snapshot: { ...grounded, x: 190, y: 150, velocityX: 120, grounded: false, box: MOVEMENT_CONFIG.standingBox }, world });
    const ceiling = resolveMovementCollisions({ previousX: 80, previousY: 60, nextX: 80, nextY: 35, snapshot: { ...grounded, x: 80, y: 35, velocityY: -120, grounded: false, box: MOVEMENT_CONFIG.standingBox }, world });
    const moving = resolveMovementCollisions({ previousX: 280, previousY: 140, nextX: 280, nextY: 170, snapshot: { ...grounded, x: 280, y: 160, velocityY: 120, grounded: false, box: MOVEMENT_CONFIG.standingBox }, world });
    expect(landing.grounded).toBe(true);
    expect(landing.velocityY).toBe(0);
    expect(wall.touchingWall).toBe(1);
    expect(wall.velocityX).toBe(0);
    expect(ceiling.ceilingBlocked).toBe(true);
    expect(ceiling.velocityY).toBe(0);
    expect(moving.grounded).toBe(true);
  });

  it('prevents high-speed tunneling through a platform', () => {
    const world = { solids: [{ x: 40, y: 100, width: 120, height: 12 }], bounds: { left: 0, right: 400, top: 0, bottom: 300 } };
    const result = resolveMovementCollisions({ previousX: 80, previousY: 0, nextX: 80, nextY: 120, snapshot: { ...grounded, x: 80, y: 120, velocityY: 1200, grounded: false, box: MOVEMENT_CONFIG.standingBox }, world });
    expect(result.grounded).toBe(true);
    expect(result.y).toBe(83);
  });

  it('produces deterministic measurable capabilities from the active configuration', () => {
    const first = characterizePhysics();
    const second = characterizePhysics();
    expect(first).toEqual(second);
    expect(first.configVersion).toBe(MOVEMENT_CONFIG.version);
    expect(first.safeLimits.maxJumpDistance).toBeLessThan(first.jumps.singleDistance);
  });
});
