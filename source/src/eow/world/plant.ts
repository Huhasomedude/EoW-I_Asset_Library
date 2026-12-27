/**
 * WALSEN POWER & COKE — Station No. 7 (fictionalised, deliberately monumental).
 * Local frame: the gate faces -Z (toward Lizard Hill). Climb route:
 *   ground stair tower -> Turbine Hall roof (24 m) -> Bunker roof (48 m) -> Boiler roof (72 m)
 *   -> high catwalk -> spiral stair on No. 7 "The Widow" -> crown gallery (140 m) -> hidden elevator -> mine (-120 m).
 */
import { Builder, rgb, rng, rotY, type V3 } from '../kit/geo';
import * as I from '../kit/industrial';
import * as P from '../kit/props';
import * as A from '../kit/buildings';
import { PLANT, height } from './layout';

export const WIDOW = { x: 56, z: 56, crown: 140, rBase: 9, rTop: 6.8 };
export const MINE_FLOOR = -120;
export const STACKS: [number, number, number][] = [[-68, 72, 152], [-50, 104, 136]];

export const plantWorld = (x: number, y: number, z: number): V3 => {
  const [wx, wz] = rotY(x, z, PLANT.yaw);
  return [PLANT.x + wx, y, PLANT.z + wz];
};
const widowR = (y: number) => WIDOW.rBase + (WIDOW.rTop - WIDOW.rBase) * Math.min(1, y / WIDOW.crown);
const polar = (deg: number, r: number, y: number): V3 => [WIDOW.x + Math.cos((deg * Math.PI) / 180) * r, y, WIDOW.z + Math.sin((deg * Math.PI) / 180) * r];
/** yaw that points local +Z radially outward at polar angle `deg`. */
const radialYaw = (deg: number) => (Math.atan2(Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)) * 180) / Math.PI;

export const ELEVATOR = {
  valve: polar(148, 10, WIDOW.crown),
  door: polar(56.25, WIDOW.rTop + 0.4, WIDOW.crown),
  cage: [WIDOW.x, WIDOW.crown, WIDOW.z] as V3,
};

const FONT: Record<string, string> = {
  W: '10001 10001 10001 10101 10101 11011 10001', A: '01110 10001 10001 11111 10001 10001 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  S: '01111 10000 10000 01110 00001 00001 11110', E: '11111 10000 10000 11110 10000 10000 11111', N: '10001 11001 10101 10101 10011 10001 10001',
  P: '11110 10001 10001 11110 10000 10000 10000', O: '01110 10001 10001 10001 10001 10001 01110', R: '11110 10001 10001 11110 10100 10010 10001',
  C: '01111 10000 10000 10000 10000 10000 01111', K: '10001 10010 10100 11000 10100 10010 10001', '&': '01100 10010 01100 10101 10010 10010 01101',
  '7': '11111 00001 00010 00100 01000 01000 01000', '.': '00000 00000 00000 00000 00000 01100 01100', o: '00000 00000 01110 10001 10001 10001 01110',
};
function lettering(b: Builder, text: string, x: number, y: number, z: number, px: number, mat = 'paint', color = '#e9dfc6') {
  const w = text.length * 6 - 1;
  let cx = x - (w * px) / 2;
  for (const ch of text) {
    FONT[ch]?.split(' ').forEach((row, j) => {
      for (let i = 0; i < 5; i++) if (row[i] === '1') b.box(cx + (i + 0.5) * px, y + (6 - j) * px, z, px * 0.96, px * 0.96, 0.25, mat, { color });
    });
    cx += 6 * px;
  }
}

function roofRail(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, gaps: Partial<Record<'s' | 'n' | 'e' | 'w', [number, number]>>, sides = 'sew') {
  const run = (side: 's' | 'n' | 'e' | 'w', a: number, c: number, fixed: number) => {
    if (!sides.includes(side)) return;
    const g = gaps[side];
    const seg = (p: number, q: number) => {
      if (q - p < 0.2) return;
      if (side === 's' || side === 'n') I.railing(b, [p, y, fixed], [q, y, fixed]);
      else I.railing(b, [fixed, y, p], [fixed, y, q]);
    };
    if (g) { seg(a, g[0]); seg(g[1], c); } else seg(a, c);
  };
  run('s', x0, x1, z0 + 0.15); run('n', x0, x1, z1 - 0.15); run('w', z0, z1, x0 + 0.15); run('e', z0, z1, x1 - 0.15);
}

export interface PlantParts { main: Builder; hatch: Builder; mine: Builder; skyline: Builder }

