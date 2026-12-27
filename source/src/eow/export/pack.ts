/**
 * Single definition of the delivery. The Node build script writes these entries to disk and the
 * review site zips the same entries, and the manifest is generated FROM the entry list, so it
 * can never advertise a file that is not there.
 */
import { buildWorld } from '../world';
import { KIT, buildKitAsset } from '../kit/registry';
import { MATERIALS, TEXTURE_NAMES, texturePNG } from '../kit/textures';
import type { Solid } from '../kit/geo';
import { exportGLB } from './gltf';
import { CLIMB_DOWN, CLIMB_UP, height, HILL, PLANT, RAIL, ROADS, ROUTE } from '../world/layout';
import { ELEVATOR, MINE_FLOOR, plantWorld, STACKS, WIDOW } from '../world/plant';
import { PLACES, SHOTS } from '../world/shots';
import { LOADING_SCREENS } from '../ui/loadingData';
import { emblemSVG } from '../ui/emblemSvg';

export const BASE = 'asset-library/environments/earth/walsenburg';
export type Files = Record<string, Uint8Array>;

const enc = new TextEncoder();
const text = (s: string) => enc.encode(s);
const json = (v: unknown) => text(JSON.stringify(v, null, 1));
const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Ethics I Engine `LevelPiece` objects, ready to spread into LevelDefinition.pieces. */
const pieces = (solids: Solid[], prefix: string) =>
  solids.map((s, i) => ({ kind: s.kind, name: `${prefix} ${s.name} ${i}`, material: 'concrete', position: { x: r3(s.x), y: r3(s.y), z: r3(s.z) }, size: { x: r3(s.sx), y: r3(s.sy), z: r3(s.sz) }, yaw: r3(s.yaw) }));

export function assetFiles(): Files {
  const out: Files = {};
  const world = buildWorld();
  const zones = [
    ...world.parts,
    { name: 'secret_hatch', builder: world.hatch },
    { name: 'mine', builder: world.mine },
    { name: 'skyline_proxy', builder: world.skyline },
    { name: 'vista_spanish_peaks', builder: world.vista },
  ];
  const zoneMeta = [];
  for (const z of zones) {
    out[`exports/zones/${z.name}.glb`] = exportGLB([z]);
    const b = z.builder.bounds();
    zoneMeta.push({ id: z.name, file: `exports/zones/${z.name}.glb`, triangles: z.builder.triangles(), materials: [...z.builder.buckets.keys()], boundsMin: b.min.map(r3), boundsMax: b.max.map(r3), collisionSolids: z.builder.solids.length });
    if (z.builder.solids.length) out[`collision/${z.name}.json`] = text(JSON.stringify(pieces(z.builder.solids, z.name)));
  }
  const kit = KIT.map((a) => {
    const b = buildKitAsset(a), bb = b.bounds();
    out[`exports/kit/${a.id}.glb`] = exportGLB([{ name: a.id, builder: b }]);
    return {
      id: a.id, name: a.name, category: a.category, file: `exports/kit/${a.id}.glb`, note: a.note,
      dimensions_m: { x: r3(bb.max[0] - bb.min[0]), y: r3(bb.max[1] - bb.min[1]), z: r3(bb.max[2] - bb.min[2]) },
      triangles: b.triangles(), materials: [...b.buckets.keys()], collisionAdvice: a.collision, collision: pieces(b.solids, a.id), status: 'awaiting-review',
    };
  });
  for (const t of TEXTURE_NAMES) out[`textures/T_Env_${t}.png`] = texturePNG(t);
  out['metadata/kit.json'] = json(kit);
  out['metadata/zones.json'] = json({ units: 'metres', engineSpace: '+X east, +Y up, +Z north (Babylon left-handed)', zones: zoneMeta });
  out['metadata/materials.json'] = json(MATERIALS);

  // terrain heightfield: what the walk test stands on
  const step = 4, x0 = -1100, x1 = 900, z0 = -700, z1 = 560, nx = (x1 - x0) / step + 1, nz = (z1 - z0) / step + 1;
  const hf = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) hf[j * nx + i] = height(x0 + i * step, z0 + j * step);
  out['collision/terrain_heightfield.r32'] = new Uint8Array(hf.buffer);
  out['collision/terrain_heightfield.json'] = json({ file: 'terrain_heightfield.r32', format: 'float32 little-endian, row-major, x fastest', origin: { x: x0, z: z0 }, step_m: step, columns: nx, rows: nz });

  out['metadata/layout.json'] = json({
    source: 'Screenshot 2026-12-26 225726.png (annotated route), 1 map px = 1.6 m, origin at Main St & 5th',
    route: ROUTE.map((p) => p.map(r3)), climbUp: CLIMB_UP, climbDown: CLIMB_DOWN, roads: ROADS.map((r) => ({ name: r.name, width: r.w, points: r.pts.map((p) => p.map(r3)) })), rail: RAIL,
    lizardHill: HILL, plant: PLANT, places: PLACES, cameras: SHOTS,
  });
  out['metadata/gameplay_markers.json'] = json({
    secretElevator: {
      note: 'Art only. Comrade Game owns behaviour.',
      valve_interact: plantWorld(...ELEVATOR.valve).map(r3),
      hatch_node: 'secret_hatch.glb: translate +3 m in Y to open and remove its collision',
      cage_floor: plantWorld(...ELEVATOR.cage).map(r3),
      shaft_bottom: plantWorld(WIDOW.x, MINE_FLOOR, WIDOW.z).map(r3),
      rideSeconds_suggested: 13, drop_m: WIDOW.crown - MINE_FLOOR,
    },
    smokeEmitters: STACKS.map(([x, z, h]) => plantWorld(x, h + 4, z).map(r3)),
    noSmoke: 'No. 7 never smokes. That is the first clue.',
  });
  out['ui/emblem.svg'] = text(emblemSVG());
  out['ui/loading_screens.json'] = json(LOADING_SCREENS.map(({ art, ...rest }) => ({ ...rest, art })));
  return out;
}

/** Adds docs, sources and previews, then writes the manifest from what is really present. */
export function assemble(assets: Files, sources: Record<string, string>, previews: Files): Files {
  const out: Files = {};
  for (const [k, v] of Object.entries(assets)) out[`${BASE}/${k}`] = v;
  for (const [k, v] of Object.entries(previews)) out[`${BASE}/previews/${k}`] = v;
  for (const [k, v] of Object.entries(sources)) {
    const path = k.startsWith('docs/') ? k.slice(5) : `source/${k}`;
    out[`${BASE}/${path}`] = text(v);
  }
  const files = Object.keys(out).sort().map((p) => ({ path: p.slice(BASE.length + 1), bytes: out[p].length }));
  out[`${BASE}/metadata/manifest.json`] = json({ milestone: 'A3.0', author: 'Comrade Art', status: 'awaiting-review', babylon: '9.40.0', fileCount: files.length, note: 'manifest.json is not listed inside itself.', files });
  return out;
}
