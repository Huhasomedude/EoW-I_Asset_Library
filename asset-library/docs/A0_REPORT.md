# A0: Asset Library foundation, final report

## Repository

| | |
| --- | --- |
| Intended home | `ZzTeddyzZ/EoW-I_Asset_Library` (recommended, see below) |
| URL | https://github.com/ZzTeddyzZ/EoW-I_Asset_Library |
| Visibility | **public** as found on GitHub; not changed by me |
| Branch | `a0/asset-library-foundation`, on top of `main` at `c8c68d1` |
| Commit | see the Overview page, or `git log` in the bundle |
| Pull request | **none**: this environment has no GitHub credentials, so nothing was pushed |

**Repository choice.** The brief proposes `Ethics_of_War_Assets`. That name does not exist on your account, but an empty `EoW-I_Asset_Library` (README only) does, with a matching description. I recommend using it instead of creating a second one. I built on its history locally, so the branch pushes cleanly. If you prefer the brief's name: create it as a private, empty repository and push the same bundle's branch to it.

**Before pushing:** make the repository private. The branch contains retailer screenshots. The same screenshots are already public on a branch of `Ethics_of_War_I`.

No change was made to the game or engine repositories (both were cloned read-only).

## Environment

| Question | Answer |
| --- | --- |
| Blender | 4.5.11 LTS, as the `bpy` Python module (no desktop GUI) |
| Python | 3.11.2, Debian 12, 4 CPU cores, 3 GB RAM, no GPU |
| Blender Python API | yes |
| Background rendering | yes, Cycles on CPU |
| GLB export | yes, including skins and animations |
| Can I inspect renders | yes, I view the images and revised from them |
| Iterative revision | yes; a quick pistol build is about 30 s, a quick Townie about 70 s |
| Babylon validation | 9.40.0, in Node (NullEngine) and headless Chromium (software WebGL) |

## Reference assessment

All ten images inspected: `references/a0-briefing/README.md`. Headline: take visible tubes, clamps, vents, the narrow waist of the Trail Mark II and brass against gunmetal; avoid the AR silhouette and the generic service-pistol outline.

## Direction and contract

`ART_DIRECTION.md` (company-town engineering, kept running too long) and `ASSET_STANDARDS.md`. Briefs sit beside each asset.

## Prototype progress

| | Huerfano .45 | Hollowed Townie |
| --- | --- | --- |
| Implemented | 6 parts, 7 sockets, baked PBR set | sculpt, 2 baked PBR sets, 21-bone rig, 7 clips |
| Triangles | about 27k | about 67k |
| Rendered | Blender and Babylon | Blender and Babylon, clips as stills |
| Tested | contract checks in Babylon | contract checks in Babylon |
| Approved | no | no |
| In the game | no | no |

Export validation: **48 of 48 checks pass** (`tools/validation/report.json`). The checks cover wiring, not beauty, and do not cover deformation quality.

### What the checks and renders caught

- The first attack clip swung the arm out sideways. A contract check failed; fixed.
- The head vanished during Death: Babylon culls skinned meshes by bind-pose bounds. **Comrade Game needs `alwaysSelectAsActiveMesh` or bounds refresh.**
- A hole opened at the back of the collar when the head bent; fixed by extending the neck.
- First-pass faults fixed by looking: a grinning mouth instead of a slack jaw, too upright a posture, knit-like cloth folds, misplaced pistol lettering.

### My verdict

- **Huerfano:** the design is good and I would keep it: the exposed barrel between a heavy block and a vented shroud is recognisable in silhouette. Surfacing is not final. The grip is too slab-sided.
- **Townie:** a convincing direction, much closer to the brief than a primitive figure, but **not ready**. Hair, eyelids, shoulder deformation and animation weight need another pass, and I have not judged the clips as motion, only as stills and numbers.

## Handoff requests

**Comrade Game**
1. Confirm the contract in `ASSET_STANDARDS.md`, and one Blender version (4.5 LTS here, 5.0.1 on your side).
2. The pistol is 266 mm long, about 50 mm longer than the current viewmodel. At the current rest pose it sits low and right and leaves the frame; `REST` needs retuning.
3. Consider slide travel 34 mm instead of 18 mm.
4. Handle skinned-mesh bounds (culling and picking).

**Comrade Engine**
1. A standard environment map in the engine would make PBR assets look consistent; metals go flat without one.
2. KTX2/Basis texture support would cut download size.

## Known limitations

- No licence chosen; no trademark search on fictional names.
- Git LFS not enabled (see `CONTRIBUTING.md`).
- No LODs, no hands for first person, no environment work.
- Builds are seeded but not verified byte-for-byte reproducible.

## Recommended next steps

1. Your review of silhouette, face and posture before more detail work.
2. Townie: hair cards, painted weights at shoulders and hips, video review of the clips with foot locking.
3. Huerfano: sculpted grip, first-person hands, reload and fire test in the game.
4. Only then a third asset. My suggestion: a timber-and-steel Walsenburg rifle.
