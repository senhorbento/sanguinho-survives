export const MOVEMENT_CONFIG_VERSION = 'movement-v1';

export type Ability = 'doubleJump' | 'wallJump' | 'climb' | 'crouch' | 'slide';
export type MovementState = 'grounded' | 'falling' | 'jumping' | 'wallJumping' | 'climbing' | 'crouching' | 'sliding';

export type MovementConfig = {
  version: string;
  runSpeed: number;
  acceleration: number;
  deceleration: number;
  gravity: number;
  jumpVelocity: number;
  doubleJumpVelocity: number;
  wallJumpVelocityX: number;
  wallJumpVelocityY: number;
  climbSpeed: number;
  coyoteTimeMs: number;
  jumpBufferMs: number;
  crouchSpeedMultiplier: number;
  slideSpeed: number;
  slideDurationMs: number;
  standingBox: { width: number; height: number };
  crouchingBox: { width: number; height: number };
  slidingBox: { width: number; height: number };
  safeMargin: number;
};

export const MOVEMENT_CONFIG: MovementConfig = {
  version: MOVEMENT_CONFIG_VERSION,
  runSpeed: 150,
  acceleration: 900,
  deceleration: 1100,
  gravity: 900,
  jumpVelocity: 330,
  doubleJumpVelocity: 300,
  wallJumpVelocityX: 210,
  wallJumpVelocityY: 315,
  climbSpeed: 100,
  coyoteTimeMs: 100,
  jumpBufferMs: 120,
  crouchSpeedMultiplier: 0.55,
  slideSpeed: 230,
  slideDurationMs: 420,
  standingBox: { width: 20, height: 34 },
  crouchingBox: { width: 20, height: 22 },
  slidingBox: { width: 28, height: 16 },
  safeMargin: 8,
};

export type MovementAbilities = Record<Ability, boolean>;
export const INITIAL_ABILITIES: MovementAbilities = { doubleJump: false, wallJump: false, climb: false, crouch: false, slide: false };

export type MovementInput = { left: boolean; right: boolean; jump: boolean; down: boolean; climb: boolean; slide: boolean; };
export const EMPTY_INPUT: MovementInput = { left: false, right: false, jump: false, down: false, climb: false, slide: false };

export type MovementBody = { x: number; y: number; velocityX: number; velocityY: number; grounded: boolean; touchingWall: -1 | 0 | 1; onLadder: boolean; ceilingBlocked: boolean; jumpsUsed?: number; };
export type MovementSnapshot = MovementBody & { state: MovementState; jumpsUsed: number; coyoteRemainingMs: number; jumpBufferRemainingMs: number; slideRemainingMs: number; box: { width: number; height: number } };

const approach = (value: number, target: number, amount: number): number => value < target ? Math.min(value + amount, target) : Math.max(value - amount, target);

