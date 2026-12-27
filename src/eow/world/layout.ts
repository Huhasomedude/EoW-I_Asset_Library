/**
 * Walsenburg layout, traced from the owner's annotated map (Screenshot 2026-12-26 225726.png).
 * World metres = (mapPixel - courthouse corner) * 1.6. Roughly half real scale: compressed for play.
 */
export type P2 = [number, number];
export const MAP_SCALE = 1.6;
export const MAP_ORIGIN: P2 = [612, 484];
export const mp = (px: number, py: number): P2 => [(px - MAP_ORIGIN[0]) * MAP_SCALE, (MAP_ORIGIN[1] - py) * MAP_SCALE];
const line = (...pts: P2[]) => pts.map(([x, y]) => mp(x, y));

export interface Road { name: string; pts: P2[]; w: number; kind: 'highway' | 'street' | 'dirt'; lots?: 'down' | 'res' | 'edge' }

export const ROADS: Road[] = [
  { name: 'CO-10 / US-160', kind: 'highway', w: 9, lots: 'edge', pts: line([1290, 52], [1075, 190], [975, 250], [920, 278], [880, 305], [835, 335], [818, 368], [808, 400], [785, 420]) },
  { name: 'E 5th St', kind: 'street', w: 12, lots: 'down', pts: line([785, 420], [730, 442], [690, 461], [612, 484]) },
  { name: 'W 5th St', kind: 'street', w: 10, lots: 'down', pts: line([612, 484], [540, 512], [465, 543]) },
  { name: 'Main St', kind: 'street', w: 14, lots: 'down', pts: line([520, 290], [552, 352], [590, 412], [601, 450], [612, 484], [632, 545], [660, 610], [700, 665]) },
  { name: 'W 2nd St', kind: 'street', w: 9, lots: 'res', pts: line([590, 412], [575, 402], [540, 418], [500, 432], [455, 462], [420, 482], [390, 495]) },
  { name: 'S Ysidrio Ave', kind: 'street', w: 7, lots: 'edge', pts: line([390, 495], [388, 540], [388, 570]) },
  { name: 'E 4th St', kind: 'street', w: 8, lots: 'res', pts: line([632, 440], [700, 410], [775, 385]) },
  { name: 'Kansas Ave', kind: 'street', w: 9, lots: 'res', pts: line([590, 412], [640, 383], [720, 335], [800, 282], [850, 245]) },
  { name: 'Pennsylvania Ave', kind: 'street', w: 9, lots: 'res', pts: line([560, 372], [620, 338], [690, 290], [760, 240]) },
  { name: 'Pinon St', kind: 'street', w: 8, lots: 'res', pts: line([585, 405], [520, 385], [450, 425], [390, 455]) },
  { name: 'S Willis Ave', kind: 'street', w: 8, lots: 'res', pts: line([400, 372], [430, 420], [455, 462], [475, 500]) },
  { name: 'S Pioneer Ave', kind: 'street', w: 8, lots: 'res', pts: line([418, 455], [440, 500], [465, 543]) },
  { name: 'N Sproul Ave', kind: 'street', w: 8, lots: 'res', pts: line([390, 350], [390, 450], [390, 495]) },
  { name: 'W 7th St / US-160', kind: 'highway', w: 10, lots: 'edge', pts: line([642, 565], [540, 590], [450, 627], [360, 668], [290, 700], [225, 735], [170, 780]) },
  { name: 'W 8th St', kind: 'street', w: 8, lots: 'res', pts: line([660, 590], [560, 628], [450, 672], [390, 700]) },
  { name: 'E 6th St', kind: 'street', w: 8, lots: 'res', pts: line([632, 520], [700, 492], [790, 455]) },
  { name: 'Hendren Ave', kind: 'street', w: 8, lots: 'res', pts: line([540, 512], [580, 610], [605, 660]) },
];

export const RAIL: P2[] = line([1290, 30], [1050, 195], [890, 282], [800, 342], [700, 420], [640, 446], [603, 456], [540, 498], [470, 545], [400, 586], [330, 628], [260, 672], [215, 706], [190, 730]);
export const HIGHWAY_25: P2[] = line([760, 30], [850, 160], [905, 260], [960, 360], [1050, 540]);
export const OVERPASS = mp(913, 281);

/* Lizard Hill: switchbacks up, vista at the summit, one long S back down to the plant. */
export const HILL = { x: -500, z: -215, r: 150, h: 46, top: 20 };
const up: P2[] = [mp(388, 570), [-398, -124], [-448, -124], [-504, -150], [-466, -172], [-424, -192], [-434, -226], [-470, -236], [-500, -215]];
const down: P2[] = [[-500, -215], [-538, -200], [-580, -218], [-582, -248], [-553, -268], [-575, -296], [-618, -300], [-650, -318]];
export const CLIMB_UP = up;
export const CLIMB_DOWN = down;

