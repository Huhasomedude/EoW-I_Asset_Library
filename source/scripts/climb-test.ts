/** Drives the real walk controller through the whole climb. Run: npm-free, bundled with esbuild (see BUILD.md). */
import { buildWorld } from '../src/eow/world';
import { CollisionWorld, Walker } from '../src/eow/view/walk';
import { ELEVATOR, WIDOW, plantWorld } from '../src/eow/world/plant';
import { PLACES } from '../src/eow/world/shots';
import { CLIMB_DOWN, CLIMB_UP, ROUTE, height } from '../src/eow/world/layout';

const w = buildWorld(), col = new CollisionWorld();
for (const p of w.parts) col.add(p.builder.solids);
col.add(w.hatch.solids);
const me = new Walker(col);
let failed = 0;
function walk(label: string, points: number[][], tol = 0.7) {
  for (const [i, t] of points.entries()) {
    let steps = 0;
    while (Math.hypot(t[0] - me.x, t[2] - me.z) > tol && steps++ < 3000) {
      const d = Math.hypot(t[0] - me.x, t[2] - me.z);
      me.move(((t[0] - me.x) / d) * 0.09, ((t[2] - me.z) / d) * 0.09, 1 / 60, false);
    }
    const dy = Math.abs(me.y - t[1]);
    if (steps >= 3000 || dy > 1.6) {
      console.log(`FAIL ${label} #${i}: at ${[me.x, me.y, me.z].map((n) => n.toFixed(1))} wanted ${t.map((n) => n.toFixed(1))}`);
      failed++;
      for (const q of col.near(me.x, me.z)) {
        const a = (q.yaw * Math.PI) / 180, dx = me.x - q.x, dz = me.z - q.z, lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a);
        const d = Math.hypot(Math.max(0, Math.abs(lx) - q.sx / 2), Math.max(0, Math.abs(lz) - q.sz / 2));
        if (d < 0.5 && q.y + q.sy > me.y + 0.45 && q.y < me.y + 1.8) console.log('   blocker', q.name, 'y', q.y.toFixed(1), 'h', q.sy.toFixed(1), 'size', q.sx.toFixed(1), q.sz.toFixed(1));
      }
      console.log('   terrain here', height(me.x, me.z).toFixed(1));
      me.teleport(t[0], t[1] + 0.1, t[2]);
    }
  }
  console.log(`done ${label}: y=${me.y.toFixed(1)}`);
}
const P = plantWorld;
// town + hill: walk the published route from drop-in to the plant
me.teleport(ROUTE[0][0], height(ROUTE[0][0], ROUTE[0][1]) + 0.1, ROUTE[0][1]);
walk('route', ROUTE.map(([x, z]) => [x, height(x, z), z]), 1.5);
console.log('hill legs', CLIMB_UP.length, CLIMB_DOWN.length);
const start = PLACES.find((p) => p.name === 'Climb: stair tower')!.pos;
me.teleport(start[0], start[1] + 0.1, start[2]);
const tower = (cx: number, cz: number, y0: number, levels: number, rise: number) => {
  const pts = [];
  for (let i = 0; i < levels; i++) {
    const up = i % 2 === 0, x = cx + (up ? -1.15 : 1.15), za = cz + (up ? -2.8 : 2.8), zb = cz + (up ? 2.8 : -2.8), pz = cz + (up ? 3.6 : -3.6);
    pts.push(P(x, y0 + i * rise, za), P(x, y0 + (i + 1) * rise, zb), P(x, y0 + (i + 1) * rise, pz));
  }
  return pts;
};
walk('tower 1', tower(52.4, -4, 0, 6, 4.04), 0.45);
walk("roof A", [P(47, 24.25, -7.6), P(44, 24.25, -5), P(-30, 24.25, 2), P(-31.15, 24.25, 5)]);
walk('tower 2', tower(-30, 9.5, 24.25, 7, 24 / 7), 0.45);
walk('roof B', [P(-30, 48.25, 16), P(-20, 48.25, 24), P(12, 48.25, 29), P(16.85, 48.25, 31)]);
walk('tower 3', tower(18, 35.5, 48.25, 7, 24 / 7), 0.45);
walk('roof C + catwalk', [P(18, 72.25, 42), P(25, 72.25, 56), P(31, 72.25, 56), P(44, 72.25, 56)]);
const N = 38, C = WIDOW.crown, y0 = 72.25;
const spiral = Array.from({ length: N + 1 }, (_, i) => {
  const y = y0 + ((C - y0) * i) / N, r = 9 + (6.8 - 9) * (y / C) + 1.75, a = ((180 + i * 30) * Math.PI) / 180;
  return P(WIDOW.x + Math.cos(a) * r, y, WIDOW.z + Math.sin(a) * r);
});
walk('spiral', spiral, 0.45);
const ring = (deg: number, r = 9) => P(WIDOW.x + Math.cos((deg * Math.PI) / 180) * r, C, WIDOW.z + Math.sin((deg * Math.PI) / 180) * r);
walk('gallery to valve', [ring(260), ring(285), ring(315), ring(345), ring(15), ring(45), ring(75), ring(105), ring(130), ELEVATOR.valve.length ? P(...ELEVATOR.valve) : ring(148)], 1);
col.remove(w.hatch.solids);
walk('hatch to cage', [ring(105), ring(75), ring(56.25, 8.6), ring(56.25, 5), P(...ELEVATOR.cage)], 0.6);
console.log(failed ? `${failed} FAILURES` : 'CLIMB OK');
