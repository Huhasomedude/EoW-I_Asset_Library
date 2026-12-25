# Hollowed Townie: revision P2 (A0.1)

**Awaiting review. Not approved, not integrated.** See `BRIEF.md`, `stats.json`, `asset.json`.

Pipeline: signed-distance sculpt → vertex paint → decimate → high-to-low bake → rig (25 bones) → 8 clips (IK legs).

- `previews/` Babylon.js renders of the export; `previews/blender_*` Cycles renders; `animations/` recorded playback.
- `Townie_Pursue` is new and experimental. The other seven are revisions.

## Integration notes
- Babylon culls skinned meshes by their bind-pose bounds: set `alwaysSelectAsActiveMesh`, or the head can vanish. Check hit detection too.
- Scale locomotion playback by actual speed / authored speed (Shamble 1.0 m/s, Pursue 2.7 m/s).

## Known weaknesses
- Face texture is noisy; lips, nostrils and teeth are soft; no lashes; no facial shapes beyond jaw, lids and eyes.
- Hair is flat ribbon strands. Jacket edges are lumpy. Weights are computed, not painted. Fingers have no bones.
- Decimated topology, no edge loops, no LOD; many separate meshes (merge by material before crowds).
- Animation is procedural keyframing, not an animator's pass or motion capture.
