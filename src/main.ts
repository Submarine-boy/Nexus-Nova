import Phaser from 'phaser';
import { GAME_CONFIG } from './core/GameConfig';
import { BootScene } from './scenes/BootScene';
import { MainMenuScene } from './scenes/MainMenuScene';
import { WorldScene } from './scenes/WorldScene';

new Phaser.Game({
  ...GAME_CONFIG,
  parent: 'game',
  scene: [BootScene, MainMenuScene, WorldScene],
});