import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.createTextures();
    this.scene.start('MainMenuScene');
  }

  private createTextures(): void {
    const ground = this.make.graphics({ x: 0, y: 0 });
    ground.fillStyle(0x292b2a, 1);
    ground.fillRect(0, 0, 32, 32);
    ground.fillStyle(0x30332e, 1);
    ground.fillRect(2, 3, 5, 3);
    ground.fillRect(19, 18, 7, 4);
    ground.fillStyle(0x242725, 1);
    ground.fillRect(11, 23, 3, 2);
    ground.generateTexture('ground-tile', 32, 32);
    ground.destroy();

    const player = this.make.graphics({ x: 0, y: 0 });
    player.fillStyle(0x17151d, 1);
    player.fillRect(5, 2, 14, 20);
    player.fillStyle(0xb9a0a0, 1);
    player.fillRect(8, 1, 8, 8);
    player.fillStyle(0x76505d, 1);
    player.fillRect(4, 9, 16, 12);
    player.fillStyle(0xc7b58b, 1);
    player.fillRect(8, 21, 4, 4);
    player.fillRect(14, 21, 4, 4);
    player.generateTexture('wanderer', 24, 28);
    player.destroy();

    const npc = this.make.graphics({ x: 0, y: 0 });
    npc.fillStyle(0x17151d, 1);
    npc.fillRect(5, 3, 14, 20);
    npc.fillStyle(0xc6b28c, 1);
    npc.fillRect(8, 2, 8, 8);
    npc.fillStyle(0x526d68, 1);
    npc.fillRect(4, 10, 16, 12);
    npc.generateTexture('villager', 24, 26);
    npc.destroy();

    const enemy = this.make.graphics({ x: 0, y: 0 });
    enemy.fillStyle(0x17151d, 1);
    enemy.fillRect(3, 5, 20, 18);
    enemy.fillStyle(0x71816d, 1);
    enemy.fillRect(5, 3, 16, 14);
    enemy.fillStyle(0xd5a06c, 1);
    enemy.fillRect(8, 8, 3, 3);
    enemy.fillRect(16, 8, 3, 3);
    enemy.generateTexture('hollowed', 26, 26);
    enemy.destroy();
  }
}