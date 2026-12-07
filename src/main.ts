import Phaser from 'phaser';
import './styles/main.css';

class BootScene extends Phaser.Scene {
  private title?: Phaser.GameObjects.Text;
  private subtitle?: Phaser.GameObjects.Text;
  create(): void {
    this.title = this.add.text(0, 0, 'Sanguinho Survives', { fontSize: '24px', color: '#ffffff' }).setOrigin(0.5);
    this.subtitle = this.add.text(0, 0, 'Protótipo em desenvolvimento', { fontSize: '16px', color: '#d5e5f2' }).setOrigin(0.5);
    this.scale.on('resize', this.layout, this);
    this.layout(this.scale.gameSize);
  }

  private layout(size: Phaser.Structs.Size): void {
    const safeTop = Math.max(24, this.scale.displayScale.y * 16);
    const centerX = size.width / 2;
    const centerY = size.height / 2;
    this.title?.setPosition(centerX, centerY - 24);
    this.subtitle?.setPosition(centerX, centerY + 12);
    const rotate = document.querySelector<HTMLElement>('#rotate');
    if (rotate) rotate.hidden = !(size.height > size.width && size.width <= 768);
    if (rotate) {
      rotate.style.top = `${safeTop + 8}px`;
      rotate.style.left = `${centerX}px`;
    }
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 640,
  height: 360,
  pixelArt: true,
  backgroundColor: '#243d52',
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 900 }, fixedStep: true } },
  scene: BootScene,
});
