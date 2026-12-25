# A0.1 technical report

## Environment
Blender 4.5.11 LTS as the `bpy` module, Python 3.11.2, Cycles on CPU. Babylon.js and loaders 9.40.0 in headless Chromium
(SwiftShader, software WebGL). No change of stack is recommended. Blender stays the modelling tool; Babylon is used for
all inspection, which is where the A0 origin and animation faults were found.

## Inconsistencies found between models, contract, exports, screenshots and repository
| Finding | State |
|---|---|
| Root origin did not match the game viewmodel longitudinally | fixed |
| Contract said shamble 1.6 s "scale to speed", but no clip had an authored speed | fixed: 1.0 and 2.7 m/s |
| `bind` listed beside animations | it is the rest pose; no longer captured |
| Viewer's first-person mode ignored yaw and roll | fixed |
| 40k and 70k budgets; "single material" | restated as 55k, 80k, three materials (proposals) |
| The GitHub upload has no `.blend`, GLB, textures or renders | they are in this handoff |
| Upload flattened the app: home page and file route missing, references page saved as `page.tsx` | app rebuilt |
| Upload has no reference images under `references/a0-briefing/` | not regenerated; re-add from your originals |
| `docs/A0_REPORT.md` describes P1 | kept unchanged as history |

## Measured
| | A0 (P1) | A0.1 (P2) |
|---|---|---|
| Huerfano triangles | about 27k | 49.5k |
| Townie triangles / bones / clips | about 67k / 21 / 7 | 72.7k / 25 / 8 |
| Shamble planted-foot slide, mean m/s | 0.92 | 0.016 |
| Contract checks | 48/48 | 61/61 |

Checks prove wiring and a few motion properties. They say nothing about whether the art is good.

## First-person framing (for Comrade Game)
Four separate causes, tested in `firstperson.mjs` at 1280 x 720:
1. **Model origin (our fault).** A0's grip socket projected to y = 1.11 of screen height, off-screen. Corrected: 1.02.
2. **Viewmodel rest transform (yours).** Even corrected, `REST` leaves the grip on the bottom edge. Proposed:
   `x 0.185, y -0.135, z 0.37, yaw 0, pitch -0.02, roll 0.02`; grip then lands at y = 0.89 and the plate is visible.
   Trade-off: yaw 0 gives up the slight inward convergence of `REST`.
3. **Camera.** Engine uses 70 degrees vertical, adjustable 30–130. Framing changes a lot between 70 and 90. A separate
   viewmodel FOV would fix framing for every player setting; that is a Comrade Engine request.
4. **Hand attachment.** There are no hands, so grip alignment can only be judged by sockets.

Also update `wallPullback` in `pose.ts`: it assumes the nose is 0.13 m past the origin; the muzzle is now at 0.181 m.
Geometry was not distorted to suit any of this. Screen coordinates are in `previews/firstperson/framing.json`.

## Townie integration notes
- `alwaysSelectAsActiveMesh` on skinned meshes; check picking against animated bounds.
- Playback rate = actual speed / authored speed. `Townie_Investigate` is a stationary search; use Shamble when he moves.
- Optional look-at: drive `Eye.L/R` first, then add yaw to `Head`/`Neck` before turning the body.
- Detect is 0.6 s to match the recognise time. Blend-in suggestions are in `ASSET_STANDARDS.md`.
- The transition reel cross-fades node transforms in the capture tool; it is not Comrade Game's animation code.

## Reproducing
`pip install bpy==4.5.11`, run each `scripts/build_*.py`, then in `tools/validation`: `npm install`,
`node feet.mjs "" feet-report.json`, `npm run validate`, `npm run render`, `node firstperson.mjs`, `node animate.mjs`.

## Limitations
- Software rendering: frame rate, GPU cost and draw calls in the game are unmeasured.
- Videos are 30 fps captures. I review them as sampled frames; I cannot watch motion in real time. Your eye on the
  playback is the real animation review.
- Not integrated or tested inside Ethics of War. No VR hardware test.
- Binaries: enable Git LFS for `*.blend *.glb *.png *.mp4` before uploading.
