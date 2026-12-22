import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../core/GameConfig';
import { QuestSystem } from '../systems/QuestSystem';
import { InventorySystem, STARTER_ITEMS } from '../systems/InventorySystem';
import { EquipmentSystem, BASE_PLAYER_STATS, type EquipmentDefinition } from '../systems/EquipmentSystem';
import { ProgressionSystem } from '../systems/ProgressionSystem';
import { SaveSystem, type GameSave } from '../systems/SaveSystem';

const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 1000;
const ELDER_POSITION = new Phaser.Math.Vector2(610, 430);
const ENEMY_START = new Phaser.Math.Vector2(1260, 430);

export class WorldScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private enemy!: Phaser.Physics.Arcade.Sprite;
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<'W' | 'A' | 'S' | 'D' | 'E' | 'J' | 'H' | 'I' | 'SPACE', Phaser.Input.Keyboard.Key>;
  private statusText!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private promptText!: Phaser.GameObjects.Text;
  private settlementQuestText!: Phaser.GameObjects.Text;
  private settlementProgress = { breadAccepted: false, grainFound: 0, breadComplete: false, roofAccepted: false, timberFound: 0, roofComplete: false, stonesAccepted: false, stonesFound: 0, stonesComplete: false };
  private settlementNpcs: { id: 'fenna' | 'oren' | 'jory'; x: number; y: number; name: string }[] = [];
  private settlementPickups: { id: 'grain' | 'timber' | 'stone'; x: number; y: number; sprite: Phaser.GameObjects.Container; collected: boolean }[] = [];
  private quest = new QuestSystem();
  private inventory = new InventorySystem(STARTER_ITEMS, 20);
  private equipment = new EquipmentSystem();
  private progression = new ProgressionSystem();
  private saveSystem?: SaveSystem;
  private rewardClaimed = false;
  private inventoryOpen = false;
  private inventoryPanel: Phaser.GameObjects.GameObject[] = [];
  private nextAutosaveAt = 0;
  private ashPickup?: Phaser.GameObjects.Container;
  private gatePosition = new Phaser.Math.Vector2(1490, 430);
  private facing = new Phaser.Math.Vector2(1, 0);
  private enemyHealth = 3;
  private playerHealth = 5;
  private enemyAlive = true;
  private nextAttackAt = 0;
  private nextEnemyStrikeAt = 0;
  private dialogueOpen = false;
  private dialogueObjects: Phaser.GameObjects.GameObject[] = [];
  private dialogueCloseHandler?: () => void;
  private touchDirections = { up: false, down: false, left: false, right: false };
  private readonly moveSpeed = 145;

  constructor() {
    super('WorldScene');
  }

  create(): void {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.drawWorld();
    this.createObstacles();
    this.createActors();
    this.createSettlementContent();
    this.createInterface();
    this.configureCamera();
    this.configureInput();
    this.initializePersistence();
    this.inventory.add('minor_tonic', 2);
    this.inventory.add('rusted_blade', 1);
    this.inventory.add('ash_coat', 1);
    this.equipment.equip({ id: 'rusted_blade', name: 'Rusted Blade', slot: 'weapon', bonuses: { attack: 1 } });
    this.equipment.equip({ id: 'ash_coat', name: 'Ash Coat', slot: 'armor', bonuses: { defense: 1, maxHealth: 1 } });
    this.restoreGame();
  }

  update(): void {
    if (!this.dialogueOpen && Phaser.Input.Keyboard.JustDown(this.keys.I)) {
      this.toggleInventory();
    }
    if (this.dialogueOpen || this.inventoryOpen) {
      this.player.setVelocity(0, 0);
      return;
    }

    if (this.time.now >= this.nextAutosaveAt) {
      this.saveGame();
      this.nextAutosaveAt = this.time.now + 10000;
    }

    this.updateMovement();
    this.updateEnemy();
    this.updatePrompts();

    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
      this.interact();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.J)) {
      this.attack();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.H)) {
      this.useTonic();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
      this.dodge();
    }
  }

  private createActors(): void {
    this.player = this.physics.add.sprite(310, 430, 'wanderer');
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);
    this.player.setSize(14, 20).setOffset(5, 6);
    this.player.setDrag(700, 700);

    this.enemy = this.physics.add.sprite(ENEMY_START.x, ENEMY_START.y, 'hollowed');
    this.enemy.setDepth(8);
    this.enemy.setCollideWorldBounds(true);
    this.enemy.setSize(18, 20).setOffset(4, 4);

    const villager = this.physics.add.staticSprite(ELDER_POSITION.x, ELDER_POSITION.y, 'villager');
    villager.setDepth(7);
    villager.refreshBody();

    this.physics.add.collider(this.player, this.obstacles);
    this.physics.add.collider(this.enemy, this.obstacles);
    this.physics.add.collider(this.player, this.enemy);
  }

  private createInterface(): void {
    this.statusText = this.add.text(16, 14, 'ASHEN HOLLOW  /  THE AWAKENING', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#e1d5c4',
      backgroundColor: '#100f16dd',
      padding: { x: 10, y: 8 },
      wordWrap: { width: GAME_WIDTH - 32 },
    }).setScrollFactor(0).setDepth(100);

    this.objectiveText = this.add.text(GAME_WIDTH - 16, 14, 'MAIN QUEST  /  Find Elder Mara', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#d1b88e',
      backgroundColor: '#100f16dd',
      padding: { x: 10, y: 8 },
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    this.promptText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 22, 'WASD / ARROWS MOVE   •   J ATTACK   •   H TONIC   •   SPACE DODGE   •   E INTERACT', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#c4b7a8',
      backgroundColor: '#100f16dd',
      padding: { x: 10, y: 6 },
    }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(100);

    this.add.text(16, GAME_HEIGHT - 22, 'VITALITY', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#d28b8b',
      backgroundColor: '#100f16dd',
      padding: { x: 8, y: 6 },
    }).setOrigin(0, 1).setScrollFactor(0).setDepth(100);
    this.updateHealthDisplay();
    this.settlementQuestText = this.add.text(16, 70, '', { fontFamily: 'monospace', fontSize: '9px', color: '#c9b99e', backgroundColor: '#100f16dd', padding: { x: 8, y: 6 }, lineSpacing: 3 }).setScrollFactor(0).setDepth(100);
    this.refreshSettlementQuestText();
    this.createTouchControls();
  }

  private createTouchControls(): void {
    const controls = this.add.container(0, 0).setDepth(150).setScrollFactor(0);

    const addButton = (
      x: number,
      y: number,
      label: string,
      onDown: () => void,
      onUp: () => void = () => undefined,
    ): void => {
      const background = this.add.rectangle(x, y, 84, 84, 0x241b25, 0.78)
        .setStrokeStyle(2, 0x9a7880, 0.8);
      const text = this.add.text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '28px',
        color: '#f0e4d4',
      }).setOrigin(0.5);
      const hitArea = this.add.zone(x, y, 84, 84).setInteractive();
      hitArea.on('pointerdown', onDown);
      hitArea.on('pointerup', onUp);
      hitArea.on('pointerout', onUp);
      controls.add([background, text, hitArea]);
    };

    const baseY = GAME_HEIGHT - 100;
    addButton(105, baseY - 54, '▲', () => { this.touchDirections.up = true; }, () => { this.touchDirections.up = false; });
    addButton(105, baseY + 54, '▼', () => { this.touchDirections.down = true; }, () => { this.touchDirections.down = false; });
    addButton(51, baseY, '◀', () => { this.touchDirections.left = true; }, () => { this.touchDirections.left = false; });
    addButton(159, baseY, '▶', () => { this.touchDirections.right = true; }, () => { this.touchDirections.right = false; });
    addButton(GAME_WIDTH - 255, baseY, 'J', () => this.attack());
    addButton(GAME_WIDTH - 165, baseY, 'H', () => this.useTonic());
    addButton(GAME_WIDTH - 115, baseY, 'D', () => this.dodge());
    addButton(GAME_WIDTH - 45, baseY - 94, 'E', () => this.interact());

    controls.setVisible(this.scale.displaySize.width < 720);
    this.scale.on('resize', () => {
      controls.setVisible(this.scale.displaySize.width < 720);
    });
    this.input.on('pointerup', () => {
      this.touchDirections = { up: false, down: false, left: false, right: false };
    });
    this.input.on('gameout', () => {
      this.touchDirections = { up: false, down: false, left: false, right: false };
    });
  }

  private configureCamera(): void {
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setZoom(1.5);
  }

  private configureInput(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) {
      throw new Error('Keyboard input is unavailable.');
    }
    this.cursors = keyboard.createCursorKeys();
    this.keys = keyboard.addKeys('W,A,S,D,E,J,H,I,SPACE') as typeof this.keys;
    keyboard.on('keydown-ESC', () => {
      if (this.dialogueOpen) {
        this.closeDialogue();
      } else if (this.inventoryOpen) {
        this.toggleInventory();
      } else {
        this.scene.start('MainMenuScene');
      }
    });
  }

  private updateMovement(): void {
    const left = this.cursors.left.isDown || this.keys.A.isDown || this.touchDirections.left;
    const right = this.cursors.right.isDown || this.keys.D.isDown || this.touchDirections.right;
    const up = this.cursors.up.isDown || this.keys.W.isDown || this.touchDirections.up;
    const down = this.cursors.down.isDown || this.keys.S.isDown || this.touchDirections.down;

    const direction = new Phaser.Math.Vector2(
      Number(right) - Number(left),
      Number(down) - Number(up),
    );

    if (direction.lengthSq() > 0) {
      direction.normalize();
      this.facing.copy(direction);
      this.player.setVelocity(direction.x * this.moveSpeed, direction.y * this.moveSpeed);
    } else {
      this.player.setVelocity(0, 0);
    }
  }

  private updateEnemy(): void {
    if (!this.enemyAlive) {
      this.enemy.setVelocity(0, 0);
      return;
    }

    const distance = Phaser.Math.Distance.Between(
      this.player.x, this.player.y, this.enemy.x, this.enemy.y,
    );

    if (distance < 270 && distance > 30) {
      const direction = new Phaser.Math.Vector2(
        this.player.x - this.enemy.x,
        this.player.y - this.enemy.y,
      ).normalize();
      this.enemy.setVelocity(direction.x * 62, direction.y * 62);
    } else {
      this.enemy.setVelocity(0, 0);
    }

    if (distance < 34 && this.time.now >= this.nextEnemyStrikeAt) {
      this.nextEnemyStrikeAt = this.time.now + 1150;
      this.playerHealth = Math.max(0, this.playerHealth - 1);
      const knockback = new Phaser.Math.Vector2(
        this.player.x - this.enemy.x,
        this.player.y - this.enemy.y,
      ).normalize();
      this.player.setVelocity(knockback.x * 230, knockback.y * 230);
      this.statusText.setText('The Hollowed strikes you. Create distance before it attacks again.');
      this.updateHealthDisplay();

      if (this.playerHealth === 0) {
        this.statusText.setText('You have fallen. Press ESC to return to the title screen.');
        this.player.setVelocity(0, 0);
        this.physics.pause();
      }
    }
  }

  private updatePrompts(): void {
    const nearbyNpc = this.settlementNpcs.find((npc) => Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y) < 64);
    const nearbyPickup = this.settlementPickups.find((item) => !item.collected && Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y) < 58);
    if (nearbyNpc) { this.promptText.setText('E  /  SPEAK TO ' + nearbyNpc.name); return; }
    if (nearbyPickup) { this.promptText.setText('E  /  COLLECT ' + nearbyPickup.id.toUpperCase()); return; }
    const elderNearby = Phaser.Math.Distance.Between(
      this.player.x, this.player.y, ELDER_POSITION.x, ELDER_POSITION.y,
    ) < 62;
    const enemyNearby = this.enemyAlive && Phaser.Math.Distance.Between(
      this.player.x, this.player.y, this.enemy.x, this.enemy.y,
    ) < 76;
    const pickupNearby = Boolean(this.ashPickup?.active) && Phaser.Math.Distance.Between(
      this.player.x, this.player.y, this.enemy.x, this.enemy.y,
    ) < 72;
    const gateNearby = Phaser.Math.Distance.Between(
      this.player.x, this.player.y, this.gatePosition.x, this.gatePosition.y,
    ) < 90;

    if (elderNearby) {
      this.promptText.setText('E  /  SPEAK TO ELDER MARA');
    } else if (pickupNearby) {
      this.promptText.setText('E  /  COLLECT ASH FRAGMENT');
    } else if (gateNearby) {
      this.promptText.setText('E  /  ENTER THE WITHERED WILDS');
    } else if (enemyNearby) {
      this.promptText.setText('J  /  ATTACK THE HOLLOWED');
    } else {
      this.promptText.setText('WASD MOVE  •  J ATTACK  •  H TONIC  •  SPACE DODGE  •  E INTERACT  •  I INVENTORY');
    }
  }

  private interact(): void {
    if (this.interactWithSettlement()) return;
    if (this.ashPickup?.active && Phaser.Math.Distance.Between(
      this.player.x, this.player.y, this.enemy.x, this.enemy.y,
    ) < 72) {
      const overflow = this.inventory.add('ash_fragment', 1);
      if (overflow > 0) {
        this.statusText.setText('Your pack is full. Make room before collecting the Ash Fragment.');
        return;
      }
      this.ashPickup.destroy();
      this.ashPickup = undefined;
      this.statusText.setText('Ash Fragment collected. Its warmth fades in your hand.');
      this.saveGame();
      return;
    }

    if (Phaser.Math.Distance.Between(
      this.player.x, this.player.y, this.gatePosition.x, this.gatePosition.y,
    ) < 90) {
      if (!this.quest.isComplete()) {
        this.statusText.setText('The old gate will not yield until the Hollowed threat is ended.');
        return;
      }
      this.saveGame();
      this.scene.start('WitheredWildsScene');
      return;
    }

    const distance = Phaser.Math.Distance.Between(
      this.player.x, this.player.y, ELDER_POSITION.x, ELDER_POSITION.y,
    );
    if (distance > 62) {
      this.statusText.setText('There is no one close enough to speak with.');
      return;
    }

    if (this.quest.isComplete()) {
      this.showDialogue('ELDER MARA', 'You have done more than I dared ask. The road into the Withered Wilds is open. Our story does not end here.');
      return;
    }

    if (!this.quest.isStarted()) {
      this.quest.start();
      this.objectiveText.setText('MAIN QUEST  /  Defeat the Hollowed');
      this.showDialogue('ELDER MARA', 'The forest has started whispering again. A creature has crossed the old road. Find it and stop it before nightfall. The fate of this village may depend on you.');
      return;
    }

    if (this.quest.hasDefeatedTarget()) {
      this.quest.complete();
      this.claimQuestReward();
      this.objectiveText.setText('MAIN QUEST COMPLETE  /  The Awakening');
      this.saveGame();
      this.showDialogue('ELDER MARA', 'The road is quiet again. You carry something the Hollow recognizes. There are answers beyond these walls, Wanderer. Answers buried beneath the ash.');
      return;
    }

    this.showDialogue('ELDER MARA', 'The Hollowed is still out there. Follow the old road and do not let it corner you.');
  }


  private createSettlementContent(): void {
    const residents = [
      { id: 'fenna' as const, x: 390, y: 610, name: 'FENNA HOLT', tint: 0xd5a16f },
      { id: 'oren' as const, x: 890, y: 690, name: 'OREN PIKE', tint: 0x8b9b83 },
      { id: 'jory' as const, x: 1180, y: 300, name: 'JORY', tint: 0x9a86b5 },
    ];
    this.settlementNpcs = residents.map(({ id, x, y, name }) => ({ id, x, y, name }));
    residents.forEach(({ x, y, name, tint }) => {
      this.add.image(x, y, 'villager').setTint(tint).setDepth(8);
      this.add.text(x, y + 22, name, { fontFamily: 'monospace', fontSize: '9px', color: '#e0d1bd', backgroundColor: '#17131acc', padding: { x: 3, y: 2 } }).setOrigin(0.5).setDepth(9);
    });
    const resources = [
      { id: 'grain' as const, x: 330, y: 760, color: 0xc9a45b },
      { id: 'grain' as const, x: 470, y: 790, color: 0xc9a45b },
      { id: 'timber' as const, x: 990, y: 760, color: 0x98704f },
      { id: 'timber' as const, x: 1120, y: 760, color: 0x98704f },
      { id: 'stone' as const, x: 1270, y: 620, color: 0x8e8b9b },
      { id: 'stone' as const, x: 1360, y: 690, color: 0x8e8b9b },
      { id: 'stone' as const, x: 1280, y: 790, color: 0x8e8b9b },
    ];
    this.settlementPickups = resources.map(({ id, x, y, color }) => {
      const glow = this.add.circle(0, 0, 11, color, 0.2);
      const token = this.add.rectangle(0, 0, 12, 12, color).setStrokeStyle(1, 0xe5d5b8);
      const label = this.add.text(0, 15, id.toUpperCase(), { fontFamily: 'monospace', fontSize: '7px', color: '#e0d1bd' }).setOrigin(0.5);
      const sprite = this.add.container(x, y, [glow, token, label]).setDepth(7);
      return { id, x, y, sprite, collected: false };
    });
    this.loadSettlementProgress();
    this.settlementPickups.forEach((item) => {
      const n = this.settlementPickups.filter((p) => p.id === item.id).indexOf(item);
      const count = item.id === 'grain' ? this.settlementProgress.grainFound : item.id === 'timber' ? this.settlementProgress.timberFound : this.settlementProgress.stonesFound;
      if (n < count) { item.collected = true; item.sprite.setVisible(false); }
    });
  }

  private interactWithSettlement(): boolean {
    const pickup = this.settlementPickups.find((item) => !item.collected && Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y) < 58);
    if (pickup) {
      const accepted = pickup.id === 'grain' ? this.settlementProgress.breadAccepted : pickup.id === 'timber' ? this.settlementProgress.roofAccepted : this.settlementProgress.stonesAccepted;
      if (!accepted) { this.showDialogue('A VILLAGE FIND', 'You notice this useful material, but nobody has asked you to gather it yet. Speak with the villagers first.'); return true; }
      const key = pickup.id === 'grain' ? 'grainFound' : pickup.id === 'timber' ? 'timberFound' : 'stonesFound';
      const cap = pickup.id === 'grain' ? 2 : pickup.id === 'timber' ? 2 : 3;
      if (this.settlementProgress[key] >= cap) return true;
      this.settlementProgress[key] += 1;
      pickup.collected = true;
      pickup.sprite.setVisible(false);
      this.saveSettlementProgress();
      this.refreshSettlementQuestText();
      this.statusText.setText('Collected ' + pickup.id + '.');
      return true;
    }
    const npc = this.settlementNpcs.find((item) => Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y) < 64);
    if (!npc) return false;
    const p = this.settlementProgress;
    if (npc.id === 'fenna') {
      if (p.breadComplete) this.showDialogue('FENNA HOLT', 'The shelter has food again. I kept a little warm bread aside for you. Thank you for remembering the people who cannot travel.');
      else if (!p.breadAccepted) { p.breadAccepted = true; this.showDialogue('FENNA HOLT', 'The mill store is nearly empty. Two sealed grain bundles were left near the southern path. Bring them to me and I can bake for the families sheltering by the well.'); }
      else if (p.grainFound >= 2) { p.breadComplete = true; this.showDialogue('FENNA HOLT', 'You found both bundles. The ovens will be burning before dusk. The children will have something warm tonight.'); }
      else this.showDialogue('FENNA HOLT', 'I still need two grain bundles. You have found ' + p.grainFound + '/2. Check the southern path.');
    } else if (npc.id === 'oren') {
      if (p.roofComplete) this.showDialogue('OREN PIKE', 'The roofs are holding. A sound beam is worth more than a chest of old coins when the rain comes.');
      else if (!p.roofAccepted) { p.roofAccepted = true; this.showDialogue('OREN PIKE', 'Two homes near the eastern wall will not survive another storm. Bring me two lengths of timber from the lower store path.'); }
      else if (p.timberFound >= 2) { p.roofComplete = true; this.showDialogue('OREN PIKE', 'Good timber. The eastern homes will stand through the next storm. I build so people can sleep safely.'); }
      else this.showDialogue('OREN PIKE', 'I need two lengths of timber. You have found ' + p.timberFound + '/2. Look along the lower store path.');
    } else {
      if (p.stonesComplete) this.showDialogue('JORY', 'I put the stones beside my bed. Sometimes they hum when the wind stops. I think they are trying to remember something.');
      else if (!p.stonesAccepted) { p.stonesAccepted = true; this.showDialogue('JORY', 'Three stones near the old boundary markers make a tiny sound. The grown-ups say they are ordinary rocks. Will you find them and tell me if they match?'); }
      else if (p.stonesFound >= 3) { p.stonesComplete = true; this.showDialogue('JORY', 'They are the same! When I hold them together, I hear a voice saying “first light”. I think it is important.'); }
      else this.showDialogue('JORY', 'I am still waiting for the stones. You have found ' + p.stonesFound + '/3. Look near the old boundary markers.');
    }
    this.saveSettlementProgress();
    this.refreshSettlementQuestText();
    return true;
  }

  private loadSettlementProgress(): void {
    try {
      const raw = window.localStorage.getItem('nexus-nova-ashen-hollow-sidequests');
      if (!raw) return;
      const v = JSON.parse(raw) as Partial<typeof this.settlementProgress>;
      this.settlementProgress = {
        breadAccepted: v.breadAccepted === true, grainFound: Math.max(0, Math.min(2, Number(v.grainFound) || 0)), breadComplete: v.breadComplete === true,
        roofAccepted: v.roofAccepted === true, timberFound: Math.max(0, Math.min(2, Number(v.timberFound) || 0)), roofComplete: v.roofComplete === true,
        stonesAccepted: v.stonesAccepted === true, stonesFound: Math.max(0, Math.min(3, Number(v.stonesFound) || 0)), stonesComplete: v.stonesComplete === true,
      };
    } catch { /* Continue with fresh local progress if storage is unavailable. */ }
  }

  private saveSettlementProgress(): void {
    try { window.localStorage.setItem('nexus-nova-ashen-hollow-sidequests', JSON.stringify(this.settlementProgress)); }
    catch { /* Side quests remain playable for this session. */ }
  }

  private refreshSettlementQuestText(): void {
    if (!this.settlementQuestText) return;
    const p = this.settlementProgress;
    const lines = ['ASHEN HOLLOW  /  SIDE STORIES'];
    if (p.breadAccepted && !p.breadComplete) lines.push('Fenna: Grain ' + p.grainFound + '/2');
    if (p.roofAccepted && !p.roofComplete) lines.push('Oren: Timber ' + p.timberFound + '/2');
    if (p.stonesAccepted && !p.stonesComplete) lines.push('Jory: Stones ' + p.stonesFound + '/3');
    if (lines.length === 1) lines.push('Speak with villagers for optional quests.');
    this.settlementQuestText.setText(lines.join('\n'));
  }

  private attack(): void {
    if (this.time.now < this.nextAttackAt || this.playerHealth <= 0) {
      return;
    }
    this.nextAttackAt = this.time.now + 420;

    if (!this.enemyAlive) {
      this.statusText.setText('Your weapon cuts through the empty air.');
      return;
    }

    const toEnemy = new Phaser.Math.Vector2(
      this.enemy.x - this.player.x,
      this.enemy.y - this.player.y,
    );
    const distance = toEnemy.length();
    const inFront = distance > 0 && this.facing.dot(toEnemy.normalize()) > 0.15;

    if (distance <= 66 && inFront) {
      this.enemyHealth -= 1;
      this.enemy.setTint(0xffffff);
      this.time.delayedCall(100, () => {
        if (this.enemy.active) this.enemy.clearTint();
      });
      this.statusText.setText(`You strike the Hollowed. Its strength: ${this.enemyHealth}/3`);

      if (this.enemyHealth <= 0) {
        this.enemyAlive = false;
        this.enemy.disableBody(true, true);
        this.quest.recordTargetDefeated();
        this.createAshPickup();
        this.objectiveText.setText('MAIN QUEST  /  Return to Elder Mara');
        this.saveGame();
        this.statusText.setText('The Hollowed collapses into ash. Return to Elder Mara.');
      }
    } else {
      this.statusText.setText('Your strike misses. Move closer and face your enemy.');
    }
  }

  private dodge(): void {
    if (this.playerHealth <= 0) return;
    const direction = this.facing.clone();
    this.player.setVelocity(direction.x * 300, direction.y * 300);
    this.nextAttackAt = Math.max(this.nextAttackAt, this.time.now + 180);
  }

  private showDialogue(speaker: string, message: string): void {
    this.dialogueOpen = true;
    const panel = this.add.rectangle(
      GAME_WIDTH / 2, GAME_HEIGHT - 100, GAME_WIDTH - 48, 112, 0x100f16, 0.96,
    ).setScrollFactor(0).setDepth(200).setStrokeStyle(2, 0x72505b);
    const title = this.add.text(40, GAME_HEIGHT - 145, speaker, {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#d5a8a0',
    }).setScrollFactor(0).setDepth(201);
    const body = this.add.text(40, GAME_HEIGHT - 120, message, {
      fontFamily: 'Georgia, serif',
      fontSize: '15px',
      color: '#e1d5c4',
      wordWrap: { width: GAME_WIDTH - 100 },
      lineSpacing: 4,
    }).setScrollFactor(0).setDepth(201);
    const hint = this.add.text(GAME_WIDTH - 42, GAME_HEIGHT - 48, 'E / ENTER  CONTINUE', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#b99a8e',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(201);

    this.dialogueObjects = [panel, title, body, hint];
    this.dialogueCloseHandler = () => this.closeDialogue();
    this.input.keyboard?.once('keydown-E', this.dialogueCloseHandler);
    this.input.keyboard?.once('keydown-ENTER', this.dialogueCloseHandler);
    panel.setInteractive();
    panel.once('pointerdown', this.dialogueCloseHandler);
  }

  private closeDialogue(): void {
    this.dialogueOpen = false;
    if (this.dialogueCloseHandler) {
      this.input.keyboard?.off('keydown-E', this.dialogueCloseHandler);
      this.input.keyboard?.off('keydown-ENTER', this.dialogueCloseHandler);
    }
    this.dialogueObjects.forEach((object) => object.destroy());
    this.dialogueObjects = [];
    this.dialogueCloseHandler = undefined;
  }


  private initializePersistence(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        this.saveSystem = new SaveSystem(window.localStorage);
      }
    } catch {
      this.statusText.setText('Local saves are unavailable in this browser session.');
    }
  }

  private restoreGame(): void {
    const save = this.saveSystem?.load();
    if (!save) return;

    this.player.setPosition(
      Phaser.Math.Clamp(save.player.x, 60, WORLD_WIDTH - 60),
      Phaser.Math.Clamp(save.player.y, 60, WORLD_HEIGHT - 60),
    );
    this.playerHealth = Math.max(0, Math.min(save.player.health, this.getPlayerStats().maxHealth));
    this.inventory.restore(save.inventory);
    if (this.inventory.count('rusted_blade') === 0) this.inventory.add('rusted_blade', 1);
    if (this.inventory.count('ash_coat') === 0) this.inventory.add('ash_coat', 1);
    this.equipment.restore(save.equipment);
    this.progression.restore(save.progression);
    this.quest.restore(save.quest.status, save.quest.targetDefeated);
    this.rewardClaimed = save.quest.rewardClaimed;

    if (save.quest.targetDefeated) {
      this.enemyAlive = false;
      this.enemy.disableBody(true, true);
      if (this.inventory.count('ash_fragment') === 0) this.createAshPickup();
    }
    this.objectiveText.setText(`MAIN QUEST  /  ${this.quest.getObjective()}`);
    this.updateHealthDisplay();
  }

  private saveGame(): void {
    if (!this.saveSystem) return;
    const data: Omit<GameSave, 'version' | 'savedAt'> = {
      player: { x: this.player.x, y: this.player.y, health: this.playerHealth },
      quest: {
        status: this.quest.getStatus(),
        targetDefeated: this.quest.hasDefeatedTarget(),
        rewardClaimed: this.rewardClaimed,
      },
      inventory: this.inventory.getStacks(),
      equipment: Object.values(this.equipment.getEquipped()).filter(
        (item): item is EquipmentDefinition => Boolean(item),
      ),
      progression: this.progression.getState(),
    };
    this.saveSystem.save(data);
  }

  private claimQuestReward(): void {
    if (this.rewardClaimed) return;
    this.rewardClaimed = true;
    this.inventory.add('wanderer_blade', 1);
    this.equipment.equip({
      id: 'wanderer_blade',
      name: 'Wanderer Blade',
      slot: 'weapon',
      bonuses: { attack: 1 },
    });
    const levels = this.progression.awardExperience(75);
    this.statusText.setText(
      levels > 0
        ? 'Quest reward: Wanderer Blade and 75 XP. You gained a level!'
        : 'Quest reward: Wanderer Blade and 75 XP. The Hollowed left something behind.',
    );
    this.updateHealthDisplay();
  }

  private useTonic(): void {
    const maxHealth = this.getPlayerStats().maxHealth;
    if (this.playerHealth >= maxHealth) {
      this.statusText.setText('Your vitality is already full.');
      return;
    }
    if (!this.inventory.remove('minor_tonic', 1)) {
      this.statusText.setText('You have no Minor Tonics.');
      return;
    }
    this.playerHealth = Math.min(maxHealth, this.playerHealth + 2);
    this.updateHealthDisplay();
    this.statusText.setText('You use a Minor Tonic and restore 2 vitality.');
    this.saveGame();
  }

  private toggleInventory(): void {
    if (this.inventoryOpen) {
      this.closeInventory();
      return;
    }
    this.inventoryOpen = true;
    this.renderInventoryPanel();
  }

  private closeInventory(): void {
    this.inventoryPanel.forEach((object) => object.destroy());
    this.inventoryPanel = [];
    this.inventoryOpen = false;
  }

  private renderInventoryPanel(): void {
    this.inventoryPanel.forEach((object) => object.destroy());
    this.inventoryPanel = [];
    const panel = this.add.rectangle(
      GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH - 100, GAME_HEIGHT - 100,
      0x111018, 0.97,
    ).setScrollFactor(0).setDepth(250).setStrokeStyle(2, 0x80616b);
    const stats = this.getPlayerStats();
    const stacks = this.inventory.getStacks();
    const equipped = this.equipment.getEquipped();
    const state = this.progression.getState();
    const lines = [
      "WANDERER'S PACK",
      `INVENTORY  (${stacks.length}/${this.inventory.capacity} slots)`,
      ...stacks.map((stack) => {
        const item = STARTER_ITEMS[stack.itemId];
        return `${item?.name ?? stack.itemId}  × ${stack.quantity}`;
      }),
      '',
      `WEAPON: ${equipped.weapon?.name ?? 'None'}`,
      `ARMOR: ${equipped.armor?.name ?? 'None'}`,
      `ACCESSORY: ${equipped.accessory?.name ?? 'None'}`,
      '',
      `LEVEL ${state.level}   XP ${state.experience}/${ProgressionSystem.experienceToNextLevel(state.level)}`,
      `HEALTH ${this.playerHealth}/${stats.maxHealth}   ATTACK ${stats.attack}   DEFENSE ${stats.defense}`,
      'Select a weapon or armor in your pack to equip / unequip.',
      'H uses a Minor Tonic  •  I or ESC closes this panel',
    ];
    const content = this.add.text(78, 70, lines.join('\n'), {
      fontFamily: 'monospace', fontSize: '12px', color: '#e4d6c4', lineSpacing: 4,
    }).setScrollFactor(0).setDepth(251);
    this.inventoryPanel.push(panel, content);

    stacks.forEach((stack, index) => {
      const item = STARTER_ITEMS[stack.itemId];
      if (!item || item.category !== 'equipment') return;
      const isEquipped = Object.values(equipped).some((gear) => gear?.id === stack.itemId);
      const row = this.add.text(500, 112 + index * 23,
        `${item.name}  [${isEquipped ? 'UNEQUIP' : 'EQUIP'}]`,
        { fontFamily: 'monospace', fontSize: '11px', color: '#d8b58c', backgroundColor: '#30212b', padding: { x: 6, y: 4 } },
      ).setScrollFactor(0).setDepth(252).setInteractive({ useHandCursor: true });
      row.on('pointerdown', () => {
        const definition = this.getEquipmentDefinition(stack.itemId);
        if (!definition) return;
        if (isEquipped) this.equipment.unequip(definition.slot);
        else this.equipment.equip(definition);
        this.playerHealth = Math.min(this.playerHealth, this.getPlayerStats().maxHealth);
        this.updateHealthDisplay();
        this.saveGame();
        this.renderInventoryPanel();
      });
      this.inventoryPanel.push(row);
    });
  }

  private getEquipmentDefinition(itemId: string): EquipmentDefinition | undefined {
    if (itemId === 'rusted_blade') {
      return { id: itemId, name: 'Rusted Blade', slot: 'weapon', bonuses: { attack: 1 } };
    }
    if (itemId === 'wanderer_blade') {
      return { id: itemId, name: 'Wanderer Blade', slot: 'weapon', bonuses: { attack: 2 } };
    }
    if (itemId === 'ash_coat') {
      return { id: itemId, name: 'Ash Coat', slot: 'armor', bonuses: { defense: 1, maxHealth: 1 } };
    }
    return undefined;
  }

  private createAshPickup(): void {
    if (this.ashPickup?.active) return;
    const glow = this.add.circle(0, 0, 15, 0xb87958, 0.25);
    const shard = this.add.polygon(0, 0, [0, -12, 8, -2, 3, 11, -6, 5, -8, -4], 0xd5a06c)
      .setStrokeStyle(1, 0xf0d0a0);
    const label = this.add.text(0, 22, 'ASH FRAGMENT', {
      fontFamily: 'monospace', fontSize: '8px', color: '#e0c3a2',
    }).setOrigin(0.5);
    this.ashPickup = this.add.container(this.enemy.x, this.enemy.y, [glow, shard, label]).setDepth(12);
  }

  private getPlayerStats() {
    return this.equipment.getStats(BASE_PLAYER_STATS);
  }

  private updateHealthDisplay(): void {
    this.statusText.setText(`ASHEN HOLLOW  /  THE AWAKENING     HP ${this.playerHealth}/${this.getPlayerStats().maxHealth}`);
  }

  private createObstacles(): void {
    this.obstacles = this.physics.add.staticGroup();
    const addBlock = (x: number, y: number, width: number, height: number): void => {
      const block = this.obstacles.create(x, y, 'blocker') as Phaser.Physics.Arcade.Sprite;
      block.setVisible(false);
      block.setDisplaySize(width, height);
      block.refreshBody();
    };

    addBlock(245, 300, 150, 100);
    addBlock(810, 285, 180, 130);
    addBlock(1135, 570, 190, 120);
    addBlock(45, 500, 50, 1000);
    addBlock(1555, 500, 50, 1000);
    addBlock(800, 45, 1600, 50);
    addBlock(800, 955, 1600, 50);
  }

  private drawWorld(): void {
    const graphics = this.add.graphics().setDepth(0);
    graphics.fillStyle(0x292b2a, 1);
    graphics.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    graphics.fillStyle(0x252923, 1);
    for (let x = 0; x < WORLD_WIDTH; x += 32) {
      for (let y = 0; y < WORLD_HEIGHT; y += 32) {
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

    graphics.fillStyle(0x17131a, 1);
    graphics.fillRect(1460, 365, 58, 130);
    graphics.fillStyle(0x75505b, 1);
    graphics.fillRect(1470, 375, 38, 110);
    graphics.fillStyle(0x211a22, 1);
    graphics.fillRect(1480, 385, 18, 100);
    graphics.fillStyle(0x5b4a3d, 1);
    graphics.fillCircle(610, 430, 48);
    graphics.fillStyle(0x8d6b4f, 1);
    graphics.fillCircle(610, 430, 34);
    graphics.fillStyle(0x28231f, 1);
    graphics.fillCircle(610, 430, 23);

    graphics.fillStyle(0x151a18, 0.9);
    graphics.fillRect(0, 0, WORLD_WIDTH, 34);
    graphics.fillRect(0, WORLD_HEIGHT - 34, WORLD_WIDTH, 34);

    this.add.text(460, 350, 'ASHEN HOLLOW', {
      fontFamily: 'Georgia, serif',
      fontSize: '22px',
      color: '#c9b9a5',
    }).setDepth(2);

    this.add.text(300, 535, 'The road beyond the village is swallowed by mist...', {
      fontFamily: 'Georgia, serif',
      fontSize: '15px',
      color: '#a99a8c',
      fontStyle: 'italic',
    }).setDepth(4);

    this.add.text(1490, 345, 'WITHERED WILDS', {
      fontFamily: 'monospace', fontSize: '9px', color: '#c28a8a',
    }).setOrigin(0.5).setDepth(9);

    this.add.text(610, 462, 'ELDER MARA', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#e0d1bd',
    }).setOrigin(0.5).setDepth(9);

    this.add.text(1260, 462, 'HOLLOWED', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#c28a8a',
    }).setOrigin(0.5).setDepth(9);
  }
}
