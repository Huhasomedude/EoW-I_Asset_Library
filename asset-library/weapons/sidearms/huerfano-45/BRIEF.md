# Design brief: Huerfano .45

**Role:** provisional starting sidearm; first-person viewmodel and title-screen showcase.
**Fiction (proposed):** made by Walsen Arms Co. for mine security, built from compressed-air tool practice: serviceable with a hex key.

## Why not evolve the existing models

- The in-game procedural model is lofts and boxes: serrations, port and grooves are dark strips laid on the surface, and nothing is mechanically connected.
- Comrade Game's Stage B prototype is a clean start but, in its own renders: a featureless slab slide, a front sight floating above the barrel, a disc floating inside the trigger guard, three flat greys, and no airgun language. Its README says much the same.

We kept only what integration needs: origin, bore height, axis, a separate slide and magazine, seven rounds.

## Concept

A rotating-barrel, short-recoil .45 ACP:

- **Breech block** (short, heavy) reciprocates at the rear; it carries the ejection port and rear sight ears.
- **Knurled locking collar**, then a visibly **exposed barrel**: the silhouette's waist.
- **Fixed octagonal vented shroud** with top rib, carried by the frame, so sights and muzzle do not wobble.
- **Recoil-spring tube** below, with knurled cap and two clamp straps: reads as an air reservoir, works as a firearm part.
- **Exposed trigger bar**, ring hammer, raked grip with screwed, grooved panels, oxide-red controls, brass plate and crown.

## Mechanical honesty

This is a game prop with plausible logic, not an engineered firearm. Not solved: barrel cam, how the recoil rod connects from the tube to the breech block, feed ramp, and magazine fit for true .45 ACP dimensions.

## Gameplay requests to Comrade Game

- Slide travel: a real .45 cartridge needs about 34 mm; the current `CYCLE_DEPTH` is 18 mm. Collision with the hammer at full travel is untested.
- The hammer is separate and can rotate on fire.
- The weapon is about 266 mm long, 50 mm longer than the current viewmodel; check `REST` pose and near-wall pullback.

## Acceptance

Reads as ours in black silhouette; holds up at 20 cm in first person; each large part has a job; loads in Babylon 9.40.0 with sockets correct.
