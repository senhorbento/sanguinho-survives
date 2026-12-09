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
export type CollisionRect = { x: number; y: number; width: number; height: number; oneWay?: boolean };
export type CollisionWorld = { solids: CollisionRect[]; movingPlatforms?: CollisionRect[]; bounds: { left: number; right: number; top: number; bottom: number } };
export type CollisionStep = { previousX: number; previousY: number; nextX: number; nextY: number; snapshot: MovementSnapshot; world: CollisionWorld };

const overlaps = (a: CollisionRect, b: CollisionRect): boolean => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

export function resolveMovementCollisions(step: CollisionStep): MovementSnapshot {
  const { snapshot, world } = step;
  const halfWidth = snapshot.box.width / 2;
  const halfHeight = snapshot.box.height / 2;
  const previous: CollisionRect = { x: step.previousX - halfWidth, y: step.previousY - halfHeight, width: snapshot.box.width, height: snapshot.box.height };
  const current: CollisionRect = { x: step.nextX - halfWidth, y: step.nextY - halfHeight, width: snapshot.box.width, height: snapshot.box.height };
  const obstacles = snapshot.state === 'climbing'
    ? [...world.solids.filter(obstacle => obstacle.y + obstacle.height < world.bounds.bottom), ...(world.movingPlatforms ?? [])]
    : [...world.solids, ...(world.movingPlatforms ?? [])];
  let x = step.nextX;
  let y = step.nextY;
  let velocityX = snapshot.velocityX;
  let velocityY = snapshot.velocityY;
  let grounded = false;
  let touchingWall: -1 | 0 | 1 = 0;
  let ceilingBlocked = false;

  for (const obstacle of obstacles) {
    if (!overlaps(current, obstacle)) continue;
    const obstacleBottom = obstacle.y + obstacle.height;
    const obstacleRight = obstacle.x + obstacle.width;
    const descending = step.nextY >= step.previousY;
    const crossedTop = previous.y + previous.height <= obstacle.y && current.y + current.height >= obstacle.y;
    if (descending && crossedTop) {
      y = obstacle.y - halfHeight;
      velocityY = 0;
      grounded = true;
    } else if (!descending && previous.y >= obstacleBottom && current.y <= obstacleBottom) {
      y = obstacleBottom + halfHeight;
      velocityY = 0;
      ceilingBlocked = true;
    } else if (snapshot.velocityX > 0 && previous.x + previous.width <= obstacle.x && current.x + current.width >= obstacle.x) {
      x = obstacle.x - halfWidth;
      velocityX = 0;
      touchingWall = 1;
    } else if (snapshot.velocityX < 0 && previous.x >= obstacleRight && current.x <= obstacleRight) {
      x = obstacleRight + halfWidth;
      velocityX = 0;
      touchingWall = -1;
    }
  }

  const left = world.bounds.left + halfWidth;
  const right = world.bounds.right - halfWidth;
  const top = world.bounds.top + halfHeight;
  const bottom = world.bounds.bottom - halfHeight;
  if (x < left) { x = left; velocityX = Math.max(0, velocityX); touchingWall = -1; }
  if (x > right) { x = right; velocityX = Math.min(0, velocityX); touchingWall = 1; }
  if (y < top) { y = top; velocityY = Math.max(0, velocityY); ceilingBlocked = true; }
  if (y > bottom) { y = bottom; velocityY = Math.min(0, velocityY); grounded = true; }

  return { ...snapshot, x, y, velocityX, velocityY, grounded, touchingWall, ceilingBlocked, jumpsUsed: grounded ? 0 : snapshot.jumpsUsed };
}

const approach = (value: number, target: number, amount: number): number => value < target ? Math.min(value + amount, target) : Math.max(value - amount, target);

export function initialMovementBody(x = 0, y = 0): MovementBody {
  return { x, y, velocityX: 0, velocityY: 0, grounded: true, touchingWall: 0, onLadder: false, ceilingBlocked: false, jumpsUsed: 0, coyoteRemainingMs: 0, jumpBufferRemainingMs: 0, slideRemainingMs: 0, state: 'idle' };
}

