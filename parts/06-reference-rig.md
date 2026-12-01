<!-- ai-skills · part 6/17 · source: character/reference/rig.md -->

# The mech rig (route A) — generated reference

Generated from the CircuitForms mech by `scripts/armoury/pack-character-skill.mjs`.
Lengths are along the joint chain (what `charkit.bone_length` returns), rounded;
heights are above the lowest joint. charkit reads the exact skeleton at build
time — you only need names and rough sizes to design. **Never rename or move
bones**; dress them with parts.

- 87 bones. Joint span ≈ 93 cm tall (the mesh is ~1.02 m; the game scales every character to one height).
- Shoulder joints 24 cm apart; hips 38 cm apart; hip joint 57 cm up; head joint 93 cm up.
- Rest pose: a T-pose (arms straight out sideways). Bone frames in charkit: +Y along the bone towards its child.

| body area | bones (length, joint height) |
|---|---|
| hips / pelvis | `root.x` (19 cm, joint at 54 cm up) |
| torso | `spine_01.x` (19 cm, joint at 69 cm up) |
| neck | `neck.x` (5 cm, joint at 88 cm up) |
| head (first person looks from here) | `head.x` (0 cm, joint at 93 cm up) |
| shoulders | `shoulder.l` (10 cm, joint at 84 cm up), `shoulder.r` (10 cm, joint at 84 cm up) |
| upper arms | `arm_stretch.l` (35 cm, joint at 84 cm up), `arm_twist.l` (35 cm, joint at 84 cm up), `arm_stretch.r` (35 cm, joint at 84 cm up), `arm_twist.r` (35 cm, joint at 84 cm up) |
| forearms (.r = THE GUN-ARM) | `forearm_stretch.l` (24 cm, joint at 82 cm up), `forearm_stretch.r` (24 cm, joint at 82 cm up) |
| hands (no hand parts: the mech has none) | `hand.l` (14 cm, joint at 81 cm up), `hand.r` (14 cm, joint at 81 cm up) |
| thighs | `thigh_stretch.l` (26 cm, joint at 57 cm up), `thigh_stretch.r` (26 cm, joint at 57 cm up) |
| shins | `leg_stretch.l` (31 cm, joint at 31 cm up), `leg_stretch.r` (31 cm, joint at 31 cm up) |
| feet | `foot.l` (5 cm, joint at 1 cm up), `foot.r` (5 cm, joint at 1 cm up) |
| toes | `toes_01.l` (0 cm, joint at 0 cm up), `toes_01.r` (0 cm, joint at 0 cm up) |
| kit mounts (props bolted on per weapon) | `Back_L_Attachment`, `Back_M_Attachment`, `Back_S_Attachment`, `Shoulder_L_Attachment.L`, `Shoulder_M_Attachment.L`, `Shoulder_S_Attachment.L`, `Elbow_L_Attachment.L`, `Elbow_M_Attachment.L`, `Elbow_S_Attachment.L`, `Forearm_L_Attachment.L`, `Forearm_M_Attachment.L`, `Forearm_S_Attachment.L`, `Hand_Attachment.L`, `Shoulder_L_Attachment.R`, `Shoulder_M_Attachment.R`, `Shoulder_S_Attachment.R`, `Elbow_L_Attachment.R`, `Elbow_M_Attachment.R`, `Elbow_S_Attachment.R`, `Forearm_L_Attachment.R`, `Forearm_M_Attachment.R`, `Forearm_S_Attachment.R`, `Hand_Attachment.R`, `Knee_L_Attachment.L`, `Knee_M_Attachment.L`, `Knee_S_Attachment.L`, `Thigh_L_Attachment.L`, `Thigh_M_Attachment.L`, `Thigh_S_Attachment.L`, `Knee_L_Attachment.R`, `Knee_M_Attachment.R`, `Knee_S_Attachment.R`, `Thigh_L_Attachment.R`, `Thigh_M_Attachment.R`, `Thigh_S_Attachment.R` |

Moves the mech clips cover (all 24 the game needs): `idle`, `walk`, `walkBack`, `walkLeft`, `walkRight`, `run`, `air`, `airForward`, `airBack`, `airLeft`, `airRight`, `land`, `dash`, `dashBack`, `dashLeft`, `dashRight`, `wallJump`, `crouch`, `crouchWalk`, `shoot`, `melee`, `hitLight`, `hitHeavy`, `death`.
