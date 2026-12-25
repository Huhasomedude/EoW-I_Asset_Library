# VR readiness (advice only; nothing here has been tested in a headset)

## Already true
- Real scale in metres. Huerfano about 266 x 176 x 34 mm; Townie about 1.63 m in his stoop.
- Moving parts are separate nodes: `slide`, `barrel`, `trigger`, `hammer`, `magazine`.
- Sight line is parallel to the bore, 26.8 mm above it, with a sight radius of 214 mm.
- Trigger reach about 73 mm; grip about 34 mm wide and 50 mm deep, within the usual range for a service pistol.
- The Townie's eyes are separate bones, so he can look at the player's head. In VR that will matter more than any texture.

## Sockets (glTF node names; identity rotation = +Z toward the muzzle, +Y up)
| Socket | Use | Status |
|---|---|---|
| `socket_grip_r` | main hand | existed |
| `socket_grip_l` | support hand | existed |
| `socket_trigger` | index finger pose and haptics | new |
| `socket_muzzle`, `socket_eject` | effects and ray origin | existed |
| `socket_sight_rear`, `socket_sight_front` | aiming alignment | existed |
| `socket_slide_grab_l/r` | rack the slide (children of `slide`) | new |
| `socket_magwell`, `socket_mag_grab` | magazine insert and grab | new |

Socket positions are proposals placed from the geometry. They need hand meshes before they can be called correct.

## Suggested conventions for future assets
- Author hand poses (open, grip, trigger pull, slide pinch) against these sockets once a hand rig exists.
- Give every grabbable part its own node and a travel note. Proposed: slide 36 mm rearward; trigger 6 degrees;
  hammer 35 degrees; magazine leaves along the grip axis (about 15 degrees from vertical).
- Judge detail at 0.3 m from the eye. Keep lettering as geometry; baked small text blurs.
- Stereo doubles draw cost. The Townie exports as many small meshes; merging by material before a VR build is recommended.
- Skinned meshes need conservative bounds, or one eye may cull them differently.

## Likely weak points in VR
Flat hair ribbons, the lack of eyelashes and mouth depth, sculpted jacket edges, and no hand meshes.
For Comrade Engine: a two-eye camera, per-hand poses and two-handed aim are engine work, not asset work.