export function simulateMovement(body: MovementBody, input: MovementInput, abilities: MovementAbilities, elapsedMs: number, config = MOVEMENT_CONFIG): MovementSnapshot {
  const dt = elapsedMs / 1000;
  const direction = Number(input.right) - Number(input.left);
  const crouching = abilities.crouch && input.down && body.grounded;
  const targetSpeed = direction * config.runSpeed * (crouching ? config.crouchSpeedMultiplier : 1);
  const previousBox = body.state === 'crouching' ? config.crouchingBox : body.state === 'sliding' ? config.slidingBox : config.standingBox;
  const previousFootY = body.y + previousBox.height / 2;
  const horizontalRate = direction === 0 ? config.deceleration : config.acceleration;
  let velocityX = approach(body.velocityX, targetSpeed, horizontalRate * dt);
  let velocityY = body.velocityY;
  let grounded = body.grounded;
  let jumpsUsed = body.grounded ? 0 : body.jumpsUsed;
  let coyoteRemainingMs = body.grounded ? config.coyoteTimeMs : Math.max(0, body.coyoteRemainingMs - elapsedMs);
  let jumpBufferRemainingMs = input.jumpPressed ? config.jumpBufferMs : Math.max(0, body.jumpBufferRemainingMs - elapsedMs);
  let slideRemainingMs = Math.max(0, body.slideRemainingMs - elapsedMs);
  let state: MovementState = grounded ? (direction === 0 ? 'idle' : 'walking') : body.state === 'doubleJumping' ? 'doubleJumping' : velocityY < 0 ? 'jumping' : 'falling';

  if (input.jumpPressed) jumpBufferRemainingMs = config.jumpBufferMs;
  const jumpRequested = input.jumpPressed || jumpBufferRemainingMs > 0;
  const canGroundJump = grounded || coyoteRemainingMs > 0;
  const canDoubleJump = abilities.doubleJump && !grounded && jumpsUsed === 1 && coyoteRemainingMs === 0;
  if (jumpRequested && canGroundJump) {
    velocityY = -config.jumpVelocity;
    grounded = false;
    jumpsUsed = 1;
    coyoteRemainingMs = 0;
    jumpBufferRemainingMs = 0;
    state = 'jumping';
  } else if (jumpRequested && canDoubleJump) {
    velocityY = -config.doubleJumpVelocity;
    jumpsUsed = 2;
    jumpBufferRemainingMs = 0;
    state = 'doubleJumping';
  } else if (abilities.wallJump && jumpRequested && body.touchingWall !== 0 && !grounded) {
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
    velocityX = direction === 0 ? (body.velocityX < 0 ? -config.slideSpeed : config.slideSpeed) : Math.sign(direction) * config.slideSpeed;
    state = 'sliding';
  } else if (slideRemainingMs > 0) {
    velocityX = body.velocityX < 0 ? -config.slideSpeed : config.slideSpeed;
    state = 'sliding';
  }
  else if (crouching) state = 'crouching';
  if (body.ceilingBlocked && (state === 'crouching' || state === 'sliding')) state = 'crouching';
  const box = state === 'sliding' ? config.slidingBox : state === 'crouching' ? config.crouchingBox : config.standingBox;
  const postureChangesOnGround = grounded && (state === 'crouching' || state === 'sliding' || body.state === 'crouching' || body.state === 'sliding');
  const nextY = postureChangesOnGround ? previousFootY - box.height / 2 : body.y + velocityY * dt;
  return { ...body, velocityX, velocityY, x: body.x + velocityX * dt, y: nextY, grounded: state === 'climbing' ? false : grounded, state, jumpsUsed, coyoteRemainingMs, jumpBufferRemainingMs, slideRemainingMs, box };
}

export type PhysicsCapabilities = { configVersion: string; units: 'pixels' | 'milliseconds'; methodology: string; movement: { speed: number; acceleration: number; deceleration: number; gravity: number; climbSpeed: number }; jumps: { singleHeight: number; singleDistance: number; doubleHeight: number; doubleDistance: number; wallJumpHeight: number; wallJumpDistance: number }; collisionBoxes: { standing: MovementConfig['standingBox']; crouching: MovementConfig['crouchingBox']; sliding: MovementConfig['slidingBox'] }; timing: { coyoteTimeMs: number; jumpBufferMs: number; slideDurationMs: number }; safeLimits: { margin: number; maxJumpDistance: number; maxJumpHeight: number }; };

export function characterizePhysics(config = MOVEMENT_CONFIG): PhysicsCapabilities {
  const singleHeight = (config.jumpVelocity ** 2) / (2 * config.gravity);
  const doubleHeight = singleHeight + (config.doubleJumpVelocity ** 2) / (2 * config.gravity);
  return { configVersion: config.version, units: 'pixels', methodology: 'Deterministic fixed-step characterization from the active movement configuration with held-jump release gravity and safe limits subtracting the configured margin.', movement: { speed: config.runSpeed, acceleration: config.acceleration, deceleration: config.deceleration, gravity: config.gravity, climbSpeed: config.climbSpeed }, jumps: { singleHeight, singleDistance: config.runSpeed * (2 * config.jumpVelocity / config.gravity), doubleHeight, doubleDistance: config.runSpeed * (2 * config.jumpVelocity / config.gravity + 2 * config.doubleJumpVelocity / config.gravity), wallJumpHeight: (config.wallJumpVelocityY ** 2) / (2 * config.gravity), wallJumpDistance: config.wallJumpVelocityX * (2 * config.wallJumpVelocityY / config.gravity) }, collisionBoxes: { standing: config.standingBox, crouching: config.crouchingBox, sliding: config.slidingBox }, timing: { coyoteTimeMs: config.coyoteTimeMs, jumpBufferMs: config.jumpBufferMs, slideDurationMs: config.slideDurationMs }, safeLimits: { margin: config.safeMargin, maxJumpDistance: config.runSpeed * (2 * config.jumpVelocity / config.gravity) - config.safeMargin, maxJumpHeight: singleHeight - config.safeMargin } };
}
