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

1. **Brief (write it first).** One sentence of archetype + silhouette +
   signature feature + palette type/hue + plate motif. Example: *"Sentinel —
   tall, narrow, piston legs, mass in a deep chest, wedge visor head,
   signature: a tall back fin, Col_Gray hue 38, motif: slot vents."*
2. **Check the registry.** Read `docs/art-style.md` § 8 (Designs). Your
   brief must differ clearly in silhouette and signature from every entry.
3. **Block out the silhouette** at game scale before any detail. A
   character fits the player volume: about 90 game units tall as drawn (the
   bake makes bodies 60 u tall × the 1.5 hitbox scale; 39.37 u = 1 m).
4. **Build in the geometry language** (§ 1.2). Every face goes on one
   palette cell: UVs on an 80 × 48 palette texture with 16 px cells, no
   other textures.
5. **Make it work in the systems:**
   - **Characters** reuse the 36+ mech clips only if they are rigged on the
     CircuitForms mech skeleton (`rig: "mech"`, same bone names, including
     `forearm_stretch.r`, the `*_Attachment.*` bones and `head.x`).
     Otherwise they need their own clips. Add the character to
     `props/anim-packs.json`, build with `scripts/armoury/build-anim-lib.mjs`,
     bind moves and the `arm` (gun-arm modules per weapon) in the armoury
     (`/armoury.html`), and export to `web/public/armoury.json`.
   - **Gun-arm mounts on the mech rig:** `Forearm_{L,M,S}_Attachment.R`
     (forearm top; reads best, on top in first person), `Elbow_*` (close to
     the first-person camera, so keep small), `Shoulder_*` (third person
     only), `Hand_Attachment.R` (the wrist, for a muzzle piece). Kit pieces
     sit on their bone exactly as the kit means (`armAttachLocal`); nudge
     with `at` / `turn` / `size`, colour with `paint`, first-person override
     with `fp`.
   - **Props** go through `props/packs.json` → `scripts/props/build-props.sh`
     (`paletted: true` so maps recolour them; the kit runs at scale 0.5 to
     match the mech).
   - **Maps** are built in the map editor (or as a template in
     `web/src/editor/templates.ts`) with palette materials (`doc.style`,
     roles: floor / wall / ceiling / trim).
6. **Look at it in the game**, not only in a modelling tool. Use the
   armoury preview (any weapon, any clip), a headless client (see
   `docs/ENV.md`; `scripts/eshot/eshot.sh` for maps) and both views (first
   person and as an enemy). Compare it next to the existing mech and the
   house map palette.
7. **Register it.** Add a row to `docs/art-style.md` § 8 (name, archetype,
   silhouette, signature, palette, motif, where it lives). Log non-obvious
   findings in `docs/JOURNAL.md`.

## 4. Review checklist (before you call it done)

- [ ] All seven family traits (§ 1) present; no textures, baked lines or
      free colours.
- [ ] Reads as a silhouette at distance; one signature feature, one plate
      motif.
- [ ] Clearly different from every design in the registry (silhouette, not
      only colour).
- [ ] Recolours correctly when the palette changes (every face on a cell).
- [ ] Weapon colours still readable on it (they're derived; check the
      contrast).
- [ ] Characters: fits the player volume, animates with its clips, gun-arm
      muzzle at the barrel's hole, looks right in first person *and* third.
- [ ] Props/maps: pale with a single accent, on the 2 m grid, nothing hides
      the movement space, collision matches what you see.
- [ ] Original design; licence-clean sources (bought kits stay
      `shipTool: remove`, credit in `props/packs.json`).
- [ ] Registered in `docs/art-style.md` § 8.

## 5. Anti-patterns

Realistic or PBR materials · hands holding guns · glowing armour · pure
black meshes used as outlines · colour outside the palette · many tiny
greebles instead of a few layered plates · a new design that is the
existing mech in another colour · copying a known franchise's robot ·
saturated world geometry competing with players · props that block fast
movement lines.
