# Milestone A2.1: Walsen Arms Co. S12 Stoper
Status: **awaiting owner review**. Not approved, not integrated into the game, not uploaded to GitHub by me.

**P2 was rebuilt from the A2 review screenshots** because the P1 files were gone. See `DESIGN_ASSESSMENT.md`.

| Path | Contents |
| --- | --- |
| `shotgun/source/` | editable Blender 4.5 project |
| `shotgun/models/` | GLB (textures embedded) |
| `shotgun/textures/` | BaseColor, Normal, ORM |
| `shotgun/previews/blender`, `babylon` | renders from each |
| `shotgun/previews/animation/` | pump and trigger MP4s (real speed twice, then quarter speed) |
| `shotgun/previews/first_person/` | weapon-only view and separate placeholder-hand studies |
| `shotgun/previews/silhouettes`, `comparisons` | side outlines at 1200-120 px, P1 v P2 |
| `shotgun/metadata/` | asset record, stats, validation, intersections, framing |
| `shotgun/scripts/` | build and validation source |
| `concepts/` | A, B, C: owner screenshots and notes (original renders lost) |
| `documentation/`, `build-instructions/` | brief, specification, VR notes, rebuild steps |

Verify a copy: `python3 build-instructions/verify.py MILESTONE_A2_1_STOPER_FINALIZATION.zip`
Suggested repository home for `shotgun/`: `asset-library/weapons/shotguns/s12-stoper/`.
