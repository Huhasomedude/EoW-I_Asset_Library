# S12 Stoper P2: design assessment (Comrade Art)

## Read this first: P2 is a rebuild, not an edit of the P1 project
The A2.1 workspace started empty. The P1 `.blend`, GLB, textures, scripts and concept renders were not in it, and none had reached the asset repository. P2 is a **new build script** that follows the P1 design as shown in the owner's four A2 review screenshots. Dimensions, topology and textures are new. If you hold any P1 binary, do not treat P2 as its direct descendant.

## What improved
- **Silhouette.** P1 is one solid bar in side view. P2 has three lines (barrel, bolt, tube) with about 17-19 mm of daylight, still visible at 120 px wide (`shotgun/previews/comparisons/silhouette_p1_vs_p2.png`).
- **Structure.** Bolts now run from the front nuts to rear nuts on the receiver.
- **Grip.** A curved loft with palm swell, bordered chequering, tang and cap; no longer an extrusion.
- **Materials.** Walnut figure and pores are computed from 3D position, so grain follows each part. Edge wear, cavity grime, hand contact zones and pump polish are placed from geometry, not scattered evenly.
- **Carrier.** Three shells moved to the right; the plate has the left side to itself.

## My verdict
**Ready for your review as a first-person weapon candidate. Not final.** The design now carries its own identity and I would keep it.

## Weaknesses I still see
1. **Edge wear** is still somewhat regular and dotted on the receiver corners and rear sight up close. It wants hand-painted variation.
2. **Receiver** is better broken up but is still the least interesting mass, a dark block in small silhouettes.
3. **Shell bases** show under the receiver from the left as three brass stubs. From that side they can read as loose parts.
4. **Bolt heads, front head** and the faceted nuts are crisp but simple at very close range.
5. **Babylon lighting** shows the metals flatter and darker than the Cycles renders. The engine's lighting is what players will see.
6. **First person:** the cheek piece occupies the lower right, and the muzzle sits close to screen centre. Placeholder hands are capsules and prove reach only, not grip quality.
7. **Pump reads weakly in first person.** It travels almost along the view axis. Comrade Game should add a small whole-weapon dip and roll with it; I did not exaggerate the 85 mm stroke.
8. **No third-person LOD**, collision mesh, reload animation, or shell-ejection animation.

## Procedural shortcut to know about
The pump is a closed sleeve that the tube passes through, and its action bars slide into a solid receiver. These overlaps are intentional and invisible from outside; there is no internal mechanism, by design.

## First-person "grip anchor" question
I cannot recompute the P1 figure without the P1 model. For P2 the projected screen positions of grip, support hand and muzzle are measured in `shotgun/metadata/first_person.json` (0,0 = top left). The grip sits low and right (x 0.77, y 0.87), partly leaving the frame, which is normal for a shoulder gun held close. It should be re-judged with real hands.

## Defect found and fixed during inspection
Pump playback showed a black band on the magazine tube at full stroke: ambient occlusion had been baked with the pump parked over it. The 63 contract checks did not detect this; looking at the frames did. Static surfaces are now baked without the pump, trigger or spare shells as occluders.