export function buildPlant(): PlantParts {
  const main = new Builder(), hatch = new Builder(), mine = new Builder(), skyline = new Builder();
  const inFrame = (b: Builder, fn: () => void) => b.at(PLANT.x, 0, PLANT.z, PLANT.yaw, fn);
  inFrame(main, () => { boilerHouse(main); stacks(main); widow(main); climb(main); yard(main); });
  inFrame(hatch, () => hatchDoor(hatch));
  inFrame(mine, () => shaftAndMine(mine));
  inFrame(skyline, () => skylineProxy(skyline));
  return { main, hatch, mine, skyline };
}

function boilerHouse(b: Builder) {
  const r = rng(19);
  // ---- Tier A: turbine hall
  b.box(0, 0, 2, 100, 14, 24, 'brick', { color: '#e8c2ac', solid: 'turbine hall', skip: 't' });
  b.box(0, 14, 2, 100, 10, 24, 'corrugated', { color: '#b7ab98', solid: 'turbine hall upper' });
  for (let x = -50; x <= 50; x += 12.5) {
    b.box(x, 0, -10.4, 1.8, 24.8, 1, 'concrete', { color: '#b8aa94', solid: 'pilaster' });
    b.box(x, 24.8, -10.4, 2.4, 1, 1.6, 'concrete', { color: '#8d8272' });
  }
  for (let x = -43.75; x < 45; x += 12.5) {
    if (Math.abs(x) < 8) continue;
    A.windowUnit(b, x, 2.5, -10, { w: 5.4, h: 8.5, arched: true, frame: '#2e2a27', lit: r() < 0.6 });
    for (const dx of [-1.35, 1.35]) b.box(x + dx, 2.5, -10.12, 0.14, 8.5, 0.08, 'paint', { color: '#2e2a27' });
    for (let y = 4.6; y < 11; y += 2.1) b.box(x, y, -10.12, 5.4, 0.14, 0.08, 'paint', { color: '#2e2a27' });
    b.box(x, 17, -10.1, 8, 3.4, 0.2, 'glass');
  }
  // turbine hall portal
  b.box(0, 0, -10.6, 12, 11, 1.2, 'steel', { color: '#4a4540' });
  b.box(0, 0, -11.3, 9.4, 9, 0.3, 'corrugated', { color: '#8a3b2a' });
  b.box(0, 9.2, -11.4, 9.4, 1.2, 0.2, 'stripe');
  I.sheave(b, 0, 15.5, -10.9, 4, 'steel', '#a8844e');
  b.box(0, 24, 2, 100.6, 0.25, 24.6, 'concrete', { color: '#8f877a', skip: 'b', solid: 'roof' });
  roofRail(b, -50, 50, -10, 14, 24.25, { e: [-9, -6] });
  // ---- Tier B: coal bunkers
  b.box(0, 0, 27, 76, 48, 26, 'corrugated', { color: '#a8917c', solid: 'bunker bay' });
  for (let x = -38; x <= 38; x += 9.5) b.box(x, 24, 13.8, 0.8, 24.6, 0.8, 'rust', { color: '#b59078' });
  for (const y of [34, 42]) for (let x = -33.25; x < 35; x += 9.5) if (Math.abs(x + 30) > 5) b.box(x, y, 13.93, 6, 1.6, 0.16, r() < 0.4 ? 'glowAmber' : 'glass');
  b.box(0, 48, 27, 76.6, 0.25, 26.6, 'concrete', { color: '#8f877a', skip: 'b', solid: 'roof' });
  roofRail(b, -38, 38, 14, 40, 48.25, { s: [-32.6, -27.4] });
  // ---- Tier C: boiler tower, with its skeleton worn on the outside
  b.box(3, 0, 55, 54, 72, 30, 'corrugated', { color: '#8c7d70', solid: 'boiler tower' });
  b.box(3, 72, 55, 54.6, 0.25, 30.6, 'concrete', { color: '#8f877a', skip: 'b', solid: 'roof' });
  for (const x of [-24.6, -10.5, 3, 16.5, 30.6]) b.box(x, 0, 39.5, 0.9, 72, 0.9, 'rust', { color: '#a06a50' });
  for (const y of [52, 60, 68, 72]) b.beam([-24.6, y, 39.5], [30.6, y, 39.5], 0.6, 'rust', '#a06a50');
  for (const [x0, x1] of [[-24.6, -10.5], [-10.5, 3], [16.5, 30.6]]) b.beam([x0, 48, 39.4], [x1, 60, 39.4], 0.35, 'rust', '#a06a50');
  b.box(-1, 58.5, 38.9, 37, 12.5, 0.3, 'paint', { color: '#3a3633' });
  lettering(b, 'WALSEN', -1, 65, 38.6, 0.78);
  lettering(b, 'POWER & COKE', -1, 59.5, 38.6, 0.55, 'paint', '#d9a63e');
  roofRail(b, -24, 30, 40, 70, 72.25, { s: [15.4, 20.6], e: [54, 58] }, 'snew');
  // ---- roofline: hammerhead crane, vents, monitor
  for (const x of [-12, 8]) {
    for (const z of [61, 67]) b.beam([x, 72, z], [x, 94, 64], 1.1, 'rust', '#9b5b42');
    b.box(x, 72, 61, 1.2, 1.5, 1.2, 'steel', { solid: 'crane foot' });
  }
  for (const y of [92, 96]) b.beam([-52, y, 64], [34, y, 64], 0.8, 'rust', '#c08a38');
  for (let x = -52; x < 34; x += 6) { b.beam([x, 92, 64], [x + 3, 96, 64], 0.3, 'rust', '#c08a38'); b.beam([x + 3, 96, 64], [x + 6, 92, 64], 0.3, 'rust', '#c08a38'); }
  b.box(-44, 89, 64, 5, 3, 3.4, 'corrugated', { color: '#c9a35a' });
  b.beam([-44, 89, 64], [-44, 78, 64], 0.2, 'steel');
  b.box(-44, 76.6, 64, 3, 1.4, 2, 'stripe');
  b.box(31, 91, 64, 6, 6, 4, 'concrete', { color: '#6e665c' });
  b.box(0, 72.25, 66, 26, 5, 6, 'corrugated', { color: '#6f655c', solid: 'monitor' });
  b.box(0, 74, 62.9, 24, 1.6, 0.1, 'glowAmber');
  for (const x of [-18, 20]) { b.prism(x, 72.25, 48, 2, 1.6, 4, 10, 'rust', { solid: 'vent' }); b.prism(x, 76.25, 48, 2.6, 0.4, 1, 10, 'steel'); }
  // boiler drums resting on the lower roofs
  I.boilerDrum(b, 20, 24.25, -1, 24, 2.6);
  I.boilerDrum(b, 8, 48.25, 22, 30, 3);
  // cyclones on the east flank
  for (const z of [24, 36]) { I.frame(b, 46, z, 7, 7, 14, 7); I.cyclone(b, 46, 12, z, 3.8); b.pipe([[46, 33.3, z], [46, 33.3, z - 3], [38, 33.3, z - 3]], 1.1, 'rust', '#b08a72', 10); }
}

