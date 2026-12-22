# Nexus-Nova — Game Design Document

**Version:** 1.0  
**Status:** Concept finalized; implementation in progress  
**Genre:** Dark fantasy, story-driven 2D action-adventure RPG  
**Platform:** Web browser (desktop and mobile)  
**Perspective:** Top-down 2D (initial implementation direction)  
**Visual style:** Pixel art  
**Combat:** Real-time action  
**Narrative structure:** One continuous main storyline across five chapters

## 1. High concept

Nexus-Nova is a dark fantasy action-adventure RPG set in a world being consumed by an ancient supernatural corruption called the Hollow. The player explores ruined settlements, haunted wilderness and forgotten structures while uncovering the truth behind an ancient world-spanning structure known as the Nexus.

The experience is built around a single continuous main campaign. Optional side quests and discoveries deepen the setting and characters but do not replace the central narrative.

## 2. Design pillars

1. **A continuous central story:** The five main chapters form one mandatory narrative arc with a defined beginning, escalation and conclusion.
2. **Atmospheric exploration:** Regions contain secrets, environmental storytelling, shortcuts, lore and optional encounters.
3. **Readable action combat:** Real-time encounters emphasize movement, timing, enemy telegraphs and clear feedback.
4. **Meaningful progression:** Equipment, levels and Nexus abilities expand the player's options.
5. **Consistent pixel-art identity:** Characters, environments, effects and UI share a coherent visual language.
6. **Browser-first accessibility:** The game supports keyboard controls and responsive touch controls.

## 3. World and premise

The Nexus once connected the natural world to an ancient source of life and maintained a balance between life, death and the supernatural. It fractured in a forgotten catastrophe. The resulting corruption, called the Hollow, transformed wildlife, disturbed the dead and caused settlements to vanish.

The protagonist, provisionally called the Wanderer, has an unexplained connection to the fractured Nexus. Their personal mystery leads into the larger history of the kingdom.

**Central narrative question:** Was the Nexus protecting humanity from the darkness, or protecting the darkness from humanity?

## 4. Main character

The Wanderer begins with fragmented memories and limited abilities. Their past is revealed through main-story discoveries, character encounters and important locations. Appearance and equipment customization may be added after the core playable loop is stable.

## 5. Main storyline — The Heart of the Hollow

The main storyline is mandatory and chapter-based. Main quests must be completed in sequence.

### Chapter I — The Awakening
The Wanderer reaches Ashen Hollow. Villagers are disappearing and strange signs appear around the settlement. The protagonist experiences the first manifestation of their connection to the Nexus.

**Chapter goal:** Establish the protagonist, Ashen Hollow, the Hollow threat and the first lead into the Withered Wilds.

### Chapter II — Whispers of the Withered
The Wanderer investigates the Withered Wilds, meets recurring characters and finds evidence that the corruption is spreading for a reason.

**Chapter goal:** Locate the source of the local corruption and obtain a lead to the Sunken Archives.

### Chapter III — The Forgotten Truth
The Wanderer explores the Sunken Archives and uncovers records of the Nexus, the civilization that built it and the events surrounding its fracture.

**Chapter goal:** Reveal the historical cause of the catastrophe and identify the path to the forbidden kingdom.

### Chapter IV — The Hollow Crown
The Wanderer enters the forbidden kingdom, confronts those protecting the old secrets and learns what waits at the heart of the Hollow.

**Chapter goal:** Reach the original Nexus site and prepare for the final confrontation.

### Chapter V — The Last Nexus
The Wanderer reaches the heart of the ancient structure and faces the truth behind the journey.

**Chapter goal:** Resolve the central mystery and conclude the campaign. The final outcome can reflect major decisions made during the story.

### Ending direction
Three broad ending outcomes are planned:
- **Restoration:** The Nexus is restored, changing the world permanently.
- **Destruction:** The Nexus is destroyed, ending its influence but leaving an uncertain future.
- **Ascendancy:** The protagonist takes control of the Nexus and becomes part of its power.

The final choice should be contextualized by the story. It should not appear as an arbitrary menu choice.

## 6. Regions

1. **Ashen Hollow:** Starting settlement, safe introduction, first NPCs and opening mystery.
2. **The Withered Wilds:** Corrupted forest, hostile creatures, hidden paths and shrines.
3. **The Sunken Archives:** Underground ruins, records, puzzles and historical revelations.
4. **The Hollow Crown:** Forbidden kingdom and endgame territory.

Regions should connect through world paths, gates, shortcuts and story unlocks.

## 7. Core gameplay loop

Explore → investigate → encounter characters and threats → fight or overcome obstacles → collect discoveries and rewards → progress the main story.

Optional activities provide additional lore, character development and equipment, but the main campaign remains the narrative spine.

## 8. Combat

Combat is real-time and skill-based.

