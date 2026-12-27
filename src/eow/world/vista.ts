/** Unlit horizon: the Spanish Peaks to the south-west and the surrounding mesa line. */
import { Builder, rgb, type RGB, type V3 } from '../kit/geo';
import { vnoise } from './layout';

function mountain(b: Builder, cx: number, cz: number, radius: number, h: number, base: string, top: string, seed: number) {
  const n = 40, rings = 6, A = rgb(base), B = rgb(top);
  const col = (t: number, k: number): RGB => [0, 1, 2].map((i) => (A[i] + (B[i] - A[i]) * t) * (0.93 + k * 0.14)) as RGB;
  const pt = (i: number, j: number): V3 => {
    const t = j / rings, a = ((i % n) / n) * Math.PI * 2, rough = vnoise((i % n) * 0.9 + seed, j * 1.7 + seed);
    const rr = radius * Math.pow(1 - t, 1.35) * (0.72 + rough * 0.6) + 12 * t;
    return [cx + Math.cos(a) * rr, -20 + h * t * (j === rings ? 1 : 0.9 + rough * 0.18), cz + Math.sin(a) * rr];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rings; j++) {
      const k = vnoise(i * 2.3 + seed, j * 3.1);
      b.quad(pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j), 'haze', col(j / rings, k));
    }
  for (let i = 0; i < n; i++) b.tri([cx, -20 + h, cz], pt(i + 1, rings), pt(i, rings), 'haze', B);
}

export function buildVista(): Builder {
  const b = new Builder();
  // basin skirt so the world never ends in a pale void beyond the terrain tile
  const S = 9000, tan = rgb('#a9a077');
  b.quad([-S, -16, -S], [-S, -16, S], [S, -16, S], [S, -16, -S], 'haze', tan);
  // West and East Spanish Peak: the pair on the horizon behind the plant.
  mountain(b, -3900, -1500, 1150, 760, '#8794ac', '#5f6c8c', 3);
  mountain(b, -3250, -2450, 1000, 620, '#8c99b0', '#66728f', 11);
  mountain(b, -3600, -2000, 1500, 260, '#939fae', '#75809a', 17);
  // near mesas and hogbacks ringing the basin
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * Math.PI * 2, d = 2100 + vnoise(k * 3.3, 1) * 700;
    mountain(b, Math.cos(a) * d - 100, Math.sin(a) * d - 100, 420 + vnoise(k, 4) * 300, 90 + vnoise(k * 1.7, 9) * 110, '#a9a287', '#7f8476', k * 5);
  }
  return b;
}
