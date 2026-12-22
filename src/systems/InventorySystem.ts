export type ItemCategory = 'consumable' | 'material' | 'quest' | 'equipment';

export interface ItemDefinition {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  maxStack: number;
}

export interface InventoryStack {
  itemId: string;
  quantity: number;
}

export class InventorySystem {
  private readonly stacks: InventoryStack[] = [];

  constructor(
    private readonly definitions: Record<string, ItemDefinition>,
    readonly capacity = 20,
  ) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new Error('Inventory capacity must be a positive integer.');
  }

  add(itemId: string, quantity = 1): number {
    const item = this.definitions[itemId];
    if (!item) throw new Error(`Unknown item: ${itemId}`);
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Quantity must be a positive integer.');

    let remaining = quantity;
    for (const stack of this.stacks) {
      if (stack.itemId !== itemId || stack.quantity >= item.maxStack) continue;
      const moved = Math.min(item.maxStack - stack.quantity, remaining);
      stack.quantity += moved;
      remaining -= moved;
      if (remaining === 0) return 0;
    }

    while (remaining > 0 && this.stacks.length < this.capacity) {
      const moved = Math.min(item.maxStack, remaining);
      this.stacks.push({ itemId, quantity: moved });
      remaining -= moved;
    }
    return remaining;
  }

  remove(itemId: string, quantity = 1): boolean {
    if (!Number.isInteger(quantity) || quantity < 1) return false;
    const available = this.count(itemId);
    if (available < quantity) return false;

    let remaining = quantity;
    for (let index = this.stacks.length - 1; index >= 0 && remaining > 0; index--) {
      const stack = this.stacks[index];
      if (stack.itemId !== itemId) continue;
      const removed = Math.min(stack.quantity, remaining);
      stack.quantity -= removed;
      remaining -= removed;
      if (stack.quantity === 0) this.stacks.splice(index, 1);
    }
    return true;
  }

  count(itemId: string): number {
    return this.stacks.reduce((total, stack) => total + (stack.itemId === itemId ? stack.quantity : 0), 0);
  }

  getStacks(): InventoryStack[] {
    return this.stacks.map((stack) => ({ ...stack }));
  }

  restore(stacks: InventoryStack[]): boolean {
    if (!Array.isArray(stacks) || stacks.length > this.capacity) return false;
    const candidate = new InventorySystem(this.definitions, this.capacity);
    for (const stack of stacks) {
      if (!stack || typeof stack.itemId !== 'string' || !Number.isInteger(stack.quantity) || stack.quantity < 1) return false;
      if (!this.definitions[stack.itemId] || stack.quantity > this.definitions[stack.itemId].maxStack) return false;
      if (candidate.add(stack.itemId, stack.quantity) !== 0) return false;
    }
    this.stacks.splice(0, this.stacks.length, ...candidate.getStacks());
    return true;
  }
}

export const STARTER_ITEMS: Record<string, ItemDefinition> = {
  ash_fragment: { id: 'ash_fragment', name: 'Ash Fragment', description: 'A cold remnant left by the Hollowed.', category: 'material', maxStack: 20 },
  minor_tonic: { id: 'minor_tonic', name: 'Minor Tonic', description: 'A small restorative draught.', category: 'consumable', maxStack: 5 },
  wanderer_blade: { id: 'wanderer_blade', name: 'Wanderer Blade', description: 'A worn blade with a faintly warm hilt.', category: 'equipment', maxStack: 1 },
  rusted_blade: { id: 'rusted_blade', name: 'Rusted Blade', description: 'A battered weapon with a dependable edge.', category: 'equipment', maxStack: 1 },
  ash_coat: { id: 'ash_coat', name: 'Ash Coat', description: 'A patched coat that offers modest protection.', category: 'equipment', maxStack: 1 },
};
