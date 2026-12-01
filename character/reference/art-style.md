---
status: living
area: art, render, editor, armoury
kind: style guide
---

# Art style — "ink-lined paletted mech kit"

How webrace looks, written so someone can reproduce it **without a reference
image**. The values are the ones the game uses (2026-12-01); the owners are
`web/src/style.ts` (house palettes), `web/src/render/outline.ts` (lines),
`web/public/armoury.json` (the mech), `web/src/editor/templates.ts` (Mech
Foundry) and `docs/mech-style-plan.md` (the decision, Q36).

## 1. In one paragraph

Low-poly, hard-surface robots and blocky arenas, built from flat-coloured
facets and outlined with thin dark ink lines, like a clean technical
illustration or a painted toy diorama. **No textures**: every surface is one
flat colour picked from a tiny 15-colour palette (one hue in five shades, a
neighbouring hue in five shades, five greys). The world is pale — near-white
and light-grey architecture under a pale steel-blue sky — so the saturated
players, weapons and gameplay pieces (jump pads) are the only strong colour
on screen. Shapes are chunky and readable at speed; detail comes from
layering simple plates, not from fine geometry.

## 2. Colour: one palette, named cells

A palette is a **5 × 3 grid** (CircuitForms palettes, `palettes/<set>/`):

| row | what | shades (dark → light) |
|---|---|---|
| 0 | primary hue | 5 |
| 1 | secondary hue (a neighbour, or grey / the same hue, by type) | 5 |
| 2 | core greys | `#000000 #4c4c4c #7f7f7f #b2b2b2 #f2f2f2` |

Surfaces never name a colour, only a **cell** (`[row, shade]`), so swapping the
palette recolours everything consistently. 47 hues × 7 types (`SimplePalette`,
`±Monochromatic`, `±±Monochromatic`, `Gray_Col`, `Col_Gray`), with lighter /
darker hue sets. Within a type, every hue has the same value structure — that
is why any two palettes of a type always sit well together.

**The house look:**

- **Mech** (`+Monochromatic0013`, "kit green"): primary
  `#2e4c0e #49731f #6fa63d #83be50 #a5e571`, secondary (a hair bluer)
  `#144c0e #27731f #46a63d #59bf50 #79e571`. Most armour sits on the two
  lightest primary shades; recesses and undersides on the dark ones; joints,
  pistons and the head on light greys.