function stacks(b: Builder) {
  for (const [x, z, h] of STACKS) {
    I.smokestack(b, x, z, { r0: 8, r1: 4.8, h, bands: true });
    b.beam([-24, 54, z > 90 ? 66 : 56], [x, 54, z], 7, 'corrugated', '#6f6258', 6);
    for (let t = 0.3; t < 0.9; t += 0.3) {
      const px = -24 + (x + 24) * t, pz = (z > 90 ? 66 : 56) + (z - (z > 90 ? 66 : 56)) * t;
      for (const o of [-3, 3]) b.box(px + o, 0, pz, 0.8, 51, 0.8, 'steel', { color: '#5f5a54', solid: 'duct leg' });
    }
  }
}

function widow(b: Builder) {
  const { x, z, crown: C } = WIDOW;
  b.prism(x, 0, z, 11.5, 10, 7, 16, 'concrete', { color: '#8f8578', caps: false });
  const seg = 14;
  for (let i = 0; i < seg; i++) {
    const y0 = (i * C) / seg, y1 = ((i + 1) * C) / seg;
    b.prism(x, y0, z, widowR(y0), widowR(y1), y1 - y0, 24, i < 7 ? 'brick' : 'rust', { color: i < 7 ? '#8d6a5c' : '#6d605a', caps: false });
    b.prism(x, y1 - 0.3, z, widowR(y1) + 0.25, widowR(y1) + 0.25, 0.6, 24, 'steel', { color: '#3a3532', caps: false });
    const r = widowR((y0 + y1) / 2);
    for (const yaw of [0, 45]) b.solid('widow shell', x, y0, z, r * 1.41, y1 - y0 - 0.35, r * 1.41, yaw);
  }
  lettering(b, 'No.7', x, 58, z - widowR(58) - 0.35, 0.72);
  // service chamber floor
  for (const yaw of [0, 45]) b.box(x, C - 0.3, z, 9.4, 0.3, 9.4, 'steel', { color: '#59524c', yaw, solid: 'chamber floor' });
  b.prism(x, C - 0.32, z, WIDOW.rTop, WIDOW.rTop, 0.28, 16, 'steel', { color: '#4a4440', phase: 0 });
  // drum wall: 16 riveted panels, one of which is not what it seems
  for (let k = 0; k < 16; k++) {
    const deg = 11.25 + k * 22.5;
    if (k === 2) continue;
    const p = polar(deg, WIDOW.rTop, C);
    b.box(p[0], C, p[2], 2.82, 12, 0.45, 'rust', { color: '#66564e', yaw: radialYaw(deg), solid: 'drum wall' });
    b.box(p[0], C + 8, p[2], 2.3, 0.3, 0.6, 'steel', { color: '#8a6a42', yaw: radialYaw(deg) });
  }
  // lintel over the concealed door and a ring cornice
  const d = polar(56.25, WIDOW.rTop, C);
  b.box(d[0], C + 2.9, d[2], 2.82, 9.1, 0.45, 'rust', { color: '#66564e', yaw: radialYaw(56.25), solid: 'drum lintel' });
  b.prism(x, C + 12, z, 8, 7.4, 1.2, 16, 'steel', { color: '#3a3532', phase: 0 });
  b.prism(x, C + 13.2, z, 6, 4.5, 1.6, 16, 'rust', { color: '#57473f', phase: 0 });
  // the crown: eight ribs carrying the No. 7 sheave wheel
  for (let k = 0; k < 8; k++) {
    const deg = k * 45;
    const pts = [polar(deg, 7.4, C + 12.6), polar(deg, 10.4, C + 17), polar(deg, 9, C + 22), polar(deg, 4.5, C + 26.5)];
    for (let i = 0; i < 3; i++) b.beam(pts[i], pts[i + 1], 0.75, 'steel', '#4b403a');
    const tip = polar(deg, 10.6, C + 17.2);
    b.box(tip[0], tip[1], tip[2], 0.7, 0.7, 0.7, k % 2 ? 'glowRed' : 'glowAmber');
  }
  for (const zz of [-1, 1]) I.sheave(b, x, C + 25, z + zz, 7.5, 'steel', '#b08a50');
  b.beam([x - 0.2, C + 14.8, z], [x, C + 25, z], 0.5, 'steel');
  for (const k of [-4.4, 4.4]) b.beam([x + k, C + 13.2, z], [x, C + 25, z], 0.8, 'rust', '#8b5a44');
  // inner lining, lamp rings and guide rails: what you see on the way down
  b.prism(x, 0, z, 5.2, 5.2, C - 0.4, 16, 'brick', { color: '#6e564c', inner: true, phase: 0 });
  for (let y = 6; y < C - 4; y += 9) {
    for (let k = 0; k < 4; k++) { const p = polar(45 + k * 90, 4.9, y); b.box(p[0], y, p[2], 0.5, 0.35, 0.5, 'glowAmber'); }
    b.prism(x, y - 0.5, z, 5.05, 5.05, 0.3, 16, 'steel', { inner: true, phase: 0 });
  }
  for (const o of [-2.1, 2.1]) b.box(x + o, 0, z, 0.18, C - 0.4, 0.18, 'steel', { color: '#8d8880' });
  // winding drum in the head and the cyan tell-tale
  b.pipe([[x - 2.6, C + 8.6, z], [x + 2.6, C + 8.6, z]], 1.25, 'rust', '#b98d5a', 14);
  for (const o of [-3, 3]) b.box(x + o, C + 7, z, 0.5, 2.4, 2.2, 'steel');
  for (const o of [-0.7, 0.7]) b.beam([x + o, C + 3.2, z], [x + o, C + 8.6, z + 1.2], 0.07, 'steel', '#222222');
  // cage
  for (const cx of [-1.7, 1.7]) for (const cz of [-1.7, 1.7]) b.box(x + cx, C, z + cz, 0.16, 3.2, 0.16, 'steel', { color: '#b58a3a', solid: 'cage post' });
  b.box(x, C + 3.2, z, 3.6, 0.2, 3.6, 'steel', { color: '#b58a3a' });
  b.box(x, C, z, 3.4, 0.05, 3.4, 'stripe');
  b.box(x, C + 0.05, z, 2.8, 0.03, 2.8, 'steel', { color: '#6a645c' });
  b.at(x, C, z, 270, () => { b.quad([-1.7, 0, 1.7], [1.7, 0, 1.7], [1.7, 3.2, 1.7], [-1.7, 3.2, 1.7], 'chainlink'); });
  b.box(x, C + 2.95, z, 0.9, 0.2, 0.9, 'glowCyan');
  for (let k = 0; k < 6; k++) { const p = polar(120 + k * 40, 6.1, C + 0.1); b.box(p[0], C + 0.05, p[2], 0.3, 0.12, 0.3, 'glowCyan'); }
}

