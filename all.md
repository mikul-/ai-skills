# webrace character kit — complete bundle (single file)
Generated 01 Dec 2026 22:59 UTC from https://raw.githubusercontent.com/mikul-/ai-skills/main/character/
This file contains every text file of the kit, so one fetch is enough. Individual files stay available at their own raw URLs.

**Portable mode.** You do not have the webrace repo, so follow `SKILL-character.md` § 0: deliver `build.py`, `character.json` and `REPORT.md`. Where the text refers to `docs/art-style.md`, use `reference/art-style.md` from this bundle — it is the same values. Where it refers to `.claude/skills/...`, use `SKILL-art-style.md` here.

Contents:
- README.md
- SKILL-character.md
- SKILL-art-style.md
- reference/rig.md
- reference/art-style.md
- reference/palettes.md
- reference/charkit.py
- reference/check-character.mjs
- example/build.py
- example/character.json
- example/preview.png (binary, not inlined: https://raw.githubusercontent.com/mikul-/ai-skills/main/character/example/preview.png)

---

## FILE: README.md  (913 bytes)

# webrace character kit — start here

You are designing a new character (a mech or robot) for webrace, an arena
shooter. Read, in order:

1. `SKILL-art-style.md` — how it must look (and where to be original).
2. `SKILL-character.md` — how it must be built and delivered.
3. `reference/art-style.md` (exact colours, proportions), `reference/rig.md`
   (the skeleton you dress), `reference/palettes.md`, `reference/charkit.py`
   (the Blender helpers your build script calls), `example/` (a complete,
   deliberately plain delivery) and `reference/check-character.mjs` (the
   rules your delivery is checked against).

**If you cannot run Blender or open the webrace repo (portable mode):** deliver
three text files — `build.py`, `character.json`, `REPORT.md` — exactly as
`SKILL-character.md` § 0 describes. The maintainer builds, checks and renders
them and sends you the check output until it passes.

---

## FILE: SKILL-character.md  (14819 bytes)

---
name: webrace-character
description: Create a new playable character / enemy model (a mech or any robot) for webrace as an importable package — skeleton, animations, gun-arm weapon modules, palette and a manifest — that drops into the game without breaking animations or gameplay. Use when asked to design, generate or model a new character, enemy, mech or body variant. Works together with the webrace-art-style skill (the look); this skill is the technical contract.
---

# webrace character — the delivery contract

You design and build a character; someone else (the maintainer, usually
another agent) reviews and imports it. This skill is the contract between
you. Follow it exactly and the import is one command; deviate and it bounces.

**First read `.claude/skills/webrace-art-style/SKILL.md`** (and the values in
`docs/art-style.md`). That skill decides how the character *looks* — your
design must pass its checklist and differ from every entry in its registry
(`docs/art-style.md` § 8). This skill decides how it is *built*.

## 0. Two ways to work

- **In the repo with tools** (Blender + Node): follow § 1–7 — build, check
  and preview yourself, deliver a passing package.
- **Portable mode** (you only have this skill's bundle — e.g. a chat LLM;
  the bundle is made by `node scripts/armoury/pack-character-skill.mjs` and
  holds both skills, `art-style.md`, `charkit.py`, the check script, the
  example and a generated rig / palette reference): you cannot run anything,
  so deliver **three text files** and the maintainer builds them:
  1. `build.py` — complete and runnable as-is with `charkit` (same shape as
     `example/build.py`); only charkit, `bmesh` and plain `bpy` calls; size
     parts from `reference/rig.md` and `ck.bone_length` (never hard-code a
     skeleton change).
  2. `character.json` — § 5, all nine weapons.
  3. `REPORT.md` — the brief, how it differs from the registry entries in
     `art-style.md` § 8, one line per weapon, and "check: not run (portable
     mode)".
  You design blind, so be explicit: name every part clearly, keep each part a
  charkit primitive or a simple bmesh shape, and state intended sizes in
  comments. The maintainer runs build → check → preview and returns the check
  output and renders; fix and resend until the check says OK.

## 1. What you deliver

One folder, nothing outside it:

```
assets/characters/<id>/
  build.py          Blender script that builds the GLB (route A: required)
  character.json    the manifest (§ 5)
  preview.png       charkit.preview() — body + one weapon's arm
  preview-arms.png  optional: every weapon side by side
  REPORT.md         brief, design notes per weapon, the check output, open issues
  <id>.glb          the built model — generated, NOT committed (gitignored)
```

- `<id>`: lowercase, digits, dashes (`sentinel-mk2`).
- **Do not edit anything outside your folder** — not `armoury.json`,
  `anim-packs.json`, game code or other characters. Do not run the import.
- **Your gate:** `node scripts/armoury/check-character.mjs assets/characters/<id>`
  must end in `OK`. Paste its full output into `REPORT.md`. WARNs are allowed
  only if `REPORT.md` explains each one.

## 2. Pick the route

| | **A — mech rig** (default) | **B — own rig** |
|---|---|---|
| Skeleton | the CircuitForms mech's, unchanged | your own |
| Animations | all mech clips for free (36+, every move) | you make clips for all 24 moves (§ 4) |
| Body freedom | any shape / bulk / plates / head / silhouette; **joint positions fixed** | anything, incl. limb lengths, digitigrade vs plantigrade, extra limbs |
| Effort / risk | low — this skill's tooling does it | high — clips must meet § 4 |

**Choose A unless the design is impossible with the mech's joint positions.**
Why the joints are fixed: the mech clips store every bone's position, not just
its rotation, so a skeleton with different bone lengths is pulled back to the
mech's and its mesh tears. Inside that constraint you still control mass,
silhouette and every surface: a heavy brawler, a lean skirmisher and a hunched
sentinel can all share the mech's joints — the difference is where the plates
are, how big they are and what shape they have. (A future engine feature —
rotation-only retargeting — would free limb lengths; until it exists, route A
means exact joints.)

## 3. Route A — build on the mech rig with charkit

Everything is a Blender Python script using `scripts/armoury/charkit.py`
(run headless: `blender -b --factory-startup -P assets/characters/<id>/build.py -- assets/characters/<id>/<id>.glb`).
Copy `assets/characters/example-sentinel/build.py` as your starting point —
it shows every step on a deliberately plain body.

