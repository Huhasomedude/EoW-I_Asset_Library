# Asset standards (contract v0.1)

Status: proposed. Items marked **[game]** were taken from the code on `Ethics_of_War_I` branch `arena/ef5437ba-ethics-of-war-i`; Comrade Game has not yet confirmed this contract.

## Toolchain

| | |
| --- | --- |
| Authoring | Blender **4.5 LTS** (built and tested with the `bpy` 4.5.11 module, Python 3.11) |
| Export | glTF 2.0 binary (`.glb`), Blender's built-in exporter |
| Validation | Babylon.js **9.40.0** + `@babylonjs/loaders` 9.40.0 **[game]** |

Comrade Game's prototypes were saved with Blender 5.0.1. 4.5 opens neither direction reliably, so the team should pick one. Recommendation: stay on 4.5 LTS; these sources are regenerated from scripts either way.

## Units, axes, origins

- 1 unit = 1 metre. Apply all transforms before export.
- Author Z-up; **asset forward = Blender −Y**, which arrives in Babylon as **+Z**. Asset right = Blender −X = Babylon +X. Export with +Y up. **[game]**
- Game code must keep the loader's `__root__` node; do not "fix" handedness by rotating children.
- **Characters:** origin on the ground between the feet; feet touch y = 0.
- **Held weapons:** origin matches the current viewmodel: bore axis at y = +0.027 m, origin above the trigger, muzzle along +Z. **[game]**
- **Props and environment pieces:** origin at the base centre; modular pieces on a 0.5 m grid (proposed).

## Weapon nodes

Root `<WeaponName>`. Moving parts are separate child nodes with pivots at their mechanical axis: `body`, `slide`, `barrel`, `magazine`, `trigger`, `hammer`.

Sockets are empties: `socket_muzzle`, `socket_eject`, `socket_grip_r`, `socket_grip_l`, `socket_magwell`, `socket_sight_rear`, `socket_sight_front`, `socket_trigger`, `socket_slide_grab_l/r` (children of `slide`), `socket_mag_grab` (child of `magazine`); later `socket_attach_<name>`.
The weapon root origin is on the bore line's vertical datum (bore 27 mm above) and longitudinally placed so the grip and trigger match the game's viewmodel.

Procedural motion belongs to the game: slide travels along local −Z, magazine drops along −Y. **[game]**

## Character skeleton

```
Root
└ Pelvis
  ├ Spine ─ Chest ─ Neck ─ Head ─ Jaw
  │                 ├ Shoulder.L ─ UpperArm.L ─ Forearm.L ─ Hand.L
  │                 └ Shoulder.R ─ …
  ├ Thigh.L ─ Shin.L ─ Foot.L
  └ Thigh.R ─ …
```

Names keep the prototype's convention **[game]**; `Jaw` is new. `.L` is the character's left. Maximum 4 influences per vertex. Fingers and toes are not yet boned.

## Animation

- Clip name `<Asset>_<State>`; 30 fps authoring; in place (the game moves the agent); only `Pelvis` translates.
- Babylon's loader uses 60 frames per second internally: seek by **seconds × `animation.framePerSecond`**, not by Blender frame number.
- Babylon auto-starts the first clip on load; stop all groups before posing.

| Game state **[game]** | Townie clip | Length | Loop |
| --- | --- | --- | --- |
| idle | `Townie_Idle` | 4.0 s | yes |
| wander (1.0 m/s), investigate movement (1.7) | `Townie_Shamble`, rate = speed / 1.0 | 1.0 s | yes |
| pursue (2.7 m/s) | `Townie_Pursue`, rate = speed / 2.7 (experimental) | 0.73 s | yes |
| detect | `Townie_Detect` (`RECOGNISE_SECONDS` 0.6) | 0.6 s | no |
| investigate | `Townie_Investigate` | 3.2 s | yes |
| windup, strike, recover | `Townie_Attack` (0.6 / 0.14 / 1.2 s; hit lands 0.60–0.74) | 1.93 s | no |
| hurt | `Townie_Hurt` (`HURT_SECONDS` 0.35) | 0.33 s | no |
| dead | `Townie_Death` (collapse done at 1.0 s, settles by 1.4) | 1.4 s | no |

## Materials and textures

- glTF metallic-roughness. Maps: `T_<Set>_BaseColor` (sRGB), `T_<Set>_Normal` (tangent, +Y), `T_<Set>_ORM` (R occlusion, G roughness, B metallic; linear).
- Materials `M_<Set>`; small flat-colour materials `M_<Asset>_<Part>`.
- Power of two, 2048 max per set in A0. Normal maps PNG; base colour and ORM JPEG quality 92. Consider KTX2 later.
- Procedural Blender materials must be baked; they do not survive glTF.

## Budgets (provisional)

| Class | Triangles | Texture sets |
| --- | --- | --- |
| First-person weapon | ≤ 55k (raised in A0.1, proposal) | 1 × 2048 + flat stamp materials |
| Standard enemy | ≤ 80k (raised in A0.1, proposal; LODs needed before crowds) | 2 × 2048 + flats |

## GLB export settings

Y-up, normals, UVs, tangents on (triangulate first), skins on, animation mode `ACTIONS` from NLA tracks, forced sampling, no cameras or lights. See `tools/blender/eow.py::export_glb`.

## Definition of done

Each asset folder has `source/*.blend`, `scripts/`, `export/*.glb`, `textures/`, `previews/` (Blender **and** Babylon), `asset.json`, `README.md`, `BRIEF.md`. `node tools/validation/validate.mjs` passes, the renders have been looked at, and the owner has approved. Only `status: "approved"` assets may be pinned by the game.

## A0.1 additions
- **Face bones** (children of `Head`): `Eye.L`, `Eye.R`, `Lid.L`, `Lid.R`. +X on a lid closes it; +Z on an eye looks to the character's left. The game may override the eyes to track the player.
- **Locomotion** clips are in place; each records its authored ground speed in `asset.json`. A planted foot must slide less than 0.05 m/s (`tools/validation/feet.mjs`).
- **Legs** are solved with IK at authoring time and baked to rotations; the game needs no IK.
- **Rest (bind) pose** is not an animation and is never listed with clips.
- **Manufacturer marks** are geometry from `tools/brand/`, never system fonts.
- **Suggested blend-in times (s):** Detect 0.06, Pursue 0.2, Attack 0.12, Shamble 0.25, Hurt 0.04, Death 0.08.
