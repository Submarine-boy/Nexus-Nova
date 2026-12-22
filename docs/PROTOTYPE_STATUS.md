# Prototype Status

**Milestone:** Ashen Hollow to Withered Wilds — playable story expansion  
**Status:** Ashen Hollow and Withered Wilds side quests implemented; Ashen Guardian now requires two mandatory preparation quests; CI verification pending for the latest commit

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
- Ashen Hollow now includes Elder Mara, Fenna Holt, Oren Pike and Jory, alongside the opening main quest and the first explorable area of the Withered Wilds.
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


## Chapter II implementation update

The Withered Wilds now has a larger playable chapter slice:

- A missing-scout encounter with Tovan Reed and a story-state rescue.
- A main road with northern and southern forest branches.
- An optional First Concord inscription that rewards exploration with additional lore.
- Two Hollowed encounters that pursue the player and can be defeated with directional melee attacks.
- The Whispering Cairn is gated behind the scout rescue and reveals a memory about the original purpose of the Nexus.
- The Ashen Guardian is a multi-hit elite encounter that unlocks the eastern entrance to the Sunken Archives.
- Chapter II progress (scout rescued, Cairn awakened, Guardian defeated and inscription discovered) is persisted in browser localStorage under a separate story key.
- Mobile controls include movement, attack and interaction.

The Sunken Archives entrance currently presents a story transition message; Chapter III is not yet playable. Chapter II uses temporary prototype graphics and still needs browser playtesting and balance work.


## NPC and side-quest milestone

The Withered Wilds now includes three additional named quest-givers:

- **Elowen, the Herbalist** — “A Garden Against the Gloom”: gather three moonmoss sprigs and return to her.
- **Bram, the Ferryman** — “The Sound of Home”: find the lost waybell and return it.
- **Ilyra, the Lantern Keeper** — “Three Lights on the Old Road”: awaken three wayshrines and report back.

The three side quests have separate acceptance, objective and completion states saved in the Withered Wilds local story data. The HUD keeps the main objective separate from active side-quest progress. Tovan Reed remains the Chapter II main-story NPC.

The narrative bible now contains an 18-quest catalogue and a wider regional NPC roster spanning Ashen Hollow, the Withered Wilds, the Sunken Archives and the Hollow Crown. Only the three Withered Wilds quests listed above are implemented in this milestone; the other quests and characters remain planned content.

**Current limitations:** NPCs use temporary villager sprites; side-quest rewards are currently narrative acknowledgements rather than integrated inventory items. Browser playtesting is still required.


## Ashen Hollow settlement expansion

Ashen Hollow now has three additional named residents with optional questlines, separate from the central story:

- **Fenna Holt — “Bread for the Road”:** gather two grain bundles so she can feed families sheltering near the village well.
- **Oren Pike — “A Roof Before Rain”:** recover two lengths of timber to help repair storm-damaged homes.
- **Jory — “Jory's Strange Stones”:** find three unusual stones near the old boundary markers; their shared whisper foreshadows the First Spark and the First Concord.

The residents have individual dialogue for quest acceptance, active progress and completion. Resource locations are placed around the settlement and progress is persisted in browser localStorage under a dedicated side-quest key. A separate Ashen Hollow side-story HUD keeps these optional objectives distinct from the main quest.

These are three additional playable side quests, bringing the current implemented side-quest count to six across Ashen Hollow and the Withered Wilds. The wider 18-quest catalogue in [MAIN_STORYLINE.md](./MAIN_STORYLINE.md) remains a mix of implemented and planned content; it is not all playable yet.


## Mandatory Ashen Guardian preparation

The Ashen Guardian is now a gated main-story boss encounter. After rescuing Tovan and awakening the Whispering Cairn, the player must complete two required preparation quests before the Guardian can be damaged:

1. **Elowen — “Ember-Salt Remedy”:** speak with Elowen after the Cairn awakens, gather two ember-salt deposits from the scorched trail and return to her. She prepares a protective draught. While the draught is active, the Guardian's contact damage is reduced from two vitality to one.
2. **Ilyra — “The Three Broken Wards”:** after receiving the draught, speak with Ilyra, then restore three warding sigils along the eastern path. Return to Ilyra to confirm the wards and unlock the boss encounter.

The Guardian remains dormant until preparation is complete, and attacks are rejected while the encounter is locked. The main objective and side-objective HUD show preparation progress separately from optional quests. Ember-salt and ward progress, quest stages and readiness flags are persisted in the existing Withered Wilds local story save.

These two quests are mandatory main-story progression, not optional side quests. Existing optional quests from Elowen and Ilyra remain separate.


## Ashen Guardian boss encounter expansion

The Ashen Guardian now has a six-point boss health pool and a two-phase encounter. Phase I uses a radial ash pulse; after the Guardian reaches half health, Phase II can also use a sweeping ash lane. Both attacks are telegraphed for 0.9 seconds with visible warning shapes and short on-screen instructions, giving the player time to move clear. Phase II shortens the recovery interval between attacks. The boss HUD appears when the prepared player approaches the arena and displays the current phase and remaining health.

Defeating the Guardian records the **First Light Sigil** in the persisted Withered Wilds story progress, removes the boss HUD and opens the Sunken Archives route. The sigil is currently a story flag/reward rather than a separately usable inventory item. Combat balance and the encounter still require browser playtesting; automated build checks do not validate real-time gameplay feel.
