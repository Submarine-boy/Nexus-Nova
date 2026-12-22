import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../core/GameConfig';

const WORLD_WIDTH = 1200;
const SHRINE = new Phaser.Math.Vector2(850, 270);
const EXIT = new Phaser.Math.Vector2(72, 270);

export class WitheredWildsScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<'W' | 'A' | 'S' | 'D' | 'E', Phaser.Input.Keyboard.Key>;
  private objective!: Phaser.GameObjects.Text;
  private prompt!: Phaser.GameObjects.Text;
  private dialogueOpen = false;
  private dialogueObjects: Phaser.GameObjects.GameObject[] = [];
  private touchDirections = { up: false, down: false, left: false, right: false };
  private readonly speed = 165;

  constructor() {
    super('WitheredWildsScene');
  }

  create(): void {
    this.drawEnvironment();
    this.player = this.add.sprite(110, 270, 'wanderer').setDepth(10);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, GAME_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.25);

    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is unavailable.');
    this.cursors = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D,E') as typeof this.keys;

    this.add.text(18, 14, 'CHAPTER II  /  THE WITHERED WILDS', {
      fontFamily: 'monospace', fontSize: '12px', color: '#e1d5c4',
      backgroundColor: '#100f16dd', padding: { x: 10, y: 8 },
    }).setScrollFactor(0).setDepth(100);

    this.objective = this.add.text(GAME_WIDTH - 18, 14, 'MAIN QUEST  /  Find the source of the whispers', {
      fontFamily: 'monospace', fontSize: '10px', color: '#d1b88e',
      backgroundColor: '#100f16dd', padding: { x: 10, y: 8 },
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    this.prompt = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 20,
      'WASD / ARROWS MOVE  •  E INTERACT  •  ESC RETURN TO ASHEN HOLLOW', {
        fontFamily: 'monospace', fontSize: '10px', color: '#d4c5b6',
        backgroundColor: '#100f16dd', padding: { x: 10, y: 6 },
      }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(100);

    this.createTouchControls();

    keyboard.on('keydown-ESC', () => {
      if (this.dialogueOpen) this.closeDialogue();
      else this.scene.start('WorldScene');
    });
  }

  update(_time: number, delta: number): void {
    if (this.dialogueOpen) return;
    const left = this.cursors.left.isDown || this.keys.A.isDown || this.touchDirections.left;
    const right = this.cursors.right.isDown || this.keys.D.isDown || this.touchDirections.right;
    const up = this.cursors.up.isDown || this.keys.W.isDown || this.touchDirections.up;
    const down = this.cursors.down.isDown || this.keys.S.isDown || this.touchDirections.down;
    const direction = new Phaser.Math.Vector2(Number(right) - Number(left), Number(down) - Number(up));
    if (direction.lengthSq() > 0) {
      direction.normalize();
      this.player.x = Phaser.Math.Clamp(this.player.x + direction.x * this.speed * delta / 1000, 32, WORLD_WIDTH - 32);
      this.player.y = Phaser.Math.Clamp(this.player.y + direction.y * this.speed * delta / 1000, 60, GAME_HEIGHT - 55);
    }

    const shrineNearby = Phaser.Math.Distance.Between(this.player.x, this.player.y, SHRINE.x, SHRINE.y) < 76;
    const exitNearby = Phaser.Math.Distance.Between(this.player.x, this.player.y, EXIT.x, EXIT.y) < 70;
    this.prompt.setText(shrineNearby
      ? 'E  /  EXAMINE THE WHISPERING CAIRN'
      : exitNearby ? 'E  /  RETURN TO ASHEN HOLLOW'
      : 'WASD / ARROWS MOVE  •  E INTERACT  •  ESC RETURN TO ASHEN HOLLOW');

    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
      this.interact(exitNearby, shrineNearby);
    }
  }

  private createTouchControls(): void {
    const controls = this.add.container(0, 0).setDepth(150).setScrollFactor(0);
    const addButton = (x: number, y: number, label: string, onDown: () => void, onUp: () => void = () => undefined): void => {
      const background = this.add.rectangle(x, y, 64, 64, 0x241b25, 0.78).setStrokeStyle(2, 0x9a7880, 0.8);
      const text = this.add.text(x, y, label, { fontFamily: 'monospace', fontSize: '23px', color: '#f0e4d4' }).setOrigin(0.5);
      const hitArea = this.add.zone(x, y, 64, 64).setInteractive();
      hitArea.on('pointerdown', onDown);
      hitArea.on('pointerup', onUp);
      hitArea.on('pointerout', onUp);
      controls.add([background, text, hitArea]);
    };
    const baseY = GAME_HEIGHT - 82;
    addButton(80, baseY - 42, '▲', () => { this.touchDirections.up = true; }, () => { this.touchDirections.up = false; });
    addButton(80, baseY + 42, '▼', () => { this.touchDirections.down = true; }, () => { this.touchDirections.down = false; });
    addButton(38, baseY, '◀', () => { this.touchDirections.left = true; }, () => { this.touchDirections.left = false; });
    addButton(122, baseY, '▶', () => { this.touchDirections.right = true; }, () => { this.touchDirections.right = false; });
    addButton(GAME_WIDTH - 58, baseY, 'E', () => this.interact(
      Phaser.Math.Distance.Between(this.player.x, this.player.y, EXIT.x, EXIT.y) < 70,
      Phaser.Math.Distance.Between(this.player.x, this.player.y, SHRINE.x, SHRINE.y) < 76,
    ));
    controls.setVisible(this.scale.displaySize.width < 720);
    this.scale.on('resize', () => controls.setVisible(this.scale.displaySize.width < 720));
    this.input.on('pointerup', () => {
      this.touchDirections = { up: false, down: false, left: false, right: false };
    });
    this.input.on('gameout', () => {
      this.touchDirections = { up: false, down: false, left: false, right: false };
    });
  }

  private interact(exitNearby: boolean, shrineNearby: boolean): void {
    if (exitNearby) this.scene.start('WorldScene');
    else if (shrineNearby && !this.dialogueOpen) this.showDialogue();
  }

  private drawEnvironment(): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x202522, 1);
    graphics.fillRect(0, 0, WORLD_WIDTH, GAME_HEIGHT);
    graphics.fillStyle(0x30342d, 1);
    for (let x = 0; x < WORLD_WIDTH; x += 40) {
      for (let y = 0; y < GAME_HEIGHT; y += 40) {
        if ((x * 5 + y * 3) % 7 === 0) graphics.fillRect(x + 6, y + 8, 4, 3);
      }
    }

    graphics.fillStyle(0x34302d, 1);
    graphics.fillRect(0, 230, WORLD_WIDTH, 80);
    graphics.fillStyle(0x151a18, 0.9);
    for (let x = 170; x < WORLD_WIDTH; x += 185) {
      graphics.fillCircle(x, 95 + (x % 3) * 24, 34);
      graphics.fillCircle(x + 28, 125 + (x % 2) * 20, 28);
      graphics.fillRect(x + 4, 120, 12, 92);
    }

    graphics.fillStyle(0x4a3b3a, 1);
    graphics.fillCircle(SHRINE.x, SHRINE.y, 42);
    graphics.fillStyle(0x84705a, 1);
    graphics.fillCircle(SHRINE.x, SHRINE.y, 29);
    graphics.fillStyle(0x17151a, 1);
    graphics.fillCircle(SHRINE.x, SHRINE.y, 15);
    graphics.lineStyle(2, 0x9d7772, 0.85);
    graphics.strokeCircle(SHRINE.x, SHRINE.y, 49);

    this.add.text(SHRINE.x, SHRINE.y + 55, 'WHISPERING CAIRN', {
      fontFamily: 'monospace', fontSize: '10px', color: '#d0b7a0',
    }).setOrigin(0.5);

    this.add.text(105, 205, 'THE OLD ROAD', {
      fontFamily: 'monospace', fontSize: '9px', color: '#a99a8c',
    }).setOrigin(0.5);
    this.add.text(500, 385, 'The trees lean toward a voice only you can hear.', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: '#aaa092', fontStyle: 'italic',
    }).setOrigin(0.5);
  }

  private showDialogue(): void {
    this.dialogueOpen = true;
    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 100,
      GAME_WIDTH - 48, 112, 0x100f16, 0.97)
      .setScrollFactor(0).setDepth(200).setStrokeStyle(2, 0x72505b);
    const title = this.add.text(40, GAME_HEIGHT - 145, 'THE WHISPERING CAIRN', {
      fontFamily: 'monospace', fontSize: '12px', color: '#d5a8a0',
    }).setScrollFactor(0).setDepth(201);
    const body = this.add.text(40, GAME_HEIGHT - 120,
      'A voice rises from beneath the stone: “Wanderer, the Hollowed was only a symptom. The root lies deeper, where the first light was buried. Follow the blackened stream.” The old path opens farther into the Wilds.',
      { fontFamily: 'Georgia, serif', fontSize: '14px', color: '#e1d5c4', wordWrap: { width: GAME_WIDTH - 100 } },
    ).setScrollFactor(0).setDepth(201);
    const hint = this.add.text(GAME_WIDTH - 42, GAME_HEIGHT - 48, 'E / ENTER  CONTINUE', {
      fontFamily: 'monospace', fontSize: '9px', color: '#b99a8e',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(201);
    this.dialogueObjects = [panel, title, body, hint];
    panel.setInteractive();
    panel.once('pointerdown', () => this.closeDialogue());
    this.input.keyboard?.once('keydown-E', () => this.closeDialogue());
    this.input.keyboard?.once('keydown-ENTER', () => this.closeDialogue());
  }

  private closeDialogue(): void {
    this.dialogueOpen = false;
    this.dialogueObjects.forEach((object) => object.destroy());
    this.dialogueObjects = [];
    this.objective.setText('MAIN QUEST  /  Follow the blackened stream');
  }
}
