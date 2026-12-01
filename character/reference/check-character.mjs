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