```python
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../../scripts/armoury"))
import charkit as ck
out = sys.argv[sys.argv.index("--") + 1]
arm = ck.start()                     # the mech skeleton, its meshes removed
pal = ck.palette()                   # our own 5x3 placeholder palette (never embed the bought one)
L = lambda b: ck.bone_length(arm, b) # metres, along the joint chain
t = ck.box("Torso", arm, "spine_01.x", size=(0.30, 0.20, 0.22), offset=(0, 0.12, 0), mat=pal)
ck.cell(t, 0, 3)                     # palette row 0 (primary), shade 3
ck.octagon("Barrel_M.R", arm, "forearm_stretch.r", radius=0.05, length=L("forearm_stretch.r") * 1.9, hole=0.03, mat=pal)
ck.export(out)
ck.preview(os.path.join(os.path.dirname(out), "preview.png"))
```

**Rules (the check enforces most of them):**
- Never move, add, rename or delete bones. Never edit the armature.
- Every mesh is a separate, **named** object bound to **exactly one bone**
  (`charkit.box/octagon` do it; for your own meshes call `ck.bind(obj, arm, bone)`).
  That is how the kit itself is built, and it keeps every part rigid.
- Every face sits on **one palette cell** (`ck.cell(obj, row, shade, faces)`):
  row 0 primary, row 1 secondary, row 2 greys; shade 0 dark … 4 light. No
  other textures, no vertex colours.
- Geometry language from the art skill: chamfered boxes, octagons, stepped
  plates; build complex parts from several primitives or with bmesh — any
  mesh is fine as long as it is bound and celled.
- Size: the mech is ~1.02 m tall in charkit's units (the game scales every
  character to the same height). The check fails anything beyond ~0.4–1.6 ×
  the mech's extents — no runaway parts, nothing huge.
- No hands. The left forearm is an arm; the **right forearm is the gun** (§ 6).
- Coordinates: `offset` / `size` are in the bone's frame, +Y along the bone
  towards its child, X / Z across, metres.

**The bones you dress** (the rest exist and animate; leave them alone):

| body area | bone(s) | note |
|---|---|---|
| hips / pelvis | `root.x` | |
| torso | `spine_01.x` | |
| neck, head | `neck.x`, `head.x` | first person looks from `head.x` |
| shoulders, upper arms | `shoulder.{l,r}`, `arm_twist.{l,r}` / `arm_stretch.{l,r}` | |
| forearms | `forearm_stretch.{l,r}` | **`.r` = the gun-arm** |
| thighs, shins, feet, toes | `thigh_stretch.*`, `leg_stretch.*`, `foot.*`, `toes_01.*` | |
| kit mounts (props bolted on per weapon) | `Forearm_{L,M,S}_Attachment.R`, `Elbow_*`, `Shoulder_*`, `Hand_Attachment.R`, `Back_{L,M,S}_Attachment`, `Knee_*`, `Thigh_*` | jets come out of `Back_M_Attachment` |

## 4. Route B — own skeleton (only if A is impossible)

You deliver a GLB with your skeleton, a skinned body (same mesh rules as
route A: named parts, palette cells, no textures but the palette) **and the
clips inside the same GLB**. Bind every move in `character.json` `clips`.

**Skeleton must have:** a right-forearm bone with a child bone (name it in
`hand`), a bone named `head…`, and (for jet flames) a `Back_M_Attachment`.
Facing: the model looks along glTF +Z (or set `facing`, degrees). Y up.

**All 24 moves** (the check fails a missing one):

| move | type | what it must show |
|---|---|---|
| `idle` | loop | standing, weight shifting; the arm hangs or rests |
| `walk`, `walkBack`, `walkLeft`, `walkRight` | loop | steps in that direction; first frame = last |
| `run` | loop | fast forward stride (the game speeds clips with speed) |
| `air`, `airForward`, `airBack`, `airLeft`, `airRight` | loop or held pose | airborne, leaning with the drift |
| `land` | one-shot ≤ 0.5 s | absorbing a landing, ends near idle |
| `dash`, `dashBack`, `dashLeft`, `dashRight` | one-shot ≤ 0.6 s | a burst in that direction |
| `wallJump` | one-shot | kicking off a wall |
| `crouch` | **held** | goes down into a crouch and *stays* (the game plays it over the crouch time and holds the last frame) |
| `crouchWalk` | loop | moving while crouched |
| `shoot` | one-shot ≤ 1.5 s | the right forearm pointing forward, a recoil |
| `melee` | one-shot ≤ 1.2 s | a strike; the game starts it just before the fastest hand motion |
| `hitLight`, `hitHeavy` | one-shot ≤ 0.6 s | a small flinch / a big stagger, both end near idle |
| `death` | one-shot, held | collapses and stays down |

- **In place:** no horizontal root motion — the game moves the body (the
  check warns when a loop travels).
- **≤ 3 s** per clip (longer is cut), 30 fps keys or more (the game samples 12).
- **`holdPose`:** name a clip (or a pose clip) with the right forearm pointing
  straight forward; the gun-arm and first-person view are fitted to it.
- Expect the maintainer to verify the first own-rig characters in depth — this
  route has the tooling (clips, binding, checks) but no shipped example yet.

## 5. character.json

```json
{
  "id": "sentinel-mk2",
  "name": "Sentinel Mk2",
  "route": "mech-rig",
  "file": "sentinel-mk2.glb",
  "licence": "own (webrace)",
  "credit": "webrace — <who / which agent>",
  "brief": "Tall narrow sentinel, mass in a deep chest, wedge visor head, signature: tall back fin; motif: slot vents.",
  "palette": "palettes/circuitforms/Col_Gray0038.png",
  "hide": [],
  "arm": {
    "bone": "Forearm_M_Attachment.R",
    "weapons": {
      "1": { "parts": ["Blade_Mount.R"], "decor": ["Fin_A.R"], "hue": 14,
             "attach": [{ "model": "prop:circuitforms-scraptech/ST_Sword", "turn": [0, 0, 90], "size": 0.4, "fp": { "turn": [0, 90, 0], "size": 0.17 } }] },
      "2": { "parts": ["Barrel_S.R"], "decor": ["Rings.R"], "hue": 38 },
      "5": { "parts": ["Shell_A.R"], "decor": ["Barrel_L.R"], "hue": 33 }
    }
  }
}
```

- `route`: `"mech-rig"` or `"own-rig"`. Own rig adds `clips` (all 24),
  `hand`, `holdPose`, optional `facing`, optional `speed` (per-move playback).
- `palette`: the character's look in game — any file from
  `maps/prop-packs/lib/palettes/` (types and hues: `docs/art-style.md` § 2).
  Your GLB's own palette is only a placeholder; this replaces it.
- `arm.weapons`: **all nine** ids, 1 melee, 2 machine gun, 3 shotgun,
  4 grenade, 5 rocket, 6 plasma, 7 lightning, 8 rail, 9 experimental.
  `parts` wear the character's palette, `decor` the weapon's colour.
