# A0.1 art assessment — Comrade Art

## The six screenshots (inspected individually)
| File | Shows | Satisfied with | Problems found |
|---|---|---|---|
| 103548 | Review-board cards: pistol hero, Townie hero | Both read at thumbnail size; pistol silhouette is distinct | Townie's red placket reads as an open wound; he looks thin-legged |
| 104531 | Townie turnaround, two face close-ups, hand | Stoop and uneven shoulders; hands are the best anatomy | Eyelids are rings; mouth is a round hole; hair is spikes; trousers are leggings |
| 104543 | Twelve animation pose stills | Attack and death silhouettes read | Stills hide the motion. `bird` is really **`bind`** (the rest pose, not an animation) |
| 104614 | Pistol: six orthographic/3-quarter views | Barrel waist, shroud, recoil tube, brass plate | Grip is a flat slab; lettering is a system font; no maker's identity |
| 104624 | Babylon renders and Comrade Game's earlier prototype | The export matches Blender; clear advance on the prototype | First-person shot is almost entirely off-screen |
| 104634 | Viewer in first-person mode | — | Grip cut off; the viewer ignored the game's yaw and roll |

`bird` is `bind` shown small. The bind pose is now left out of animation sets and labelled "rest pose".

## Faults I found that the screenshots could not show
1. **The pistol's origin was wrong.** It sat about 45 mm ahead of the game's convention, pushing the grip toward the eye
   and below the frame. In A0 I blamed the extra length; that diagnosis was mistaken.
2. **The A0 shamble skated.** Measured: planted feet slid at 0.92 m/s on average at a 1.0 m/s walk.
3. **The clips ignored the game's speeds** (1.0, 1.7, 2.7 m/s), with nothing for pursuit.
4. **Trigger reach was about 82 mm**, long for a real hand. Now about 73 mm.
5. **A0's single-material, 40k-triangle claim** no longer holds and is restated in the manifest rather than hidden.

## What changed, and why
**Huerfano.** Kept: barrel, shroud, recoil tube, collar, plate, proportions. Changed: a lofted grip with palm swell,
beavertail and relieved front strap; inlet walnut scales with diamond checkering; ridged backstrap; rounded guard;
cut barrel thread; the Walsen identity; separate untextured stamps so lettering stays sharp; corrected origin and trigger.

**Townie.** Kept: the man, his clothes, stoop, asymmetry, tag 117. Changed: geometric eyelids that blink; eyes that move;
a narrower, off-centre slack mouth with a tongue; matted hair that follows the skull; trapezius and collar to seat the neck;
chambray shirt in place of red plaid; work-cut trousers; smoothed armpit weights and a clavicle that shares big arm raises.

**Motion.** Feet are solved, not keyed, so they plant. Detect is head-first: eyes (0.02 s), lids, head (0.07 s), neck
(0.19 s), chest (0.29 s), hips and a half step (0.36 s), hands last (0.46 s). I consider this the best thing in A0.1.

## Where I am still not satisfied
**Real problems (should be fixed before approval)**
- Face: skin is mottled noise more than skin; lips and nostrils are soft; teeth barely read; no lashes.
- Hair still reads as fine lines on a scalp at close range. Proper alpha-textured hair cards are the next technique to try.
- Jacket: collar and front edges are lumpy because they are sculpted from distance fields, not patterned cloth.
- The head can look long-necked when thrown back at the end of Detect.
- No hands or arms in first person. A pistol floating alone will never look convincing, however good the pistol is.

**Opportunities (experiments, not defects)**
- A short slide-lock and reload set, with the tally disc visible during the reload.
- A second Townie variation by swapping jacket, hair and tally number on the same rig.
- Hand-modelled topology for the face if blend shapes become necessary.

## Recommendation
The Huerfano is ready for your **design** approval and an integration trial; texture finish can follow. The Townie is ready
for a **motion** review and a placeholder integration, not final art approval. Next I would make first-person arms.
