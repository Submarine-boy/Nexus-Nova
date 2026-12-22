import { describe, expect, it } from 'vitest';
import { EquipmentSystem } from './EquipmentSystem';

describe('EquipmentSystem', () => {
  it('derives stats from equipped gear', () => {
    const equipment = new EquipmentSystem();
    equipment.equip({ id: 'iron-blade', name: 'Iron Blade', slot: 'weapon', bonuses: { attack: 2 } });
    equipment.equip({ id: 'ash-coat', name: 'Ash Coat', slot: 'armor', bonuses: { defense: 1, maxHealth: 2 } });
    expect(equipment.getStats()).toEqual({ maxHealth: 7, attack: 3, defense: 1 });
  });
  it('replaces gear in the same slot and supports unequipping', () => {
    const equipment = new EquipmentSystem();
    equipment.equip({ id: 'old', name: 'Old', slot: 'weapon', bonuses: { attack: 1 } });
    equipment.equip({ id: 'new', name: 'New', slot: 'weapon', bonuses: { attack: 3 } });
    expect(equipment.getStats().attack).toBe(4);
    equipment.unequip('weapon');
    expect(equipment.getStats().attack).toBe(1);
  });
});
