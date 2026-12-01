<!-- ai-skills · part 10/17 · source: character/SKILL-character.md (part 3 of 3) -->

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
