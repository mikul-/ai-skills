<!-- ai-skills · part 6/8 · 8809 bytes -->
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

<!-- ===== FILE: character/reference/check-character.mjs ===== -->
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

