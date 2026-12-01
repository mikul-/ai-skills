<!-- ai-skills · part 15/17 · source: character/reference/check-character.mjs (part 3 of 3) -->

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
