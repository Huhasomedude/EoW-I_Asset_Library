# Huerfano .45: prototype P1

**Not approved. Not integrated.** See `BRIEF.md`; measured numbers are in `stats.json`.

- Six meshes (`body, slide, barrel, magazine, trigger, hammer`), 7 sockets, one 2048 PBR set, no skeleton or clips.
- `previews/` are Blender Cycles renders; `previews/babylon/` are the exported GLB in Babylon.js.

## Known weaknesses

- Frame and grip are extruded profiles: the grip is flat-sided and needs a sculpted cross-section to feel good in a hand.
- No hands, so first-person fit is untested.
- Far less wear variation than a hand-painted asset; the Babylon look is darker and flatter than Cycles and depends on the game's environment lighting.
- Internal fit (recoil rod, barrel cam, hammer clearance at full slide travel) is not modelled.
- No LOD. The GLB is large for one pistol (PNG textures); compress to KTX2 later.
