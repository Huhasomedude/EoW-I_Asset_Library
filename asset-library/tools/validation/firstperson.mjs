// First-person framing study with Comrade Game's real viewmodel transform (weapon root parented to the camera).
// Separates the three causes: model origin, viewmodel rest transform, and camera FOV.
// Usage: node firstperson.mjs [a0-library-root]
import { writeFileSync } from "node:fs";
import { studio, save, root } from "./studio.mjs";

// Comrade Game, src/game/viewmodel/pose.ts REST; engine camera: 70 degrees vertical.
const GAME = { x: 0.2, y: -0.17, z: 0.34, yaw: -0.07, pitch: 0, roll: 0.035 };
const PROPOSED = { x: 0.185, y: -0.135, z: 0.37, yaw: 0, pitch: -0.02, roll: 0.02 };
const out = root + "weapons/sidearms/huerfano-45/previews/firstperson";
const cases = [];
if (process.argv[2]) cases.push(["1_a0-model_game-rest", process.argv[2], GAME]);
cases.push(["2_a01-model_game-rest", root, GAME], ["3_a01-model_proposed-rest", root, PROPOSED]);

const st = await studio();
const report = { game_rest: GAME, proposed_rest: PROPOSED, viewport: "1280x720", visible_surface_fraction: {}, screen_points_from_top_left: {} };
for (const [name, lib, rest] of cases) {
  const page = await st.open(lib + "/weapons/sidearms/huerfano-45/export/huerfano45.glb", [1280, 720]);
  for (const fov of [70, 90]) {
    const { image, visible, points } = await page.call("viewmodel", { fov, rest });
    report.visible_surface_fraction[`${name}_fov${fov}`] = +visible.toFixed(3);
    report.screen_points_from_top_left[`${name}_fov${fov}`] = points;
    save(`${out}/${name}_fov${fov}.png`, image);
  }
  await page.close();
}
await st.close();
writeFileSync(out + "/framing.json", JSON.stringify(report, null, 2) + "\n");
console.log(report.visible_surface_fraction, JSON.stringify(report.screen_points_from_top_left));
