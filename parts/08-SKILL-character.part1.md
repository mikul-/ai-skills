<!-- ai-skills · part 8/17 · source: character/SKILL-character.md (part 1 of 3) -->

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

