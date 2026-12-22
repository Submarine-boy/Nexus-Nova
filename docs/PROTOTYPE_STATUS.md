# Prototype Status

**Milestone:** Ashen Hollow — first playable slice  
**Status:** Implemented in source; CI validation pending

## Implemented

- Phaser 3 + TypeScript + Vite browser project.
- Dark-fantasy title screen and transition into the world.
- Top-down player movement with WASD and arrow keys.
- Responsive on-screen directional and action controls on narrow/touch-sized browser viewports.
- Camera follow and world boundaries.
- Static building and boundary collision.
- Elder Mara NPC and contextual interaction.
- Opening main quest: speak to Elder Mara, defeat the Hollowed, return to Elder Mara.
- Basic directional melee attack with a cooldown.
- Hollowed enemy that detects and pursues the player nearby.
- Player health, enemy health and knockback feedback.
- Dialogue panel that can be dismissed with E, Enter, Escape or pointer input.
- Quest progression unit tests and game-dimension tests.

## Current controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move |
| J | Directional melee attack |
| Space | Dodge |
| E | Interact / continue dialogue |
| Enter | Continue dialogue |
| Escape | Close dialogue or return to title |

## Known limitations

- Character and environment visuals are temporary generated prototype graphics, not final commissioned pixel art.
- The current playable slice contains one NPC, one enemy encounter and one opening quest.
- Dodge is a basic movement burst; stamina, invulnerability frames and polished combat animation are not implemented yet.
- Inventory, full save/load, audio, additional regions and the remaining main-story chapters are not implemented yet.
- The production build and automated test workflow must pass before this milestone is marked validated.

## Next implementation targets

1. Add responsive touch controls for mobile browsers.
2. Add proper player/enemy animation states and combat feedback.
3. Add a second NPC and expand the opening quest into a short chapter sequence.
4. Add a local save slot for quest state and player position.
5. Replace placeholder shapes with a consistent original pixel-art tileset and sprite sheet.
