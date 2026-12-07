export const MOVEMENT_CONFIG_VERSION = 'movement-v2';

export type Ability = 'doubleJump' | 'wallJump' | 'climb' | 'crouch' | 'slide';
export type MovementState = 'idle' | 'walking' | 'jumping' | 'falling' | 'doubleJumping' | 'wallJumping' | 'climbing' | 'crouching' | 'sliding';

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
  variableJumpGravityMultiplier: number;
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
  acceleration: 630,
  deceleration: 770,
  gravity: 900,
  jumpVelocity: 330,
  doubleJumpVelocity: 300,
  wallJumpVelocityX: 210,
  wallJumpVelocityY: 315,
  climbSpeed: 100,
  coyoteTimeMs: 100,
  jumpBufferMs: 120,
  variableJumpGravityMultiplier: 2.2,
  crouchSpeedMultiplier: 0.55,
  slideSpeed: 276,
  slideDurationMs: 420,
  standingBox: { width: 20, height: 34 },
  crouchingBox: { width: 20, height: 22 },
  slidingBox: { width: 28, height: 16 },
  safeMargin: 8,
};

export type MovementAbilities = Record<Ability, boolean>;
export const INITIAL_ABILITIES: MovementAbilities = { doubleJump: false, wallJump: false, climb: false, crouch: false, slide: false };

export type MovementInput = { left: boolean; right: boolean; jump: boolean; jumpPressed: boolean; down: boolean; climb: boolean; slide: boolean; slidePressed: boolean; };
export const EMPTY_INPUT: MovementInput = { left: false, right: false, jump: false, jumpPressed: false, down: false, climb: false, slide: false, slidePressed: false };

export type MovementBody = { x: number; y: number; velocityX: number; velocityY: number; grounded: boolean; touchingWall: -1 | 0 | 1; onLadder: boolean; ceilingBlocked: boolean; jumpsUsed: number; coyoteRemainingMs: number; jumpBufferRemainingMs: number; slideRemainingMs: number; state: MovementState; };
export type MovementSnapshot = MovementBody & { box: { width: number; height: number } };

const approach = (value: number, target: number, amount: number): number => value < target ? Math.min(value + amount, target) : Math.max(value - amount, target);

export function initialMovementBody(x = 0, y = 0): MovementBody {
  return { x, y, velocityX: 0, velocityY: 0, grounded: true, touchingWall: 0, onLadder: false, ceilingBlocked: false, jumpsUsed: 0, coyoteRemainingMs: 0, jumpBufferRemainingMs: 0, slideRemainingMs: 0, state: 'idle' };
}

