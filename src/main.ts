import Phaser from 'phaser';
import './styles/main.css';
class BootScene extends Phaser.Scene {
  create(): void {
    this.add.text(320, 180, 'Sanguinho Survives', { fontSize: '24px', color: '#ffffff' }).setOrigin(0.5);
  }
}
new Phaser.Game({ type: Phaser.AUTO, parent: 'game', width: 640, height: 360, pixelArt: true, backgroundColor: '#243d52', scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 900 }, fixedStep: true } }, scene: BootScene });