/** The disguised inspection panel (separate node: the game slides it along local +X / raises it). */
function hatchDoor(b: Builder) {
  const C = WIDOW.crown, deg = 56.25, p = polar(deg, WIDOW.rTop, C);
  b.at(p[0], C, p[2], radialYaw(deg), () => {
    b.box(0, 0, 0, 2.82, 2.9, 0.45, 'rust', { color: '#66564e', solid: 'secret hatch' });
    for (let x = -1.15; x <= 1.2; x += 0.46) for (const y of [0.3, 2.5]) b.box(x, y, 0.26, 0.1, 0.1, 0.08, 'steel', { color: '#2b2724' });
    b.box(0.95, 1.3, 0.25, 0.14, 0.14, 0.06, 'glowCyan'); // the one clue on the panel itself
  });
}

function climb(b: Builder) {
  const C = WIDOW.crown;
  I.stairTower(b, 52.4, -4, 0, 6, 4.04, 'se');
  b.box(52.4, 0, -12.4, 4, 0.12, 3, 'stripe');
  b.box(55.2, 2.4, -11, 0.4, 0.4, 0.4, 'glowAmber');
  I.stairTower(b, -30, 9.5, 24.25, 7, 24 / 7, 'ew');
  I.stairTower(b, 18, 35.5, 48.25, 7, 24 / 7, 'ew');
  I.catwalk(b, [30, 72.25, 56], [45, 72.25, 56], 2.4);
  b.beam([30, 60, 56], [44, 71.8, 56], 0.6, 'rust', '#8b5a44');

  // spiral
  const N = 38, y0 = 72.25, a0 = 180, da = 30;
  const pt = (i: number) => { const y = y0 + ((C - y0) * i) / N; return polar(a0 + i * da, widowR(y) + 1.75, y); };
  for (let i = 0; i <= N; i++) {
    const p = pt(i), deg = a0 + i * da, last = i === N;
    b.box(p[0], p[1] - 0.14, p[2], 2.1, 0.14, 2.1, 'steel', { color: '#6a645c', yaw: radialYaw(deg), solid: 'spiral landing' });
    const wall = polar(deg, widowR(p[1]) - 0.1, p[1] - 2.6);
    b.beam(wall, [p[0], p[1] - 0.2, p[2]], 0.28, 'rust', '#8b5a44');
    if (i > 0 && !last) {
      const o = polar(deg, widowR(p[1]) + 2.8, p[1]);
      b.beam(o, [o[0], o[1] + 1.1, o[2]], 0.08, 'paint', '#c8942f');
      b.solid('spiral guard', o[0], p[1], o[2], 1.3, 1.1, 0.1, radialYaw(deg));
    }
    if (i % 4 === 0 && !last) b.box(wall[0], p[1] + 2, wall[2], 0.45, 0.45, 0.45, 'glowAmber');
    if (i < N) I.stairFlight(b, p, pt(i + 1), 1.9);
  }
  // crown gallery (open where the spiral arrives)
  { const p = polar(245.5, 9, C); b.box(p[0], C - 0.14, p[2], 2.4, 0.14, 1.4, 'steel', { color: '#6a645c', yaw: radialYaw(245.5), solid: 'gallery' }); }
  for (let k = 0; k < 16; k++) {
    const deg = 11.25 + k * 22.5;
    if (deg > 180 && deg < 248) continue;
    const p = polar(deg, 9.1, C);
    b.box(p[0], C - 0.3, p[2], 4.5, 0.3, 4.2, 'steel', { color: k % 2 ? '#6a645c' : '#625c55', yaw: radialYaw(deg), solid: 'gallery' });
    const brace = polar(deg, widowR(C - 8), C - 8);
    b.beam(brace, polar(deg, 10.8, C - 0.4), 0.35, 'rust', '#8b5a44');
  }
  for (let k = 0; k < 24; k++) {
    const a = k * 15, c = (k + 1) * 15;
    if (a >= 180 && c <= 240) continue;
    I.railing(b, polar(a, 11.1, C), polar(c, 11.1, C));
  }
  I.railing(b, polar(180, 7.1, C), polar(180, 11.1, C));
  I.railing(b, polar(240, 10, C), polar(240, 11.1, C));
  // damper valve: the key to the secret, round the far side of the drum
  const v = polar(148, WIDOW.rTop + 0.6, C);
  b.at(v[0], C, v[2], radialYaw(148) + 180, () => {
    b.box(0, 0, 0.35, 0.5, 1.2, 0.3, 'steel', { color: '#4a4440' });
    I.valveWheel(b, 0, 1.35, -0.05, 0.6);
    b.box(0, 2.2, 0.35, 1.2, 0.4, 0.06, 'paint', { color: '#d9cfb8' });
    b.box(0, 2.34, 0.3, 0.9, 0.08, 0.02, 'paint', { color: '#8a3b1f' });
  });
  // conduit that runs from the valve to the "inspection panel": a readable trail
  for (let deg = 60; deg < 146; deg += 10) b.beam(polar(deg, WIDOW.rTop + 0.45, C + 3.2), polar(deg + 10, WIDOW.rTop + 0.45, C + 3.2), 0.18, 'steel', '#5fa9b0');
}