- `hue`: keep the house steps — **1:14, 2:38, 3:28, 4:42, 5:33, 6:10, 7:19,
  8:24, 9:5** — so a weapon reads as the same weapon on every character. They
  are steps round the palette's hue wheel, so they recolour with your palette.
- `attach`: optional kit props on mount bones (`model` `prop:<pack>/<model>`,
  `bone`, `at`, `turn`, `size`, `paint` weapon/body, `fp` first-person
  override). The melee blade above is the house default; copy it unless you
  design your own melee.

## 6. The gun-arm (the part reviewers look at hardest)

The right forearm **is** the weapon (`docs/armoury-plan.md` § 5d). Per weapon,
a set of your parts on `forearm_stretch.r`:

- **Barrels:** octagonal tubes along the forearm, from the elbow to well past
  the wrist (≈ 1.6–2 × the forearm bone), each ending in an **open muzzle**
  (`charkit.octagon(..., hole=…)`). The muzzle is computed as the far end of
  the module reaching furthest along the arm — shots and beams leave there.
  Make at least two barrel sizes.
- **Decoration:** shells, rings, fins, plates around the barrel in your plate
  motif. A shell smaller than the barrel disappears inside it — check.
- **Nine silhouettes:** each weapon must read differently from the side *and*
  from first person (the check warns on identical module sets). Characters:
  rocket heavy / wide, rail long / slim, machine gun ringed / drummed,
  lightning boxed / coiled, plasma cell-like, shotgun short / wide, grenade
  stubby with a canister, experimental the biggest.
- Switching weapons retracts modules the next weapon doesn't use into the
  elbow and extends the new ones — modules shared between weapons stay. Reuse
  parts across weapons on purpose.
- First person shows exactly these modules at body scale, forearm aimed
  forward from the lower right: keep the barrel's top readable, nothing near
  the elbow that would fill the screen.

## 7. Check, preview, report

1. Build: `blender -b --factory-startup -P assets/characters/<id>/build.py -- assets/characters/<id>/<id>.glb`
2. Check: `node scripts/armoury/check-character.mjs assets/characters/<id>` → `OK`.
3. Preview: `ck.preview(path, hide=[...])` — the rest pose (arms out), flat
   colours. Render the body with **one** weapon's modules (hide the others)
   as `preview.png`; optionally one per weapon.
4. `REPORT.md`: the brief; how it differs from the registry entries; per
   weapon one line (modules, idea); the check output; WARNs explained; known
   issues. Keep it short.

## 8. For the maintainer — importing a delivery

1. Review `preview*.png` + `REPORT.md` against both skills' checklists; run the
   check yourself (rebuild from `build.py` first).
