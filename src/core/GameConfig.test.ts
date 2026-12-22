import { describe, expect, it } from 'vitest';
import { GAME_CONFIG, GAME_HEIGHT, GAME_WIDTH } from './GameConfig';

describe('game configuration', () => {
  it('uses the intended 16:9 logical resolution', () => {
    expect(GAME_WIDTH / GAME_HEIGHT).toBe(16 / 9);
  });

  it('enables pixel-art rendering', () => {
    expect(GAME_CONFIG.pixelArt).toBe(true);
    expect(GAME_CONFIG.roundPixels).toBe(true);
  });

  it('uses Arcade Physics', () => {
    expect(GAME_CONFIG.physics).toMatchObject({ default: 'arcade' });
  });
});