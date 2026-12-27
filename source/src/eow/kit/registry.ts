/** The reusable kit: every entry is exported as its own GLB with metadata. */
import { Builder } from './geo';
import * as P from './props';
import * as A from './buildings';
import * as I from './industrial';

export interface KitAsset { id: string; name: string; category: 'architecture' | 'street' | 'rail' | 'fencing' | 'vegetation' | 'industrial'; note: string; collision: string; build: (b: Builder) => void }
const k = (id: string, name: string, category: KitAsset['category'], note: string, collision: string, build: (b: Builder) => void): KitAsset => ({ id, name, category, note, collision, build });

export const KIT: KitAsset[] = [
  k('storefront-brick', 'Historic storefront, brick', 'architecture', 'Parametric width, floors, parapet, awning, accent.', 'One box for the block. Recessed door is decorative.', (b) => A.storefront(b, { seed: 4, width: 10, parapet: 'step' })),
  k('storefront-stone', 'Historic storefront, sandstone', 'architecture', 'Arched upper windows.', 'One box.', (b) => A.storefront(b, { seed: 12, width: 9, style: 'stone', parapet: 'arch' })),
  k('house-gable', 'House, gable with porch', 'architecture', 'Siding tinted by vertex colour.', 'House box plus 0.32 m porch step (walkable).', (b) => A.house(b, { seed: 5, kind: 'gable', porch: true, color: '#9fb3b0' })),
  k('house-hip', 'House, hip roof', 'architecture', 'Detached single storey.', 'House box plus porch.', (b) => A.house(b, { seed: 8, kind: 'hip', color: '#d9c074', porch: true })),
  k('house-mobile', 'Manufactured home', 'architecture', 'US-160 approach lots.', 'One box.', (b) => A.house(b, { seed: 2, kind: 'mobile', color: '#c7c3bb' })),
  k('shed', 'Corrugated shed', 'architecture', 'Back lots.', 'One box.', (b) => A.shed(b, 3)),
  k('courthouse', 'County courthouse (landmark)', 'architecture', 'Sandstone, corner clock tower.', 'Plinth, body, tower, 5 steps.', A.courthouse),
  k('church', 'Brick church (landmark)', 'architecture', 'Kansas Ave at W 2nd.', 'Nave, porch, buttresses.', A.church),
  k('warehouse', 'Brick warehouse', 'architecture', '101 W 2nd St character.', 'One box.', (b) => A.warehouse(b)),
  k('clinic', 'Civic block with sign parapet', 'architecture', '210 Main St character.', 'One box.', A.clinic),
  k('utility-pole', 'Utility pole with transformer', 'street', 'Cables are a separate helper (cable).', '0.4 m square post.', (b) => P.utilityPole(b)),
  k('streetlight', 'Cobra-head streetlight', 'street', 'Emissive lens.', 'Post only.', P.streetlight),
  k('lamp-post', 'Downtown lamp post', 'street', 'Emissive lantern.', 'None required.', P.lampPost),
  k('traffic-signal', 'Mast-arm traffic signal', 'street', 'Arm reaches +X.', 'Post only.', (b) => P.trafficSignal(b)),
  k('road-sign', 'Red roadside sign', 'street', '300 Main St reference.', 'Post only.', P.roadSign),
  k('billboard', 'Highway billboard', 'street', '', 'Two posts.', P.billboard),
  k('pickup', 'Parked pickup', 'street', 'Low-detail set dressing.', 'One box; good cover.', (b) => P.pickup(b)),
  k('radio-tower', 'Lattice radio tower', 'street', 'Skyline marker on E 5th.', 'Base box.', (b) => P.radioTower(b)),
  k('rr-crossing', 'Railroad crossing with cantilever', 'rail', 'Arm up or down (armDown).', 'Base and mast.', (b) => P.rrCrossing(b, true)),
  k('rail-track', 'Rail track, 12 m', 'rail', 'Ties, rail, ballast. Snap end to end.', 'None; walkable.', (b) => P.railTrack(b)),
  k('hopper-car', 'Coal hopper car', 'rail', 'Loaded.', 'Base and body boxes.', (b) => P.hopperCar(b)),
  k('chainlink-4m', 'Chain-link panel, 4 m', 'fencing', 'Alpha-tested mesh, barbed outrigger.', 'Thin box 2.4 m high.', (b) => P.chainlinkPanel(b)),
  k('industrial-gate', 'Industrial swing gate', 'fencing', '0–1 open amount.', 'Posts and leaves.', (b) => P.industrialGate(b, 9, 0.4)),
  k('wood-fence', 'Plank fence, 5 m', 'fencing', 'W 2nd St yards.', 'Thin box.', (b) => P.woodFence(b)),
  k('guardrail', 'Guardrail, 8 m', 'fencing', 'Underpass.', 'Thin box.', (b) => P.guardrail(b)),
  k('cottonwood', 'Cottonwood', 'vegetation', 'Seeded.', 'Trunk box.', (b) => P.cottonwood(b, 9)),
  k('spruce', 'Blue spruce', 'vegetation', '', 'Trunk box.', (b) => P.spruce(b)),
  k('juniper', 'Juniper', 'vegetation', 'Foothill cover.', 'None.', (b) => P.juniper(b, 4)),
  k('scrub', 'Dry scrub', 'vegetation', 'Instance freely.', 'None.', (b) => P.scrub(b, 3)),
  k('grass-tuft', 'Grass tuft', 'vegetation', '12 triangles.', 'None.', (b) => P.grassTuft(b, 4)),
  k('boulder', 'Sandstone boulder', 'vegetation', 'Seeded.', 'Box if scale > 0.8.', (b) => P.boulder(b, 5, 1.6)),
  k('stair-tower', 'Switchback stair tower', 'industrial', '4 m per flight.', 'Thin tread boxes, landings, side guards.', (b) => I.stairTower(b, 0, 0, 0, 4)),
  k('catwalk', 'Catwalk, 10 m', 'industrial', 'Grated deck with rails.', 'Deck plus rail boxes.', (b) => I.catwalk(b, [0, 3, -5], [0, 3, 5])),
  k('conveyor', 'Inclined conveyor gallery', 'industrial', 'Any two points.', 'Decorative; add ramps if walkable.', (b) => I.conveyor(b, [-20, 2, 0], [20, 26, 0], 3.6, 12)),
  k('smokestack', 'Banded smokestack', 'industrial', 'Radius, height, platforms.', 'One box.', (b) => I.smokestack(b, 0, 0, { r0: 5, r1: 3, h: 70, bands: true })),
  k('cyclone', 'Cyclone separator', 'industrial', '', 'Via support frame.', (b) => { I.frame(b, 0, 0, 7, 7, 14, 7); I.cyclone(b, 0, 12, 0, 3.8); }),
  k('pipe-rack', 'Pipe rack, 27 m', 'industrial', '2–5 lines.', 'Columns.', (b) => I.pipeRack(b, [0, 0, -13], [0, 0, 14], 5)),
  k('loading-hopper', 'Loading hopper', 'industrial', 'Drive-under.', 'Columns.', I.loadingHopper),
  k('generator-set', 'Generator set with flywheel', 'industrial', 'Cyan gauge.', 'Base and body.', I.generatorSet),
  k('transformer', 'Yard transformer', 'industrial', '', 'Pad and body.', I.transformer),
  k('boiler-drum', 'Boiler drum', 'industrial', 'Any length/radius.', 'Saddles and drum.', (b) => I.boilerDrum(b, 0, 1, 0, 14, 2.2)),
  k('sheave-wheel', 'Headframe sheave wheel', 'industrial', 'Also the Station No. 7 emblem.', 'None.', (b) => I.sheave(b, 0, 4, 0, 4)),
  k('propane-tank', 'Horizontal tank', 'industrial', 'CO-10 drop-in reference.', 'One box.', (b) => P.propaneTank(b)),
];

export function buildKitAsset(a: KitAsset) {
  const b = new Builder();
  a.build(b);
  return b;
}
