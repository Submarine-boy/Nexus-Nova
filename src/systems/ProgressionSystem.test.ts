import { describe, expect, it } from 'vitest';
import { ProgressionSystem } from './ProgressionSystem';

describe('ProgressionSystem', () => {
  it('awards XP and carries overflow between levels', () => {
    const progression = new ProgressionSystem();
    expect(progression.awardExperience(250)).toBe(2);
    expect(progression.getState()).toEqual({ level: 3, experience: 0, totalExperience: 250 });
  });
  it('rejects invalid XP and invalid restored states', () => {
    const progression = new ProgressionSystem();
    expect(() => progression.awardExperience(-1)).toThrow();
    expect(progression.restore({ level: 1, experience: 100, totalExperience: 100 })).toBe(false);
  });
});
