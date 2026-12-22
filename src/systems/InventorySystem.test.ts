import { describe, expect, it } from 'vitest';
import { InventorySystem, STARTER_ITEMS } from './InventorySystem';

describe('InventorySystem', () => {
  it('stacks items up to capacity and reports overflow', () => {
    const inventory = new InventorySystem(STARTER_ITEMS, 1);
    expect(inventory.add('ash_fragment', 25)).toBe(5);
    expect(inventory.count('ash_fragment')).toBe(20);
    expect(inventory.add('minor_tonic', 7)).toBe(7);
    expect(inventory.count('minor_tonic')).toBe(0);
  });
  it('removes quantities without partial removal', () => {
    const inventory = new InventorySystem(STARTER_ITEMS);
    inventory.add('ash_fragment', 8);
    expect(inventory.remove('ash_fragment', 9)).toBe(false);
    expect(inventory.count('ash_fragment')).toBe(8);
    expect(inventory.remove('ash_fragment', 3)).toBe(true);
    expect(inventory.count('ash_fragment')).toBe(5);
  });
  it('rejects invalid restored stacks without changing current contents', () => {
    const inventory = new InventorySystem(STARTER_ITEMS);
    inventory.add('minor_tonic', 2);
    expect(inventory.restore([{ itemId: 'missing', quantity: 1 }])).toBe(false);
    expect(inventory.count('minor_tonic')).toBe(2);
  });
});
