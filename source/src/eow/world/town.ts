/** Assembles Walsenburg from the kit along the traced streets. */
import { Builder, rgb, rng, rotY, type RGB, type V3 } from '../kit/geo';
import * as P from '../kit/props';
import * as A from '../kit/buildings';
import { railing } from '../kit/industrial';
import { along, ground, height, HIGHWAY_25, length, mp, nearest, OVERPASS, PLANT, RAIL, ROADS, ROUTE, HILL, CLIMB_UP, CLIMB_DOWN, vnoise, roadDistance, type P2 } from './layout';

export type Zone = 'approach' | 'downtown' | 'residential' | 'lizard_hill';
export const zoneOf = (x: number, z: number): Zone => (x > 170 ? 'approach' : x < -340 && z < -60 ? 'lizard_hill' : Math.hypot(x, z - 30) < 150 ? 'downtown' : 'residential');

export function buildTerrain(): Builder {
  const b = new Builder();
  const x0 = -1500, x1 = 1300, z0 = -950, z1 = 800, step = 7;
  const nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step);
  const H = new Float32Array((nx + 1) * (nz + 1)), C: RGB[] = [];
  const mix = (a: RGB, c: RGB, t: number): RGB => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t];
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = x0 + i * step, z = z0 + j * step, g = ground(x, z);
      H[j * (nx + 1) + i] = g.h;
      const slope = Math.hypot(height(x + 4, z) - g.h, height(x, z + 4) - g.h) / 4;
      let c = mix(rgb('#c8ad7c'), rgb('#a39a62'), vnoise(x / 47, z / 47));
      c = mix(c, rgb('#d8bd93'), Math.max(0, vnoise(x / 23 + 9, z / 23) - 0.45) * 2);
      if (vnoise(x / 120, z / 120 + 7) > 0.62 && Math.hypot(x, z) > 260) c = mix(c, rgb('#7d8a52'), 0.45);
      const strata = 0.5 + 0.5 * Math.sin(g.h * 0.75 + vnoise(x / 30, z / 30) * 4);
      if (slope > 0.22) c = mix(c, mix(rgb('#b4724c'), rgb('#d3a477'), strata), Math.min(1, (slope - 0.22) * 3.4));
      if (g.path > 0) c = mix(c, rgb('#b79a78'), g.path);
      if (Math.hypot(x - PLANT.x, z - PLANT.z) < PLANT.pad) c = mix(rgb('#8f877b'), rgb('#6f675f'), vnoise(x / 14, z / 14));
      C.push(c);
    }
  const V = (i: number, j: number): V3 => [x0 + i * step, H[j * (nx + 1) + i] - 0.02, z0 + j * step];
  const K = (i: number, j: number) => C[j * (nx + 1) + i];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      b.tri(V(i, j), V(i, j + 1), V(i + 1, j + 1), 'ground', [K(i, j), K(i, j + 1), K(i + 1, j + 1)]);
      b.tri(V(i, j), V(i + 1, j + 1), V(i + 1, j), 'ground', [K(i, j), K(i + 1, j + 1), K(i + 1, j)]);
    }
  return b;
}

/** Ribbon that follows terrain. `off` is lateral offset (+ = right of travel). */
function ribbon(b: Builder, pts: P2[], off: number, w: number, y: number, mat: string, color: string, dash = 0, step = 5) {
  const L = length(pts), c = rgb(color);
  for (let s = 0; s < L; s += step) {
    if (dash && Math.floor(s / dash) % 2) continue;
    const e = Math.min(L, s + step);
    const A0 = along(pts, s), A1 = along(pts, e);
    const pt = (a: typeof A0, k: number): V3 => {
      const x = a.x + a.dz * k, z = a.z - a.dx * k;
      return [x, height(x, z) + y, z];
    };
    b.quad(pt(A0, off - w / 2), pt(A1, off - w / 2), pt(A1, off + w / 2), pt(A0, off + w / 2), mat, c);
  }
}

