# Walsenburg environment, milestone A3.0

Author: Comrade Art. Status: **awaiting review**. Target: Ethics I Engine, Babylon.js 9.40.0.

## What is here
| Folder | Contents |
| --- | --- |
| `exports/zones/` | Assembled world by zone: terrain, approach, downtown, residential, lizard_hill, power_plant, secret_hatch, mine, skyline_proxy, vista_spanish_peaks |
| `exports/kit/` | One GLB per reusable module |
| `textures/` | 256 px tileable PNGs (also embedded in the GLBs) |
| `collision/` | Engine `LevelPiece` JSON per zone, plus the terrain heightfield |
| `metadata/` | Manifest, kit dimensions/triangles/collision, zones, layout, gameplay markers, GLB validation report |
| `previews/` | In-engine renders and UI concept captures |
| `ui/` | Emblem SVG and loading-screen data |
| `source/` | Editable TypeScript (there are no .blend files: the geometry is authored as code) |

Read `INTEGRATION.md` before wiring anything into the game. See `ART_NOTES.md` for the design reasoning.

## Verified
- Every GLB loads in Babylon 9.40.0 + loaders 9.40.0; triangle counts and world bounds match metadata (`metadata/validation.json`).
- An automated walk test (`source/scripts/climb-test.ts`) walks drop-in → Lizard Hill → plant, then the three stair towers, catwalk, spiral, valve, hatch and cage.

## Not verified
- The walk test uses the review site's controller, which copies the engine's step (0.45 m), hull (1.8 m) and eye height. **It has not been run in the Ethics I Engine.**
- No performance measurement on real GPU hardware (renders were made with SwiftShader).
- No VR check, no AI navigation data, no building interiors.
- Nothing has been committed to GitHub; no write access was available. Suggested branch: `art/a3.0-walsenburg`.
