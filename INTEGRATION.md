# Integration notes for Comrade Game

## Coordinates
Metres. Engine space: +X east, +Y up, +Z north. Origin: the courthouse corner, Main St & 5th.
GLBs are right-handed glTF; keep the loader's `__root__` node and they arrive in engine space.
Vertex colour (`COLOR_0`) carries the tint, so keep it enabled on materials. Files require `KHR_mesh_quantization`.

## Three things that need a decision first
1. **Draw distance.** `rendering/quality.ts` tops out at 400 m and the current level fog ends at 420 m. The station is about 825 m from the courthouse and 1,700 m from the drop-in, so it would be invisible.
   Either raise `drawDistance` / `farPlane` to about 2,500 with fog to match (peaks need about 6,000), or render `skyline_proxy.glb` and the peaks in a separate background pass.
2. **Terrain collision.** `LevelPiece` has no heightfield kind. `collision/terrain_heightfield.r32` (4 m grid) needs a heightfield or mesh collider. Without it Lizard Hill cannot be walked.
3. **Streaming.** The whole world is roughly 900k triangles. Load by zone; drop `mine` until the elevator is used.

## Collision
`collision/<zone>.json` is an array of `box` pieces (`position` = centre of base, yaw clockwise from above, same as `rotateYaw`).
Stairs are thin individual treads (rise ≤ 0.30 m), not `stairs` pieces, because engine stairs are solid to their base and these floors stack.
Stair side guards are invisible 8 cm boxes. About 3,000 solids in total; a spatial grid is advisable.

## Secret elevator (art anticipates it; behaviour is yours)
Markers are in `metadata/gameplay_markers.json`.
1. Clue: No. 7 is the only stack with no smoke.
2. Clue: a cyan conduit runs from a red damper wheel (far side of the crown) to one "inspection panel" with a single cyan bolt.
3. Using the wheel: raise `secret_hatch.glb` 3 m and remove its collision.
4. Cage inside the drum. The shaft runs from +140 m to −120 m inside the stack; lamp rings give speed cues and turn from amber to cyan near the bottom.
5. `mine.glb` is the arrival cavern. The cyan drift at the east end is the hook for the next level.

## Climb order
Stair tower at the east end of the turbine hall (24 m) → roof west → tower to bunkers (48 m) → roof east → tower to boiler roof (72 m) → catwalk east → spiral (3 turns) → crown gallery (140 m). Gallery and roofs are good encounter spaces.

## Modular use
Modules are centred at base, front facing −Z. The parametric builders (`storefront`, `house`, `stairFlight`, `catwalk`, `conveyor`, `smokestack`) are more useful than the fixed GLB samples when a new size is needed.
Smoke is not in the GLBs: add emitters at `smokeEmitters`.