export function buildTown(): Record<Zone, Builder> {
  const zones: Record<Zone, Builder> = { approach: new Builder(), downtown: new Builder(), residential: new Builder(), lizard_hill: new Builder() };
  const at = (x: number, z: number) => zones[zoneOf(x, z)];
  const r = rng(1117);
  const taken: { x: number; z: number; r: number }[] = [];
  const free = (x: number, z: number, rad: number) => taken.every((t) => Math.hypot(t.x - x, t.z - z) > t.r + rad);
  const claim = (x: number, z: number, rad: number) => taken.push({ x, z, r: rad });
  const put = (x: number, z: number, yaw: number, rad: number, fn: (b: Builder) => void) => {
    const b = at(x, z);
    b.at(x, height(x, z), z, yaw, () => fn(b));
    if (rad) claim(x, z, rad);
  };

  /* ---- roads, shoulders, markings, sidewalks ---- */
  ROADS.forEach((rd, ri) => {
    const mid = along(rd.pts, length(rd.pts) / 2), b = at(mid.x, mid.z);
    const lift = 0.05 + ri * 0.0022;
    ribbon(b, rd.pts, 0, rd.w, lift, 'asphalt', rd.kind === 'highway' ? '#c9c4bc' : '#d6cfc4');
    ribbon(b, rd.pts, 0, rd.w + 6, 0.025 + ri * 0.0005, 'gravel', '#d9c29e');
    if (rd.kind === 'highway' || rd.name.includes('5th') || rd.name === 'Main St') {
      ribbon(b, rd.pts, -0.14, 0.12, 0.11, 'paint', '#d9a520', 0, 4);
      ribbon(b, rd.pts, 0.14, 0.12, 0.11, 'paint', '#d9a520', 0, 4);
      for (const s of [-1, 1]) ribbon(b, rd.pts, s * (rd.w / 2 - 0.7), 0.13, 0.11, 'paint', '#e6e2d8', 0, 4);
    } else if (rd.lots === 'res') ribbon(b, rd.pts, 0, 0.1, 0.11, 'paint', '#c9a63a', 3.5, 3.5);
  });
  // sidewalks and curbs downtown, broken at cross streets
  for (const rd of ROADS.filter((q) => q.lots === 'down')) {
    const L = length(rd.pts);
    for (let s = 2; s < L; s += 4) {
      const a = along(rd.pts, s);
      if (Math.hypot(a.x, a.z) > 165) continue;
      for (const side of [-1, 1]) {
        const k = side * (rd.w / 2 + 1.4), x = a.x + a.dz * k, z = a.z - a.dx * k;
        if (ROADS.some((o) => o !== rd && nearest(o.pts, x, z).d < o.w / 2 + 1.4) || nearest(RAIL, x, z).d < 3.5) continue;
        const b = at(x, z), yaw = (Math.atan2(a.dx, a.dz) * 180) / Math.PI;
        b.box(x, 0, z, 2.6, 0.2, 4.05, 'concrete', { color: '#dcd4c6', yaw, solid: 'sidewalk', skip: 'b' });
      }
    }
  }
  // crosswalks around the courthouse corner
  {
    const b = zones.downtown;
    for (const [road, sgn] of [['E 5th St', 1], ['W 5th St', -1], ['Main St', 1], ['Main St', -1]] as const) {
      const rd = ROADS.find((q) => q.name === road)!;
      const s0 = nearest(rd.pts, 0, 0).s;
      const s = road === 'E 5th St' ? length(rd.pts) - 11 : road === 'W 5th St' ? 11 : s0 + sgn * 11;
      const a = along(rd.pts, s), yaw = (Math.atan2(a.dx, a.dz) * 180) / Math.PI;
      for (let k = -rd.w / 2 + 1; k < rd.w / 2 - 0.5; k += 1.3)
        b.box(a.x + a.dz * k, 0.08, a.z - a.dx * k, 0.6, 0.05, 3, 'paint', { color: '#ece8de', yaw, skip: 'b' });
    }
  }

  /* ---- rail, crossings ---- */
  {
    const L = length(RAIL);
    for (let s = 0; s < L - 1; s += 12) {
      const a = along(RAIL, s), e = along(RAIL, Math.min(L, s + 12));
      const len = Math.hypot(e.x - a.x, e.z - a.z);
      put(a.x, a.z, (Math.atan2(e.x - a.x, e.z - a.z) * 180) / Math.PI, 0, (b) => P.railTrack(b, len));
    }
    for (const name of ['Main St', 'Hendren Ave', 'S Pioneer Ave']) {
      const rd = ROADS.find((q) => q.name === name)!;
      let best = { d: Infinity, s: 0 };
      for (let s = 0; s < length(rd.pts); s += 1) {
        const a = along(rd.pts, s), d = nearest(RAIL, a.x, a.z).d;
        if (d < best.d) best = { d, s };
      }
      if (best.d > 4) continue;
      for (const side of [-1, 1]) {
        const a = along(rd.pts, best.s + side * 7), k = -side * (rd.w / 2 + 1.2);
        const x = a.x + a.dz * k, z = a.z - a.dx * k;
        const yaw = (Math.atan2(a.dx, a.dz) * 180) / Math.PI + (side < 0 ? 0 : 180);
        put(x, z, yaw, 2, (b) => P.rrCrossing(b, name === 'Main St'));
      }
    }
    // hopper cut standing on a siding east of downtown
    const sid = RAIL.map(([x, z]) => [x - 3.4, z + 5] as P2);
    const s0 = nearest(sid, ...mp(862, 303)).s;
    put(...((): [number, number] => { const a = along(sid, s0 + 60); return [a.x, a.z]; })(), 0, 0, () => {});
    for (let s = s0; s < s0 + 130; s += 14.2) {
      const a = along(sid, s), yaw = (Math.atan2(a.dx, a.dz) * 180) / Math.PI;
      put(a.x, a.z, yaw, 7.5, (b) => { P.railTrack(b, 0); b.at(0, 0.35, 0, 0, () => P.hopperCar(b)); });
      put(a.x, a.z, yaw, 0, (b) => b.at(0, 0, -7.1, 0, () => P.railTrack(b, 14.2)));
    }
  }

  /* ---- I-25 overpass ---- */
  {
    const b = zones.approach, L = length(HIGHWAY_25);
    for (let s = 0; s < L; s += 12) {
      const a = along(HIGHWAY_25, s + 6), yaw = (Math.atan2(a.dx, a.dz) * 180) / Math.PI;
      const dOver = Math.hypot(a.x - OVERPASS[0], a.z - OVERPASS[1]);
      const nearRoute = nearest(ROUTE, a.x, a.z).d < 14 || nearest(RAIL, a.x, a.z).d < 14 || dOver < 46;
      const y = 7.2 * Math.max(0, Math.min(1, (230 - dOver) / 130));
      b.at(a.x, 0, a.z, yaw, () => {
        b.box(0, y, 0, 15, 0.9, 12.1, 'concrete', { color: '#cfc6b4' });
        b.box(0, y + 0.9, 0, 13.6, 0.08, 12.1, 'asphalt');
        for (const x of [-7.3, 7.3]) b.box(x, y + 0.9, 0, 0.35, 0.8, 12.1, 'concrete');
        if (nearRoute) {
          if (nearest(ROUTE, a.x, a.z).d > 9 && nearest(RAIL, a.x, a.z).d > 6)
            for (const x of [-4.5, 4.5]) b.box(x, 0, 0, 1.3, y, 1.3, 'concrete', { color: '#b9ae9c', solid: 'bridge pier' });
        } else if (y > 0.4) {
          // grassy embankment
          for (const sgn of [-1, 1]) {
            const p: V3[] = [[sgn * 7.5, y, -6.1], [sgn * 7.5, y, 6.1], [sgn * (7.5 + y * 1.6), 0, 6.1], [sgn * (7.5 + y * 1.6), 0, -6.1]];
            if (sgn > 0) b.quad(p[0], p[1], p[2], p[3], 'ground', rgb('#a9925f'));
            else b.quad(p[3], p[2], p[1], p[0], 'ground', rgb('#a9925f'));
          }
          b.box(0, 0, 0, 15, y, 12, 'gravel', { color: '#a9925f', skip: 'tb', solid: 'embankment' });
        }
      });
      claim(a.x, a.z, 16);
    }
    // guardrails under the bridge
    const rd = ROADS[0], s0 = nearest(rd.pts, ...OVERPASS).s;
    for (let s = s0 - 56; s < s0 + 56; s += 8) {
      const a = along(rd.pts, s), yaw = (Math.atan2(a.dx, a.dz) * 180) / Math.PI;
      for (const side of [-1, 1]) { const k = side * (rd.w / 2 + 1.6); put(a.x + a.dz * k, a.z - a.dx * k, yaw + 90, 0, (q) => P.guardrail(q)); }
    }
  }

  /* ---- landmarks ---- */
  const landmark = (x: number, z: number, yaw: number, rad: number, fn: (b: Builder) => void) => put(x, z, yaw, rad, fn);
  landmark(15, 36, -20, 20, A.courthouse);
  landmark(-25, 13, -20, 9, (b) => A.storefront(b, { width: 14, depth: 11, style: 'brick', brick: '#ffd8cc', parapet: 'arch', accent: '#4a2b24', awn: false, seed: 4 }));
  landmark(25, -13, 160, 9, (b) => A.storefront(b, { width: 13, depth: 11, style: 'stucco', brick: '#d5bd95', parapet: 'flat', accent: '#5a4330', seed: 9 }));
  landmark(-18, -24, 160, 9, (b) => A.storefront(b, { width: 12, depth: 12, style: 'stone', parapet: 'step', accent: '#3b2f5a', seed: 12 }));
  landmark(-9, 141, 62, 14, A.church);
  landmark(-10, 84, 74, 12, A.clinic);
  landmark(-38, 66, -106, 2, P.roadSign);
  landmark(258, 64, -18, 7, P.radioTower);
  landmark(246, 58, -20, 8, (b) => A.storefront(b, { width: 14, depth: 9, floors: 1, style: 'stucco', brick: '#c9a983', parapet: 'flat', awn: false, sign: false, seed: 2 }));
  {
    // corner brick warehouse at 101 W 2nd
    const rd = ROADS.find((q) => q.name === 'W 2nd St')!, a = along(rd.pts, 52), k = -(rd.w / 2 + 8);
    landmark(a.x + a.dz * k, a.z - a.dx * k, (Math.atan2(-a.dz, a.dx) * 180) / Math.PI, 13, (b) => A.warehouse(b));
  }
  // drop-in: white tank, gravel stockpiles, billboard and the first stretch of chain link
  const beside = (roadName: string, s: number, k: number, yawOff: number, rad: number, fn: (b: Builder) => void) => {
    const rd = ROADS.find((q) => q.name === roadName)!, a = along(rd.pts, s);
    put(a.x + a.dz * k, a.z - a.dx * k, (Math.atan2(a.dx, a.dz) * 180) / Math.PI + yawOff, rad, fn);
  };
  const dropS = nearest(ROADS[0].pts, ...mp(1075, 190)).s;
  beside(ROADS[0].name, dropS + 50, -20, 90, 6, (b) => P.propaneTank(b, 9, 2.2));
  beside(ROADS[0].name, dropS + 80, 28, 0, 9, (b) => P.gravelPile(b, 9, 4.5));
  beside(ROADS[0].name, dropS + 108, 30, 0, 7, (b) => P.gravelPile(b, 6, 3, 'gravel', '#57504a'));
  beside(ROADS[0].name, dropS + 68, -23, 90, 4, (b) => A.shed(b, 3));
  for (let s = dropS - 20; s < dropS + 120; s += 4) beside(ROADS[0].name, s, -11.5, 90, 0, (b) => P.chainlinkPanel(b, 4, 2.1));
  const westS = length(ROADS[0].pts);
  beside(ROADS[0].name, westS - 40, -13, 118, 3, P.billboard);
  beside(ROADS[0].name, westS - 75, 16, 0, 4, (b) => P.propaneTank(b, 5, 0.9));
  // street furniture at the main corner
  for (const [x, z, yaw] of [[-12, 9, -20], [12, -9, 160]] as const) put(x, z, yaw, 0, (b) => P.trafficSignal(b));
  for (const rd of ROADS.filter((q) => q.lots === 'down')) {
    for (let s = 24; s < length(rd.pts); s += 34) {
      const a = along(rd.pts, s), k = rd.w / 2 + 2, x = a.x + a.dz * k, z = a.z - a.dx * k;
      if (Math.hypot(x, z) < 190 && Math.hypot(x, z) > 18 && roadDistance(x, z) > 1.5 && nearest(RAIL, x, z).d > 6) put(x, z, 0, 0, P.lampPost);
    }
  }

  /* ---- lots: storefronts downtown, houses elsewhere, with real gaps ---- */
  const lotOk = (x: number, z: number, rad: number) =>
    free(x, z, rad) && roadDistance(x, z) > rad * 0.85 && nearest(RAIL, x, z).d > rad + 5 && nearest(ROUTE, x, z).d > rad && ground(x, z).h < 1.5 && Math.hypot(x - PLANT.x, z - PLANT.z) > PLANT.pad + 25;
  for (const rd of ROADS) {
    if (!rd.lots) continue;
    const L = length(rd.pts);
    for (const side of [-1, 1]) {
      let s = 9;
      while (s < L - 6) {
        const a0 = along(rd.pts, s);
        const down = rd.lots === 'down' && Math.hypot(a0.x, a0.z) < 175;
        const width = down ? 7.5 + r() * 5 : 14 + r() * 7;
        const a = along(rd.pts, s + width / 2);
        const depth = down ? 11 : 8;
        const set = rd.w / 2 + (down ? 3 : 5 + r() * 4) + depth / 2;
        const x = a.x + a.dz * side * set, z = a.z - a.dx * side * set;
        const yaw = (Math.atan2(a.dz * side, -a.dx * side) * 180) / Math.PI;
        const rad = down ? width * 0.48 : 6.4;
        const roll = r();
        if (rd.lots === 'edge' && roll < 0.6) { s += width; continue; }
        if (lotOk(x, z, rad)) {
          if (down && roll < 0.78) {
            const seed = Math.floor(r() * 9999);
            const shade = ['#ffffff', '#ffd9c4', '#e9c9a8', '#d9b9a9'][seed % 4];
            const style = seed % 5 === 0 ? 'stone' : seed % 4 === 0 ? 'stucco' : 'brick';
            put(x, z, yaw, rad, (b) => A.storefront(b, { width: width - 0.3, depth, floors: seed % 3 === 0 ? 1 : 2, style, brick: style === 'stucco' ? ['#cbb391', '#b9a79a', '#d9ccb2'][seed % 3] : style === 'brick' ? shade : '#ffffff', seed, accent: ['#2f4a44', '#5a2e26', '#33405c', '#5a4a2a'][seed % 4] }));
          } else if (down) {
            // vacant gravel lot with parked truck
            put(x, z, yaw, rad, (b) => { b.box(0, 0.03, 0, width - 1, 0.04, depth, 'gravel', { color: '#cdb795', skip: 'b' }); if (roll > 0.88) b.at(1, 0, 0, 12, () => P.pickup(b, '#7b8690')); });
          } else if (roll < 0.74) {
            const seed = Math.floor(r() * 99999);
            put(x, z, yaw, rad, (b) => A.house(b, { seed }));
            const [bx, bz] = rotY(0, 8.5, yaw);
            if (r() < 0.4 && lotOk(x + bx, z + bz, 2.5)) put(x + bx, z + bz, yaw, 2.8, (b) => A.shed(b, seed + 1));
            const [fx, fz] = rotY(width / 2 - 0.5, 0, yaw);
            if (r() < 0.45 && roadDistance(x + fx, z + fz) > 4) put(x + fx, z + fz, yaw + 90, 0, (b) => (seed % 3 ? P.chainlinkPanel(b, 10, 1.3, false) : P.woodFence(b, 9)));
            const [vx, vz] = rotY(-6.2, -3.5, yaw);
            if (r() < 0.3 && roadDistance(x + vx, z + vz) > 1.4) put(x + vx, z + vz, yaw, 0, (b) => P.pickup(b, ['#d9d7d0', '#8a2f27', '#34465c', '#4a5248', '#20201f'][seed % 5]));
            const [tx, tz] = rotY(r() > 0.5 ? 7 : -7, 4, yaw);
            if (r() < 0.6 && roadDistance(x + tx, z + tz) > 3 && nearest(RAIL, x + tx, z + tz).d > 6) put(x + tx, z + tz, 0, 0, (b) => (seed % 4 === 0 ? P.spruce(b, 0.8 + r() * 0.4) : P.cottonwood(b, seed, 0.65 + r() * 0.3)));
          }
        }
        s += width;
      }
    }
  }

  /* ---- utility poles and lines ---- */
  for (const rd of ROADS) {
    const L = length(rd.pts);
    let prev: V3[] | null = null;
    for (let s = 6; s < L; s += 38) {
      const a = along(rd.pts, s), k = -(rd.w / 2 + 3.2), x = a.x + a.dz * k, z = a.z - a.dx * k;
      if (roadDistance(x, z) < 1 || nearest(RAIL, x, z).d < 5 || !free(x, z, 0.5) || Math.hypot(x, z) < 22) { prev = null; continue; }
      const yaw = (Math.atan2(a.dx, a.dz) * 180) / Math.PI;
      put(x, z, yaw, 0.6, (b) => P.utilityPole(b));
      const h = height(x, z) + 10.7;
      const tops = [-1.15, 1.15].map((o) => { const [ox, oz] = rotY(o, 0, yaw); return [x + ox, h, z + oz] as V3; });
      if (prev) tops.forEach((t, i) => P.cable(at(x, z), prev![i], t));
      prev = tops;
    }
  }

  /* ---- vegetation: creek cottonwoods, dry scrub, grass, junipers, rocks ---- */
  const veg = rng(77);
  const clear = (x: number, z: number, m: number) =>
    roadDistance(x, z) > m && nearest(RAIL, x, z).d > m + 2.5 && nearest(CLIMB_UP, x, z).d > 5 && nearest(CLIMB_DOWN, x, z).d > 5 && Math.hypot(x - PLANT.x, z - PLANT.z) > PLANT.pad && free(x, z, 0.5);
  const creek = RAIL.slice(0, 11).map(([x, z]) => [x + 2, z + 34] as P2);
  for (let s = 0; s < length(creek); s += 5.5) {
    const a = along(creek, s), x = a.x + (veg() - 0.5) * 18, z = a.z + (veg() - 0.5) * 18;
    if (veg() < 0.72 && clear(x, z, 5)) put(x, z, veg() * 360, 0, (b) => P.cottonwood(b, Math.floor(veg() * 999), 0.7 + veg() * 0.6));
  }
  const scatter = (count: number, gen: () => P2, fn: (x: number, z: number) => void) => { for (let i = 0; i < count; i++) { const [x, z] = gen(); fn(x, z); } };
  const nearRoute = (spread: number) => (): P2 => { const a = along(ROUTE, veg() * length(ROUTE)); return [a.x + (veg() - 0.5) * spread, a.z + (veg() - 0.5) * spread]; };
  scatter(2600, nearRoute(90), (x, z) => { if (clear(x, z, 2.5)) put(x, z, veg() * 360, 0, (b) => P.grassTuft(b, Math.floor(veg() * 999), 0.9 + veg())); });
  scatter(1100, nearRoute(130), (x, z) => { if (clear(x, z, 3.5)) put(x, z, veg() * 360, 0, (b) => P.scrub(b, Math.floor(veg() * 999), 0.6 + veg() * 0.9)); });
  scatter(1500, () => [-1150 + veg() * 2200, -650 + veg() * 1250], (x, z) => {
    if (!clear(x, z, 8)) return;
    const hill = Math.hypot(x - HILL.x, z - HILL.z) < HILL.r + 40, outer = height(x, z) > 2 || hill;
    if (outer && veg() < 0.55) put(x, z, veg() * 360, 0, (b) => P.juniper(b, Math.floor(veg() * 999), 0.9 + veg()));
    else put(x, z, veg() * 360, 0, (b) => P.scrub(b, Math.floor(veg() * 999), 0.9 + veg()));
  });
  scatter(170, () => [HILL.x + (veg() - 0.5) * 250, HILL.z + (veg() - 0.5) * 230], (x, z) => {
    if (clear(x, z, 3) && Math.hypot(x - HILL.x, z - HILL.z) > 18) { const b = zones.lizard_hill, s = 0.6 + veg() * veg() * 3; b.at(x, height(x, z) - 0.2, z, veg() * 360, () => P.boulder(b, Math.floor(veg() * 999), s)); }
  });

  buildLizard(zones.lizard_hill);
  return zones;
}

