<!-- ai-skills · part 3/17 · source: character/SKILL-art-style.md (part 2 of 2) -->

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
