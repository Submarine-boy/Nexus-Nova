import type { InventoryStack } from './InventorySystem';
import type { EquipmentDefinition } from './EquipmentSystem';
import type { ProgressionState } from './ProgressionSystem';

export const SAVE_VERSION = 1;
export const SAVE_KEY = 'nexus-nova-save';

export interface GameSave {
  version: typeof SAVE_VERSION;
  savedAt: number;
  player: { x: number; y: number; health: number };
  quest: { status: 'not-started' | 'active' | 'complete'; targetDefeated: boolean; rewardClaimed: boolean };
  inventory: InventoryStack[];
  equipment: EquipmentDefinition[];
  progression: ProgressionState;
}

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function isValidSave(value: unknown): value is GameSave {
  if (!value || typeof value !== 'object') return false;
  const save = value as Partial<GameSave>;
  if (save.version !== SAVE_VERSION || !Number.isFinite(save.savedAt) ||
    !save.player || !Number.isFinite(save.player.x) || !Number.isFinite(save.player.y) ||
    !Number.isInteger(save.player.health) || save.player.health < 0 ||
    !save.quest || !['not-started', 'active', 'complete'].includes(save.quest.status) ||
    typeof save.quest.targetDefeated !== 'boolean' || typeof save.quest.rewardClaimed !== 'boolean' ||
    (save.quest.status === 'complete' && !save.quest.targetDefeated) ||
    !Array.isArray(save.inventory) || !Array.isArray(save.equipment) || !save.progression) return false;
  const p = save.progression;
  return Number.isInteger(p.level) && p.level >= 1 &&
    Number.isInteger(p.experience) && p.experience >= 0 &&
    Number.isInteger(p.totalExperience) && p.totalExperience >= p.experience;
}

export class SaveSystem {
  constructor(private readonly storage: StorageAdapter, private readonly key = SAVE_KEY) {}

  save(data: Omit<GameSave, 'version' | 'savedAt'>): boolean {
    const payload: GameSave = { ...data, version: SAVE_VERSION, savedAt: Date.now() };
    if (!isValidSave(payload)) return false;
    try {
      this.storage.setItem(this.key, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  load(): GameSave | null {
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      return isValidSave(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  clear(): boolean {
    try {
      this.storage.setItem(this.key, '');
      return true;
    } catch {
      return false;
    }
  }
}
