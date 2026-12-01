<!-- ai-skills · part 11/17 · source: character/reference/charkit.py (part 1 of 2) -->

# charkit — build webrace characters in Blender (skill: .claude/skills/webrace-character).
#
# Route A ("mech rig"): start from the CircuitForms mech's skeleton with its
# meshes removed, add your own parts bound rigidly to its bones (weight 1.0 to
# one bone each, like the kit), paint every face onto a palette cell, export.
# The result plays every mech clip unchanged — verified 2026-12-01: the
# Blender round trip keeps all 87 bones (world positions within 0.03 mm) and
# the game poses it identically to the mech. The clips set every bone's
# position, so **never move, add or rename the skeleton's bones** in route A.
#
# Use inside Blender (blender -b --factory-startup -P your_script.py -- out.glb):
#
#   import sys; sys.path.insert(0, "scripts/armoury"); import charkit as ck
#   arm = ck.start()                                  # the mech skeleton, no meshes
#   pal = ck.palette()                                # our own 5x3 placeholder palette
#   t = ck.box("Torso", arm, "spine_01.x", size=(0.30, 0.22, 0.20), offset=(0, 0.10, 0), mat=pal)
#   ck.cell(t, 0, 3)                                  # primary row, shade 3
#   b = ck.octagon("Barrel_M.R", arm, "forearm_stretch.r", radius=0.05, length=0.40, mat=pal, hole=0.03)
#   ck.export(sys.argv[-1])
#
# Units are metres in the mech's own size (it is ~1.02 m tall here; the game
# scales every character to its standard height). Offsets / sizes are in the
# bone's frame: +Y runs along the bone (towards its child), X and Z across.

import bpy, bmesh, math, os, struct, zlib
from mathutils import Matrix, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MECH = os.path.join(ROOT, "maps/prop-packs/lib/anim/circuitforms-mech.glb")

# Our own placeholder palette (not the bought CircuitForms one — that one is
# applied at run time by the armoury's `palette`). Same layout: 5 x 3 cells,
# row 0 primary (dark -> light), row 1 secondary, row 2 greys.
PALETTE_ROWS = [
    [(46, 76, 14), (73, 115, 31), (111, 166, 61), (131, 190, 80), (165, 229, 113)],
    [(20, 76, 14), (39, 115, 31), (70, 166, 61), (89, 191, 80), (121, 229, 113)],
    [(0, 0, 0), (76, 76, 76), (127, 127, 127), (178, 178, 178), (242, 242, 242)],
]


def start(src=MECH):
    """Empty scene with the mech skeleton only (the kit's meshes deleted). Returns the armature."""
    if not os.path.exists(src):
        raise SystemExit(f"charkit: {src} missing — build the animation library first (node scripts/armoury/build-anim-lib.mjs)")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # BLENDER heuristic: bones keep the file's own orientations (round trip exact).
    bpy.ops.import_scene.gltf(filepath=src, bone_heuristic="BLENDER")
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    for o in [o for o in bpy.data.objects if o.type != "ARMATURE"]:
        bpy.data.objects.remove(o, do_unlink=True)
    return arm


def bone_frame(arm, bone):
    """The bone's rest frame in world space (unit scale): +Y along the bone."""
    m = arm.matrix_world @ arm.data.bones[bone].matrix_local
    loc, rot, _ = m.decompose()
    return Matrix.LocRotScale(loc, rot, Vector((1, 1, 1)))


def bone_length(arm, bone):
    """The bone's length in metres: to its farthest chain child (attachment bones
    don't count). Blender's own bone length is meaningless here — glTF stores
    no bone tails, so the importer invents them (the thigh reads 15 m). A twist
    bone sitting on its parent with no chain child takes the parent's length."""
    M = arm.matrix_world
    b = arm.data.bones[bone]
    head = M @ b.head_local
    kids = [c for c in b.children if "attachment" not in c.name.lower()]
    d = max(((M @ c.head_local) - head).length for c in kids) if kids else 0.0
    if d < 1e-4 and b.parent and (head - (M @ b.parent.head_local)).length < 1e-4:
        return bone_length(arm, b.parent.name)
    return d if d > 1e-4 else 0.1


def _place(obj, arm, bone, offset=(0, 0, 0), rot=(0, 0, 0)):
    obj.matrix_world = bone_frame(arm, bone) @ Matrix.Translation(Vector(offset)) @ Matrix.LocRotScale(None, _euler(rot), None)
    bind(obj, arm, bone)


def _euler(rot):
    from mathutils import Euler
    return Euler(tuple(math.radians(r) for r in rot)).to_quaternion()


def bind(obj, arm, bone):
    """Bind a mesh rigidly to one bone (vertex group, weight 1.0, armature modifier) — the kit's way."""
    world = obj.matrix_world.copy()
    obj.vertex_groups.clear()
    vg = obj.vertex_groups.new(name=bone)
    vg.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    obj.parent = arm
    obj.matrix_parent_inverse = arm.matrix_world.inverted()
    obj.matrix_world = world
    if not any(m.type == "ARMATURE" for m in obj.modifiers):
        obj.modifiers.new("Armature", "ARMATURE").object = arm
    return obj


def _mesh_obj(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    if mat:
        me.materials.append(mat)
    me.uv_layers.new(name="UVMap")
    return obj


def box(name, arm, bone, size=(0.1, 0.1, 0.1), offset=(0, 0, 0), rot=(0, 0, 0), bevel=0.15, mat=None):
    """A chamfered box (size x, y, z in metres; bevel = fraction of the smallest side) in the bone's frame."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(size) * bevel, segments=1, affect="EDGES")
    obj = _mesh_obj(name, bm, mat)
    _place(obj, arm, bone, offset, rot)
    cell(obj, 0, 3)
    return obj


