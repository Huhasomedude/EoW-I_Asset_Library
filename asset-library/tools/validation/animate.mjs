// Records real animation playback of the exported GLB in Babylon.js to MP4 (3/4 view | side view).
// Locomotion clips travel over 0.5 m floor tiles at their authored speed, so foot skate is visible.
// Usage: node animate.mjs [clip-name-part | transitions]   (needs ffmpeg)
import { rmSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { studio, save, root } from "./studio.mjs";

const FPS = 30;
const base = root + "characters/hollowed-townie/";
const out = base + "animations";
mkdirSync(out, { recursive: true });
const SPEED = { Townie_Shamble: 1.0, Townie_Pursue: 2.7 };
const views = [
  { dir: [-0.6, 0.12, 1], target: [0, 0.82, 0.08], dist: 6.3 },
  { dir: [-1, 0.07, 0], target: [0, 0.82, 0.15], dist: 6.3 },
];
const deathViews = views.map((v) => ({ ...v, target: [0, 0.6, 0.3], dist: 8.6, dir: [v.dir[0], 0.35, v.dir[2]] }));

const st = await studio();
const page = await st.open(base + "export/hollowed-townie.glb", [400, 520]);
const { clips } = await page.call("info");

async function record(name, frames, { repeat = 1 } = {}) {
  const dir = `${tmpdir()}/eow-anim-${name}`;
  rmSync(dir, { recursive: true, force: true });
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    for (let v = 0; v < 2; v++)
      save(`${dir}/${v}_${String(i).padStart(4, "0")}.png`, await page.call("shot", { ...(f.views ?? views)[v], anim: f.anim, ground: f.ground, frames: 1 }));
  }
  const tmp = `${dir}/once.mp4`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", `${dir}/0_%04d.png`, "-framerate", String(FPS), "-i", `${dir}/1_%04d.png`,
    "-filter_complex", "hstack", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "25", tmp]);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-stream_loop", String(repeat - 1), "-i", tmp, "-c", "copy", "-movflags", "+faststart", `${out}/${name}.mp4`]);
  rmSync(dir, { recursive: true, force: true });
  console.log("recorded", name, frames.length, "frames");
}

const only = process.argv[2]?.toLowerCase();
const wanted = (n) => !only || n.toLowerCase().includes(only);

for (const [clip, seconds] of Object.entries(clips)) {
  if (!wanted(clip)) continue;
  const short = clip.replace("Townie_", "").toLowerCase();
  const loop = ["idle", "shamble", "pursue", "investigate"].includes(short);
  const n = Math.round(seconds * FPS) + (loop ? 0 : 1);
  const frames = [];
  for (let i = 0; i < n; i++)
    frames.push({ anim: { clip, time: i / FPS }, ground: ((SPEED[clip] ?? 0) * i) / FPS, views: short === "death" ? deathViews : views });
  if (!loop) for (let i = 0; i < 24; i++) frames.push(frames[n - 1]);      // hold the last pose
  await record(short, frames, { repeat: short === "shamble" || short === "pursue" ? 5 : loop ? 1 : 2 });
}

if (wanted("transitions")) {
  // A plausible encounter, cross-faded the way the game would do it: [clip, seconds shown, blend-in seconds]
  const script = [["Townie_Idle", 1.8, 0], ["Townie_Detect", 1.1, 0.06], ["Townie_Pursue", 1.45, 0.2], ["Townie_Attack", 1.9, 0.12],
    ["Townie_Shamble", 1.2, 0.25], ["Townie_Hurt", 0.33, 0.04], ["Townie_Shamble", 1.0, 0.15], ["Townie_Death", 2.0, 0.08]];
  const loopers = ["Townie_Idle", "Townie_Shamble", "Townie_Pursue"];
  const at = (clip, t) => ({ clip, time: loopers.includes(clip) ? t % clips[clip] : Math.min(t, clips[clip]) });
  const frames = [];
  let prev = null, travel = 0;
  for (const [clip, secs, blend] of script) {
    const n = Math.round(secs * FPS);
    for (let i = 0; i < n; i++) {
      const t = i / FPS;
      const w = prev && t < blend ? t / blend : 1;
      const anim = w < 1 ? { a: at(prev.clip, prev.t + t), b: at(clip, t), w } : at(clip, t);
      travel += ((SPEED[clip] ?? 0) * w + (prev && w < 1 ? (SPEED[prev.clip] ?? 0) * (1 - w) : 0)) / FPS;
      frames.push({ anim, ground: travel, views: clip === "Townie_Death" ? deathViews : views });
    }
    prev = { clip, t: n / FPS };
  }
  await record("transitions", frames);
}
await st.close();
