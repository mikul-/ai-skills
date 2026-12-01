<!-- ai-skills · part 5/17 · source: character/reference/art-style.md (part 2 of 2) -->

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

