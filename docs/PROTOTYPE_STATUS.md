# Prototype Status

**Milestone:** Ashen Hollow — RPG systems foundation  
**Status:** Systems and tests committed; CI validation pending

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
- Versioned save-data schema with validation and a storage adapter for browser-independent tests.
- Unit tests for inventory, equipment, progression and save-data behavior.

## Current controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move |
| J | Directional melee attack |
| Space | Dodge |
| E | Interact / continue dialogue |
| Enter | Continue dialogue |
| Escape | Close dialogue or return to title |

## Current limitations

- Inventory, equipment, progression and save systems are implemented as independent foundations; they are not yet connected to an in-game inventory screen or the live quest reward flow.
- Save data is versioned and storage-agnostic, but browser localStorage wiring and automatic save/load are not yet connected to the world scene.
- The current slice has one NPC, one enemy encounter and one opening quest.
- Character and environment graphics are temporary prototype art, not final pixel art.
- Combat still needs animation states, balancing, and a polished dodge/invulnerability model.
- Automated CI and production build validation must pass before the milestone is marked validated.

## Next implementation targets

1. Connect inventory and equipment to a responsive in-game menu.
2. Award a story-relevant item and XP when **The Awakening** is completed.
3. Wire versioned local saves to player position, health, quest, inventory, equipment and progression.
4. Expand the opening chapter while preserving the main storyline.
5. Replace temporary graphics with a consistent original pixel-art tileset and sprite sheet.
