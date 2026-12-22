import { describe, expect, it } from 'vitest';
import { QuestSystem } from './QuestSystem';

describe('opening main quest', () => {
  it('progresses from starting, to target defeated, to complete', () => {
    const quest = new QuestSystem();
    expect(quest.getObjective()).toBe('Find Elder Mara');
    quest.start();
    expect(quest.getObjective()).toBe('Defeat the Hollowed');
    quest.recordTargetDefeated();
    expect(quest.getObjective()).toBe('Return to Elder Mara');
    quest.complete();
    expect(quest.isComplete()).toBe(true);
  });

  it('cannot complete before the target is defeated', () => {
    const quest = new QuestSystem();
    quest.start();
    quest.complete();
    expect(quest.isComplete()).toBe(false);
  });
});