export function simulateMovement(body: MovementBody, input: MovementInput, abilities: MovementAbilities, elapsedMs: number, config = MOVEMENT_CONFIG): MovementSnapshot {
  const dt = elapsedMs / 1000;
  const direction = Number(input.right) - Number(input.left);
  const targetSpeed = direction * config.runSpeed * (input.down && abilities.crouch ? config.crouchSpeedMultiplier : 1);
  const horizontalRate = direction === 0 ? config.deceleration : config.acceleration;
  const velocityX = approach(body.velocityX, targetSpeed, horizontalRate * dt);
  let velocityY = body.velocityY + config.gravity * dt;
  let grounded = body.grounded;
  let jumpsUsed = body.grounded ? 0 : body.jumpsUsed ?? 1;
  let state: MovementState = grounded ? 'grounded' : velocityY < 0 ? 'jumping' : 'falling';
  const jumpBufferRemainingMs = input.jump ? config.jumpBufferMs : 0;
  const coyoteRemainingMs = grounded ? config.coyoteTimeMs : Math.max(0, config.coyoteTimeMs - elapsedMs);
  const canJump = grounded || coyoteRemainingMs > 0 || (abilities.doubleJump && jumpsUsed < 2);

  if (input.jump && canJump) {
    if (grounded || coyoteRemainingMs > 0) {
      velocityY = -config.jumpVelocity;
      grounded = false;
      jumpsUsed = 1;
      state = 'jumping';
    } else if (abilities.doubleJump && jumpsUsed < 2) {
      velocityY = -config.doubleJumpVelocity;
      jumpsUsed = 2;
      state = 'jumping';
    }
  }
  if (!input.jump && velocityY < -80) velocityY += config.gravity * dt * 0.45;
  if (abilities.wallJump && input.jump && body.touchingWall !== 0 && !grounded) {
    velocityY = -config.wallJumpVelocityY;
    state = 'wallJumping';
  }
  if (abilities.climb && input.climb && body.onLadder) {
    velocityY = (Number(input.down) - Number(input.jump)) * config.climbSpeed;
    state = 'climbing';
  }
  if (abilities.slide && input.slide && grounded) state = 'sliding';
  else if (abilities.crouch && input.down && grounded) state = 'crouching';
  const box = state === 'sliding' ? config.slidingBox : state === 'crouching' ? config.crouchingBox : config.standingBox;
  if (body.ceilingBlocked && (state === 'crouching' || state === 'sliding')) state = 'crouching';

  return { ...body, velocityX, velocityY, x: body.x + velocityX * dt, y: body.y + velocityY * dt, grounded, state, jumpsUsed, coyoteRemainingMs, jumpBufferRemainingMs, slideRemainingMs: state === 'sliding' ? config.slideDurationMs : 0, box };
}

export type PhysicsCapabilities = {
  configVersion: string;
  units: 'pixels' | 'milliseconds';
  methodology: string;
  movement: { speed: number; acceleration: number; deceleration: number; gravity: number; climbSpeed: number };
  jumps: { singleHeight: number; singleDistance: number; doubleHeight: number; doubleDistance: number; wallJumpHeight: number; wallJumpDistance: number };
  collisionBoxes: { standing: MovementConfig['standingBox']; crouching: MovementConfig['crouchingBox']; sliding: MovementConfig['slidingBox'] };
  timing: { coyoteTimeMs: number; jumpBufferMs: number; slideDurationMs: number };
  safeLimits: { margin: number; maxJumpDistance: number; maxJumpHeight: number };
};

export function characterizePhysics(config = MOVEMENT_CONFIG): PhysicsCapabilities {
  const singleHeight = (config.jumpVelocity ** 2) / (2 * config.gravity);
  const doubleHeight = singleHeight + (config.doubleJumpVelocity ** 2) / (2 * config.gravity);
  return {
    configVersion: config.version,
    units: 'pixels',
    methodology: 'Deterministic fixed-step characterization from the active movement configuration; jump distances use horizontal speed over airborne duration and safe limits subtract the configured margin.',
    movement: { speed: config.runSpeed, acceleration: config.acceleration, deceleration: config.deceleration, gravity: config.gravity, climbSpeed: config.climbSpeed },
    jumps: {
      singleHeight,
      singleDistance: config.runSpeed * (2 * config.jumpVelocity / config.gravity),
      doubleHeight,
      doubleDistance: config.runSpeed * (2 * config.jumpVelocity / config.gravity + 2 * config.doubleJumpVelocity / config.gravity),
      wallJumpHeight: (config.wallJumpVelocityY ** 2) / (2 * config.gravity),
      wallJumpDistance: config.wallJumpVelocityX * (2 * config.wallJumpVelocityY / config.gravity),
    },
    collisionBoxes: { standing: config.standingBox, crouching: config.crouchingBox, sliding: config.slidingBox },
    timing: { coyoteTimeMs: config.coyoteTimeMs, jumpBufferMs: config.jumpBufferMs, slideDurationMs: config.slideDurationMs },
    safeLimits: { margin: config.safeMargin, maxJumpDistance: config.runSpeed * (2 * config.jumpVelocity / config.gravity) - config.safeMargin, maxJumpHeight: singleHeight - config.safeMargin },
  };
}