export const PLANT = { x: -740, z: -372, yaw: 241, pad: 170 };

const polyLen = (p: P2[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);

export function nearest(pts: P2[], x: number, z: number): { d: number; s: number; x: number; z: number; dx: number; dz: number } {
  let best = { d: Infinity, s: 0, x: 0, z: 0, dx: 0, dz: 1 }, acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1, l = Math.sqrt(l2);
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / l2));
    const px = ax + vx * t, pz = az + vz * t, d = Math.hypot(x - px, z - pz);
    if (d < best.d) best = { d, s: acc + l * t, x: px, z: pz, dx: vx / l, dz: vz / l };
    acc += l;
  }
  return best;
}

export function along(pts: P2[], s: number): { x: number; z: number; dx: number; dz: number } {
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az);
    if (s <= acc + l || i === pts.length - 2) {
      const t = Math.max(0, Math.min(1, (s - acc) / (l || 1)));
      return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, dx: (bx - ax) / l, dz: (bz - az) / l };
    }
    acc += l;
  }
  return { x: 0, z: 0, dx: 0, dz: 1 };
}
export const length = polyLen;

const smooth = (t: number) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
const h2 = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function vnoise(x: number, z: number) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = smooth(x - xi), fz = smooth(z - zi);
  return (h2(xi, zi) * (1 - fx) + h2(xi + 1, zi) * fx) * (1 - fz) + (h2(xi, zi + 1) * (1 - fx) + h2(xi + 1, zi + 1) * fx) * fz;
}

const lenUp = polyLen(up), lenDown = polyLen(down);

/**
 * Trail grade, blended across every nearby leg. A plain nearest-segment lookup jumps in height
 * inside switchback corners, which the walk test caught as an invisible 0.7 m ledge.
 */
function pathHeight(x: number, z: number) {
  const segs: { d: number; h: number }[] = [];
  const add = (pts: P2[], total: number, grade: (s: number) => number) => {
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], vx = bx - ax, vz = bz - az, l = Math.hypot(vx, vz);
      const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (l * l)));
      segs.push({ d: Math.hypot(x - ax - vx * t, z - az - vz * t), h: grade((acc + l * t) / total) });
      acc += l;
    }
  };
  add(up, lenUp, (u) => u * HILL.h);
  add(down, lenDown, (u) => HILL.h * (1 - Math.min(1, u / 0.74)));
  let d = Infinity, sw = 0, sh = 0;
  for (const s of segs) d = Math.min(d, s.d);
  for (const s of segs) { const w = Math.exp(-(s.d - d) * 0.9); sw += w; sh += w * s.h; }
  return { d, h: sh / sw };
}

export interface Ground { h: number; path: number; slope?: number }

export function ground(x: number, z: number): Ground {
  // Flat town basin, rolling foothills beyond it.
  const ex = Math.max(0, Math.abs(x - 60) - 640), ez = Math.max(0, Math.abs(z + 30) - 330);
  const out = smooth(Math.hypot(ex, ez) / 260);
  let h = out * (vnoise(x / 190, z / 190) * 34 + vnoise(x / 61, z / 61) * 9 - 9);

  const dh = Math.hypot((x - HILL.x) * 0.95, (z - HILL.z) * 1.08);
  const hill = smooth(1 - (dh - HILL.top) / (HILL.r - HILL.top));
  if (hill > 0) h += hill * HILL.h + Math.sin(hill * Math.PI) * ((vnoise(x / 17, z / 17) - 0.5) * 9 + (vnoise(x / 6, z / 6) - 0.5) * 2.4);

  const plantD = Math.hypot(x - PLANT.x, z - PLANT.z);
  h *= smooth((plantD - PLANT.pad) / 60);

  // carve the industrial road / trail into the slope
  let path = 0;
  if (dh < HILL.r + 60) {
    const p = pathHeight(x, z);
    if (p.d < 15) {
      const w = smooth((15 - p.d) / 10.5);
      h = h * (1 - w) + p.h * w;
      path = smooth((5 - p.d) / 1.5);
    }
  }
  return { h: Math.abs(h) < 0.01 ? 0 : h, path };
}

export const height = (x: number, z: number) => ground(x, z).h;

export function roadDistance(x: number, z: number) {
  let best = Infinity;
  for (const r of ROADS) best = Math.min(best, nearest(r.pts, x, z).d - r.w / 2);
  return best;
}

/** Player journey, used by the minimap, camera tour and teleport list. */
export const ROUTE: P2[] = [
  ...line([1075, 190], [975, 250], [920, 278], [880, 305], [835, 335], [818, 368], [808, 400], [785, 420], [730, 442], [690, 461], [612, 484], [601, 450], [590, 412], [575, 402], [540, 418], [500, 432], [455, 462], [420, 482], [390, 495], [388, 540]),
  ...up,
  ...down.slice(1),
  [PLANT.x + 80, PLANT.z + 44],
];