- **Maps** (`Gray_Col0037`): row 0 is greys
  `#4c4c4c #737373 #a6a6a6 #bebebe #e5e5e5`, row 1 the green
  `#2a4c0e #44731f #68a63d #7cbf50 #9de571`. Roles: floor `[0,3]` (#bebebe),
  wall `[0,4]` (#e5e5e5), ceiling `[0,2]` (#a6a6a6), trim / low walls `[1,2]`
  (#68a63d). Rendered with light and shadow the floor reads ≈ `#aaa9a8`.
- **Jump pads / teleporters** (`Col_Gray0013`): the green leads, so pads pop
  against the white floor.
- **Sky:** flat pale steel blue, ≈ `#78a5c1` (rendered), lighter toward the
  horizon.
- **Weapons:** each weapon's colour is a **fixed step round the 47-hue wheel
  from the mech's palette** (same type and set): melee +14, machine gun +38,
  shotgun +28, grenade +42, rocket +33, plasma +10, lightning +19, rail +24,
  experimental +5. On the green mech: steel blue, amber, magenta, yellow, red,
  cyan, blue, purple, mint. Change the mech's palette and they all move with
  it (never closer than 4 steps to each other or 5 to the mech's own hue).

**Rules:** one flat colour per face; no gradients, noise, dirt or decals;
saturated colour only on players, weapons and gameplay pieces; the world
stays grey / white with at most one accent (trim) from row 1.

## 3. Shading and lines

- **Lighting:** soft and low-contrast. Models use "faceted flat light": each
  facet gets one brightness from a fixed light direction, so the low-poly
  form reads, with no specular shine. Maps are lightmapped by one sun
  (default azimuth 35°, elevation 55°) with soft shadows under blocks and a
  high ambient — shadows go grey, never black.
- **Ink lines** (the signature): thin dark lines on every **crease** (where a
  surface folds) and every **silhouette** (where an object ends against
  something farther away). They *darken* what is under them by 75 % (a line
  is 25 % of the colour it crosses, so it tints with the surface rather than
  being pure black), about **1 screen pixel** wide at any resolution and
  distance, and fade out with distance (gone by ~115 m). Players, props,
  blocks and the first-person arm all get them; there are no outlines
  modelled into the meshes.
- **Glow:** almost none. Bloom only on real light sources and effects;
  armour never glows. Remote players can carry a thin neon rim in their team
  colour (a setting), drawn as a slightly larger inside-out copy.

## 4. The mech (player character)

- **Build:** a hard-surface bipedal robot made of separate rigid plates over
  a simple skeleton — every limb segment is its own chunky block with
  chamfered (bevelled) corners. Round parts are **octagonal** (8 sides), not
  smooth. ~50–300 vertices per part.
- **Proportions (≈ 2.3 m / 90 game units tall):** a **small cube head** on a
  thin grey neck rod, sitting low between big shoulders; a short boxy chest
  over a separate pelvis block; **heavy, long arms** (huge shoulder pads,
  thick upper arms, forearms as big as the thighs) that hang to the knees;
  **thin, bent, bird-like legs** ending in small pointed grey toe claws. The
  mass is all in the shoulders and arms; the legs look almost too light.
- **Joints:** visible **white / light-grey disc joints with a black hub** at
  knees and elbows; thin light-grey **piston rods** at neck and shoulders.
- **Layers:** armour comes in nested shells (large, medium, small and an
  alternate "A" style per slot) that overlap, leaving stepped edges and gaps
  — this layering is the main source of detail.
- **The arm is the gun:** no held weapon and no hand. The right forearm *is*
  the weapon: a long octagonal **limb-gun barrel ending in an open muzzle
  hole** (large / medium / slim), dressed per weapon with shells, plates and
  modules in the **weapon's colour**, while the barrel or the rest of the arm
  keeps the mech's colour. Switching weapons retracts the old pieces into
  the elbow and extends the new ones (~⅓ s). Shots and beams leave the hole.
  The melee blade is held upright (along the arm on the body, standing up
  from the wrist in first person).
- **First person** shows that same arm, at the same size others see,
  entering from the lower right with the barrel reaching toward the
  crosshair — its side and length visible, not its open end.

## 5. Maps: the mech-arena style ("Mech Foundry")

- **Material:** big clean planes in the map palette — pale-grey floors,
  near-white walls, slightly darker ceilings, green trim on low walls. No
  texture detail; form comes from geometry, light and the ink lines.
- **Kit dressing:** the CircuitForms environment pieces (floor tiles, wall
  panels, pillars, doors, ledges, cables) on their 2 m grid, at half kit
  scale to match the mech, recoloured by the map palette. Used sparingly as
  accents — cover rows, tiled base floors, pillars at corners.
- **Gameplay pieces are the colour:** jump pads are the kit's octagonal
  *ElevateTile* in the pad palette's green; items keep their own readable
  shapes.
- **Layout grammar** (the 5v5 template, `templates.ts`): a large rectangular
  hall (≈ 144 × 96 m floor, 12 m walls), **mirrored halves** for two teams;
  **three height levels** — ground 0 m, team bases 3 m, catwalks and bridge
  6 m; a raised base at each end with ramps at its sides and 6 m corner
  towers; catwalks on pillars along both long walls; a 3 m centre tower with
  ramps and a 6 m bridge across the middle; lots of open ground with cover
  (1.2 m low walls in trim green, 2 m crates); movement toys — quarter pipes
  under the catwalks, bumps and short steep kickers, floating 3 m ledges, and
  jump pads that arc players to each level. Heights stay human-readable
  (3 m steps); horizontal space is generous for fast movement.

## 6. How to reproduce it (recipe)

1. Model everything low-poly and hard-surface: boxes with chamfered edges,
   octagonal cylinders, no smooth surfaces, no tiny details (nothing thinner
   than ~10 cm at player scale).
2. UV every face onto **one cell** of a 5 × 3 palette texture (80 × 48 px,
   16 px cells) — no other textures.
3. Pick the palette: a greys-plus-green type for the world, a monochrome
   green for the players; derive every weapon or team colour by stepping
   round the hue wheel from the player palette.
4. Light flat: one directional light, high ambient, faceted shading, no
   specular, soft grey shadows.
5. Post-process ink lines: crease + silhouette detection on the depth
   buffer, ~1 px, multiply by 0.25, fade by distance.
6. Keep the world pale and quiet; spend saturation only on players, weapons
   and gameplay pieces.

**One-line brief** (for an artist or an image prompt): *"Low-poly hard-surface
mech arena, flat-shaded with thin dark ink outlines, no textures, every face
one flat colour from a small 15-colour palette; pale grey and white blocky
architecture with green trim under a pale steel-blue sky; a chunky lime-green
robot with a tiny cube head, huge layered shoulder and arm armour, thin
bird-like legs, white disc joints, and a right forearm that is a long
octagonal gun barrel with an open muzzle, dressed with plates in the
weapon's accent colour; clean, toy-like, readable."*

## 7. Avoid

Photographic or PBR materials, normal-map detail, gradients, grime, glowing
armour, pure-black outlines baked into meshes, colours outside the palette,
held guns or hands, and busy small props that hide the movement space.

## 8. Designs (registry)

Every character, mech variant and themed prop set in the game, so new
designs can be made to differ (`.claude/skills/webrace-art-style` § 3; new
characters are built by `.claude/skills/webrace-character`).
Add a row when you add one.

| name | kind | archetype / silhouette | signature | palette (type, hue) | plate motif | lives in |
|---|---|---|---|---|---|---|
| CircuitForms Mech_00 | player character (default) | shoulder-heavy walker: tiny cube head low between huge layered shoulders, long arms to the knees, thin bird-like legs, small claw feet | the right forearm is a long octagonal gun barrel | `+Monochromatic`, 0013 (kit green) | nested L/M/S shells, stepped plates, white disc joints | `armoury.json` `circuitforms-mech` (bought kit, `shipTool: remove`) |
| Mech gun-arms ×9 | weapon looks | limb-gun barrel (large / medium / slim) + forearm shells + kit plates / modules | one silhouette per weapon; the muzzle is the hole | hue steps from the character's palette | kit armour / modules | `armoury.json` `arm.weapons` (§ 5d in `docs/armoury-plan.md`) |
| Mech Foundry | map template | mirrored 5v5 hall, three height levels | green ElevateTile jump pads | map `Gray_Col0037`, pads `Col_Gray0013` | kit tiles, wall panels, pillars | `web/src/editor/templates.ts` |

