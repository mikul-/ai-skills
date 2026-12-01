<!-- ai-skills · part 4/8 · 8863 bytes -->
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