### Planned player actions
- Basic weapon attack.
- Dodge / evasive movement.
- Nexus special ability.
- Healing item use.
- Contextual interaction.

### Planned combat resources
- Health.
- Stamina.
- Ability resource, if playtesting supports a separate meter.

### Weapon families
- Swords: balanced.
- Great weapons: slower, higher impact.
- Daggers: fast and mobile.
- Ranged weapons: distance-based combat.

These are target categories; initial implementation should begin with one reliable weapon moveset.

### Initial enemy families
- Hollowed: basic corrupted humanoids.
- Blight Hounds: fast pursuing creatures.
- Wraiths: supernatural enemies with distinct movement.
- Ashen Guardian: first major boss / mini-boss encounter.

Enemy attacks should communicate danger through readable telegraphs. Difficulty should come from timing and positioning, not unclear hit detection.

## 9. Progression

### Attributes
- Vitality: health and survivability.
- Strength: physical damage.
- Agility: movement and combat responsiveness.
- Resolve: supernatural ability effectiveness.

### Progression sources
- Main quests.
- Optional quests.
- Enemy encounters.
- Exploration discoveries.

Players gain XP and levels, equipment and story-unlocked Nexus abilities. Avoid excessive grinding as a requirement for main-story progress.

## 10. Quests and dialogue

Quest categories:
- Main quests: mandatory campaign progression.
- Side quests: optional character stories and local events.
- Discovery quests: hidden locations and objects.
- Mystery quests: clue gathering and interpretation.

Opening quest concepts:
1. A Stranger's Arrival.
2. The Missing Scout.
3. Whispers in the Woods.
4. The Forgotten Shrine.
5. Beneath the Ash.

NPC dialogue should respond to quest state and important story milestones. Key characters should recur across multiple chapters.

## 11. Exploration

- Hidden rooms and passages.
- Ability-gated routes.
- Lore objects and environmental storytelling.
- Treasure and equipment discoveries.
- Abandoned settlements.
- Optional encounters and shrines.
- Shortcuts connecting previously explored areas.

## 12. Art and audio direction

Pixel art should prioritize readable silhouettes, consistent scale, limited coherent palettes, purposeful animation and selective lighting. Dark environments should retain enough contrast for navigation and combat readability.

Audio should include restrained ambient music, weather and environmental sounds, clear combat feedback, discovery cues and distinct boss themes.

## 13. Controls

### Desktop baseline
- WASD / arrow keys: move.
- Space: dodge.
- J / left mouse: basic attack.
- K: special ability.
- E: interact.
- I: inventory.
- M: map.
- Escape: pause.

### Mobile baseline
- Virtual movement joystick.
- Attack, dodge and ability buttons.
- Contextual interaction.
- Responsive inventory, map and quest interfaces.

Controls should be configurable where practical.

## 14. Technical architecture

### Initial stack
- Phaser 3: 2D runtime, scenes, input, physics and animation.
- TypeScript: game logic and type safety.
- Vite: development and production build.
- Tiled: map authoring.
- Vitest: unit tests for data and game systems.

### Initial persistence
Use local browser storage for settings and save slots. Version save data and validate it on load. Cloud accounts, multiplayer and online features are explicitly out of scope for the first playable release.

### Planned systems
- Scene and asset lifecycle.
- Player controller and animation state.
- World and map management.
- Combat and enemy behavior.
- Dialogue and quest state.
- Inventory and equipment.
- XP, levels and abilities.
- Save/load and settings.
- HUD, menus and touch controls.

Quest, item, enemy and dialogue content should be data-driven where practical.

## 15. First playable release scope

- Ashen Hollow and a small surrounding forest.
- One playable character.
- Three enemy types.
- Three NPCs.
- Five introductory quests.
- One mini-boss.
- Basic real-time combat.
- Inventory and equipment foundation.
- XP and level progression foundation.
- Dialogue and quest tracking.
- Local save/load.
- Desktop and mobile browser controls.

## 16. Development roadmap

1. Foundation: project setup, scenes, asset loading and player movement.
2. World prototype: Ashen Hollow, collisions, camera, NPC interaction.
3. Combat: attack, dodge, health, enemy AI and first boss.
4. RPG systems: inventory, equipment, XP, abilities and quests.
5. Narrative and exploration: chapter flow, dialogue, lore and secrets.
6. Polish: art, animation, audio, mobile controls, performance and release testing.

## 17. Scope protection

Do not add multiplayer, procedural open-world generation, large crafting systems or online economies before the single-player campaign foundation is playable. Protect the central story and the quality of the core movement, exploration and combat loop.

## 18. Expanded narrative bible

The full five-chapter campaign, central mystery, character arcs, major revelations, optional questlines, ending conditions and narrative implementation rules are maintained in [MAIN_STORYLINE.md](./MAIN_STORYLINE.md). This document is the source of truth for story expansion. The main campaign remains one continuous arc; optional content must not replace or obscure its progression.
