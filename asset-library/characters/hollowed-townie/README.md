# Hollowed Townie: prototype P1

**Not approved. Not integrated.** See `BRIEF.md`; measured numbers are in `stats.json`.

Pipeline: signed-distance sculpt (`tools/blender/sdf.py`) → vertex paint → decimate → high-to-low bake → rig → 7 clips (`scripts/townie_clips.py`).

## Integration note (important)

Babylon culls skinned meshes by their bind-pose bounds. In our first test **the head disappeared during Death**. Set `mesh.alwaysSelectAsActiveMesh = true` on skinned meshes, or refresh bounds each frame. The same stale bounds will affect picking and hit detection.

## Known weaknesses

- Hair is ribbon strands and looks spiky close up.
- Upper lids read as separate rings; nostrils and ear interiors are soft; face planes are smoother than the brief wants.
- Decimated topology, not edge loops: fine at this posture, not suitable for facial animation beyond the jaw.
- Weights are computed, not painted. Shoulders and hips need a dedicated deformation pass. Fingers and toes have no bones.
- Cloth detail is shallow; pockets and seams are painted, not modelled.
- Clips are pose-keyed with automatic grounding: no foot locking, so the shamble will slide unless speed is matched. Contact and weight need an animator's eye on video, which I have only checked as stills.
- One variant only, no LODs, 14 separate meshes (merge before crowds).