export function simulateMovement(body: MovementBody, input: MovementInput, abilities: MovementAbilities, elapsedMs: number, config = MOVEMENT_CONFIG): MovementSnapshot {
  const dt = elapsedMs / 1000;
  const direction = Number(input.right) - Number(input.left);
  const crouching = abilities.crouch && input.down && body.grounded;
  const targetSpeed = direction * config.runSpeed * (crouching ? config.crouchSpeedMultiplier : 1);
  const horizontalRate = direction === 0 ? config.deceleration : config.acceleration;
  let velocityX = approach(body.velocityX, targetSpeed, horizontalRate * dt);
  let velocityY = body.velocityY;
  let grounded = body.grounded;
  let jumpsUsed = body.grounded ? 0 : body.jumpsUsed;
  let coyoteRemainingMs = grounded ? config.coyoteTimeMs : Math.max(0, body.coyoteRemainingMs - elapsedMs);
  let jumpBufferRemainingMs = input.jumpPressed ? config.jumpBufferMs : Math.max(0, body.jumpBufferRemainingMs - elapsedMs);
  let slideRemainingMs = Math.max(0, body.slideRemainingMs - elapsedMs);
  let state: MovementState = grounded ? (direction === 0 ? 'idle' : 'walking') : body.state === 'doubleJumping' ? 'doubleJumping' : velocityY < 0 ? 'jumping' : 'falling';

  if (input.jumpPressed) jumpBufferRemainingMs = config.jumpBufferMs;
  const canGroundJump = grounded || coyoteRemainingMs > 0;
  const canDoubleJump = abilities.doubleJump && !grounded && jumpsUsed === 1 && coyoteRemainingMs === 0;
  if (input.jumpPressed && canGroundJump) {
    velocityY = -config.jumpVelocity;
    grounded = false;
    jumpsUsed = 1;
    coyoteRemainingMs = 0;
    jumpBufferRemainingMs = 0;
    state = 'jumping';
  } else if (input.jumpPressed && canDoubleJump) {
    velocityY = -config.doubleJumpVelocity;
    jumpsUsed = 2;
    jumpBufferRemainingMs = 0;
    state = 'doubleJumping';
  } else if (abilities.wallJump && input.jumpPressed && body.touchingWall !== 0 && !grounded) {
    velocityX = -body.touchingWall * config.wallJumpVelocityX;
    velocityY = -config.wallJumpVelocityY;
    state = 'wallJumping';
  }
  if (!input.jump && velocityY < 0) velocityY += config.gravity * (config.variableJumpGravityMultiplier - 1) * dt;
  velocityY += config.gravity * dt;
  if (abilities.climb && input.climb && body.onLadder) {
    velocityY = (Number(input.down) - Number(input.jump)) * config.climbSpeed;
    state = 'climbing';
  }
  if (abilities.slide && input.slidePressed && grounded && slideRemainingMs === 0) {
    slideRemainingMs = config.slideDurationMs;
    state = 'sliding';
  } else if (slideRemainingMs > 0) state = 'sliding';
  else if (crouching) state = 'crouching';
  if (body.ceilingBlocked && (state === 'crouching' || state === 'sliding')) state = 'crouching';
  return { ...body, velocityX, velocityY, x: body.x + velocityX * dt, y: body.y + velocityY * dt, grounded, state, jumpsUsed, coyoteRemainingMs, jumpBufferRemainingMs, slideRemainingMs, box: state === 'sliding' ? config.slidingBox : state === 'crouching' ? config.crouchingBox : config.standingBox };
}

export type PhysicsCapabilities = { configVersion: string; units: 'pixels' | 'milliseconds'; methodology: string; movement: { speed: number; acceleration: number; deceleration: number; gravity: number; climbSpeed: number }; jumps: { singleHeight: number; singleDistance: number; doubleHeight: number; doubleDistance: number; wallJumpHeight: number; wallJumpDistance: number }; collisionBoxes: { standing: MovementConfig['standingBox']; crouching: MovementConfig['crouchingBox']; sliding: MovementConfig['slidingBox'] }; timing: { coyoteTimeMs: number; jumpBufferMs: number; slideDurationMs: number }; safeLimits: { margin: number; maxJumpDistance: number; maxJumpHeight: number }; };

export function characterizePhysics(config = MOVEMENT_CONFIG): PhysicsCapabilities {
  const singleHeight = (config.jumpVelocity ** 2) / (2 * config.gravity);
  const doubleHeight = singleHeight + (config.doubleJumpVelocity ** 2) / (2 * config.gravity);
  return { configVersion: config.version, units: 'pixels', methodology: 'Deterministic fixed-step characterization from the active movement configuration with held-jump release gravity and safe limits subtracting the configured margin.', movement: { speed: config.runSpeed, acceleration: config.acceleration, deceleration: config.deceleration, gravity: config.gravity, climbSpeed: config.climbSpeed }, jumps: { singleHeight, singleDistance: config.runSpeed * (2 * config.jumpVelocity / config.gravity), doubleHeight, doubleDistance: config.runSpeed * (2 * config.jumpVelocity / config.gravity + 2 * config.doubleJumpVelocity / config.gravity), wallJumpHeight: (config.wallJumpVelocityY ** 2) / (2 * config.gravity), wallJumpDistance: config.wallJumpVelocityX * (2 * config.wallJumpVelocityY / config.gravity) }, collisionBoxes: { standing: config.standingBox, crouching: config.crouchingBox, sliding: config.slidingBox }, timing: { coyoteTimeMs: config.coyoteTimeMs, jumpBufferMs: config.jumpBufferMs, slideDurationMs: config.slideDurationMs }, safeLimits: { margin: config.safeMargin, maxJumpDistance: config.runSpeed * (2 * config.jumpVelocity / config.gravity) - config.safeMargin, maxJumpHeight: singleHeight - config.safeMargin } };
}
