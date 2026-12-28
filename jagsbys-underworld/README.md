# Jagsby's Underworld v1.0.16

Underworld combines Nether villages and structures, agriculture, lava fishing,
Skitterchests, Hongos, Glowsquitos, food buffs and Infernal Lords in one `.mcaddon`
with one behavior pack and one resource pack. It uses stable `@minecraft/server`
2.10.0, requires Bedrock 26.50 or newer, and targets Bedrock 26.52. No Beta APIs
are required.

## Realm installation and upgrades

Activate **Jagsby's Underworld v1.0.16 Behavior** and **Resources** together.
Pack UUIDs, item/entity identifiers and saved world records are unchanged. Existing
structures are not rebuilt. In-progress generation and storage records remain.
A leftover forced giant test choice is cleared once on the first v1.0.0 load.

Disable separate Nether Settlements/Agriculture and original Dungeons/five-mob
packs where Underworld supplies the same content. Conquest & Commerce v1.1.0 can
remain active; Underworld does not override its villager definition or trades.

Food skill bonuses require `MineScape_v1.5.18_Underworld_Food_Buffs.mcpack` and
MineScape's original RP. Use the compatibility BP instead of a second original
MineScape BP. Its UUID/progression remain unchanged; see [FOOD_BUFFS.md](FOOD_BUFFS.md).
Standalone Settlements indexes used different UUIDs and do not automatically
transfer; ordinary Underworld updates preserve Underworld records.

## Features

- Villages require at least four houses and one small farm, with 256-block center
  spacing. Native villagers support Nether crop farming and breeding food.
- Small Arenas spawn only in Basalt Deltas. All three giants have equal selection
  after eligibility comparison. Giant starting footprints require 90% lava coverage;
  Dragon Arena follows its irregular base, and Mega Fortress expands in modules.
- Arena/keep trials select 25% Wraith family, 25% Necromancer and 50% Brute. Each
  trial caster rolls 33% enchanted; Brutes stay normal. Optional fortress modules
  retain ordinary spawners. Native Nether trials have event-based break protection.
- Malzareth, Nerezhal and Baelgor awaken in their matching structures. Nerezhal's
  Frozen Zombie summons and Baelgor's Blaze summons are always enchanted.
- Nether crops, lava heating, Wither Bone Meal, structure loot and recipes remain.
- Lava fishing provides seven fish, biome specialists, junk/treasure and 1.5x XP.
  Raw fish restore hunger/saturation without scripted food effects.
- Tamed Crimson/Warped Skitterchests open native storage while standing; crouching
  toggles sitting. Matching tamed Hongos deposit nuggets into sitting chests.
- Glowsquitos use Glowhusks to produce Glow Wax. Hives use the supplied empty/full Glowhusk artwork; wax uses a temporary icon;
  dispenser shearing and occupied Silk Touch relocation are unsupported.
- Five crafted foods stack to 16 and double selected MineScape primary skill bonuses
  for 20 minutes, with one active food buff at a time.
- Soul torches, lanterns and lit campfires suppress new hostile spawns nearby.

## Release cleanup and operator tools

Boss tracing and damage measurements are off by default. Their diagnostic hurt
listeners exist only while explicitly enabled. Startup test notices and the obsolete
compile-time giant override are removed. Gameplay safeguards, error reporting,
save migrations and recovery remain. Current admin/status/test commands are retained
in [OPERATIONS.md](OPERATIONS.md); prior development history stays in the repository.

## Build and verification

```sh
PYTHONDONTWRITEBYTECODE=1 python3 tools/build.py
```

The builder validates assets and runs Python/Node checks before producing
`../downloads/Jagsbys_Underworld_v1.0.16.mcaddon`. Source inspection files are under
ignored `.build/`. The supplied Underworld artwork is stored at 256×256 in `pack_icon.png` and is required for release builds; the builder copies it into both packs.
Automated tests and build tools stay in the repository, outside the playable packs.
Original source references, credits and licenses remain bundled; see [CREDITS.txt](CREDITS.txt).

The release has **531 automated checks**. Native trial completion, actual combat
health loss, rendering and Realm performance still require in-game verification;
no Bedrock client is available in this workspace. [TESTING.txt](TESTING.txt) keeps
the regression checklist, and [PERFORMANCE.md](PERFORMANCE.md) describes scheduling.

