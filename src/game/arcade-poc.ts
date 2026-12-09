import Phaser from 'phaser';

const WIDTH = 640;
const HEIGHT = 360;
const FLOOR_Y = 300;
const STEP_MS = 1000 / 60;
const PLAYER_START = { x: 96, y: FLOOR_Y - 17 };

type ArcadeInput = { left: boolean; right: boolean; jumpPressed: boolean; down: boolean; up: boolean };
type ArcadeDebugState = {
  mode: 'arcade-poc';
  frame: number;
  elapsedMs: number;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  blocked: Phaser.Types.Physics.Arcade.ArcadeBodyCollision;
  touching: Phaser.Types.Physics.Arcade.ArcadeBodyCollision;
  onFloor: boolean;
  hitbox: { width: number; height: number };
  state: string;
  inputs: ArcadeInput;
  replay: { recording: boolean; frames: number };
  diagnostics: { jumpPressed: boolean; updateJumpPressed: boolean; queuedJump: boolean; frameInputJumpPressed: boolean; spaceEvents: number; jumpAccepted: boolean; rejectionReason: string; onFloor: boolean; blockedDown: boolean; onLadder: boolean; bodyVelocityY: number; velocityYAfterInput: number; velocityYAfterJump: number };
};
type ArcadeReplayFrame = { input: ArcadeInput; elapsedMs: number };

