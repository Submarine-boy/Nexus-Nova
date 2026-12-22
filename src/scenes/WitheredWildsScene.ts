import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../core/GameConfig';

const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 900;
const EXIT = new Phaser.Math.Vector2(72, 450);
const TOVAN = new Phaser.Math.Vector2(475, 450);
const CAIRN = new Phaser.Math.Vector2(930, 450);
const GUARDIAN = new Phaser.Math.Vector2(1280, 450);
const STORY_KEY = 'nexus-nova-withered-wilds';
const ELOWEN = new Phaser.Math.Vector2(350, 700);
const BRAM = new Phaser.Math.Vector2(1110, 700);
const ILYRA = new Phaser.Math.Vector2(650, 170);
const HERB_SPOTS = [new Phaser.Math.Vector2(260, 760), new Phaser.Math.Vector2(520, 760), new Phaser.Math.Vector2(760, 760)];
const BELL_SPOT = new Phaser.Math.Vector2(1350, 700);
const SHRINE_SPOTS = [new Phaser.Math.Vector2(510, 250), new Phaser.Math.Vector2(850, 700), new Phaser.Math.Vector2(1390, 250)];

interface WildsProgress {
  scoutRescued: boolean;
  cairnAwakened: boolean;
  guardianDefeated: boolean;
  loreFound: boolean;
}

const EMPTY_PROGRESS: WildsProgress = {
  scoutRescued: false,
  cairnAwakened: false,
  guardianDefeated: false,
  loreFound: false,
};

