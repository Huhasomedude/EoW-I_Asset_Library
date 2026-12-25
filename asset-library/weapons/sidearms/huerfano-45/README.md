# Huerfano .45: revision P2 (A0.1)

**Awaiting review. Not approved, not integrated.** See `BRIEF.md`, `stats.json`, `asset.json`.

- Nodes: `body, slide, barrel, magazine, trigger, hammer`; stamp meshes `marks_body`, `marks_slide` ride on their parts.
- One 2048 PBR set plus two flat stamp materials, so lettering stays sharp.
- `previews/` Babylon.js renders of the export; `previews/blender_*` Cycles renders; `previews/firstperson/` framing study.
- Maker: Walsen Arms Co. (`../../../walsen-arms/`).

## Known weaknesses
- No hands, so first-person fit and ergonomics are untested with a real grip pose.
- Grip and guard are generated lofts and extrusions, not hand-sculpted; surfacing has little hand-painted wear.
- Internal fit (recoil rod, barrel cam, hammer clearance at full travel) is not modelled. No LOD.
- Textures are PNG; compress to KTX2 before shipping.
- The muzzle is at z = +0.181 m from the root; Comrade Game's wall pull-back assumes 0.13 m.