export class ArcadePocScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private body!: Phaser.Physics.Arcade.Body;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private oneWayPlatforms!: Phaser.Physics.Arcade.StaticGroup;
  private ladders: Phaser.Geom.Rectangle[] = [];
  private debugText!: Phaser.GameObjects.Text;
  private movementInput!: ArcadeInput;
  private frame = 0;
  private elapsedMs = 0;
  private recording = false;
  private replayFrames: ArcadeReplayFrame[] = [];
  private replayIndex = 0;
  private spaceEvents = 0;
  private velocityYAfterInput = 0;
  private jumpAccepted = false;
  private queuedJump = false;
  private updateJumpPressed = false;
  private velocityYAfterJump = 0;
  private frameInputJumpPressed = false;
  private rejectionReason = 'none';
  private onLadder = false;
  private readonly touchPointers = new Map<number, 'left' | 'right' | 'jump' | 'down' | 'up'>();
  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.code === 'Space') return;
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.movementInput.left = true;
    if (event.code === 'ArrowRight' || event.code === 'KeyD') this.movementInput.right = true;
    if (event.code === 'ArrowDown' || event.code === 'KeyS') this.movementInput.down = true;
    if (event.code === 'ArrowUp' || event.code === 'KeyW') this.movementInput.up = true;
  };
  private readonly handleSpaceDown = (event: KeyboardEvent): void => {
    if (event.code !== 'Space' && event.key !== ' ') return;
    if (!event.repeat) {
      this.spaceEvents += 1;
      this.queuedJump = true;
      this.movementInput.jumpPressed = true;
    }
  };
  private readonly handleSpaceUp = (event: KeyboardEvent): void => {
    if (event.code === 'Space' || event.key === ' ') this.movementInput.jumpPressed = false;
  };
  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    if (event.code === 'Space') return;
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.movementInput.left = false;
    if (event.code === 'ArrowRight' || event.code === 'KeyD') this.movementInput.right = false;
    if (event.code === 'ArrowDown' || event.code === 'KeyS') this.movementInput.down = false;
    if (event.code === 'ArrowUp' || event.code === 'KeyW') this.movementInput.up = false;
  };

  create(): void {
    this.movementInput = { left: false, right: false, jumpPressed: false, down: false, up: false };
    this.physics.world.setBounds(0, 0, WIDTH, HEIGHT);
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x152331);
    this.add.rectangle(WIDTH / 2, FLOOR_Y + 20, WIDTH, 40, 0x39533a);
    this.platforms = this.physics.add.staticGroup();
    this.addPlatform(320, FLOOR_Y + 20, WIDTH, 40, 0x39533a);
    this.addPlatform(310, 220, 120, 12, 0x6d8b72);
    this.addPlatform(500, 170, 100, 12, 0x6d8b72);
    this.oneWayPlatforms = this.physics.add.staticGroup();
    this.addPlatform(180, 250, 100, 8, 0xb68b4c, this.oneWayPlatforms);
    this.addPlatform(430, 120, 100, 8, 0xb68b4c, this.oneWayPlatforms);
    this.walls = this.physics.add.staticGroup();
    this.addWall(12, 180, 12, 240);
    this.addWall(WIDTH - 12, 180, 12, 240);
    this.addWall(380, 210, 12, 180);
    this.add.rectangle(214, 200, 28, 180, 0xc49a55, 0.9).setStrokeStyle(2, 0xf4d58d, 1);
    this.ladders.push(new Phaser.Geom.Rectangle(200, 110, 28, 180));
    this.player = this.add.rectangle(PLAYER_START.x, PLAYER_START.y, 20, 34, 0xd8c65c);
    this.physics.add.existing(this.player);
    this.body = this.player.body as Phaser.Physics.Arcade.Body;
    this.body.setCollideWorldBounds(true);
    this.body.setGravityY(900);
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.player, this.oneWayPlatforms, this.handleOneWayCollision, this.allowOneWayCollision, this);
    this.add.text(12, 72, 'ESTAÇÕES: chão • parede • teto • quina • one-way • escada', { color: '#d5e5f2', fontSize: '10px', backgroundColor: '#00000088', padding: { x: 6, y: 4 } }).setDepth(10);
    this.debugText = this.add.text(12, 12, '', { color: '#ffffff', fontSize: '11px', backgroundColor: '#000000aa', padding: { x: 6, y: 4 } }).setDepth(10);
    const stateElement = document.querySelector<HTMLElement>('#arcade-poc-state');
    if (stateElement) stateElement.hidden = false;
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('keydown', this.handleSpaceDown);
    window.addEventListener('keyup', this.handleSpaceUp);
    this.bindTouch();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('keydown', this.handleKeyDown);
      window.removeEventListener('keyup', this.handleKeyUp);
      window.removeEventListener('keydown', this.handleSpaceDown);
      window.removeEventListener('keyup', this.handleSpaceUp);
      window.__SANGUINHO_ARCADE_POC__ = undefined;
    });
    this.physics.world.createDebugGraphic();
    this.physics.world.drawDebug = new URLSearchParams(window.location.search).get('debug') === 'physics';
    this.installDebugApi();
    this.publishDebugState();
  }

  update(_time: number, delta: number): void {
    const elapsed = Math.min(100, delta || STEP_MS);
    const replaying = this.replayIndex < this.replayFrames.length;
    const frameInput = replaying ? this.replayFrames[this.replayIndex++]?.input : undefined;
    const input = frameInput ?? this.movementInput;
    this.frameInputJumpPressed = frameInput?.jumpPressed ?? false;
    this.updateJumpPressed = input.jumpPressed || this.queuedJump;
    const direction = Number(input.right) - Number(input.left);
    this.body.setVelocityX(direction * 150);
    this.velocityYAfterInput = this.body.velocity.y;
    this.jumpAccepted = false;
    this.rejectionReason = 'none';
    const queuedJumpBefore = this.queuedJump;
    const jumpPressed = queuedJumpBefore || input.jumpPressed;
    const onLadder = this.ladders.some(ladder => Phaser.Geom.Rectangle.Overlaps(ladder, new Phaser.Geom.Rectangle(this.body.x, this.body.y, this.body.width, this.body.height)));
    this.onLadder = onLadder;
    const onFloor = this.body.onFloor();
    const blockedDown = this.body.blocked.down;
    const canJump = onFloor || blockedDown || onLadder;
    if (jumpPressed && canJump) {
      this.body.setVelocityY(-330);
      this.jumpAccepted = true;
      this.queuedJump = false;
      this.velocityYAfterJump = this.body.velocity.y;
    } else if (jumpPressed) {
      this.rejectionReason = 'not-grounded';
    }
    if (!this.jumpAccepted && onLadder && (input.up || input.down)) this.body.setVelocityY((Number(input.down) - Number(input.up)) * 100);
    if (input.down && this.body.blocked.down) this.body.setSize(20, 22).setOffset(0, 12);
    else this.body.setSize(20, 34).setOffset(0, 0);
    this.body.setImmovable(false);
    this.frame += 1;
    this.elapsedMs += elapsed;
    if (this.recording) this.replayFrames.push({ input: { ...input, jumpPressed: false }, elapsedMs: elapsed });
    if (input === this.movementInput) this.movementInput.jumpPressed = false;
    this.publishDebugState();
  }

  private readonly allowOneWayCollision = (_player: Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody | Phaser.Tilemaps.Tile | Phaser.Types.Physics.Arcade.GameObjectWithBody, platform: Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody | Phaser.Tilemaps.Tile | Phaser.Types.Physics.Arcade.GameObjectWithBody): boolean => {
    const platformBody = 'body' in platform ? platform.body as Phaser.Physics.Arcade.StaticBody : platform as Phaser.Physics.Arcade.StaticBody;
    return this.body.velocity.y >= 0 && this.body.bottom <= platformBody.top + 8;
  };

  private readonly handleOneWayCollision = (): void => {
    this.body.setVelocityY(0);
  };

  private bindTouch(): void {
    const canvas = this.game.canvas;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointercancel', this.handlePointerUp);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      canvas.removeEventListener('pointerdown', this.handlePointerDown);
      canvas.removeEventListener('pointerup', this.handlePointerUp);
      canvas.removeEventListener('pointercancel', this.handlePointerUp);
    });
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    const action = event.clientX < 160 ? 'left' : event.clientX > 480 ? 'right' : event.clientY < 180 ? 'jump' : 'down';
    this.touchPointers.set(event.pointerId, action);
    this.applyTouchInputs();
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    this.touchPointers.delete(event.pointerId);
    this.applyTouchInputs();
  };

  private applyTouchInputs(): void {
    const actions = [...this.touchPointers.values()];
    this.movementInput.left = actions.includes('left');
    this.movementInput.right = actions.includes('right');
    this.movementInput.down = actions.includes('down');
    this.movementInput.jumpPressed = actions.includes('jump');
  }

  private installDebugApi(): void {
    window.__SANGUINHO_ARCADE_POC__ = this.getDebugState();
    window.__SANGUINHO_ARCADE_POC_API__ = {
      getState: () => this.getDebugState(),
      setDebug: (enabled: boolean) => { this.physics.world.drawDebug = enabled; },
      startRecording: () => { this.recording = true; this.replayFrames = []; },
      stopRecording: () => { this.recording = false; return this.replayFrames.map(frame => ({ ...frame, input: { ...frame.input } })); },
      replay: (frames: ArcadeReplayFrame[]) => { this.replayFrames = frames.map(frame => ({ ...frame, input: { ...frame.input } })); this.replayIndex = 0; },
      restart: () => { this.body.reset(PLAYER_START.x, PLAYER_START.y); this.frame = 0; this.elapsedMs = 0; this.replayIndex = 0; },
    };
  }

  private getDebugState(): ArcadeDebugState {
    return {
      mode: 'arcade-poc',
      frame: this.frame,
      elapsedMs: Number(this.elapsedMs.toFixed(2)),
      x: Number(this.body.x.toFixed(2)),
      y: Number(this.body.y.toFixed(2)),
      velocityX: Number(this.body.velocity.x.toFixed(2)),
      velocityY: Number(this.body.velocity.y.toFixed(2)),
      blocked: { ...this.body.blocked },
      touching: { ...this.body.touching },
      onFloor: this.body.onFloor(),
      hitbox: { width: this.body.width, height: this.body.height },
      state: this.body.onFloor() ? 'grounded' : this.body.velocity.y < 0 ? 'jumping' : 'falling',
      inputs: { ...this.movementInput },
      replay: { recording: this.recording, frames: this.replayFrames.length },
      diagnostics: {
        jumpPressed: this.movementInput.jumpPressed,
        updateJumpPressed: this.updateJumpPressed,
        queuedJump: this.queuedJump,
        frameInputJumpPressed: this.frameInputJumpPressed,
        jumpAccepted: this.jumpAccepted,
        rejectionReason: this.rejectionReason,
        onFloor: this.body.onFloor(),
        blockedDown: this.body.blocked.down,
        onLadder: this.onLadder,
        spaceEvents: this.spaceEvents,
        bodyVelocityY: this.body.velocity.y,
        velocityYAfterInput: this.velocityYAfterInput,
        velocityYAfterJump: this.velocityYAfterJump,
      },
    };
  }

  private publishDebugState(): void {
    const debug = this.getDebugState();
    const text = `ARCADE PHYSICS POC\nX ${debug.x} Y ${debug.y}\nVX ${debug.velocityX} VY ${debug.velocityY}\nChão ${debug.onFloor ? 'sim' : 'não'}\nEstado ${debug.state}\nHitbox ${debug.hitbox.width}x${debug.hitbox.height}\nFrame ${debug.frame}\nContatos: ${JSON.stringify(debug.blocked)}\nInputs: ${JSON.stringify(debug.inputs)}`;
    this.debugText.setText(text);
    const stateElement = document.querySelector<HTMLElement>('#arcade-poc-state');
    if (stateElement) stateElement.textContent = text;
    window.__SANGUINHO_ARCADE_POC__ = debug;
  }

  private addPlatform(x: number, y: number, width: number, height: number, tint: number, group = this.platforms): void {
    const platform = group.create(x, y, undefined, undefined, false) as Phaser.Physics.Arcade.Image;
    platform.setVisible(true).setDisplaySize(width, height).setTint(tint).refreshBody();
  }

  private addWall(x: number, y: number, width: number, height: number): void {
    this.addPlatform(x, y, width, height, 0x9b4d5c, this.walls);
  }
}

export function createArcadePocGame(parent: string): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: WIDTH,
    height: HEIGHT,
    pixelArt: true,
    backgroundColor: '#152331',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: WIDTH, height: HEIGHT },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 900 }, fixedStep: true, debug: false } },
    scene: ArcadePocScene,
  });
}

declare global {
  interface Window {
    __SANGUINHO_ARCADE_POC__?: ArcadeDebugState;
    __SANGUINHO_ARCADE_POC_API__?: {
      getState: () => ArcadeDebugState;
      setDebug: (enabled: boolean) => void;
      startRecording: () => void;
      stopRecording: () => ArcadeReplayFrame[];
      replay: (frames: ArcadeReplayFrame[]) => void;
      restart: () => void;
    };
  }
}
