<!-- ai-skills · part 9/17 · source: character/SKILL-character.md (part 2 of 3) -->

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

