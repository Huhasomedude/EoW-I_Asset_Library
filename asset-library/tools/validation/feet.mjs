// Measures foot skate on an exported Townie GLB: how fast a planted ankle moves relative to the ground.
// Usage: node feet.mjs [library-root] [report.json]
import { writeFileSync } from "node:fs";
import { studio, root } from "./studio.mjs";

const lib = process.argv[2] ? process.argv[2] + "/" : root;
const st = await studio();
const page = await st.open(lib + "characters/hollowed-townie/export/hollowed-townie.glb", [64, 64]);
const { clips } = await page.call("info");
const GAME = { Townie_Shamble: 1.0, Townie_Pursue: 2.7 };     // m/s the game moves the actor during the clip
const report = {};
for (const [clip, seconds] of Object.entries(clips)) {
  if (clip === "Townie_Death") continue;
  const dt = 1 / 30, n = Math.round(seconds / dt), speed = GAME[clip] ?? 0;
  const samples = [];
  for (let i = 0; i <= n; i++) samples.push(await page.call("joints", { clip, time: i * dt }, ["Foot.L", "Foot.R"]));
  const slides = [];
  for (const side of [0, 1]) {
    const floor = Math.min(...samples.map((s) => s[side][1]));
    for (let i = 1; i <= n; i++) {
      const a = samples[i - 1][side], b = samples[i][side];
      if (a[1] < floor + 0.006 && b[1] < floor + 0.006)          // planted in both samples
        slides.push(Math.hypot((b[0] - a[0]) / dt, (b[2] - a[2]) / dt + speed));    // forward is +Z
    }
  }
  report[clip] = { ground_speed_mps: speed, planted_samples: slides.length,
    mean_slide_mps: +(slides.reduce((s, v) => s + v, 0) / Math.max(1, slides.length)).toFixed(3),
    max_slide_mps: +Math.max(0, ...slides).toFixed(3) };
}
console.table(report);
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(report, null, 2) + "\n");
await st.close();