2. `node scripts/armoury/import-character.mjs assets/characters/<id>` — runs
   the check, adds it to `props/anim-packs.json` (rig `mech` for route A),
   rebuilds the animation library, adds it to `web/public/armoury.json`
   (route A: the mech's move bindings), never changes `player`.
3. Look at it: `/armoury.html` (every weapon, every move), then in game as
   the enemy and in first person (a headless two-client test or a real one).
4. Register it in `docs/art-style.md` § 8, journal it, commit `build.py`,
   `character.json`, the previews and the registry/manifest changes.
5. Live: publish the animation library (`scripts/props/publish-props.mjs` +
   the prop-lib copy, `docs/ENV.md`) and deploy the client for
   `armoury.json`. "Use for players" in the armoury only when mikul wants it.

## 9. Don't

Edit the skeleton (route A) · embed the bought CircuitForms palette or kit
meshes in your GLB · leave parts unbound or on two palette cells · model
hands or held guns · make one weapon look like another · copy an existing
game's robot · touch files outside your folder · skip the check.

---

## FILE: SKILL-art-style.md  (9998 bytes)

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

---

## FILE: reference/rig.md  (3108 bytes)

# The mech rig (route A) — generated reference

Generated from the CircuitForms mech by `scripts/armoury/pack-character-skill.mjs`.
Lengths are along the joint chain (what `charkit.bone_length` returns), rounded;
heights are above the lowest joint. charkit reads the exact skeleton at build
time — you only need names and rough sizes to design. **Never rename or move
bones**; dress them with parts.

- 87 bones. Joint span ≈ 93 cm tall (the mesh is ~1.02 m; the game scales every character to one height).
- Shoulder joints 24 cm apart; hips 38 cm apart; hip joint 57 cm up; head joint 93 cm up.
- Rest pose: a T-pose (arms straight out sideways). Bone frames in charkit: +Y along the bone towards its child.

| body area | bones (length, joint height) |
|---|---|
| hips / pelvis | `root.x` (19 cm, joint at 54 cm up) |
| torso | `spine_01.x` (19 cm, joint at 69 cm up) |
| neck | `neck.x` (5 cm, joint at 88 cm up) |
| head (first person looks from here) | `head.x` (0 cm, joint at 93 cm up) |
| shoulders | `shoulder.l` (10 cm, joint at 84 cm up), `shoulder.r` (10 cm, joint at 84 cm up) |
| upper arms | `arm_stretch.l` (35 cm, joint at 84 cm up), `arm_twist.l` (35 cm, joint at 84 cm up), `arm_stretch.r` (35 cm, joint at 84 cm up), `arm_twist.r` (35 cm, joint at 84 cm up) |
| forearms (.r = THE GUN-ARM) | `forearm_stretch.l` (24 cm, joint at 82 cm up), `forearm_stretch.r` (24 cm, joint at 82 cm up) |
| hands (no hand parts: the mech has none) | `hand.l` (14 cm, joint at 81 cm up), `hand.r` (14 cm, joint at 81 cm up) |
| thighs | `thigh_stretch.l` (26 cm, joint at 57 cm up), `thigh_stretch.r` (26 cm, joint at 57 cm up) |
| shins | `leg_stretch.l` (31 cm, joint at 31 cm up), `leg_stretch.r` (31 cm, joint at 31 cm up) |
| feet | `foot.l` (5 cm, joint at 1 cm up), `foot.r` (5 cm, joint at 1 cm up) |
| toes | `toes_01.l` (0 cm, joint at 0 cm up), `toes_01.r` (0 cm, joint at 0 cm up) |
| kit mounts (props bolted on per weapon) | `Back_L_Attachment`, `Back_M_Attachment`, `Back_S_Attachment`, `Shoulder_L_Attachment.L`, `Shoulder_M_Attachment.L`, `Shoulder_S_Attachment.L`, `Elbow_L_Attachment.L`, `Elbow_M_Attachment.L`, `Elbow_S_Attachment.L`, `Forearm_L_Attachment.L`, `Forearm_M_Attachment.L`, `Forearm_S_Attachment.L`, `Hand_Attachment.L`, `Shoulder_L_Attachment.R`, `Shoulder_M_Attachment.R`, `Shoulder_S_Attachment.R`, `Elbow_L_Attachment.R`, `Elbow_M_Attachment.R`, `Elbow_S_Attachment.R`, `Forearm_L_Attachment.R`, `Forearm_M_Attachment.R`, `Forearm_S_Attachment.R`, `Hand_Attachment.R`, `Knee_L_Attachment.L`, `Knee_M_Attachment.L`, `Knee_S_Attachment.L`, `Thigh_L_Attachment.L`, `Thigh_M_Attachment.L`, `Thigh_S_Attachment.L`, `Knee_L_Attachment.R`, `Knee_M_Attachment.R`, `Knee_S_Attachment.R`, `Thigh_L_Attachment.R`, `Thigh_M_Attachment.R`, `Thigh_S_Attachment.R` |

Moves the mech clips cover (all 24 the game needs): `idle`, `walk`, `walkBack`, `walkLeft`, `walkRight`, `run`, `air`, `airForward`, `airBack`, `airLeft`, `airRight`, `land`, `dash`, `dashBack`, `dashLeft`, `dashRight`, `wallJump`, `crouch`, `crouchWalk`, `shoot`, `melee`, `hitLight`, `hitHeavy`, `death`.

---

## FILE: reference/art-style.md  (10862 bytes)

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


---

## FILE: reference/palettes.md  (729 bytes)

# Palettes — what `character.json` "palette" may name

- `palettes/circuitforms/<Type><NNNN>.png` — CircuitForms palettes (329 files)
- `palettes/circuitforms-light/<Type><NNNN>.png` — CircuitForms palettes — lighter hue offset (329 files)
- `palettes/circuitforms-dark/<Type><NNNN>.png` — CircuitForms palettes — darker hue offset (329 files)

Types: `SimplePalette`, `+Monochromatic`, `++Monochromatic`, `-Monochromatic`, `--Monochromatic`, `Gray_Col`, `Col_Gray`; NNNN = hue `0000`–`0046` (0000 red → 0004 amber → 0013 green → 0024 cyan → 0031 blue → 0035 purple → 0041 magenta → 0046 red). Cell values and the house choices: `art-style.md` § 2. Example: `palettes/circuitforms/Col_Gray0038.png`.

---

## FILE: reference/charkit.py  (10900 bytes)

```python
# charkit — build webrace characters in Blender (skill: .claude/skills/webrace-character).
#
# Route A ("mech rig"): start from the CircuitForms mech's skeleton with its
# meshes removed, add your own parts bound rigidly to its bones (weight 1.0 to
# one bone each, like the kit), paint every face onto a palette cell, export.
# The result plays every mech clip unchanged — verified 2026-12-01: the
# Blender round trip keeps all 87 bones (world positions within 0.03 mm) and
# the game poses it identically to the mech. The clips set every bone's
# position, so **never move, add or rename the skeleton's bones** in route A.
#
# Use inside Blender (blender -b --factory-startup -P your_script.py -- out.glb):
#
#   import sys; sys.path.insert(0, "scripts/armoury"); import charkit as ck
#   arm = ck.start()                                  # the mech skeleton, no meshes
#   pal = ck.palette()                                # our own 5x3 placeholder palette
#   t = ck.box("Torso", arm, "spine_01.x", size=(0.30, 0.22, 0.20), offset=(0, 0.10, 0), mat=pal)
#   ck.cell(t, 0, 3)                                  # primary row, shade 3
#   b = ck.octagon("Barrel_M.R", arm, "forearm_stretch.r", radius=0.05, length=0.40, mat=pal, hole=0.03)
#   ck.export(sys.argv[-1])
#
# Units are metres in the mech's own size (it is ~1.02 m tall here; the game
# scales every character to its standard height). Offsets / sizes are in the
# bone's frame: +Y runs along the bone (towards its child), X and Z across.

import bpy, bmesh, math, os, struct, zlib
from mathutils import Matrix, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MECH = os.path.join(ROOT, "maps/prop-packs/lib/anim/circuitforms-mech.glb")

# Our own placeholder palette (not the bought CircuitForms one — that one is
# applied at run time by the armoury's `palette`). Same layout: 5 x 3 cells,
# row 0 primary (dark -> light), row 1 secondary, row 2 greys.
PALETTE_ROWS = [
    [(46, 76, 14), (73, 115, 31), (111, 166, 61), (131, 190, 80), (165, 229, 113)],
    [(20, 76, 14), (39, 115, 31), (70, 166, 61), (89, 191, 80), (121, 229, 113)],
    [(0, 0, 0), (76, 76, 76), (127, 127, 127), (178, 178, 178), (242, 242, 242)],
]


def start(src=MECH):
    """Empty scene with the mech skeleton only (the kit's meshes deleted). Returns the armature."""
    if not os.path.exists(src):
        raise SystemExit(f"charkit: {src} missing — build the animation library first (node scripts/armoury/build-anim-lib.mjs)")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # BLENDER heuristic: bones keep the file's own orientations (round trip exact).
    bpy.ops.import_scene.gltf(filepath=src, bone_heuristic="BLENDER")
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    for o in [o for o in bpy.data.objects if o.type != "ARMATURE"]:
        bpy.data.objects.remove(o, do_unlink=True)
    return arm


def bone_frame(arm, bone):
    """The bone's rest frame in world space (unit scale): +Y along the bone."""
    m = arm.matrix_world @ arm.data.bones[bone].matrix_local
    loc, rot, _ = m.decompose()
    return Matrix.LocRotScale(loc, rot, Vector((1, 1, 1)))


def bone_length(arm, bone):
    """The bone's length in metres: to its farthest chain child (attachment bones
    don't count). Blender's own bone length is meaningless here — glTF stores
    no bone tails, so the importer invents them (the thigh reads 15 m). A twist
    bone sitting on its parent with no chain child takes the parent's length."""
    M = arm.matrix_world
    b = arm.data.bones[bone]
    head = M @ b.head_local
    kids = [c for c in b.children if "attachment" not in c.name.lower()]
    d = max(((M @ c.head_local) - head).length for c in kids) if kids else 0.0
    if d < 1e-4 and b.parent and (head - (M @ b.parent.head_local)).length < 1e-4:
        return bone_length(arm, b.parent.name)
    return d if d > 1e-4 else 0.1


def _place(obj, arm, bone, offset=(0, 0, 0), rot=(0, 0, 0)):
    obj.matrix_world = bone_frame(arm, bone) @ Matrix.Translation(Vector(offset)) @ Matrix.LocRotScale(None, _euler(rot), None)
    bind(obj, arm, bone)


def _euler(rot):
    from mathutils import Euler
    return Euler(tuple(math.radians(r) for r in rot)).to_quaternion()


def bind(obj, arm, bone):
    """Bind a mesh rigidly to one bone (vertex group, weight 1.0, armature modifier) — the kit's way."""
    world = obj.matrix_world.copy()
    obj.vertex_groups.clear()
    vg = obj.vertex_groups.new(name=bone)
    vg.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    obj.parent = arm
    obj.matrix_parent_inverse = arm.matrix_world.inverted()
    obj.matrix_world = world
    if not any(m.type == "ARMATURE" for m in obj.modifiers):
        obj.modifiers.new("Armature", "ARMATURE").object = arm
    return obj


def _mesh_obj(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    if mat:
        me.materials.append(mat)
    me.uv_layers.new(name="UVMap")
    return obj


def box(name, arm, bone, size=(0.1, 0.1, 0.1), offset=(0, 0, 0), rot=(0, 0, 0), bevel=0.15, mat=None):
    """A chamfered box (size x, y, z in metres; bevel = fraction of the smallest side) in the bone's frame."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(size) * bevel, segments=1, affect="EDGES")
    obj = _mesh_obj(name, bm, mat)
    _place(obj, arm, bone, offset, rot)
    cell(obj, 0, 3)
    return obj


def octagon(name, arm, bone, radius=0.05, length=0.3, offset=(0, 0, 0), rot=(0, 0, 0), hole=0.0, mat=None):
    """An 8-sided tube along the bone (+Y), from `offset` forward `length` m. `hole` > 0: an open muzzle of that radius at the far end."""
    bm = bmesh.new()
    rings = []
    for y in (0.0, length):
        rings.append([bm.verts.new((radius * math.cos(math.pi / 8 + k * math.pi / 4), y, radius * math.sin(math.pi / 8 + k * math.pi / 4))) for k in range(8)])
    for k in range(8):
        a, b = rings[0][k], rings[0][(k + 1) % 8]
        c, d = rings[1][(k + 1) % 8], rings[1][k]
        bm.faces.new((a, b, c, d))
    bm.faces.new(list(reversed(rings[0])))
    inner = []
    if hole > 0:
        # Far end: a ring face and a short dark bore (the muzzle the shots leave).
        depth = min(length * 0.4, hole * 3)
        ih = [bm.verts.new((hole * math.cos(math.pi / 8 + k * math.pi / 4), length, hole * math.sin(math.pi / 8 + k * math.pi / 4))) for k in range(8)]
        ib = [bm.verts.new((hole * math.cos(math.pi / 8 + k * math.pi / 4), length - depth, hole * math.sin(math.pi / 8 + k * math.pi / 4))) for k in range(8)]
        for k in range(8):
            bm.faces.new((rings[1][k], rings[1][(k + 1) % 8], ih[(k + 1) % 8], ih[k]))
            inner.append(bm.faces.new((ih[k], ih[(k + 1) % 8], ib[(k + 1) % 8], ib[k])))
        inner.append(bm.faces.new(ib))
    else:
        bm.faces.new(rings[1])
    bm.normal_update()
    bmesh.ops.recalc_face_normals(bm, faces=[f for f in bm.faces if f not in inner])
    ids = None
    obj = _mesh_obj(name, bm, mat)
    _place(obj, arm, bone, offset, rot)
    cell(obj, 0, 3)
    if inner:
        # The bore: the darkest grey.
        n = len(obj.data.polygons)
        cell(obj, 2, 0, faces=list(range(n - len(inner), n)))
    return obj


def palette(name="charkit_palette"):
    """A material with our own 5x3 palette image (nearest sampling; flat colours)."""
    w, h = 80, 48
    img = bpy.data.images.new(name, w, h)
    px = []
    for y in range(h):
        row = 2 - (y // 16)  # Blender images start at the bottom: the top row (0) is the last.
        for x in range(w):
            r, g, b = PALETTE_ROWS[row][x // 16]
            px += [r / 255, g / 255, b / 255, 1.0]
    img.pixels = px
    img.filepath_raw = os.path.join(bpy.app.tempdir, name + ".png")
    img.file_format = "PNG"
    img.save()
    img.pack()
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.interpolation = "Closest"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 1.0
    return mat


def cell(obj, row, shade, faces=None):
    """Put faces (all by default) on palette cell [row, shade] (row 0 primary, 1 secondary, 2 greys; shade 0 dark .. 4 light)."""
    u, v = (shade + 0.5) / 5, 1 - (row + 0.5) / 3
    uv = obj.data.uv_layers.active.data
    polys = obj.data.polygons if faces is None else [obj.data.polygons[i] for i in faces]
    for p in polys:
        for li in p.loop_indices:
            uv[li].uv = (u, v)
    return obj


def export(path):
    """GLB the game reads: Y-up, skins, no animations (the clips come from the rig's library)."""
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_animations=False, export_skins=True, export_apply=False)
    print("charkit: wrote", path)


def preview(path, size=900, hide=()):
    """A review render (PNG): front-three-quarter, flat colours with outlines, the rest pose.
    Not the game's look — enough to judge silhouette, proportions and colours. `hide`:
    part names left out (e.g. every gun-arm module but one weapon's)."""
    scene = bpy.context.scene
    for o in bpy.data.objects:
        if o.type == "MESH":
            o.hide_render = o.name in hide
    scene.render.engine = "BLENDER_WORKBENCH"
    sh = scene.display.shading
    sh.light, sh.color_type, sh.show_object_outline = "FLAT", "TEXTURE", True
    sh.show_cavity = True
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.image_settings.file_format = "PNG"
    pts = [o.matrix_world @ Vector(c) for o in bpy.data.objects if o.type == "MESH" and not o.hide_render for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    c, r = (lo + hi) / 2, (hi - lo).length / 2
    cam = bpy.data.objects.new("PreviewCam", bpy.data.cameras.new("PreviewCam"))
    scene.collection.objects.link(cam)
    cam.data.type, cam.data.ortho_scale = "ORTHO", r * 2.2
    # The character faces glTF +Z = Blender -Y: look from the front-right, a little above.
    d = Vector((0.6, -1.0, 0.35)).normalized()
    cam.location = c + d * r * 4
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam
    scene.render.filepath = os.path.abspath(path)
    bpy.ops.render.render(write_still=True)
    print("charkit: preview", path)
```

---

## FILE: reference/check-character.mjs  (13575 bytes)

```javascript
#!/usr/bin/env node
// Check a new character before import (skill: .claude/skills/webrace-character).
//
//   node scripts/armoury/check-character.mjs assets/characters/<id>
//
// Reads <dir>/character.json and the GLB it names, prints PASS / WARN / FAIL
// lines and exits 1 on any FAIL. What a FAIL means: the game would break or
// the character would animate wrongly. WARN: it works, but check it.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const MECH = join(ROOT, "maps/prop-packs/lib/anim/circuitforms-mech.glb");
const PALETTES = join(ROOT, "maps/prop-packs/lib");
export const MOVES = ["idle", "walk", "walkBack", "walkLeft", "walkRight", "run", "air", "airForward", "airBack", "airLeft", "airRight", "land", "dash", "dashBack", "dashLeft", "dashRight", "wallJump", "crouch", "crouchWalk", "shoot", "melee", "hitLight", "hitHeavy", "death"];
const LOOPS = new Set(["idle", "walk", "walkBack", "walkLeft", "walkRight", "run", "crouchWalk", "air", "airForward", "airBack", "airLeft", "airRight"]);
const MAX_SECONDS = 3; // animBody.ts: longer clips are cut

let fails = 0, warns = 0;
const pass = (m) => console.log("PASS", m);
const warn = (m) => (warns++, console.log("WARN", m));
const fail = (m) => (fails++, console.log("FAIL", m));

export function readGlb(path) {
  const b = readFileSync(path);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error(`${path}: not a GLB`);
  let o = 12, json = null, bin = null;
  while (o + 8 <= b.length) {
    const len = b.readUInt32LE(o), type = b.readUInt32LE(o + 4), body = b.subarray(o + 8, o + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(body.toString("utf8"));
    else if (type === 0x004e4942 && !bin) bin = body;
    o += 8 + ((len + 3) & ~3);
  }
  return { json, bin };
}

function accessor({ json, bin }, i) {
  const a = json.accessors[i], bv = json.bufferViews[a.bufferView];
  const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
  const T = { 5126: Float32Array, 5123: Uint16Array, 5121: Uint8Array, 5125: Uint32Array }[a.componentType];
  const stride = bv.byteStride || n * T.BYTES_PER_ELEMENT, base = bin.byteOffset + (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out = [];
  for (let k = 0; k < a.count; k++) out.push(Array.from(new T(bin.buffer, base + k * stride, n)));
  return out;
}

const mat4 = (n) => {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [sx, sy, sz] = n.scale ?? [1, 1, 1], t = n.translation ?? [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, t[0], t[1], t[2], 1];
};
const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
export function worlds(json) {
  const parent = new Map();
  json.nodes.forEach((n, i) => (n.children ?? []).forEach((c) => parent.set(c, i)));
  const memo = new Map();
  const W = (i) => { if (memo.has(i)) return memo.get(i); const m = parent.has(i) ? mul(W(parent.get(i)), mat4(json.nodes[i])) : mat4(json.nodes[i]); memo.set(i, m); return m; };
  return { W, parent };
}

function main() {
  const dir = process.argv[2];
  if (!dir) return console.log("usage: node scripts/armoury/check-character.mjs assets/characters/<id>"), process.exit(2);
  const mpath = join(dir, "character.json");
  if (!existsSync(mpath)) return fail(`${mpath} missing`), done();
  const m = JSON.parse(readFileSync(mpath, "utf8"));
  for (const k of ["id", "name", "route", "file", "licence", "credit"]) if (!m[k]) fail(`character.json: "${k}" missing`);
  if (m.id && !/^[a-z0-9][a-z0-9-]{1,40}$/.test(m.id)) fail(`id "${m.id}": lowercase letters, digits and dashes`);
  if (!["mech-rig", "own-rig"].includes(m.route)) fail(`route must be "mech-rig" or "own-rig"`);
  const gpath = join(dir, m.file ?? "");
  if (!m.file || !existsSync(gpath)) return fail(`GLB ${gpath} missing`), done();
  const g = readGlb(gpath), j = g.json;
  const { W } = worlds(j);
  const skin = j.skins?.[0];
  if (!skin) return fail("no skin (skeleton) in the GLB"), done();
  const joints = new Set(skin.joints), name = (i) => j.nodes[i]?.name ?? "";
  const bones = new Map(skin.joints.map((i) => [name(i), i]));
  pass(`${m.id}: ${bones.size} bones, ${j.meshes?.length ?? 0} meshes, ${(j.animations ?? []).length} clips in the file`);

  // --- skeleton route
  if (m.route === "mech-rig") {
    if (!existsSync(MECH)) fail(`${MECH} missing — build the animation library (node scripts/armoury/build-anim-lib.mjs)`);
    else {
      const r = readGlb(MECH).json, rw = worlds(r).W;
      let missing = [], worst = 0, at = "";
      for (const i of r.skins[0].joints) {
        const n = r.nodes[i].name, k = bones.get(n);
        if (k === undefined) { missing.push(n); continue; }
        const a = rw(i), b = W(k), d = Math.hypot(a[12] - b[12], a[13] - b[13], a[14] - b[14]);
        if (d > worst) (worst = d), (at = n);
      }
      if (missing.length) fail(`mech rig: ${missing.length} bones missing (${missing.slice(0, 6).join(", ")}…) — start from charkit.start() and never rename bones`);
      else if (worst > 0.002) fail(`mech rig: bone "${at}" moved ${(worst * 1000).toFixed(1)} mm from the mech's rest pose — the clips set every bone's position, so moved joints distort; keep the skeleton exactly`);
      else pass(`mech rig: all ${r.skins[0].joints.length} bones in place (worst ${(worst * 1000).toFixed(2)} mm) — every mech clip will play`);
      if (bones.size > r.skins[0].joints.length) warn(`${bones.size - r.skins[0].joints.length} extra bones: the mech clips won't move them (they stay at rest)`);
    }
  } else {
    // own rig: every move needs a clip, in place, short.
    const clips = new Map((j.animations ?? []).map((a) => [a.name, a]));
    for (const mv of MOVES) {
      const c = m.clips?.[mv];
      if (!c) { fail(`own rig: no clip for "${mv}" (character.json clips.${mv})`); continue; }
      const a = clips.get(c);
      if (!a) { fail(`own rig: clip "${c}" (${mv}) is not in the GLB`); continue; }
      const times = a.channels.map((ch) => accessor(g, a.samplers[ch.sampler].input)).flat().flat();
      const dur = Math.max(0, ...times);
      if (dur > MAX_SECONDS) warn(`"${c}" (${mv}) lasts ${dur.toFixed(2)} s — the game keeps the first ${MAX_SECONDS} s`);
      // In place: the root-most animated bone must not travel horizontally (the game moves the body).
      for (const ch of a.channels) {
        if (ch.target.path !== "translation" || !joints.has(ch.target.node)) continue;
        const v = accessor(g, a.samplers[ch.sampler].output);
        const span = Math.max(...[0, 2].map((k) => Math.max(...v.map((p) => p[k])) - Math.min(...v.map((p) => p[k]))));
        if (span > 0.25 && LOOPS.has(mv)) warn(`"${c}" (${mv}): bone "${name(ch.target.node)}" travels ${span.toFixed(2)} horizontally — clips must play in place`);
      }
    }
    if (!m.clips?.shoot || !/shoot|aim/i.test(m.holdPose ?? m.clips?.shoot ?? "")) warn(`set "holdPose" to the clip with the forearm pointing forward (the gun-arm is fitted to it)`);
    if (![...bones.keys()].some((n) => /^head/i.test(n))) warn(`no bone named head* — first person falls back to a guessed eye`);
    if (![...bones.keys()].some((n) => /back.*attachment/i.test(n))) warn(`no Back_*_Attachment bone — no jet flames`);
  }

  // --- gun-arm bone
  const hand = m.hand ?? (m.route === "mech-rig" ? "forearm_stretch.r" : undefined);
  if (!hand || !bones.has(hand)) fail(`"hand" (the gun-arm's forearm bone) ${hand ? `"${hand}" is not a bone` : "missing"}`);
  else if (!(j.nodes[bones.get(hand)].children ?? []).some((c) => joints.has(c))) fail(`hand bone "${hand}" has no child bone (the arm's direction comes from it)`);
  else pass(`gun-arm on "${hand}"`);

  // --- meshes: textured, every triangle on one palette cell, bound to a bone
  const meshNodes = j.nodes.map((n, i) => [n, i]).filter(([n]) => n.mesh !== undefined);
  const partBone = new Map();
  let badUV = 0, tris = 0, untextured = [];
  for (const [n, i] of meshNodes) {
    const mesh = j.meshes[n.mesh];
    for (const p of mesh.primitives) {
      // Which bone moves this part: its dominant skin joint, else its parent bone.
      if (p.attributes.JOINTS_0 !== undefined && n.skin !== undefined) {
        const J = accessor(g, p.attributes.JOINTS_0), Wt = accessor(g, p.attributes.WEIGHTS_0), acc = new Map();
        J.forEach((jj, v) => jj.forEach((ji, k) => { const b = j.skins[n.skin].joints[ji]; acc.set(b, (acc.get(b) ?? 0) + Wt[v][k]); }));
        partBone.set(n.name, name([...acc].sort((a, b) => b[1] - a[1])[0]?.[0]));
      }
      const mat = j.materials?.[p.material];
      if (!mat?.pbrMetallicRoughness?.baseColorTexture || p.attributes.TEXCOORD_0 === undefined) { untextured.push(n.name); continue; }
      const uv = accessor(g, p.attributes.TEXCOORD_0), idx = p.indices !== undefined ? accessor(g, p.indices).flat() : uv.map((_, k) => k);
      const cellOf = (q) => `${Math.min(4, Math.floor(q[0] * 5))},${Math.min(2, Math.floor(q[1] * 3))}`;
      for (let t = 0; t < idx.length; t += 3) { tris++; if (new Set([cellOf(uv[idx[t]]), cellOf(uv[idx[t + 1]]), cellOf(uv[idx[t + 2]])]).size > 1) badUV++; }

    }
    if (!partBone.has(n.name)) {
      const par = j.nodes.findIndex((q) => (q.children ?? []).includes(i));
      if (joints.has(par)) partBone.set(n.name, name(par));
    }
  }
  // Size: the rest-pose extents against the mech's (an exploded / runaway part
  // shows up here, not only in the game).
  const extents = (gg) => {
    const jj = gg.json, ww = worlds(jj).W, mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    jj.nodes.forEach((n, i) => {
      if (n.mesh === undefined) return;
      const M = n.skin !== undefined ? null : ww(i);
      for (const p of jj.meshes[n.mesh].primitives)
        for (const v of accessor(gg, p.attributes.POSITION)) {
          const q = M ? [0, 1, 2].map((r) => M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2] + M[12 + r]) : v;
          for (let k = 0; k < 3; k++) (mn[k] = Math.min(mn[k], q[k])), (mx[k] = Math.max(mx[k], q[k]));
        }
    });
    return mx.map((v, k) => v - mn[k]);
  };
  if (existsSync(MECH)) {
    const e = extents(g), r = extents(readGlb(MECH));
    const ratio = e.map((v, k) => v / r[k]), worst = Math.max(...ratio);
    const txt = ratio.map((v) => v.toFixed(2)).join(" × ");
    if (worst > 1.6 || Math.min(...ratio) < 0.4) fail(`size vs the mech ${txt} (x, y, z) — something is far too big or small (a runaway part?); characters stay near the mech's size`);
    else pass(`size vs the mech ${txt}`);
  }
  if (untextured.length) fail(`${untextured.length} parts without a palette texture / UVs: ${untextured.slice(0, 6).join(", ")} — every face sits on a palette cell`);
  if (badUV) warn(`${badUV}/${tris} triangles span two palette cells (they'll show a colour seam) — put each face on one cell (charkit.cell)`);
  else if (tris) pass(`all ${tris} triangles on single palette cells`);
  const loose = meshNodes.filter(([n]) => !partBone.has(n.name)).map(([n]) => n.name);
  if (loose.length) fail(`parts not bound to a bone (won't animate): ${loose.slice(0, 6).join(", ")}`);
  const partNames = new Set(meshNodes.map(([n]) => n.name));

  // --- gun-arm weapons
  const W9 = m.arm?.weapons ?? {};
  if (!m.arm) fail(`"arm" missing — the arm is the gun (see the skill's character.json)`);
  else {
    for (const id of ["1", "2", "3", "4", "5", "6", "7", "8", "9"]) {
      const w = W9[id];
      if (!w) { fail(`arm.weapons["${id}"] missing`); continue; }
      const mods = [...(w.parts ?? []), ...(w.decor ?? [])];
      if (!mods.length && !(w.attach ?? []).length) fail(`weapon ${id}: no modules`);
      for (const p of mods) {
        if (!partNames.has(p)) fail(`weapon ${id}: part "${p}" is not a mesh in the GLB`);
        else if (partBone.get(p) !== hand) warn(`weapon ${id}: part "${p}" moves with "${partBone.get(p)}", not the gun-arm bone "${hand}"`);
      }
      if (w.hue === undefined && !w.palette) warn(`weapon ${id}: no "hue" — its colour layers will wear the body's colour`);
    }
    const sigs = new Set(Object.values(W9).map((w) => JSON.stringify([...(w.parts ?? []), "|", ...(w.decor ?? [])])));
    if (sigs.size < Object.keys(W9).length) warn(`some weapons share exactly the same modules — each weapon needs its own silhouette`);
    pass(`gun-arm: ${Object.keys(W9).length} weapons`);
  }
  for (const h of m.hide ?? []) if (!partNames.has(h)) warn(`hide: "${h}" is not a part`);
  if (m.palette && !existsSync(join(PALETTES, m.palette))) warn(`palette ${m.palette} not in the prop library`);
  if (m.route === "mech-rig" && m.facing !== undefined && m.facing !== 90) warn(`facing ${m.facing}: the mech rig faces 90 — leave it out`);
  done();
}