function yard(b: Builder) {
  // perimeter chain link: a property boundary, not a wall
  const run = (ax: number, az: number, bx: number, bz: number) => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 6), yaw = (Math.atan2(bx - ax, bz - az) * 180) / Math.PI;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      b.at(ax + (bx - ax) * t, 0, az + (bz - az) * t, yaw + 90, () => P.chainlinkPanel(b, len / n, 2.8));
    }
  };
  run(-125, -88, -7, -88); run(7, -88, 112, -88); run(112, -88, 112, 122); run(112, 122, -125, 122); run(-125, 122, -125, -88);
  b.at(0, 0, -88, 0, () => P.industrialGate(b, 14, 0.85));
  // coal pile -> hopper -> great incline
  b.at(-104, 0, -50, 0, () => P.gravelPile(b, 18, 9, 'coal', '#ffffff'));
  b.at(-90, 0, -30, 0, () => I.loadingHopper(b));
  I.conveyor(b, [-92, 14, -30], [-24, 60, 48], 4.2, 18);
  I.conveyor(b, [-112, 1, -50], [-92, 14, -30], 2.6, 9);
  b.box(-22, 58, 48, 4, 6, 8, 'corrugated', { color: '#a9775c' });
  I.pipeRack(b, [-60, 0, -40], [-60, 0, 66], 5, 9);
  I.pipeRack(b, [66, 0, -20], [66, 0, 108], 4, 11);
  b.pipe([[66, 11.5, 30], [52, 11.5, 30], [38, 20, 30]], 0.8, 'paint', rgb('#b9b2a4'));
  // switch yard
  for (let i = 0; i < 3; i++) b.at(80 + i * 10, 0, -56, 0, () => I.transformer(b));
  for (const x of [74, 92, 108]) { b.box(x, 0, -44, 0.4, 14, 0.4, 'steel', { solid: 'gantry' }); b.box(x, 0, -70, 0.4, 14, 0.4, 'steel', { solid: 'gantry' }); }
  for (const z of [-44, -70]) b.beam([74, 14, z], [108, 14, z], 0.4, 'steel');
  for (const x of [80, 90, 100]) P.cable(b, [x, 14, -44], [x, 14, -70], 0.8);
  for (let x = 72; x < 112; x += 5) b.at(x + 2.5, 0, -34, 0, () => P.chainlinkPanel(b, 5, 2.2));
  // service buildings, generators, tanks, rolling stock
  b.at(-96, 0, 40, 90, () => A.warehouse(b, 30, 8));
  b.at(-96, 0, 84, 90, () => A.warehouse(b, 24, 4));
  b.at(-30, 0, -62, 0, () => A.warehouse(b, 18, 2));
  for (const z of [-40, -30]) b.at(34, 0, z - 18, 0, () => I.generatorSet(b));
  b.prism(92, 0, 30, 12, 12, 16, 20, 'rust', { color: '#c4b7a2', solid: true }); b.prism(92, 16, 30, 12.4, 0.5, 3, 20, 'rust', { color: '#a89a86' });
  for (const [dx, dz] of [[-5, -5], [5, -5], [5, 5], [-5, 5]]) b.beam([92 + dx, 0, 92 + dz], [92 + dx * 0.6, 26, 92 + dz * 0.6], 0.6, 'steel', '#6a645c');
  b.prism(92, 24, 92, 2, 8, 5, 16, 'rust', { color: '#b9b2a4' }); b.prism(92, 29, 92, 8, 8, 8, 16, 'rust', { color: '#b9b2a4' }); b.prism(92, 37, 92, 8.4, 0.4, 4, 16, 'rust', { color: '#8a3b2a' });
  b.solid('water tower', 92, 0, 92, 11, 8, 11);
  b.at(-10, 0, 110, 90, () => { P.railTrack(b, 0); b.at(0, 0, -60, 0, () => P.railTrack(b, 120)); for (const z of [-30, -15.5, -1]) b.at(0, 0.35, z, 0, () => P.hopperCar(b, '#4a4440')); });
  for (const [x, z] of [[-44, -74], [44, -74], [-110, 10], [100, -10], [20, -36]] as const) b.at(x, 0, z, 0, () => P.streetlight(b));
  b.at(12, 0, -66, 0, () => P.pickup(b, '#c98b1f'));
  // gate sign
  b.at(-18, 0, -90, 0, () => { for (const x of [-7, 7]) b.box(x, 0, 0, 0.35, 5, 0.35, 'steel'); b.box(0, 2.4, 0, 15, 2.6, 0.2, 'paint', { color: '#2f2a27' }); lettering(b, 'WALSEN No.7', 0, 2.9, -0.15, 0.2, 'paint', '#d9a63e'); });
  // grimy apron so the pad reads as a working yard
  for (const [x, z, w, d] of [[0, -48, 16, 76], [0, -24, 150, 14], [-76, 20, 12, 90]] as const) b.box(x, 0.02 + w * 0.00005, z, w, 0.04, d, 'concrete', { color: '#8d867b', skip: 'b' });
}

