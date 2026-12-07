import Phaser from 'phaser';
import { characterizePhysics, EMPTY_INPUT, INITIAL_ABILITIES, MOVEMENT_CONFIG, simulateMovement, type Ability, type MovementAbilities, type MovementInput, type MovementSnapshot } from '../core/movement';

const LAB_QUERY = '?lab=movement';
const abilities: MovementAbilities = { ...INITIAL_ABILITIES, doubleJump: true, wallJump: true, climb: true, crouch: true, slide: true };
const input: MovementInput = { ...EMPTY_INPUT };
const previousInput: MovementInput = { ...EMPTY_INPUT };

class MovementLabScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private snapshot!: MovementSnapshot;
  private overlay!: Phaser.GameObjects.Text;
  private groundY = 300;
  private lastTime = 0;
  private jumpWasDown = false;

  create(): void {
    const debugElement = document.querySelector<HTMLElement>('#movement-debug');
    if (debugElement) debugElement.hidden = false;
    this.add.rectangle(320, 180, 640, 360, 0x152331).setScrollFactor(0);
    for (let index = 0; index < 4; index += 1) this.add.rectangle(320 + index * 140, 125 + index * 18, 640, 90, 0x1e4050, 0.2).setScrollFactor(0.1 + index * 0.1);
    this.add.rectangle(320, this.groundY + 20, 640, 40, 0x39533a);
    [120, 240, 410, 535].forEach((x, index) => this.add.rectangle(x, 245 - index * 32, 90, 12, 0x6d8b72));
    [80, 560].forEach(x => this.add.rectangle(x, 200, 12, 200, 0x6d8b72));
    this.add.rectangle(320, 250, 80, 8, 0x9a6b42);
    this.player = this.add.rectangle(80, this.groundY - MOVEMENT_CONFIG.standingBox.height / 2, MOVEMENT_CONFIG.standingBox.width, MOVEMENT_CONFIG.standingBox.height, 0xd8c65c);
    this.snapshot = { x: 80, y: this.groundY - MOVEMENT_CONFIG.standingBox.height / 2, velocityX: 0, velocityY: 0, grounded: true, touchingWall: 0, onLadder: false, ceilingBlocked: false, jumpsUsed: 0, state: 'idle', coyoteRemainingMs: 0, jumpBufferRemainingMs: 0, slideRemainingMs: 0, box: MOVEMENT_CONFIG.standingBox };
    this.overlay = this.add.text(12, 12, '', { color: '#ffffff', fontSize: '10px', backgroundColor: '#00000099', padding: { x: 6, y: 4 } }).setScrollFactor(0);
    this.bindInput();
    this.lastTime = this.time.now;
  }

  update(time: number): void {
    const elapsed = Math.min(33, time - this.lastTime || 16.667);
    this.lastTime = time;
    const currentInput = { ...input, jumpPressed: input.jump && !previousInput.jump, slidePressed: input.slide && !previousInput.slide };
    Object.assign(previousInput, input);
    this.snapshot = simulateMovement(this.snapshot, currentInput, abilities, elapsed);
    const nextX = Phaser.Math.Clamp(this.snapshot.x, this.snapshot.box.width / 2, 640 - this.snapshot.box.width / 2);
    const floor = this.groundY - this.snapshot.box.height / 2;
    if (this.snapshot.y >= floor) {
      this.snapshot.y = floor;
      this.snapshot.velocityY = 0;
      this.snapshot.grounded = true;
      this.snapshot.jumpsUsed = 0;
    } else this.snapshot.grounded = false;
    if (this.snapshot.y - this.snapshot.box.height / 2 <= 48 && this.snapshot.velocityY < 0) {
      this.snapshot.y = 48 + this.snapshot.box.height / 2;
      this.snapshot.velocityY = 0;
    }
    this.snapshot.x = nextX;
    this.player.setPosition(this.snapshot.x, this.snapshot.y).setSize(this.snapshot.box.width, this.snapshot.box.height);
    const debugText = `LABORATÓRIO DE MOVIMENTO\nX ${this.snapshot.x.toFixed(1)}  Y ${this.snapshot.y.toFixed(1)}\nVX ${this.snapshot.velocityX.toFixed(1)}  VY ${this.snapshot.velocityY.toFixed(1)}\nEstado ${this.snapshot.state}  Chão ${this.snapshot.grounded ? 'sim' : 'não'}\nHabilidades ${Object.entries(abilities).filter(([, enabled]) => enabled).map(([name]) => name).join(', ')}\nInput ${Object.entries(input).filter(([, active]) => active).map(([name]) => name).join(', ') || 'nenhum'}\nCaixa ${this.snapshot.box.width}x${this.snapshot.box.height}\nFPS ${this.game.loop.actualFps.toFixed(0)}  timestep ${elapsed.toFixed(2)}ms\nSalto máx. ${characterizePhysics().jumps.singleHeight.toFixed(1)}px`;
    this.overlay.setText(debugText);
    const debugElement = document.querySelector<HTMLElement>('#movement-debug');
    if (debugElement) debugElement.textContent = debugText;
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
    window.addEventListener('blur', () => Object.assign(input, EMPTY_INPUT));
  }
}

export function createMovementLabGame(parent: string): Phaser.Game {
  return new Phaser.Game({ type: Phaser.AUTO, parent, width: 640, height: 360, pixelArt: true, backgroundColor: '#000000', scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 640, height: 360 }, physics: { default: 'arcade', arcade: { gravity: { x: 0, y: MOVEMENT_CONFIG.gravity }, fixedStep: true } }, scene: MovementLabScene });
}

export function isMovementLabEnabled(): boolean { return window.location.search === LAB_QUERY; }
export function getMovementLabAbilities(): Ability[] { return Object.keys(abilities) as Ability[]; }