function done() {
  console.log(fails ? `\n${fails} FAIL, ${warns} WARN — fix the FAILs before importing` : `\nOK (${warns} WARN) — import with: node scripts/armoury/import-character.mjs ${process.argv[2]}`);
  process.exit(fails ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
```

---

## FILE: example/build.py  (2868 bytes)

```python
# Example (and pipeline test) for the webrace-character skill: a crude
# "sentinel" built from boxes and octagons on the mech skeleton (route A).
# It is deliberately plain — a template showing every step, not a design.
#
#   blender -b --factory-startup -P assets/characters/example-sentinel/build.py -- assets/characters/example-sentinel/example-sentinel.glb
#   node scripts/armoury/check-character.mjs assets/characters/example-sentinel
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../../scripts/armoury"))
import charkit as ck

out = sys.argv[sys.argv.index("--") + 1]
arm = ck.start()
pal = ck.palette()
L = lambda b: ck.bone_length(arm, b)

# Body: one chamfered block per bone, sized from the bone, half-way along it.
ck.cell(ck.box("Pelvis", arm, "root.x", size=(0.24, 0.12, 0.16), offset=(0, 0.02, 0), mat=pal), 0, 2)
ck.cell(ck.box("Torso", arm, "spine_01.x", size=(0.30, 0.20, 0.22), offset=(0, 0.12, 0.01), mat=pal), 0, 3)
ck.cell(ck.box("Head", arm, "head.x", size=(0.08, 0.07, 0.09), offset=(0, 0.05, 0.01), mat=pal), 2, 3)
for s in "lr":
    ck.cell(ck.box(f"Shoulder.{s.upper()}", arm, f"arm_twist.{s}", size=(0.16, 0.12, 0.16), offset=(0, 0.02, 0), mat=pal), 0, 4)
    ck.box(f"UpperArm.{s.upper()}", arm, f"arm_twist.{s}", size=(0.09, L(f"arm_twist.{s}") * 0.9, 0.09), offset=(0, L(f"arm_twist.{s}") * 0.5, 0), mat=pal)
    ck.box(f"Thigh.{s.upper()}", arm, f"thigh_stretch.{s}", size=(0.07, L(f"thigh_stretch.{s}") * 0.9, 0.07), offset=(0, L(f"thigh_stretch.{s}") * 0.5, 0), mat=pal)
    ck.box(f"Shin.{s.upper()}", arm, f"leg_stretch.{s}", size=(0.05, L(f"leg_stretch.{s}") * 0.9, 0.06), offset=(0, L(f"leg_stretch.{s}") * 0.5, 0), mat=pal)
    ck.cell(ck.box(f"Foot.{s.upper()}", arm, f"foot.{s}", size=(0.06, 0.10, 0.03), offset=(0, 0.04, 0), mat=pal), 2, 3)
# Left forearm: an arm (the right one is the gun, below).
ck.box("Forearm.L", arm, "forearm_stretch.l", size=(0.10, L("forearm_stretch.l") * 0.95, 0.10), offset=(0, L("forearm_stretch.l") * 0.5, 0), mat=pal)

# The gun-arm: barrels in three sizes (each ends in an open muzzle) and
# decoration shells, all on the right forearm bone — the weapons pick from
# these in character.json `arm.weapons`.
fl = L("forearm_stretch.r")
for size, r in (("L", 0.065), ("M", 0.05), ("S", 0.035)):
    ck.octagon(f"Barrel_{size}.R", arm, "forearm_stretch.r", radius=r, length=fl * 1.9, offset=(0, 0.01, 0), hole=r * 0.6, mat=pal)
ck.box("Shell_Wide.R", arm, "forearm_stretch.r", size=(0.17, fl * 0.7, 0.15), offset=(0, fl * 0.45, 0), mat=pal)
ck.box("Shell_Ring.R", arm, "forearm_stretch.r", size=(0.14, fl * 0.15, 0.14), offset=(0, fl * 1.2, 0), bevel=0.3, mat=pal)
ck.box("Fin.R", arm, "forearm_stretch.r", size=(0.02, fl * 0.9, 0.12), offset=(0, fl * 0.7, 0.08), bevel=0.1, mat=pal)

ck.export(out)
ck.preview(os.path.join(os.path.dirname(out), "preview.png"))
```

---

## FILE: example/character.json  (1123 bytes)

```json
{
  "id": "example-sentinel",
  "name": "Example sentinel (pipeline test)",
  "route": "mech-rig",
  "file": "example-sentinel.glb",
  "licence": "own (webrace)",
  "credit": "webrace — charkit example",
  "brief": "Pipeline test, not a design: plain blocks on the mech skeleton.",
  "palette": "palettes/circuitforms/Col_Gray0035.png",
  "arm": {
    "bone": "Forearm_M_Attachment.R",
    "weapons": {
      "1": { "parts": ["Shell_Wide.R"], "decor": ["Fin.R"], "hue": 14 },
      "2": { "parts": ["Barrel_S.R"], "decor": ["Shell_Ring.R"], "hue": 38 },
      "3": { "parts": ["Barrel_M.R"], "decor": ["Shell_Wide.R"], "hue": 28 },
      "4": { "parts": ["Barrel_M.R"], "decor": ["Shell_Ring.R", "Fin.R"], "hue": 42 },
      "5": { "parts": ["Shell_Ring.R"], "decor": ["Barrel_L.R"], "hue": 33 },
      "6": { "parts": ["Barrel_S.R"], "decor": ["Shell_Wide.R"], "hue": 10 },
      "7": { "parts": ["Barrel_S.R"], "decor": ["Fin.R"], "hue": 19 },
      "8": { "parts": ["Fin.R"], "decor": ["Barrel_S.R"], "hue": 24 },
      "9": { "parts": ["Shell_Wide.R"], "decor": ["Barrel_L.R", "Shell_Ring.R"], "hue": 5 }
    }
  }
}
```
