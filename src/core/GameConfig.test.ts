import { describe, expect, it } from 'vitest';
import { GAME_ASPECT_RATIO, GAME_HEIGHT, GAME_WIDTH } from './GameConstants';

describe('game dimensions', () => {
  it('uses the intended 16:9 logical resolution', () => {
    expect(GAME_WIDTH / GAME_HEIGHT).toBe(16 / 9);
    expect(GAME_ASPECT_RATIO).toBe(16 / 9);
  });

  it('keeps the minimum supported viewport proportional', () => {
    expect(320 / 180).toBe(GAME_ASPECT_RATIO);
  });
});
