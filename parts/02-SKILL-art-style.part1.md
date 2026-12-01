<!-- ai-skills · part 2/17 · source: character/SKILL-art-style.md (part 1 of 2) -->

---
name: webrace-art-style
description: The webrace art direction ("ink-lined paletted mech kit") and how to design new visual content that fits it. Use for ANY visual or design work in this project — new or changed player/enemy characters, mechs and mech parts, gun-arm weapon looks, props, map templates and map dressing, palettes and materials, pickups, VFX shapes, editor/armoury visuals — and whenever you invent something new that will be seen in the game. Read it before modelling, picking colours, or laying out a map.
---

# webrace art style — design within the system

webrace looks like an **ink-lined, paletted mech kit**: low-poly hard-surface
robots and blocky arenas, every face one flat colour from a tiny palette,
thin dark lines on every fold and silhouette, a pale quiet world and
saturated actors. This skill tells you what is **fixed** (so everything
belongs together) and where you are **expected to invent** (so new things
look new).

**The reference with every exact value is `docs/art-style.md`** (palette hex
codes, line strength, proportions, map dimensions, the one-line brief). This
skill does not repeat those numbers — read that file first, and if the two
ever disagree, `docs/art-style.md` wins and this skill needs fixing.

## 1. The family resemblance (non-negotiable)

Anything you add must have all seven. If one is missing, it will look like
it came from another game.

1. **Flat colour from a palette cell.** Every face is one flat colour taken
   from a 5 × 3 CircuitForms palette (primary row, secondary row, greys). No
   textures, gradients, noise, grime, decals, normal maps or PBR shine.
   Surfaces name a *cell*, never a free colour, so a palette swap recolours
   them.
2. **Hard-surface, low-poly geometry language.** Boxes with chamfered edges,
   **octagonal** cylinders (8 sides), stepped plates, flat faces. No smooth
   or organic surfaces, no sculpted detail, nothing thinner than ~10 cm at
   player scale (it vanishes and aliases at speed).
3. **Ink lines come from the renderer.** The screen-space outline pass draws
   creases and silhouettes. Never model outline shells, black edge strips or
   baked lines into meshes; design forms with real folds so the lines have
   something to draw.
4. **Chunky, readable masses.** Read the silhouette first: a few big shapes,
   recognisable as a black shape at 30 m and at 1000 u/s. Detail is added
   by layering plates on big masses, never by many small parts.
5. **Visible mechanics.** Joints, hubs, pistons and rods are shown, in light
   greys, not hidden under skin.
6. **Layered construction.** Detail comes from overlapping shells and plates
   (nested sizes, an alternate style per slot), with stepped edges and gaps.
7. **Pale world, saturated actors.** World geometry and props stay greys and
   near-whites with at most one accent from the palette's second row.
   Strong colour is for players, weapons and gameplay pieces (jump pads,
   pickups) only.

Also fixed:
- **The arm is the gun.** Characters hold no guns and have no gun hands.
  The right forearm is a barrel ending in a muzzle hole, dressed per weapon
  in the weapon's colour.
- **Weapon colours are derived, never picked.** Each weapon is a fixed step
  round the 47-hue wheel from the character's palette (`armoury.json`
  `arm.weapons[id].hue`, resolved by `armPalette`).
- **Originality.** Designs must be our own. Never reproduce a character,
  model, map or look from an existing game or franchise, even renamed.

## 2. Where you should invent (the design space)

Within the rules above, new things are supposed to look *different*. Before
you build, pick a deliberate position on these axes and write it down.
Different agents should land in different places.

**Characters / enemies / mechs**
- **Archetype and stance:** heavy brawler, lean skirmisher, hunched
  sentinel, top-heavy walker, wide-stance bruiser… The mass distribution is
  the identity: today's mech is shoulder-heavy on thin bird legs, so a new
  one should move the mass somewhere else.
- **Proportion knobs (within the player volume):** head size and placement
  (always small: cube, wedge, slit visor, sensor cluster), shoulder width,
  arm length, torso depth, leg type (digitigrade, straight piston,
  reverse-knee, splayed tripod-like stance), foot shape.
- **Plate motif:** the repeated detail language — stepped triangles, slot
  vents, stud rows, chevrons, fins, ribbing, hex hubs. One motif per design,
  used consistently.
- **Joint style:** disc-with-hub, ball-in-socket, exposed piston pairs,
  ring stacks. Keep them light grey.
- **Palette type and hue:** any of the 7 palette types (`SimplePalette`,
  `±Monochromatic`, `±±Monochromatic`, `Gray_Col`, `Col_Gray`), any of the
  47 hues and the light / dark sets. The weapon colours follow
  automatically. Check that the hue does not sit within ~5 steps of a
  weapon colour you need to read on it.
- **Signature feature:** one thing nobody else has — an asymmetric shoulder,
  a backpack silhouette, antenna fins, a split head, a tail counterweight.
  One per design, not five.

**Weapon looks (gun-arms):** barrel size (large / medium / slim limb gun),
shells and kit pieces (armour plates, modules) on the arm's attachment
bones, and which layers wear the weapon colour. Each weapon needs its own
silhouette from the side *and* from first person. See `docs/armoury-plan.md`
§ 5d and the mounts below.

**Props and map pieces:** new kit pieces in the same geometry language and
on the kit's 2 m grid. New motifs and themes (foundry, hangar, reactor,
docks) are welcome, as long as they stay pale with a single accent.

**Maps:** new layouts, themes and height schemes. Keep the readable 3 m
height steps, open ground with cover, movement toys (ramps, quarter pipes,
kickers, jump pads) and generous horizontal space. The Mech Foundry
grammar in `docs/art-style.md` § 5 is a starting point, not a template to
clone.

## 3. Workflow for new visual content