## v1.0.6

Wither Bone Meal spreads a small surface patch of biome-matched nylium on exposed netherrack in Crimson and Warped Forests. It consumes one item only when terrain changes, and adds no background scans. Imported structure trapdoors with an unambiguous reversed mounting are corrected during the build; existing world structures are unchanged.

## Mooring I

Hold an Obsidian Fishing Rod in the main hand and a Mooring I book in the offhand, then crouch-interact with an anvil. Survival consumes the book; rod durability, name and native enchantments are retained. The custom enchantment is stored on the rod, not the player. While held, it sets native knockback resistance to 1 and restores the saved value when unequipped. Work runs only while equipped; no player entity override or damage cancellation is used. `/scriptevent jagsby_nether:mooring_status` reports native attribute availability and value. Native in-game behavior and MineScape interaction still need Bedrock testing. The book uses the supplied NetherBook.png texture, copied unchanged from NetherBook.zip. No loot distribution has been added.

Glowsquitos use the original Infernal Expansion shroomlight appearance while carrying pollen back to a Glowhusk, returning to their normal appearance after depositing. The existing client-synced pollen property drives the texture; no additional timers or scans are added.

Glowsquitos gently bob, sway and dip their heads while gathering at fungus. Native arrival events and a bounded native timer drive a client-side animation; no new script scans or polling are added.

Soul lights recognize both monster and hostile families, plus Eternal End’s verified panascais_end:gilded_golem identifier. Underworld-only taming properties are queried only on Skitterchests. Torch/lantern/lit campfire ranges remain 12/16/20 blocks; suppression is spawn-triggered with no recurring scan, loot or XP. Existing mobs are unaffected. Other add-on hostiles without either family require explicit compatibility IDs.

The resource pack supports Vibrant Visuals through its `pbr` capability and texture sets. See [GLOWSQUITO.md](GLOWSQUITO.md) for Glowhusk crafting, artwork states and remaining live checks.

## v1.0.7

Adds the supplied empty/full Glowhusk models, confirms the crafting-bench recipes and recipe-book unlocks, enables Vibrant Visuals PBR resources, and replaces the pack selection icon with the supplied Underworld artwork resized to 256×256. Pack UUIDs and saved wax levels are unchanged.

## v1.0.8

Boss damage now allows for Bedrock's current armour rules, where big hits cut through armour. Full Netherite with Protection IV loses the health originally intended on Hard: about 7 to a standard hit, 11.5 to a storm bolt and 15 to a point-blank shockwave. Easy, Normal and the shockwave falloff keep their original health loss too. Ground fire, attack timing, boss health and loot are unchanged.

## v1.0.9

- Hongo and skitterchest leash distances use the current leash layout.

## v1.0.16

- Ruinous Ember, Weeping Soul, Withered Heart and the Mooring book fill their inventory slot. Art only.

## v1.0.15

- Health bars above every ordinary mob, following the Mob Health Bars setting of Bedrock Reimagined's resource pack
  (Off, Nearby, Looked At, When Damaged, Always). Without that setting they show within 10 blocks. Resource pack only,
  no scripts. The Underlords keep their boss bars, and Malzareth's illusions show no bar.

## v1.0.14

- Ruinous Ember and Weeping Soul pictures redrawn.

## v1.0.13

- Ruinous Ember, Weeping Soul and Withered Heart have their own 64x64 pictures. They used to look like the keys.

## v1.0.12

- Baelgor has 1,000 health (was 500), Nerezhal 1,200 (was 500) and Malzareth 1,300 (was 600), to match Bedrock Reimagined's Sekhmar. Their damage is unchanged.

## v1.0.11

- Baelgor slams players within 4 blocks again, 15 to 20 seconds after his last slam. A script now does the check.
- Baelgor's blazes have their own model and render settings, so Bedrock Reimagined no longer turns them invisible.
- Removed log spam from the Glaive's first-person check and an invalid Skitterchest storage sound entry.

## v1.0.10

- Fixed the script crash on load ("proxy: inconsistent get") that stopped Underlord attacks, gear effects and boat mooring.
- Enchanted mobs' glint material file is now `entity.material`, the name the game loads.
