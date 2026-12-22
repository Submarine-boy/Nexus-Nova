import { describe, expect, it } from 'vitest';
import { SaveSystem, type StorageAdapter } from './SaveSystem';

class MemoryStorage implements StorageAdapter {
  private values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
}

const sample = {
  player: { x: 310, y: 430, health: 5 },
  quest: { status: 'active' as const, targetDefeated: false, rewardClaimed: false },
  inventory: [{ itemId: 'ash_fragment', quantity: 2 }],
  equipment: [],
  progression: { level: 1, experience: 0, totalExperience: 0 },
};

describe('SaveSystem', () => {
  it('round-trips a versioned save', () => {
    const storage = new MemoryStorage();
    const saves = new SaveSystem(storage);
    expect(saves.save(sample)).toBe(true);
    expect(saves.load()).toMatchObject({ ...sample, version: 1 });
  });
  it('returns null for malformed or unsupported saves', () => {
    const storage = new MemoryStorage();
    storage.setItem('nexus-nova-save', '{broken');
    expect(new SaveSystem(storage).load()).toBeNull();
    storage.setItem('nexus-nova-save', JSON.stringify({ version: 99 }));
    expect(new SaveSystem(storage).load()).toBeNull();
  });
});