/** Summit vista, the volcanic-dike "lizard" spine, trail posts and the industrial-road fence. */
function buildLizard(b: Builder) {
  const r = rng(404);
  // dike spine: tail → back → head, along the north-west shoulder where it is seen from town
  const spine: P2[] = [[-437, -256], [-457, -254], [-476, -255], [-494, -250], [-512, -244], [-528, -238], [-540, -230]];
  for (let s = 0; s < length(spine); s += 2.1) {
    const a = along(spine, s), t = s / length(spine), h = 1.2 + Math.sin(t * Math.PI) * 5 * (0.55 + r() * 0.75) + r() * 1.5;
    const yaw = (Math.atan2(a.dx, a.dz) * 180) / Math.PI + (r() - 0.5) * 44;
    const x = a.x + (r() - 0.5) * 2.4, z = a.z + (r() - 0.5) * 2.4;
    b.at(x, height(x, z) - 1.2, z, yaw, () => {
      const w = 0.9 + r() * 1.3, c = rgb(['#a07a60', '#8c6a55', '#b18b6c', '#7d604f'][Math.floor(r() * 4)]);
      const l = 1.3 + r() * 1.4, lean = (r() - 0.5) * 1.6, peak = (r() - 0.5) * l;
      const p: V3[] = [[-w, 0, -l], [w, 0, -l], [w, 0, l], [-w, 0, l], [-w * 0.45 + lean, h * (0.5 + r() * 0.35), -l * 0.6], [w * 0.45 + lean, h * (0.55 + r() * 0.3), -l * 0.55], [w * 0.2 + lean, h, peak], [-w * 0.3 + lean, h * 0.82, l * 0.6]];
      const q = (i: number, j: number, k: number, m: number) => b.quad(p[i], p[j], p[k], p[m], 'rock', c);
      q(4, 7, 6, 5); q(1, 5, 6, 2); q(0, 3, 7, 4); q(3, 2, 6, 7); q(0, 4, 5, 1);
      b.solid('dike', 0, 0, 0, w * 1.4, h * 0.75, l * 1.6);
    });
    if (r() < 0.6) { const bx = a.x + (r() - 0.5) * 9, bz = a.z + (r() - 0.5) * 9; b.at(bx, height(bx, bz) - 0.3, bz, r() * 360, () => P.boulder(b, Math.floor(r() * 999), 0.6 + r() * 1.3, '#9a7860')); }
  }
  b.at(-545, height(-545, -224) - 0.5, -224, 30, () => {
    P.boulder(b, 8, 4.2, '#7a5c4a');
    for (const x of [-2.6, 2.6]) b.box(x, 2.8, -2.4, 0.5, 0.4, 0.3, 'glowAmber');
  });

  // vista deck on the summit edge facing the plant
  const toPlant = (Math.atan2(PLANT.x + 500, PLANT.z + 215) * 180) / Math.PI;
  const [ox, oz] = rotY(0, 14, toPlant);
  const vx = -500 + ox, vz = -215 + oz, y = height(-500, -215) + 0.35;
  b.at(vx, y, vz, toPlant, () => {
    b.box(0, -0.3, 0, 9, 0.3, 6, 'wood', { color: '#8f6f50', solid: 'vista deck' });
    for (const x of [-4.2, 0, 4.2]) for (const z of [-2.6, 2.6]) b.box(x, -5, z, 0.3, 4.7, 0.3, 'wood', { color: '#5f4634' });
    railing(b, [-4.4, 0, 2.9], [4.4, 0, 2.9]);
    for (const x of [-4.4, 4.4]) railing(b, [x, 0, -1], [x, 0, 2.9]);
    b.prism(2.4, 0, 2.2, 0.08, 0.08, 1.2, 8, 'steel');
    b.box(2.4, 1.2, 2.2, 0.5, 0.3, 0.55, 'steel', { color: '#2f5e66' });
    b.box(-2.6, 0.45, 0.8, 2, 0.1, 0.5, 'wood', { color: '#6d4c35', solid: 'bench' });
    b.box(-2.6, 0.75, 0.55, 2, 0.45, 0.08, 'wood', { color: '#6d4c35' });
  });
  b.at(-492, height(-492, -205), -205, toPlant + 180, () => {
    for (const x of [-1, 1]) b.box(x, 0, 0, 0.18, 2.2, 0.18, 'wood', { color: '#5f4634' });
    b.box(0, 1.2, 0, 2.6, 1.1, 0.12, 'paint', { color: '#4a3326' });
    b.box(0, 1.9, -0.08, 2, 0.22, 0.02, 'paint', { color: '#e2b24a' });
    for (const yy of [1.6, 1.38]) b.box(0, yy, -0.08, 1.6, 0.08, 0.02, 'paint', { color: '#d9cfb8' });
  });
  // marker posts and the company chain-link along the outside of the descent
  for (let s = 0; s < length(CLIMB_UP); s += 14) {
    const a = along(CLIMB_UP, s), x = a.x + a.dz * 4.6, z = a.z - a.dx * 4.6;
    b.box(x, height(x, z), z, 0.18, 1.1, 0.18, 'wood', { color: '#6b4a33' });
    b.box(x, height(x, z) + 0.9, z, 0.2, 0.16, 0.2, 'glowAmber');
  }
  for (let s = 24; s < length(CLIMB_DOWN); s += 4) {
    const a = along(CLIMB_DOWN, s), x = a.x + a.dz * 6, z = a.z - a.dx * 6;
    if (nearest(CLIMB_DOWN, x, z).d < 5) continue;
    b.at(x, height(x, z) - 0.1, z, (Math.atan2(a.dx, a.dz) * 180) / Math.PI + 90, () => P.chainlinkPanel(b, 4.1, 2.2));
  }
  // pole line marching over the hill to the plant
  let prev: V3 | null = null;
  for (const [x, z] of [[-360, -160], [-405, -168], [-452, -200], [-512, -192], [-558, -240], [-612, -278], [-655, -300]] as P2[]) {
    b.at(x, height(x, z), z, 60, () => P.utilityPole(b, 12));
    const t: V3 = [x, height(x, z) + 11.7, z];
    if (prev) P.cable(b, prev, t, 1.2);
    prev = t;
  }
}