function shaftAndMine(b: Builder) {
  const { x, z } = WIDOW, F = MINE_FLOOR, r = rng(5);
  b.prism(x, F + 13, z, 4.6, 4.6, -F - 13, 12, 'rock', { color: '#6a5a50', inner: true });
  for (let y = F + 16; y < 0; y += 8) {
    b.prism(x, y, z, 4.45, 4.45, 0.4, 8, 'wood', { color: '#7a5a3c', inner: true });
    const p = polar((y * 37) % 360, 4.1, y);
    b.box(p[0], y + 0.5, p[2], 0.35, 0.35, 0.35, y < F + 70 ? 'glowCyan' : 'glowAmber');
  }
  for (const o of [-2.1, 2.1]) b.box(x + o, F, z, 0.18, -F, 0.18, 'steel', { color: '#8d8880' });
  // cavern: ragged rock lining
  const W = 68, D = 52, H = 13;
  b.box(x, F - 1, z, W, 1, D, 'rock', { color: '#54494f', solid: 'mine floor' });
  const rockWall = (ax: number, az: number, bx: number, bz: number) => {
    const n = 14, col = () => rgb(['#584a52', '#4b414b', '#63534e'][Math.floor(r() * 3)]);
    const nx = -(bz - az), nz = bx - ax, l = Math.hypot(nx, nz);
    const grid = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: 4 }, (_, j) => {
      const bulge = i === 0 || i === n ? 0 : (r() - 0.35) * 3.4;
      return [ax + ((bx - ax) * i) / n + (nx / l) * bulge, F + (H * j) / 3, az + ((bz - az) * i) / n + (nz / l) * bulge] as V3;
    }));
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) b.quad(grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j], 'rock', col());
    const yaw = (Math.atan2(bx - ax, bz - az) * 180) / Math.PI;
    b.solid('mine wall', (ax + bx) / 2, F, (az + bz) / 2, 2.4, H, Math.hypot(bx - ax, bz - az), yaw);
  };
  const x0 = x - W / 2, x1 = x + W / 2, z0 = z - D / 2, z1 = z + D / 2;
  // wound so that the faces look into the cavern
  rockWall(x0, z0, x0, z1); rockWall(x0, z1, x1, z1); rockWall(x1, z1, x1, z0); rockWall(x1, z0, x0, z0);
  const ceil = (cx: number, cz: number, w: number, d: number) => b.box(cx, F + H, cz, w, 1.5, d, 'rock', { color: '#3f3540' });
  ceil(x, z - D / 4 - 2.3, W, D / 2 - 4.6); ceil(x, z + D / 4 + 2.3, W, D / 2 - 4.6); ceil(x - W / 4 - 2.3, z, W / 2 - 4.6, 9.2); ceil(x + W / 4 + 2.3, z, W / 2 - 4.6, 9.2);
  for (let i = 0; i < 26; i++) b.prism(x0 + r() * W, F + H - 3 - r() * 2, z0 + r() * D, 0.05, 0.6 + r(), 3 + r() * 2, 5, 'rock', { color: '#4d424c' });
  // timber sets along the haulage way, rails, carts, lanterns
  for (let k = -30; k <= 30; k += 7.5) {
    if (Math.abs(k) < 5) continue;
    for (const o of [-4, 4]) b.box(x + k, F, z + o, 0.6, 6, 0.6, 'wood', { color: '#8a623e', solid: 'timber' });
    b.box(x + k, F + 6, z, 0.7, 0.6, 9.4, 'wood', { color: '#8a623e' });
    b.box(x + k, F + 5.2, z + 3.4, 0.35, 0.45, 0.35, 'glowAmber');
  }
  b.at(x0 + 1, F, z, 90, () => P.railTrack(b, W - 2));
  for (const k of [14, 19]) {
    b.box(x + k, F + 0.7, z, 3, 1.4, 1.8, 'rust', { color: '#a07058', solid: 'ore cart' });
    b.box(x + k, F + 1.9, z, 2.6, 0.5, 1.4, 'crystal');
    for (const dx of [-1, 1]) for (const dz of [-0.75, 0.75]) b.beam([x + k + dx, F + 0.55, z + dz - 0.1], [x + k + dx, F + 0.55, z + dz + 0.1], 0.6, 'steel', '#2a2725');
  }
  // the other world: violet crystal growths and a cyan drift leading away
  const shard = (at: V3, tip: V3, w: number, mat: string) => {
    const ring = (t: number, k: number): V3[] => [0, 1, 2, 3, 4, 5].map((i) => [at[0] + (tip[0] - at[0]) * t + Math.cos(i * 1.047) * w * k, at[1] + (tip[1] - at[1]) * t, at[2] + (tip[2] - at[2]) * t + Math.sin(i * 1.047) * w * k]);
    const lo = ring(0, 1), hi = ring(0.74, 0.8);
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6, k = [0.55, 0.85, 1.15, 0.7, 1, 0.45][i];
      b.quad(lo[i], hi[i], hi[j], lo[j], mat, [k, k, k]);
      b.tri(hi[i], tip, hi[j], mat, [k * 1.25, k * 1.25, k * 1.25]);
    }
  };
  for (let i = 0; i < 90; i++) {
    const side = r() > 0.5 ? 1 : -1, cx = x0 + 2 + r() * (W - 4), cz = side > 0 ? z1 - 2 - r() * 6 : z0 + 2 + r() * 6;
    const h = 0.7 + r() * r() * 5.5, cyan = r() < 0.28;
    shard([cx, F, cz], [cx + (r() - 0.5) * h * 0.8, F + h, cz + (r() - 0.5) * h * 0.8], 0.12 + h * 0.09, cyan ? 'glowCyan' : 'crystal');
  }
  // solid rock behind the ragged lining so no daylight leaks in
  for (const [cx, cz, w, d] of [[x0 - 5, z, 1, D + 14], [x1 + 5, z, 1, D + 14], [x, z0 - 5, W + 14, 1], [x, z1 + 5, W + 14, 1]] as const) b.box(cx, F - 2, cz, w, H + 4, d, 'rock', { color: '#2c252b' });
  for (const [cx, cz, w, d] of [[x0 - 2, z, 7, D + 8], [x1 + 2, z, 7, D + 8], [x, z0 - 2, W + 8, 7], [x, z1 + 2, W + 8, 7]] as const) b.box(cx, F + H, cz, w, 1.4, d, 'rock', { color: '#3a3038' });
  b.box(x1 - 1.6, F, z, 1, 7, 7.4, 'glowCyan');
  for (const o of [-4.4, 4.4]) b.box(x1 - 2.4, F, z + o, 1, 8, 1.2, 'wood', { color: '#6a4a30' });
  b.box(x1 - 2.4, F + 7.2, z, 1, 1.2, 10, 'wood', { color: '#6a4a30' });
  // cage landing pad
  b.box(x, F, z, 4, 0.06, 4, 'stripe');
  for (const o of [-1.9, 1.9]) b.box(x + o, F, z + 2, 0.2, 3.4, 0.2, 'steel', { color: '#b58a3a' });
}

