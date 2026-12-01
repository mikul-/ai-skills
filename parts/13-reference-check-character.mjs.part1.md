<!-- ai-skills · part 13/17 · source: character/reference/check-character.mjs (part 1 of 3) -->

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

