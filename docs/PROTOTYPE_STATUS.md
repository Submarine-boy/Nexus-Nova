# Prototype Status

**Milestone:** Ashen Hollow to Withered Wilds — playable story expansion  
**Status:** Equipment selection, collectible quest drop and second story area implemented; CI validation pending

## Implemented

- Phaser 3 + TypeScript + Vite browser project.
- Dark-fantasy title screen and transition into Ashen Hollow.
- Top-down movement, camera follow, world boundaries and obstacle collision.
- Responsive touch controls for narrow browser viewports.
- Elder Mara, the Hollowed encounter and the opening main quest, **The Awakening**.
- Directional melee combat, enemy pursuit, player/enemy health and knockback.
- Dialogue interactions and quest progression.
- Data-driven inventory with stack limits, capacity, quantity removal and validated restoration.
- Equipment slots for weapon, armor and accessory, with derived player statistics.
- XP and level progression with overflow carry-over.
- Versioned save-data schema with validation and a storage adapter.
- In-game inventory panel, opened with **I**, showing items, equipment, level, XP and derived stats.
- Completion reward for **The Awakening**: Wanderer Blade and 75 XP.
- The Hollowed leaves an Ash Fragment pickup that the player must collect separately.
- Starter equipment includes a Rusted Blade and Ash Coat; equipment can be equipped or unequipped directly from the inventory panel.
- Two starter Minor Tonics are provided; **H** consumes one to restore 2 vitality, up to the current maximum.
- The quick-use tonic action is available from keyboard and the mobile touch controls.
- Browser localStorage save/load for player position, health, quest state, inventory, equipment and progression.
- Periodic autosaving and immediate save after the opening quest reward.
- Unit tests for inventory, equipment, progression and save-data behavior.

## Current controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move |
| J | Directional melee attack |
| H | Use a Minor Tonic (restore 2 vitality) |
| Space | Dodge |
| E | Interact / continue dialogue |
| Enter | Continue dialogue |
| I | Open / close inventory |
| Escape | Close dialogue, inventory or return to title |

## Current limitations

- Inventory equipment rows are clickable to equip or unequip weapons and armor. Consumables use the H quick-use action; drag-and-drop remains future work.
- Save data is local to the current browser and device; there are no accounts or cloud saves.
- The current story slice has one NPC, one enemy encounter, one opening quest and the first explorable area of the Withered Wilds.
- Character and environment graphics are temporary prototype art, not final pixel art.
- Combat still needs animation states, balancing, and a polished dodge/invulnerability model.
- The save format is versioned; migration tooling will be needed if the schema changes in a future release.

## Next implementation targets

1. Expand the Withered Wilds with its first enemy encounter, branching paths and the next main-story objective.
2. Add more NPCs, side quests and discoverable lore without displacing the main storyline.
3. Add a proper pixel-art tileset and character sprite animations.
4. Validate the browser experience on desktop and mobile.


## Expanded story direction

The campaign has been expanded into a five-chapter narrative arc: **The Awakening**, **Whispers of the Withered**, **The Forgotten Truth**, **The Hollow Crown**, and **The Last Nexus**. The expanded story introduces the First Concord, the Nexus, the Hollow's true origin, the Pale Regent, and recurring allies Mara, Tovan, Sera and Kael. It also defines optional character questlines and three consequential ending paths. See [MAIN_STORYLINE.md](./MAIN_STORYLINE.md) for the full narrative bible.

This is a narrative design milestone, not a claim that all five chapters are playable. The current implementation remains the Ashen Hollow / Withered Wilds prototype. Next, implement Chapter II's scout rescue, branching paths, Cairn memory, Ashen Guardian encounter and transition into the Sunken Archives.