/** Very low-poly silhouette for distant views beyond the engine's draw distance. */
function skylineProxy(b: Builder) {
  const c = '#6a5f5b';
  for (const [x, z, w, d, h] of [[0, 2, 100, 24, 24], [0, 27, 76, 26, 48], [3, 55, 54, 30, 72]] as const) b.box(x, 0, z, w, h, d, 'paint', { color: c });
  for (const [x, z, h] of STACKS) b.prism(x, 0, z, 8, 4.8, h, 8, 'paint', { color: '#8a6456' });
  b.prism(WIDOW.x, 0, WIDOW.z, 9, 6.8, WIDOW.crown + 12, 8, 'paint', { color: '#4a4240' });
  I.sheave(b, WIDOW.x, WIDOW.crown + 25, WIDOW.z, 7.5, 'paint', '#4a4240');
  for (let k = 0; k < 4; k++) b.beam(polar(k * 90, 8, WIDOW.crown + 12), polar(k * 90, 4, WIDOW.crown + 27), 1, 'paint', '#4a4240');
  b.beam([-52, 94, 64], [34, 94, 64], 3, 'paint', c);
  b.beam([-92, 14, -30], [-24, 60, 48], 4, 'paint', c);
}

export const plantGround = () => height(PLANT.x, PLANT.z);
