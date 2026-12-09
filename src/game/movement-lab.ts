import Phaser from 'phaser';
import { CAMERA_CONFIG, followCamera } from '../core/camera';
import { LAB_GROUND, LAB_KILL_PLANE, LAB_LADDERS, LAB_MOVING_PLATFORMS, LAB_PLATFORMS, LAB_SAFE_POINT, LAB_SOLIDS, LAB_WALLS, LAB_WORLD_BOUNDS, LAB_REGIONS, ladderAt } from '../core/lab-layout';
import { movingPlatformAt } from '../core/lab-platforms';
import { characterizePhysics, EMPTY_INPUT, INITIAL_ABILITIES, MOVEMENT_CONFIG, resolveMovementCollisions, simulateMovement, type Ability, type CollisionWorld, type MovementAbilities, type MovementInput, type MovementSnapshot } from '../core/movement';
import { formatMovementTelemetry, shouldRenderMovementTelemetry } from '../core/telemetry';

const abilities: MovementAbilities = { ...INITIAL_ABILITIES, doubleJump: true, wallJump: true, climb: true, crouch: true, slide: true };
const input: MovementInput = { ...EMPTY_INPUT };
const previousInput: MovementInput = { ...EMPTY_INPUT };


class MovementLabScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private snapshot!: MovementSnapshot;
  private overlay!: Phaser.GameObjects.Text;
  private instructionOverlay!: Phaser.GameObjects.Text;
  private groundY = LAB_GROUND.y;
  private lastTime = 0;
  private handlePauseKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.paused = !this.paused;
      if (this.paused) this.resetInput();
      this.pauseOverlay?.setVisible(this.paused);
      this.updateDebugOverlay(0);
    }
  };
  private jumpWasDown = false;
  private collisionWorld: CollisionWorld = {
    solids: LAB_SOLIDS,
    movingPlatforms: LAB_MOVING_PLATFORMS,
    bounds: LAB_WORLD_BOUNDS,
  };
  private touchPointers = new Map<number, 'left' | 'right' | 'up' | 'down' | 'jump' | 'slide'>();
  private touchControls!: Phaser.GameObjects.Container;
  private touchEnabled = false;
  private renderTelemetry = true;
  private paused = false;
  private pauseOverlay?: Phaser.GameObjects.Text;
  private readonly worldBounds = LAB_WORLD_BOUNDS;
  private collisionDebug = false;
  private movingPlatform!: Phaser.GameObjects.Rectangle;
  private readonly handleResize = (): void => this.updateTouchVisibility();
  private readonly handleOrientationChange = (): void => { this.resetInput(); this.updateTouchVisibility(); };
  private readonly handleBlur = (): void => this.resetInput();

  create(): void {
    const search = typeof window === 'undefined' ? '' : window.location.search;
    this.renderTelemetry = shouldRenderMovementTelemetry(search);
    this.collisionDebug = new URLSearchParams(search).get('debug') === 'collisions';
    const debugElement = document.querySelector<HTMLElement>('#movement-debug');
    const stateElement = document.querySelector<HTMLElement>('#movement-state');
    if (debugElement) {
      debugElement.hidden = false;
      debugElement.style.display = 'block';
    }
    if (stateElement) stateElement.hidden = false;
    this.add.rectangle(this.worldBounds.right / 2, this.worldBounds.bottom / 2, this.worldBounds.right, this.worldBounds.bottom, 0x152331);
    this.add.rectangle(this.worldBounds.right / 2, this.groundY + LAB_GROUND.height / 2, LAB_GROUND.width, LAB_GROUND.height, 0x39533a);
    LAB_REGIONS.forEach(region => {
      this.add.text(region.left + 16, 70, region.name.toUpperCase(), { color: '#d5e5f2', fontSize: '12px' });
    });
    LAB_PLATFORMS.forEach(platform => this.add.rectangle(platform.x + platform.width / 2, platform.y + platform.height / 2, platform.width, platform.height, 0x6d8b72));
    LAB_WALLS.forEach(wall => this.add.rectangle(wall.x + wall.width / 2, wall.y + wall.height / 2, wall.width, wall.height, 0x9b4d5c));
    LAB_LADDERS.forEach(ladder => {
      const ladderGraphic = this.add.rectangle(ladder.x + ladder.width / 2, ladder.y + ladder.height / 2, ladder.width, ladder.height, 0xc49a55, 0.9);
      ladderGraphic.setStrokeStyle(2, 0xf4d58d, 1);
    });
    const movingPlatform = LAB_MOVING_PLATFORMS[0];
    if (movingPlatform !== undefined) {
      this.movingPlatform = this.add.rectangle(movingPlatform.x + movingPlatform.width / 2, movingPlatform.y + movingPlatform.height / 2, movingPlatform.width, movingPlatform.height, 0x9a6b42);
    }
    const labStart = new URLSearchParams(search).get('start');
    const startX = labStart === 'climb' ? 2334 : 120;
    const startY = labStart === 'climb' ? 270 : this.groundY - MOVEMENT_CONFIG.standingBox.height / 2;
    this.player = this.add.rectangle(startX, startY, MOVEMENT_CONFIG.standingBox.width, MOVEMENT_CONFIG.standingBox.height, 0xd8c65c);
    this.snapshot = { x: startX, y: startY, velocityX: 0, velocityY: 0, grounded: labStart !== 'climb', touchingWall: 0, onLadder: false, ceilingBlocked: false, jumpsUsed: 0, coyoteRemainingMs: 0, jumpBufferRemainingMs: 0, slideRemainingMs: 0, state: 'idle', box: MOVEMENT_CONFIG.standingBox };
    this.overlay = this.add.text(12, 12, '', { color: '#ffffff', fontSize: '10px', backgroundColor: '#00000099', padding: { x: 6, y: 4 } }).setScrollFactor(0);
    this.instructionOverlay = this.add.text(12, 300, '', { color: '#ffffff', fontSize: '11px', backgroundColor: '#000000cc', padding: { x: 8, y: 6 }, wordWrap: { width: 620 } }).setScrollFactor(0).setDepth(29);
    this.pauseOverlay = this.add.text(320, 180, 'PAUSADO\\nPressione ESC para retomar', { color: '#ffffff', fontSize: '22px', align: 'center', backgroundColor: '#000000cc', padding: { x: 16, y: 12 } }).setOrigin(0.5).setScrollFactor(0).setDepth(30).setVisible(false);
    if (this.collisionDebug) this.createCollisionDebug();
    this.touchControls = this.createTouchControls();
    this.cameras.main.setBounds(this.worldBounds.left, this.worldBounds.top, this.worldBounds.right, this.worldBounds.bottom);
    this.physics.world.setBounds(this.worldBounds.left, this.worldBounds.top, this.worldBounds.right, this.worldBounds.bottom);
    this.cameras.main.setDeadzone(CAMERA_CONFIG.deadzoneWidth, CAMERA_CONFIG.deadzoneHeight);
    this.cameras.main.setLerp(CAMERA_CONFIG.followLerp, CAMERA_CONFIG.followLerp);
    this.bindInput();
    this.lastTime = this.time.now;
  }

  update(time: number): void {
    const elapsed = Math.min(33, time - this.lastTime || 16.667);
    if (this.paused) {
      this.updateDebugOverlay(0);
      return;
    }
    this.lastTime = time;
    const currentInput = { ...input, jumpPressed: input.jump && !previousInput.jump, slidePressed: input.slide && !previousInput.slide };
    Object.assign(previousInput, input);
    const previousX = this.snapshot.x;
    const previousY = this.snapshot.y;
    const movingPlatform = movingPlatformAt(time);
    this.movingPlatform.setPosition(movingPlatform.x + movingPlatform.width / 2, movingPlatform.y + movingPlatform.height / 2);
    this.collisionWorld.movingPlatforms = [movingPlatform];
    const ladder = ladderAt(this.snapshot.x, this.snapshot.y, this.snapshot.box.width, this.snapshot.box.height);
    const onLadder = ladder !== undefined;
    this.snapshot = { ...this.snapshot, onLadder };
    const movementInput = onLadder
      ? currentInput
      : { ...currentInput, climb: false };
    this.snapshot = simulateMovement(this.snapshot, movementInput, abilities, elapsed);
    if (onLadder && currentInput.climb && this.snapshot.state !== 'climbing') {
      this.snapshot = { ...this.snapshot, state: 'climbing', grounded: false, velocityY: (Number(currentInput.down) - Number(currentInput.jump)) * MOVEMENT_CONFIG.climbSpeed };
    }
    this.snapshot = resolveMovementCollisions({ previousX, previousY, nextX: this.snapshot.x, nextY: this.snapshot.y, snapshot: this.snapshot, world: this.collisionWorld });
    if (this.snapshot.y > LAB_KILL_PLANE) this.recoverFromFall();
    this.player.setPosition(this.snapshot.x, this.snapshot.y).setSize(this.snapshot.box.width, this.snapshot.box.height);
    const camera = followCamera({ x: this.cameras.main.scrollX + CAMERA_CONFIG.viewportWidth / 2, y: this.cameras.main.scrollY + CAMERA_CONFIG.viewportHeight / 2 }, this.snapshot, this.worldBounds);
    this.cameras.main.setScroll(camera.x - CAMERA_CONFIG.viewportWidth / 2, camera.y - CAMERA_CONFIG.viewportHeight / 2);
    this.updateDebugOverlay(elapsed);
  }

  private updateDebugOverlay(elapsed: number): void {
    const telemetry = formatMovementTelemetry(this.game.loop.actualFps, elapsed);
    const feetY = this.snapshot.y + this.snapshot.box.height / 2;
    const currentRegion = LAB_REGIONS.find(region => this.snapshot.x >= region.left && this.snapshot.x < region.right) ?? LAB_REGIONS[0];
    if (!currentRegion) return;
    const debugText = `LABORATÓRIO DE MOVIMENTO${this.paused ? '\\nPAUSADO' : ''}\\nX ${this.snapshot.x.toFixed(1)}  Y ${this.snapshot.y.toFixed(1)}\\nVX ${this.snapshot.velocityX.toFixed(1)}  VY ${this.snapshot.velocityY.toFixed(1)}\\nEstado ${this.snapshot.state}  Chão ${this.snapshot.grounded ? 'sim' : 'não'}\\nContato parede ${this.snapshot.touchingWall}\\nPés ${feetY.toFixed(1)}  Kill plane ${LAB_KILL_PLANE}\\nHabilidades ${Object.entries(abilities).filter(([, enabled]) => enabled).map(([name]) => name).join(', ')}\\nInput ${Object.entries(input).filter(([, active]) => active).map(([name]) => name).join(', ') || 'nenhum'}\\nCaixa ${this.snapshot.box.width}x${this.snapshot.box.height}${this.renderTelemetry ? `\\n${telemetry}` : ''}\\nSalto máx. ${characterizePhysics().jumps.singleHeight.toFixed(1)}px`;
    this.overlay.setText(debugText);
    this.instructionOverlay.setText(`${currentRegion.name}\\nAções: ${currentRegion.instructions}\\nObjetivo: ${currentRegion.objective}\\nEsperado: ${currentRegion.expected}`);
    const debugElement = document.querySelector<HTMLElement>('#movement-debug');
    if (debugElement) debugElement.textContent = debugText;
    const stateElement = document.querySelector<HTMLElement>('#movement-state');
    if (stateElement) stateElement.textContent = debugText;
  }

  private createCollisionDebug(): void {
    const graphics = this.add.graphics().setScrollFactor(0).setDepth(25);
    graphics.lineStyle(1, 0xffd166, 0.9);
    const viewport = { left: this.cameras.main.scrollX, top: this.cameras.main.scrollY, width: CAMERA_CONFIG.viewportWidth, height: CAMERA_CONFIG.viewportHeight };
    graphics.strokeRect(viewport.left, viewport.top, viewport.width, viewport.height);
    graphics.lineStyle(1, 0x66d9ef, 0.8);
    graphics.strokeRect(320 - CAMERA_CONFIG.deadzoneWidth / 2, 180 - CAMERA_CONFIG.deadzoneHeight / 2, CAMERA_CONFIG.deadzoneWidth, CAMERA_CONFIG.deadzoneHeight);
    graphics.lineStyle(2, 0xff6b6b, 0.85);
    [...LAB_SOLIDS, ...LAB_MOVING_PLATFORMS, ...LAB_LADDERS].forEach(rect => graphics.strokeRect(rect.x, rect.y, rect.width, rect.height));
  }

  private bindInput(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) return;
    keyboard.on('keydown-A', () => { input.left = true; });
    keyboard.on('keyup-A', () => { input.left = false; });
    keyboard.on('keydown-D', () => { input.right = true; });
    keyboard.on('keyup-D', () => { input.right = false; });
    keyboard.on('keydown-LEFT', () => { input.left = true; });
    keyboard.on('keyup-LEFT', () => { input.left = false; });
    keyboard.on('keydown-RIGHT', () => { input.right = true; });
    keyboard.on('keyup-RIGHT', () => { input.right = false; });
    keyboard.on('keydown-SPACE', () => { input.jump = true; });
    keyboard.on('keyup-SPACE', () => { input.jump = false; });
    keyboard.on('keydown-W', () => { input.climb = true; });
    keyboard.on('keyup-W', () => { input.climb = false; });
    keyboard.on('keydown-UP', () => { input.climb = true; });
    keyboard.on('keyup-UP', () => { input.climb = false; });
    keyboard.on('keydown-S', () => { input.down = true; input.climb = true; });
    keyboard.on('keyup-S', () => { input.down = false; input.climb = false; });
    keyboard.on('keydown-DOWN', () => { input.down = true; input.climb = true; });
    keyboard.on('keyup-DOWN', () => { input.down = false; input.climb = false; });
    keyboard.on('keydown-SHIFT', () => { input.slide = true; });
    keyboard.on('keyup-SHIFT', () => { input.slide = false; });
    window.addEventListener('keydown', this.handlePauseKey, true);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => window.removeEventListener('keydown', this.handlePauseKey, true));
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.touchEnabled) return;
      const action = this.touchActionAt(pointer.x, pointer.y);
      if (action) this.touchPointers.set(pointer.id, action);
      this.applyTouchInputs();
    });
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.touchPointers.delete(pointer.id);
      this.applyTouchInputs();
    });
    this.input.on('pointercancel', (pointer: Phaser.Input.Pointer) => {
      this.touchPointers.delete(pointer.id);
      this.applyTouchInputs();
    });
    this.input.on('gameout', () => { this.touchPointers.clear(); this.applyTouchInputs(); });
    this.input.on('pointerupoutside', (pointer: Phaser.Input.Pointer) => {
      this.touchPointers.delete(pointer.id);
      this.applyTouchInputs();
    });
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleOrientationChange);
    window.addEventListener('blur', this.handleBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('resize', this.handleResize);
      window.removeEventListener('orientationchange', this.handleOrientationChange);
      window.removeEventListener('blur', this.handleBlur);
    });
    this.updateTouchVisibility();
  }

  private togglePause(): void {
    this.paused = !this.paused;
    if (this.paused) this.resetInput();
    this.pauseOverlay?.setVisible(this.paused);
    this.updateDebugOverlay(0);
  }

  private recoverFromFall(): void {
    this.snapshot = { ...this.snapshot, x: LAB_SAFE_POINT.x, y: LAB_SAFE_POINT.y, velocityX: 0, velocityY: 0, grounded: true, touchingWall: 0, ceilingBlocked: false, jumpsUsed: 0, coyoteRemainingMs: 0, jumpBufferRemainingMs: 0, slideRemainingMs: 0, state: 'idle', box: MOVEMENT_CONFIG.standingBox };
    this.resetInput();
    const camera = followCamera({ x: this.cameras.main.scrollX + CAMERA_CONFIG.viewportWidth / 2, y: this.cameras.main.scrollY + CAMERA_CONFIG.viewportHeight / 2 }, this.snapshot, this.worldBounds);
    this.cameras.main.setScroll(camera.x - CAMERA_CONFIG.viewportWidth / 2, camera.y - CAMERA_CONFIG.viewportHeight / 2);
  }

  private resetInput(): void {
    this.touchPointers.clear();
    Object.assign(input, EMPTY_INPUT);
    Object.assign(previousInput, EMPTY_INPUT);
    this.applyTouchInputs();
  }

  private updateTouchVisibility(): void {
    this.touchEnabled = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
    const portrait = window.innerHeight > window.innerWidth;
    this.touchControls.setVisible(this.touchEnabled && !portrait);
    if (portrait) this.resetInput();
  }

  private touchActionAt(x: number, y: number): 'left' | 'right' | 'up' | 'down' | 'jump' | 'slide' | undefined {
    if (x < 220) {
      if (y < 120) return 'up';
      if (y < 240) return x < 110 ? 'left' : 'right';
      return 'down';
    }
    if (x > 420) return y < 180 ? 'jump' : 'slide';
    return undefined;
  }

  private createTouchControls(): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0).setScrollFactor(0).setDepth(20);
    const button = (x: number, y: number, label: string, action: 'left' | 'right' | 'up' | 'down' | 'jump' | 'slide') => {
      const background = this.add.rectangle(x, y, 64, 52, 0x182b3b, 0.7).setStrokeStyle(2, 0xb9d8e8, 0.8);
      const text = this.add.text(x, y, label, { color: '#ffffff', fontSize: '20px' }).setOrigin(0.5);
      background.setInteractive({ useHandCursor: false });
      background.on('pointerdown', (pointer: Phaser.Input.Pointer) => { this.touchPointers.set(pointer.id, action); background.setFillStyle(0x5d9bb5, 0.9); this.applyTouchInputs(); });
      const release = (pointer: Phaser.Input.Pointer) => { this.touchPointers.delete(pointer.id); background.setFillStyle(0x182b3b, 0.7); this.applyTouchInputs(); };
      background.on('pointerup', release);
      background.on('pointerout', release);
      background.on('pointerupoutside', release);
      container.add([background, text]);
    };
    button(48, 224, '←', 'left');
    button(128, 224, '→', 'right');
    button(88, 164, '↑', 'up');
    button(88, 284, '↓', 'down');
    button(520, 164, 'A', 'jump');
    button(520, 284, 'S', 'slide');
    return container;
  }

  private applyTouchInputs(): void {
    input.left = [...this.touchPointers.values()].includes('left');
    input.right = [...this.touchPointers.values()].includes('right');
    input.jump = [...this.touchPointers.values()].includes('jump') || [...this.touchPointers.values()].includes('up');
    input.down = [...this.touchPointers.values()].includes('down');
    input.climb = [...this.touchPointers.values()].includes('up') || input.down;
    input.slide = [...this.touchPointers.values()].includes('slide');
  }
}

export function createMovementLabGame(parent: string): Phaser.Game {
  return new Phaser.Game({ type: Phaser.AUTO, parent, width: CAMERA_CONFIG.viewportWidth, height: CAMERA_CONFIG.viewportHeight, pixelArt: true, backgroundColor: '#000000', scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: CAMERA_CONFIG.viewportWidth, height: CAMERA_CONFIG.viewportHeight }, physics: { default: 'arcade', arcade: { gravity: { x: 0, y: MOVEMENT_CONFIG.gravity }, fixedStep: true } }, scene: MovementLabScene });
}

export function isMovementLabEnabled(search = ''): boolean { return new URLSearchParams(search || (typeof window === 'undefined' ? '' : window.location.search)).get('lab') === 'movement'; }
export function getMovementLabAbilities(): Ability[] { return Object.keys(abilities) as Ability[]; }
