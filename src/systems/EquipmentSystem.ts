export type EquipmentSlot = 'weapon' | 'armor' | 'accessory';

export interface EquipmentDefinition {
  id: string;
  name: string;
  slot: EquipmentSlot;
  bonuses: Partial<PlayerStats>;
}

export interface PlayerStats {
  maxHealth: number;
  attack: number;
  defense: number;
}

export const BASE_PLAYER_STATS: PlayerStats = { maxHealth: 5, attack: 1, defense: 0 };

export class EquipmentSystem {
  private readonly equipped: Partial<Record<EquipmentSlot, EquipmentDefinition>> = {};

  equip(item: EquipmentDefinition): void {
    this.equipped[item.slot] = item;
  }

  unequip(slot: EquipmentSlot): void {
    delete this.equipped[slot];
  }

  getEquipped(): Partial<Record<EquipmentSlot, EquipmentDefinition>> {
    return { ...this.equipped };
  }

  getStats(base: PlayerStats = BASE_PLAYER_STATS): PlayerStats {
    const result = { ...base };
    for (const item of Object.values(this.equipped)) {
      if (!item) continue;
      result.maxHealth += item.bonuses.maxHealth ?? 0;
      result.attack += item.bonuses.attack ?? 0;
      result.defense += item.bonuses.defense ?? 0;
    }
    return result;
  }

  restore(items: EquipmentDefinition[]): boolean {
    if (!Array.isArray(items)) return false;
    const next: Partial<Record<EquipmentSlot, EquipmentDefinition>> = {};
    for (const item of items) {
      if (!item || !['weapon', 'armor', 'accessory'].includes(item.slot) || typeof item.id !== 'string' || !item.bonuses) return false;
      if (next[item.slot]) return false;
      for (const value of Object.values(item.bonuses)) {
        if (typeof value !== 'number' || !Number.isFinite(value)) return false;
      }
      next[item.slot] = { ...item, bonuses: { ...item.bonuses } };
    }
    for (const slot of Object.keys(this.equipped) as EquipmentSlot[]) delete this.equipped[slot];
    Object.assign(this.equipped, next);
    return true;
  }
}
