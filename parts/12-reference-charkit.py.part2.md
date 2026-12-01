<!-- ai-skills · part 12/17 · source: character/reference/charkit.py (part 2 of 2) -->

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
