import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../core/GameConfig';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#100f16');

    const glow = this.add.circle(GAME_WIDTH / 2, 175, 112, 0x5c293b, 0.12);
    glow.setBlendMode(Phaser.BlendModes.ADD);

    this.add.text(GAME_WIDTH / 2, 145, 'NEXUS-NOVA', {
      fontFamily: 'Georgia, serif',
      fontSize: '54px',
      color: '#e1d5c4',
      letterSpacing: 8,
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 205, 'THE HEART OF THE HOLLOW', {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: '#a87983',
      letterSpacing: 4,
    }).setOrigin(0.5);

    const start = this.add.text(GAME_WIDTH / 2, 330, '[ BEGIN JOURNEY ]', {
      fontFamily: 'monospace',
      fontSize: '18px',
      color: '#e7d9c6',
      backgroundColor: '#38232d',
      padding: { x: 22, y: 14 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    start.on('pointerover', () => start.setStyle({ color: '#ffffff', backgroundColor: '#593442' }));
    start.on('pointerout', () => start.setStyle({ color: '#e7d9c6', backgroundColor: '#38232d' }));
    start.on('pointerdown', () => this.scene.start('WorldScene'));

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 38, 'A STORY OF ASH, MEMORY AND THE BROKEN WORLD', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#77717a',
      letterSpacing: 1,
    }).setOrigin(0.5);
  }
}