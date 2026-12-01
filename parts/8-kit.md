<!-- ai-skills · part 8/8 · 4199 bytes -->
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();

<!-- ===== FILE: character/example/build.py ===== -->
# Example (and pipeline test) for the webrace-character skill: a crude
# "sentinel" built from boxes and octagons on the mech skeleton (route A).
# It is deliberately plain — a template showing every step, not a design.
#
#   blender -b --factory-startup -P assets/characters/example-sentinel/build.py -- assets/characters/example-sentinel/example-sentinel.glb
#   node scripts/armoury/check-character.mjs assets/characters/example-sentinel
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../../scripts/armoury"))
import charkit as ck

out = sys.argv[sys.argv.index("--") + 1]
arm = ck.start()
pal = ck.palette()
L = lambda b: ck.bone_length(arm, b)

# Body: one chamfered block per bone, sized from the bone, half-way along it.
ck.cell(ck.box("Pelvis", arm, "root.x", size=(0.24, 0.12, 0.16), offset=(0, 0.02, 0), mat=pal), 0, 2)
ck.cell(ck.box("Torso", arm, "spine_01.x", size=(0.30, 0.20, 0.22), offset=(0, 0.12, 0.01), mat=pal), 0, 3)
ck.cell(ck.box("Head", arm, "head.x", size=(0.08, 0.07, 0.09), offset=(0, 0.05, 0.01), mat=pal), 2, 3)
for s in "lr":
    ck.cell(ck.box(f"Shoulder.{s.upper()}", arm, f"arm_twist.{s}", size=(0.16, 0.12, 0.16), offset=(0, 0.02, 0), mat=pal), 0, 4)
    ck.box(f"UpperArm.{s.upper()}", arm, f"arm_twist.{s}", size=(0.09, L(f"arm_twist.{s}") * 0.9, 0.09), offset=(0, L(f"arm_twist.{s}") * 0.5, 0), mat=pal)
    ck.box(f"Thigh.{s.upper()}", arm, f"thigh_stretch.{s}", size=(0.07, L(f"thigh_stretch.{s}") * 0.9, 0.07), offset=(0, L(f"thigh_stretch.{s}") * 0.5, 0), mat=pal)
    ck.box(f"Shin.{s.upper()}", arm, f"leg_stretch.{s}", size=(0.05, L(f"leg_stretch.{s}") * 0.9, 0.06), offset=(0, L(f"leg_stretch.{s}") * 0.5, 0), mat=pal)
    ck.cell(ck.box(f"Foot.{s.upper()}", arm, f"foot.{s}", size=(0.06, 0.10, 0.03), offset=(0, 0.04, 0), mat=pal), 2, 3)
# Left forearm: an arm (the right one is the gun, below).
ck.box("Forearm.L", arm, "forearm_stretch.l", size=(0.10, L("forearm_stretch.l") * 0.95, 0.10), offset=(0, L("forearm_stretch.l") * 0.5, 0), mat=pal)

# The gun-arm: barrels in three sizes (each ends in an open muzzle) and
# decoration shells, all on the right forearm bone — the weapons pick from
# these in character.json `arm.weapons`.
fl = L("forearm_stretch.r")
for size, r in (("L", 0.065), ("M", 0.05), ("S", 0.035)):
    ck.octagon(f"Barrel_{size}.R", arm, "forearm_stretch.r", radius=r, length=fl * 1.9, offset=(0, 0.01, 0), hole=r * 0.6, mat=pal)
ck.box("Shell_Wide.R", arm, "forearm_stretch.r", size=(0.17, fl * 0.7, 0.15), offset=(0, fl * 0.45, 0), mat=pal)
ck.box("Shell_Ring.R", arm, "forearm_stretch.r", size=(0.14, fl * 0.15, 0.14), offset=(0, fl * 1.2, 0), bevel=0.3, mat=pal)
ck.box("Fin.R", arm, "forearm_stretch.r", size=(0.02, fl * 0.9, 0.12), offset=(0, fl * 0.7, 0.08), bevel=0.1, mat=pal)

ck.export(out)
ck.preview(os.path.join(os.path.dirname(out), "preview.png"))

<!-- ===== FILE: character/example/character.json ===== -->
{
  "id": "example-sentinel",
  "name": "Example sentinel (pipeline test)",
  "route": "mech-rig",
  "file": "example-sentinel.glb",
  "licence": "own (webrace)",
  "credit": "webrace — charkit example",
  "brief": "Pipeline test, not a design: plain blocks on the mech skeleton.",
  "palette": "palettes/circuitforms/Col_Gray0035.png",
  "arm": {
    "bone": "Forearm_M_Attachment.R",
    "weapons": {
      "1": { "parts": ["Shell_Wide.R"], "decor": ["Fin.R"], "hue": 14 },
      "2": { "parts": ["Barrel_S.R"], "decor": ["Shell_Ring.R"], "hue": 38 },
      "3": { "parts": ["Barrel_M.R"], "decor": ["Shell_Wide.R"], "hue": 28 },
      "4": { "parts": ["Barrel_M.R"], "decor": ["Shell_Ring.R", "Fin.R"], "hue": 42 },
      "5": { "parts": ["Shell_Ring.R"], "decor": ["Barrel_L.R"], "hue": 33 },
      "6": { "parts": ["Barrel_S.R"], "decor": ["Shell_Wide.R"], "hue": 10 },
      "7": { "parts": ["Barrel_S.R"], "decor": ["Fin.R"], "hue": 19 },
      "8": { "parts": ["Fin.R"], "decor": ["Barrel_S.R"], "hue": 24 },
      "9": { "parts": ["Shell_Wide.R"], "decor": ["Barrel_L.R", "Shell_Ring.R"], "hue": 5 }
    }
  }
}