export class WitheredWildsScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<'W' | 'A' | 'S' | 'D' | 'E' | 'J', Phaser.Input.Keyboard.Key>;
  private objective!: Phaser.GameObjects.Text;
  private prompt!: Phaser.GameObjects.Text;
  private dialogueOpen = false;
  private dialogueObjects: Phaser.GameObjects.GameObject[] = [];
  private touchDirections = { up: false, down: false, left: false, right: false };
  private readonly speed = 165;
  private progress: WildsProgress = { ...EMPTY_PROGRESS };
  private enemies: Phaser.GameObjects.Sprite[] = [];
  private guardian?: Phaser.GameObjects.Sprite;
  private guardianHealth = 4;
  private playerHealth = 5;
  private nextAttackAt = 0;
  private nextEnemyStrikeAt = 0;
  private facing = new Phaser.Math.Vector2(1, 0);
  private messageText?: Phaser.GameObjects.Text;
  private sideNpcs: Array<{ id: 'elowen' | 'bram' | 'ilyra'; point: Phaser.Math.Vector2; sprite: Phaser.GameObjects.Sprite }> = [];
  private herbMarkers: Phaser.GameObjects.Arc[] = [];
  private bellMarker?: Phaser.GameObjects.Arc;
  private shrineMarkers: Phaser.GameObjects.Arc[] = [];

  constructor() {
    super('WitheredWildsScene');
  }

  create(): void {
    this.loadProgress();
    this.drawEnvironment();
    this.player = this.add.sprite(110, 450, 'wanderer').setDepth(10);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.15);

    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is unavailable.');
    this.cursors = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D,E,J') as typeof this.keys;

    this.add.text(18, 14, 'CHAPTER II  /  WHISPERS OF THE WITHERED', {
      fontFamily: 'monospace', fontSize: '12px', color: '#e1d5c4',
      backgroundColor: '#100f16dd', padding: { x: 10, y: 8 },
    }).setScrollFactor(0).setDepth(100);

    this.objective = this.add.text(GAME_WIDTH - 18, 14, '', {
      fontFamily: 'monospace', fontSize: '10px', color: '#d1b88e',
      backgroundColor: '#100f16dd', padding: { x: 10, y: 8 },
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    this.sideObjective = this.add.text(GAME_WIDTH - 18, 40, '', {
      fontFamily: 'monospace', fontSize: '9px', color: '#b9c6a0',
      backgroundColor: '#100f16dd', padding: { x: 10, y: 6 },
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    this.prompt = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 20, '', {
      fontFamily: 'monospace', fontSize: '10px', color: '#d4c5b6',
      backgroundColor: '#100f16dd', padding: { x: 10, y: 6 },
    }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(100);

    this.createEncounters();
    this.createTouchControls();
    this.refreshObjective();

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
      this.facing.copy(direction);
      this.player.x = Phaser.Math.Clamp(this.player.x + direction.x * this.speed * delta / 1000, 32, WORLD_WIDTH - 32);
      this.player.y = Phaser.Math.Clamp(this.player.y + direction.y * this.speed * delta / 1000, 65, WORLD_HEIGHT - 65);
    }

    this.updateEnemies(delta);
    this.updatePrompts();

    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) this.interact();
    if (Phaser.Input.Keyboard.JustDown(this.keys.J)) this.attack();
  }

  private createEncounters(): void {
    if (!this.progress.scoutRescued) {
      const scout = this.add.sprite(TOVAN.x, TOVAN.y, 'villager').setTint(0x9aa6a0).setDepth(8);
      this.add.text(TOVAN.x, TOVAN.y + 24, 'TOVAN  /  SCOUT', {
        fontFamily: 'monospace', fontSize: '9px', color: '#d7c6a9',
      }).setOrigin(0.5);
      this.scoutMarker = scout;
    }

    const first = this.add.sprite(680, 450, 'hollowed').setDepth(8);
    const second = this.add.sprite(790, 245, 'hollowed').setDepth(8).setScale(0.9);
    if (!this.progress.cairnAwakened) this.enemies.push(first, second);
    else {
      first.destroy();
      second.destroy();
    }

    this.guardian = this.add.sprite(GUARDIAN.x, GUARDIAN.y, 'hollowed')
      .setScale(2.2).setTint(0x9a756e).setDepth(9);
    if (this.progress.guardianDefeated) this.guardian.setVisible(false);
    else this.add.text(GUARDIAN.x, GUARDIAN.y + 42, 'ASHEN GUARDIAN', {
      fontFamily: 'monospace', fontSize: '9px', color: '#d19a8c',
    }).setOrigin(0.5).setDepth(9);
  }

  private scoutMarker?: Phaser.GameObjects.Sprite;

  private updateEnemies(delta: number): void {
    const targets = [...this.enemies, ...(this.guardian?.visible ? [this.guardian] : [])];
    for (const enemy of targets) {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
      const isGuardian = enemy === this.guardian;
      const detection = isGuardian ? 260 : 190;
      if (distance < detection && distance > 34) {
        const direction = new Phaser.Math.Vector2(this.player.x - enemy.x, this.player.y - enemy.y).normalize();
        const speed = isGuardian ? 42 : 58;
        enemy.x += direction.x * speed * delta / 1000;
        enemy.y += direction.y * speed * delta / 1000;
      }
      if (distance < 38 && this.time.now >= this.nextEnemyStrikeAt) {
        this.nextEnemyStrikeAt = this.time.now + 1150;
        this.playerHealth = Math.max(0, this.playerHealth - (isGuardian ? 2 : 1));
        this.showMessage(`The Hollow strikes. Vitality: ${this.playerHealth}/5`);
        if (this.playerHealth <= 0) {
          this.playerHealth = 5;
          this.player.setPosition(110, 450);
          this.showMessage('The Wilds release you near the old road. Your discoveries remain.');
        }
      }
    }
  }

  private updatePrompts(): void {
    const distance = (point: Phaser.Math.Vector2): number =>
      Phaser.Math.Distance.Between(this.player.x, this.player.y, point.x, point.y);
    const near = (point: Phaser.Math.Vector2, radius = 76): boolean => distance(point) < radius;
    const herbIndex = HERB_SPOTS.findIndex((point, index) =>
      near(point, 58) && !this.progress.herbsFound.includes(index));
    const shrineIndex = SHRINE_SPOTS.findIndex((point, index) =>
      near(point, 72) && !this.progress.shrinesLit.includes(index));

    if (near(EXIT, 72)) this.prompt.setText('E  /  RETURN TO ASHEN HOLLOW');
    else if (this.scoutMarker?.active && near(TOVAN, 82)) this.prompt.setText('E  /  HELP THE MISSING SCOUT');
    else if (near(ELOWEN, 90)) this.prompt.setText('E  /  SPEAK WITH ELOWEN');
    else if (near(BRAM, 90)) this.prompt.setText('E  /  SPEAK WITH BRAM');
    else if (near(ILYRA, 90)) this.prompt.setText('E  /  SPEAK WITH ILYRA');
    else if (this.progress.herbQuestAccepted && herbIndex >= 0) this.prompt.setText('E  /  GATHER MOONMOSS');
    else if (this.progress.bellQuestAccepted && !this.progress.bellFound && near(BELL_SPOT, 60)) this.prompt.setText('E  /  PICK UP THE LOST WAYBELL');
    else if (this.progress.shrineQuestAccepted && shrineIndex >= 0) this.prompt.setText('E  /  LIGHT THE WAYSHRINE');
    else if (near(CAIRN, 82)) this.prompt.setText('E  /  EXAMINE THE WHISPERING CAIRN');
    else if (near(GUARDIAN, 95) && !this.progress.guardianDefeated) this.prompt.setText('J  /  FACE THE ASHEN GUARDIAN');
    else if (this.progress.guardianDefeated && near(new Phaser.Math.Vector2(1515, 450), 100)) this.prompt.setText('E  /  ENTER THE SUNKEN ARCHIVES');
    else if (!this.progress.loreFound && near(new Phaser.Math.Vector2(420, 160), 75)) this.prompt.setText('E  /  READ THE WEATHERED INSCRIPTION');
    else this.prompt.setText('WASD / ARROWS MOVE  •  J ATTACK  •  E INTERACT  •  ESC RETURN');
  }

  private interact(): void {
    const distance = (point: Phaser.Math.Vector2): number =>
      Phaser.Math.Distance.Between(this.player.x, this.player.y, point.x, point.y);

    if (distance(EXIT) < 72) {
      this.scene.start('WorldScene');
      return;
    }
    if (this.scoutMarker?.active && distance(TOVAN) < 82) {
      this.showDialogue('TOVAN REED', '“I thought the forest had swallowed me. The creatures kept circling the old stones, as if they were waiting for a signal. I can make my way back now. Follow the stream east. Something is calling from beneath it.”');
      this.progress.scoutRescued = true;
      this.scoutMarker.destroy();
      this.scoutMarker = undefined;
      this.saveProgress();
      this.refreshObjective();
      return;
    }
    if (distance(CAIRN) < 82 && !this.progress.cairnAwakened) {
      if (!this.progress.scoutRescued) {
        this.showDialogue('THE WHISPERING CAIRN', 'The stone is cold. A narrow inscription warns: “The marker answers only when the lost have been found.” Find the missing scout first.');
        return;
      }
      this.progress.cairnAwakened = true;
      this.enemies.forEach(enemy => enemy.destroy());
      this.enemies = [];
      this.saveProgress();
      this.showDialogue('THE WHISPERING CAIRN', 'The First Spark touches the stone. A memory unfolds: robed figures stand around a vast ring beneath the earth. One voice says, “The Nexus was built to hold the boundary, not to hold the dead.” The vision fades. A guardian stirs along the eastern road.');
      this.refreshObjective();
      return;
    }
    if (distance(new Phaser.Math.Vector2(420, 160)) < 75 && !this.progress.loreFound) {
      this.progress.loreFound = true;
      this.saveProgress();
      this.showDialogue('WEATHERED INSCRIPTION', '“When the stream runs black, do not follow the water. Follow what the water remembers.” The carving bears the mark of the First Concord.');
      return;
    }
    if (this.progress.guardianDefeated && distance(new Phaser.Math.Vector2(1515, 450)) < 100) {
      this.showDialogue('THE SUNKEN ARCHIVES', 'Beyond the sealed arch, steps descend beneath the earth. The entrance is open, but the Archives are not yet part of this playable build. Your discovery has been recorded.');
      return;
    }
    if (distance(CAIRN) < 82 && this.progress.cairnAwakened) {
      this.showDialogue('THE WHISPERING CAIRN', 'The stone is quiet now. Its memory points east, toward the guardian and the buried entrance.');
    }
  }

  private attack(): void {
    if (this.time.now < this.nextAttackAt) return;
    this.nextAttackAt = this.time.now + 420;
    const targets = [...this.enemies, ...(this.guardian?.visible ? [this.guardian] : [])];
    const target = targets.find(enemy => {
      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      const distance = Math.hypot(dx, dy);
      return distance < 78 && (dx * this.facing.x + dy * this.facing.y) > -8;
    });
    if (!target) return;

    if (target === this.guardian) {
      this.guardianHealth -= 1;
      target.setTint(0xf1d2ad);
      this.time.delayedCall(120, () => target.clearTint());
      if (this.guardianHealth <= 0) {
        target.setVisible(false);
        this.progress.guardianDefeated = true;
        this.saveProgress();
        this.refreshObjective();
        this.showDialogue('THE ASHEN GUARDIAN', 'The guardian falls. Beneath its armour is no body, only a fading memory: “The first light was buried below. The Warden sealed the way.” The stone arch to the east begins to open.');
      } else {
        this.showMessage(`The Ashen Guardian staggers. ${this.guardianHealth} strength remains.`);
      }
      return;
    }

    target.destroy();
    this.enemies = this.enemies.filter(enemy => enemy.active);
    this.showMessage('A Hollowed creature dissolves into drifting ash.');
  }

  private drawEnvironment(): void {
    const graphics = this.add.graphics();
    graphics.fillStyle(0x202522, 1);
    graphics.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    graphics.fillStyle(0x30342d, 1);
    for (let x = 0; x < WORLD_WIDTH; x += 40) {
      for (let y = 0; y < WORLD_HEIGHT; y += 40) {
        if ((x * 5 + y * 3) % 7 === 0) graphics.fillRect(x + 6, y + 8, 4, 3);
      }
    }

    // The main stream road and two optional woodland branches.
    graphics.fillStyle(0x34302d, 1);
    graphics.fillRect(0, 405, WORLD_WIDTH, 90);
    graphics.fillRect(340, 150, 105, 310);
    graphics.fillRect(1040, 450, 105, 300);
    graphics.fillStyle(0x172322, 0.95);
    graphics.fillRect(0, 520, WORLD_WIDTH, 36);
    graphics.fillStyle(0x283c39, 0.9);
    graphics.fillRect(0, 527, WORLD_WIDTH, 12);

    // Dense tree lines leave readable paths through the forest.
    graphics.fillStyle(0x151a18, 0.95);
    for (let x = 160; x < WORLD_WIDTH - 80; x += 175) {
      graphics.fillCircle(x, 100 + (x % 3) * 15, 38);
      graphics.fillCircle(x + 28, 145 + (x % 2) * 18, 31);
      graphics.fillRect(x + 5, 130, 13, 115);
      graphics.fillCircle(x + 45, 720 - (x % 4) * 20, 38);
      graphics.fillRect(x + 42, 700, 13, 120);
    }

    // The cairn and eastern arch are persistent landmarks.
    graphics.fillStyle(0x4a3b3a, 1);
    graphics.fillCircle(CAIRN.x, CAIRN.y, 44);
    graphics.fillStyle(0x84705a, 1);
    graphics.fillCircle(CAIRN.x, CAIRN.y, 29);
    graphics.fillStyle(0x17151a, 1);
    graphics.fillCircle(CAIRN.x, CAIRN.y, 15);
    graphics.lineStyle(2, 0x9d7772, 0.85);
    graphics.strokeCircle(CAIRN.x, CAIRN.y, 51);
    this.add.text(CAIRN.x, CAIRN.y + 58, 'WHISPERING CAIRN', {
      fontFamily: 'monospace', fontSize: '10px', color: '#d0b7a0',
    }).setOrigin(0.5);

    graphics.fillStyle(0x17131a, 1);
    graphics.fillRect(1480, 385, 85, 130);
    graphics.lineStyle(5, 0x75505b, 1);
    graphics.strokeRect(1480, 385, 85, 130);
    this.add.text(1522, 535, 'SUNKEN ARCHIVES', {
      fontFamily: 'monospace', fontSize: '10px', color: '#c5a28f',
    }).setOrigin(0.5);

    // Optional lore branch in the north-west.
    graphics.fillStyle(0x6e6250, 1);
    graphics.fillRoundedRect(420, 160, 34, 48, 4);
    graphics.lineStyle(2, 0xb99b76, 0.9);
    graphics.strokeRect(420, 160, 34, 48);
    this.add.text(437, 218, 'OLD MARKER', {
      fontFamily: 'monospace', fontSize: '8px', color: '#c4b39a',
    }).setOrigin(0.5);

    this.add.text(190, 365, 'THE OLD ROAD', {
      fontFamily: 'monospace', fontSize: '9px', color: '#a99a8c',
    }).setOrigin(0.5);
    this.add.text(620, 690, 'A narrow trail disappears beneath the roots.', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: '#aaa092', fontStyle: 'italic',
    }).setOrigin(0.5);
    this.add.text(1190, 160, 'EASTERN THICKET', {
      fontFamily: 'monospace', fontSize: '9px', color: '#a99a8c',
    }).setOrigin(0.5);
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
    addButton(GAME_WIDTH - 120, baseY, 'J', () => this.attack());
    addButton(GAME_WIDTH - 48, baseY - 76, 'E', () => this.interact());
    controls.setVisible(this.scale.displaySize.width < 720);
    this.scale.on('resize', () => controls.setVisible(this.scale.displaySize.width < 720));
    this.input.on('pointerup', () => { this.touchDirections = { up: false, down: false, left: false, right: false }; });
    this.input.on('gameout', () => { this.touchDirections = { up: false, down: false, left: false, right: false }; });
  }

  private showDialogue(titleText: string, bodyText: string): void {
    this.dialogueOpen = true;
    const panel = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 105, GAME_WIDTH - 48, 128, 0x100f16, 0.97)
      .setScrollFactor(0).setDepth(200).setStrokeStyle(2, 0x72505b);
    const title = this.add.text(40, GAME_HEIGHT - 158, titleText, {
      fontFamily: 'monospace', fontSize: '12px', color: '#d5a8a0',
    }).setScrollFactor(0).setDepth(201);
    const body = this.add.text(40, GAME_HEIGHT - 132, bodyText, {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#e1d5c4',
      wordWrap: { width: GAME_WIDTH - 100 },
    }).setScrollFactor(0).setDepth(201);
    const hint = this.add.text(GAME_WIDTH - 42, GAME_HEIGHT - 42, 'E / ENTER  CONTINUE', {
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
    this.dialogueObjects.forEach(object => object.destroy());
    this.dialogueObjects = [];
  }

  private showMessage(message: string): void {
    this.messageText?.destroy();
    this.messageText = this.add.text(GAME_WIDTH / 2, 58, message, {
      fontFamily: 'monospace', fontSize: '10px', color: '#ead7c2',
      backgroundColor: '#100f16dd', padding: { x: 8, y: 6 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(180);
    this.time.delayedCall(2200, () => this.messageText?.destroy());
  }

  private refreshObjective(): void {
    if (!this.progress.scoutRescued) this.objective.setText('MAIN QUEST  /  Find the missing scout');
    else if (!this.progress.cairnAwakened) this.objective.setText('MAIN QUEST  /  Awaken the Whispering Cairn');
    else if (!this.progress.guardianDefeated) this.objective.setText('MAIN QUEST  /  Defeat the Ashen Guardian');
    else this.objective.setText('MAIN QUEST  /  Enter the Sunken Archives');

    const active: string[] = [];
    if (this.progress.herbQuestAccepted && !this.progress.herbQuestComplete) active.push(`Moss ${this.progress.herbsFound.length}/3`);
    if (this.progress.bellQuestAccepted && !this.progress.bellQuestComplete) active.push(this.progress.bellFound ? 'Return bell' : 'Find bell');
    if (this.progress.shrineQuestAccepted && !this.progress.shrineQuestComplete) active.push(`Lights ${this.progress.shrinesLit.length}/3`);
    const completed = [this.progress.herbQuestComplete, this.progress.bellQuestComplete, this.progress.shrineQuestComplete].filter(Boolean).length;
    this.sideObjective.setText(active.length
      ? `SIDE QUESTS  /  ${active.join('  •  ')}`
      : `SIDE QUESTS  /  ${completed}/3 completed — meet the Wilds folk`);
  }

  private loadProgress(): void {
    try {
      const raw = window.localStorage.getItem(STORY_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const value = parsed as Partial<WildsProgress>;
        this.progress = {
          scoutRescued: value.scoutRescued === true,
          cairnAwakened: value.cairnAwakened === true,
          guardianDefeated: value.guardianDefeated === true,
          loreFound: value.loreFound === true,
        };
      }
    } catch {
      this.progress = { ...EMPTY_PROGRESS };
    }
  }

  private saveProgress(): void {
    try {
      window.localStorage.setItem(STORY_KEY, JSON.stringify(this.progress));
    } catch {
      this.showMessage('Story progress could not be saved in this browser.');
    }
  }
}
