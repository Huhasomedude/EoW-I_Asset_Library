// Still previews of the exported GLBs in Babylon.js.
// Usage: node render.mjs [weapon|townie]   (EOW_OUT=<dir> and EOW_ROOT=<library> override locations)
import { studio, save, root } from "./studio.mjs";

const lib = process.env.EOW_ROOT ? process.env.EOW_ROOT + "/" : root;
const which = process.argv[2];
const st = await studio();

async function run(glb, out, size, shots) {
  const page = await st.open(lib + glb, size);
  for (const [name, spec] of Object.entries(shots)) save(`${process.env.EOW_OUT ?? lib + out}/${name}.png`, await page.call("shot", spec));
  console.log("rendered", Object.keys(shots).join(" "));
  await page.close();
}

if (!which || which === "weapon") {
  const target = [0, -0.028, 0.045];
  await run("weapons/sidearms/huerfano-45/export/huerfano45.glb", "weapons/sidearms/huerfano-45/previews", [1200, 800], {
    hero: { dir: [-1, 0.38, 0.75], target, dist: 1.08 },
    left: { dir: [-1, 0, 0], target, dist: 1, ortho: 0.31 },
    right: { dir: [1, 0, 0], target, dist: 1, ortho: 0.31 },
    top: { dir: [0, 1, 0.001], target, dist: 1, ortho: 0.31 },
    rear34: { dir: [-0.6, 0.45, -1], target, dist: 1.15 },
    muzzle: { dir: [-0.45, 0.12, 1], target, dist: 1.0 },
    grip_detail: { dir: [-1, 0.1, -0.15], target: [0, -0.052, -0.045], dist: 0.55 },
    plate_detail: { dir: [-1, 0.06, 0.1], target: [0, 0.028, 0.02], dist: 0.34 },
    tally_detail: { dir: [1, 0.1, -0.1], target: [0, -0.035, -0.04], dist: 0.42 },
  });
}
if (!which || which === "townie") {
  const full = { target: [0, 0.82, 0.04], dist: 5.6 };
  const head = [0.015, 1.51, 0.12];
  await run("characters/hollowed-townie/export/hollowed-townie.glb", "characters/hollowed-townie/previews", [720, 900], {
    hero: { dir: [-0.6, 0.08, 1], ...full },
    front: { dir: [0, 0.03, 1], ...full },
    side: { dir: [-1, 0.02, 0], ...full },
    back: { dir: [0.25, 0.08, -1], ...full },
    face: { dir: [-0.12, -0.02, 1], target: head, dist: 1.2 },
    face34: { dir: [-0.8, 0.05, 1], target: head, dist: 1.2 },
    face_profile: { dir: [-1, 0, 0.05], target: head, dist: 1.25 },
    hand: { dir: [-1, 0.1, 0.55], target: [-0.25, 0.76, 0.1], dist: 0.95 },
    shoulders_strike: { dir: [-0.8, 0.45, 0.7], target: [0, 1.15, 0.15], dist: 3.0, anim: { clip: "Townie_Attack", time: 0.74 } },
    shoulders_windup: { dir: [0.8, 0.3, 0.8], target: [0, 1.2, 0.05], dist: 3.0, anim: { clip: "Townie_Attack", time: 0.58 } },
    detect_end: { dir: [-0.35, 0, 1], target: [0, 1.3, 0.08], dist: 2.6, anim: { clip: "Townie_Detect", time: 0.6 } },
    death_end: { dir: [-1, 0.45, 0.2], target: [0, 0.2, 0.05], dist: 9, anim: { clip: "Townie_Death", time: 1.4 } },
  });
}
await st.close();
