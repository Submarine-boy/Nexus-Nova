import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../core/GameConfig';

export class WorldScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D' | 'E' | 'J', Phaser.Input.Keyboard.Key>;
  private statusText!: Phaser.GameObjects.Text;
  private nearbyNpc = false;
  private readonly moveSpeed = 145;

  constructor() {
    super('WorldScene');
  }

  create(): void {
    this.physics.world.setBounds(0, 0, 1600, 1000);
    this.drawWorld();

    this.player = this.physics.add.sprite(310, 430, 'wanderer');
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);
    this.player.setSize(14, 20).setOffset(5, 6);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('Keyboard input is unavailable.');
    }
    this.cursors = keyboard.createCursorKeys();
    this.wasd = keyboard.addKeys('W,A,S,D,E,J') as typeof this.wasd;

    this.statusText = this.add.text(16, 16, 'ASHEN HOLLOW  /  THE AWAKENING', {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: '#e1d5c4',
      backgroundColor: '#100f16cc',
      padding: { x: 10, y: 8 },
    }).setScrollFactor(0).setDepth(100);

    this.add.text(16, GAME_HEIGHT - 22, 'WASD / ARROWS: MOVE     E: INTERACT     J: ATTACK', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#c4b7a8',
      backgroundColor: '#100f16cc',
      padding: { x: 8, y: 5 },
    }).setScrollFactor(0).setDepth(100);

    this.physics.world.on('worldbounds', () => undefined);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setBounds(0, 0, 1600, 1000);
    this.cameras.main.setZoom(1.5);

    this.add.text(460, 350, 'ASHEN HOLLOW', {
      fontFamily: 'Georgia, serif',
      fontSize: '22px',
      color: '#c9b9a5',
    }).setDepth(2);

    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('MainMenuScene'));
  }

  update(): void {
    const left = this.cursors.left.isDown || this.wasd.A.isDown;
    const right = this.cursors.right.isDown || this.wasd.D.isDown;
    const up = this.cursors.up.isDown || this.wasd.W.isDown;
    const down = this.cursors.down.isDown || this.wasd.S.isDown;

    const direction = new Phaser.Math.Vector2(
      Number(right) - Number(left),
      Number(down) - Number(up),
    );

    if (direction.lengthSq() > 0) {
      direction.normalize();
    }

    this.player.setVelocity(direction.x * this.moveSpeed, direction.y * this.moveSpeed);

    this.nearbyNpc = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      610,
      430,
    ) < 58;

    if (Phaser.Input.Keyboard.JustDown(this.wasd.E)) {
      this.statusText.setText(
        this.nearbyNpc
          ? 'VILLAGER: "The forest has started whispering again. Stay away after dusk."'
          : 'There is nothing nearby to interact with.',
      );
    }

    if (Phaser.Input.Keyboard.JustDown(this.wasd.J)) {
      this.statusText.setText('You ready your weapon. Combat will be added in the next milestone.');
    }
  }

  private drawWorld(): void {
    const map = this.add.container(0, 0).setDepth(0);
    const graphics = this.add.graphics();

    graphics.fillStyle(0x292b2a, 1);
    graphics.fillRect(0, 0, 1600, 1000);

    graphics.fillStyle(0x252923, 1);
    for (let x = 0; x < 1600; x += 32) {
      for (let y = 0; y < 1000; y += 32) {
        if ((x * 3 + y * 7) % 5 === 0) {
          graphics.fillRect(x + 3, y + 5, 5, 3);
        }
      }
    }

    graphics.fillStyle(0x3b332e, 1);
    graphics.fillRect(80, 385, 1440, 90);
    graphics.fillRect(530, 160, 100, 650);

    graphics.fillStyle(0x171a19, 1);
    graphics.fillRect(170, 250, 150, 100);
    graphics.fillRect(720, 220, 180, 130);
    graphics.fillRect(1040, 510, 190, 120);

    graphics.fillStyle(0x594047, 1);
    graphics.fillRect(185, 265, 120, 70);
    graphics.fillRect(735, 235, 150, 95);
    graphics.fillRect(1055, 525, 160, 85);

    graphics.fillStyle(0x8b6c55, 1);
    graphics.fillRect(230, 340, 8, 45);
    graphics.fillRect(790, 330, 8, 55);
    graphics.fillRect(1110, 610, 8, 45);

    graphics.lineStyle(2, 0x76645b, 0.5);
    graphics.strokeRect(80, 385, 1440, 90);
    map.add(graphics);

    const villager = this.physics.add.staticSprite(610, 430, 'villager');
    villager.setDepth(5);

    const enemy = this.physics.add.staticSprite(1260, 430, 'hollowed');
    enemy.setDepth(5);

    this.add.text(610, 462, 'ELDER MARA', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#e0d1bd',
    }).setOrigin(0.5).setDepth(6);

    this.add.text(1260, 462, 'HOLLOWED', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#c28a8a',
    }).setOrigin(0.5).setDepth(6);

    this.add.text(1260, 390, '!', {
      fontFamily: 'monospace',
      fontSize: '18px',
      color: '#c28a8a',
    }).setOrigin(0.5).setDepth(6);

    this.add.text(300, 535, 'The road beyond the village is swallowed by mist...', {
      fontFamily: 'Georgia, serif',
      fontSize: '15px',
      color: '#a99a8c',
      fontStyle: 'italic',
    }).setDepth(4);

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0)
      .setScrollFactor(0)
      .setDepth(-1);
  }
}