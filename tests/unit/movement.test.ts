import { describe, expect, it } from 'vitest';
import { followCamera } from '../../src/core/camera';
import { LAB_GROUND, LAB_KILL_PLANE, LAB_LADDERS, LAB_PLATFORMS, LAB_REGIONS, LAB_SAFE_POINT, LAB_SOLIDS, LAB_WORLD_BOUNDS, LOWER_WORLD_LIMIT, ladderAt, layoutGeometryIsConsistent, regionsAreTraversable } from '../../src/core/lab-layout';
import { movingPlatformAt } from '../../src/core/lab-platforms';
import { shouldRenderMovementTelemetry, formatMovementTelemetry } from '../../src/core/telemetry';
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

  it('preserves floor contact through repeated posture transitions', () => {
    const floorY = 300;
    let snapshot = { ...grounded, y: floorY - MOVEMENT_CONFIG.standingBox.height / 2, box: MOVEMENT_CONFIG.standingBox };
    const enabled = { ...INITIAL_ABILITIES, crouch: true, slide: true };
    for (let index = 0; index < 8; index += 1) {
      snapshot = simulateMovement(snapshot, { ...EMPTY_INPUT, down: true }, enabled, 16);
      expect(snapshot.y + snapshot.box.height / 2).toBe(floorY);
      snapshot = simulateMovement(snapshot, { ...EMPTY_INPUT, slide: true, slidePressed: true }, enabled, 16);
      expect(snapshot.y + snapshot.box.height / 2).toBe(floorY);
      snapshot = simulateMovement(snapshot, EMPTY_INPUT, enabled, 16);
      expect(snapshot.y + snapshot.box.height / 2).toBe(floorY);
    }
  });

  it('preserves the floor contact while changing posture', () => {
    const floorY = 300;
    const standing = { ...grounded, y: floorY - MOVEMENT_CONFIG.standingBox.height / 2, box: MOVEMENT_CONFIG.standingBox };
    const crouching = simulateMovement(standing, { ...EMPTY_INPUT, down: true }, { ...INITIAL_ABILITIES, crouch: true }, 16);
    const standingAgain = simulateMovement(crouching, EMPTY_INPUT, { ...INITIAL_ABILITIES, crouch: true }, 16);
    const sliding = simulateMovement(standing, { ...EMPTY_INPUT, slide: true, slidePressed: true }, { ...INITIAL_ABILITIES, slide: true }, 16);
    expect(crouching.y + crouching.box.height / 2).toBe(floorY);
    expect(standingAgain.y + standingAgain.box.height / 2).toBe(floorY);
    expect(sliding.y + sliding.box.height / 2).toBe(floorY);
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

  it('keeps camera follow inside world bounds with smoothing', () => {
    const current = { x: 320, y: 180 };
    const moved = followCamera(current, { x: 1600, y: 600 }, { left: 0, right: 1920, top: 0, bottom: 720 });
    expect(moved.x).toBeGreaterThan(current.x);
    expect(moved.y).toBeGreaterThan(current.y);
    expect(moved.x).toBeLessThanOrEqual(1600);
    expect(moved.y).toBeLessThanOrEqual(540);
  });

  it('keeps recovery on the ground and moving platforms deterministic', () => {
    expect(LAB_SAFE_POINT.y + MOVEMENT_CONFIG.standingBox.height / 2).toBe(300);
    expect(movingPlatformAt(0)).toEqual(movingPlatformAt(2400));
    expect(movingPlatformAt(1200).x).toBe(3840);
    expect(movingPlatformAt(600).x).toBe(3760);
  });

  it('defines complete player instructions for every laboratory region', () => {
    expect(LAB_REGIONS.every(region => region.instructions.length > 0 && region.objective.length > 0 && region.expected.length > 0)).toBe(true);
  });

  it('keeps laboratory geometry aligned, bounded, and traversable', () => {
    expect(layoutGeometryIsConsistent()).toBe(true);
    expect(regionsAreTraversable()).toBe(true);
    expect(LAB_SOLIDS.every(surface => surface.x >= LAB_WORLD_BOUNDS.left && surface.x + surface.width <= LAB_WORLD_BOUNDS.right)).toBe(true);
    expect(LAB_PLATFORMS.every((platform, index) => {
      return LAB_PLATFORMS.every((other, otherIndex) => {
        if (index === otherIndex) return true;
        return platform.x + platform.width <= other.x || other.x + other.width <= platform.x || platform.y + platform.height <= other.y || other.y + other.height <= platform.y;
      });
    })).toBe(true);
  });

  it('keeps every rendered surface above the explicit lower render limit', () => {
    expect(LAB_WORLD_BOUNDS.bottom).toBe(LOWER_WORLD_LIMIT);
    expect(LAB_KILL_PLANE).toBeGreaterThan(LOWER_WORLD_LIMIT);
    expect(layoutGeometryIsConsistent()).toBe(true);
    expect([...LAB_PLATFORMS, ...LAB_LADDERS, ...LAB_SOLIDS].every(surface => surface.y + surface.height <= LOWER_WORLD_LIMIT)).toBe(true);
  });

  it('moves continuously while climbing and ignores floor grounding', () => {
    const climbing = simulateMovement({ ...grounded, onLadder: true, y: 283 }, { ...EMPTY_INPUT, climb: true, jump: true }, { ...INITIAL_ABILITIES, climb: true }, 100);
    expect(climbing.state).toBe('climbing');
    expect(climbing.y).toBe(273);
    expect(climbing.grounded).toBe(false);
  });

  it('lands on a platform when descending even if velocity sign changes', () => {
    const world = { solids: [{ x: 40, y: 100, width: 120, height: 12 }], bounds: { left: 0, right: 400, top: 0, bottom: 340 } };
    const result = resolveMovementCollisions({ previousX: 80, previousY: 70, nextX: 80, nextY: 110, snapshot: { ...grounded, x: 80, y: 110, velocityY: -1, grounded: false, box: MOVEMENT_CONFIG.standingBox }, world });
    expect(result.grounded).toBe(true);
    expect(result.y).toBe(83);
  });

  it('keeps ladders reachable and separate from solid collision geometry', () => {
    const climbRegion = LAB_REGIONS.find(region => region.name === 'Climb');
    const ladder = LAB_LADDERS[0];
    expect(climbRegion).toBeDefined();
    expect(ladder).toBeDefined();
    if (!climbRegion || !ladder) return;
    expect(ladder.region).toBe('Climb');
    expect(ladder.x >= climbRegion.left && ladder.x + ladder.width <= climbRegion.right).toBe(true);
    expect(LAB_SOLIDS).not.toContain(ladder);
    expect(ladderAt(ladder.x + ladder.width / 2, 270, 20, 34)).toBe(ladder);
    expect(LAB_GROUND.y + LAB_GROUND.height).toBeLessThan(980);
  });

  it('keeps telemetry parsing deterministic and Node-safe', () => {
    expect(shouldRenderMovementTelemetry()).toBe(true);
    expect(shouldRenderMovementTelemetry('?telemetry=off')).toBe(false);
    expect(shouldRenderMovementTelemetry('?telemetry=invalid')).toBe(true);
    expect(shouldRenderMovementTelemetry('?telemetry=off&telemetry=on')).toBe(false);
    expect(formatMovementTelemetry(60, 16.667)).toBe('FPS 60  timestep 16.67ms');
  });
});
