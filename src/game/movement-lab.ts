import Phaser from 'phaser';
import { characterizePhysics, EMPTY_INPUT, INITIAL_ABILITIES, MOVEMENT_CONFIG, resolveMovementCollisions, simulateMovement, type Ability, type CollisionWorld, type MovementAbilities, type MovementInput, type MovementSnapshot } from '../core/movement';

const abilities: MovementAbilities = { ...INITIAL_ABILITIES, doubleJump: true, wallJump: true, climb: true, crouch: true, slide: true };
const input: MovementInput = { ...EMPTY_INPUT };
const previousInput: MovementInput = { ...EMPTY_INPUT };

export const MOVEMENT_LAB_TELEMETRY_QUERY = 'telemetry';
export const shouldRenderMovementTelemetry = (search = window.location.search): boolean => new URLSearchParams(search).get(MOVEMENT_LAB_TELEMETRY_QUERY) !== 'off';

class MovementLabScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private snapshot!: MovementSnapshot;
  private overlay!: Phaser.GameObjects.Text;
  private groundY = 300;
  private lastTime = 0;
  private jumpWasDown = false;
  private collisionWorld: CollisionWorld = {
    solids: [],
    movingPlatforms: [{ x: 280, y: 250, width: 80, height: 8 }],
    bounds: { left: 0, right: 640, top: 48, bottom: 300 },
  };
  private touchPointers = new Map<number, 'left' | 'right' | 'up' | 'down' | 'jump' | 'slide'>();
  private touchControls!: Phaser.GameObjects.Container;
  private touchEnabled = false;
  private renderTelemetry = shouldRenderMovementTelemetry();

  create(): void {
    const debugElement = document.querySelector<HTMLElement>('#movement-debug');
    const stateElement = document.querySelector<HTMLElement>('#movement-state');
    if (debugElement) {
      debugElement.hidden = false;
      debugElement.style.display = 'block';
    }
    if (stateElement) stateElement.hidden = false;
    this.add.rectangle(320, 180, 640, 360, 0x152331).setScrollFactor(0);
    for (let index = 0; index < 4; index += 1) this.add.rectangle(320 + index * 140, 125 + index * 18, 640, 90, 0x1e4050, 0.2).setScrollFactor(0.1 + index * 0.1);
    this.add.rectangle(320, this.groundY + 20, 640, 40, 0x39533a);
    const platforms = [120, 240, 410, 535].map((x, index) => ({ x: x - 45, y: 245 - index * 32, width: 90, height: 12 }));
    platforms.forEach(platform => this.add.rectangle(platform.x + platform.width / 2, platform.y + platform.height / 2, platform.width, platform.height, 0x6d8b72));
    [80, 560].forEach(x => this.add.rectangle(x, 200, 12, 200, 0x6d8b72));
    this.add.rectangle(320, 254, 80, 8, 0x9a6b42);
    this.collisionWorld.solids = [{ x: 0, y: this.groundY, width: 640, height: 40 }, ...platforms, { x: 74, y: 100, width: 12, height: 200 }, { x: 554, y: 100, width: 12, height: 200 }, { x: 280, y: 250, width: 80, height: 8 }];
    this.player = this.add.rectangle(120, this.groundY - MOVEMENT_CONFIG.standingBox.height / 2, MOVEMENT_CONFIG.standingBox.width, MOVEMENT_CONFIG.standingBox.height, 0xd8c65c);
    this.snapshot = { x: 120, y: this.groundY - MOVEMENT_CONFIG.standingBox.height / 2, velocityX: 0, velocityY: 0, grounded: true, touchingWall: 0, onLadder: false, ceilingBlocked: false, jumpsUsed: 0, state: 'idle', coyoteRemainingMs: 0, jumpBufferRemainingMs: 0, slideRemainingMs: 0, box: MOVEMENT_CONFIG.standingBox };
    this.overlay = this.add.text(12, 12, '', { color: '#ffffff', fontSize: '10px', backgroundColor: '#00000099', padding: { x: 6, y: 4 } }).setScrollFactor(0);
    this.touchControls = this.createTouchControls();
    this.cameras.main.setBounds(0, 0, 640, 360);
    this.cameras.main.setDeadzone(180, 80);
    this.bindInput();
    this.lastTime = this.time.now;
  }

  update(time: number): void {
    const elapsed = Math.min(33, time - this.lastTime || 16.667);
    this.lastTime = time;
    const currentInput = { ...input, jumpPressed: input.jump && !previousInput.jump, slidePressed: input.slide && !previousInput.slide };
    Object.assign(previousInput, input);
    const previousX = this.snapshot.x;
    const previousY = this.snapshot.y;
    this.snapshot = simulateMovement(this.snapshot, currentInput, abilities, elapsed);
    this.snapshot = resolveMovementCollisions({ previousX, previousY, nextX: this.snapshot.x, nextY: this.snapshot.y, snapshot: this.snapshot, world: this.collisionWorld });
    this.player.setPosition(this.snapshot.x, this.snapshot.y).setSize(this.snapshot.box.width, this.snapshot.box.height);
    const telemetry = `FPS ${this.game.loop.actualFps.toFixed(0)}  timestep ${elapsed.toFixed(2)}ms`;
    const debugText = `LABORATÓRIO DE MOVIMENTO\nX ${this.snapshot.x.toFixed(1)}  Y ${this.snapshot.y.toFixed(1)}\nVX ${this.snapshot.velocityX.toFixed(1)}  VY ${this.snapshot.velocityY.toFixed(1)}\nEstado ${this.snapshot.state}  Chão ${this.snapshot.grounded ? 'sim' : 'não'}\nHabilidades ${Object.entries(abilities).filter(([, enabled]) => enabled).map(([name]) => name).join(', ')}\nInput ${Object.entries(input).filter(([, active]) => active).map(([name]) => name).join(', ') || 'nenhum'}\nCaixa ${this.snapshot.box.width}x${this.snapshot.box.height}${this.renderTelemetry ? `\n${telemetry}` : ''}\nSalto máx. ${characterizePhysics().jumps.singleHeight.toFixed(1)}px`;
    this.overlay.setText(debugText);
    const debugElement = document.querySelector<HTMLElement>('#movement-debug');
    if (debugElement) debugElement.textContent = debugText;
    const stateElement = document.querySelector<HTMLElement>('#movement-state');
    if (stateElement) stateElement.textContent = debugText;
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
    keyboard.on('keydown-S', () => { input.down = true; input.climb = true; });
    keyboard.on('keyup-S', () => { input.down = false; input.climb = false; });
    keyboard.on('keydown-DOWN', () => { input.down = true; input.climb = true; });
    keyboard.on('keyup-DOWN', () => { input.down = false; input.climb = false; });
    keyboard.on('keydown-SHIFT', () => { input.slide = true; });
    keyboard.on('keyup-SHIFT', () => { input.slide = false; });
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
    window.addEventListener('resize', () => this.updateTouchVisibility());
    window.addEventListener('orientationchange', () => this.resetInput());
    window.addEventListener('blur', () => this.resetInput());
    this.updateTouchVisibility();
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
  return new Phaser.Game({ type: Phaser.AUTO, parent, width: 640, height: 360, pixelArt: true, backgroundColor: '#000000', scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 640, height: 360 }, physics: { default: 'arcade', arcade: { gravity: { x: 0, y: MOVEMENT_CONFIG.gravity }, fixedStep: true } }, scene: MovementLabScene });
}

export function isMovementLabEnabled(): boolean { return new URLSearchParams(window.location.search).get('lab') === 'movement'; }
export function getMovementLabAbilities(): Ability[] { return Object.keys(abilities) as Ability[]; }
