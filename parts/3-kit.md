<!-- ai-skills · part 3/8 · 9778 bytes -->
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


<!-- ===== FILE: character/reference/rig.md ===== -->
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

<!-- ===== FILE: character/reference/palettes.md ===== -->
# Palettes — what `character.json` "palette" may name

- `palettes/circuitforms/<Type><NNNN>.png` — CircuitForms palettes (329 files)
- `palettes/circuitforms-light/<Type><NNNN>.png` — CircuitForms palettes — lighter hue offset (329 files)
- `palettes/circuitforms-dark/<Type><NNNN>.png` — CircuitForms palettes — darker hue offset (329 files)

Types: `SimplePalette`, `+Monochromatic`, `++Monochromatic`, `-Monochromatic`, `--Monochromatic`, `Gray_Col`, `Col_Gray`; NNNN = hue `0000`–`0046` (0000 red → 0004 amber → 0013 green → 0024 cyan → 0031 blue → 0035 purple → 0041 magenta → 0046 red). Cell values and the house choices: `art-style.md` § 2. Example: `palettes/circuitforms/Col_Gray0038.png`.

<!-- ===== FILE: character/SKILL-character.md ===== -->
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

