// Renders the exported GLBs in headless Chromium with Babylon.js.  Usage: node render.mjs [weapon|townie]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const here = fileURLToPath(new URL("./", import.meta.url));
const root = here + "../../";
const bundle = (await build({ entryPoints: [here + "page.mjs"], bundle: true, write: false, format: "iife", logLevel: "error" })).outputFiles[0].text;
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

async function run(glb, outDir, size, shots) {
  const page = await browser.newPage({ viewport: { width: size[0], height: size[1] } });
  page.on("pageerror", (e) => console.error("page error:", e.message));
  await page.route("http://asset.local/**", (route) => {
    const u = route.request().url();
    if (u.endsWith(".glb")) return route.fulfill({ body: readFileSync(root + glb), contentType: "model/gltf-binary" });
    if (u.endsWith("page.js")) return route.fulfill({ body: bundle, contentType: "text/javascript" });
    return route.fulfill({ contentType: "text/html", body: `<body style="margin:0"><canvas width="${size[0]}" height="${size[1]}"></canvas><script src="page.js"></script>` });
  });
  await page.goto("http://asset.local/index.html");
  await page.evaluate(() => window.setup("http://asset.local/model.glb"));
  mkdirSync(root + outDir, { recursive: true });
  for (const [name, spec] of Object.entries(shots)) {
    const data = await page.evaluate((s) => window.shot(s), spec);
    writeFileSync(`${root}${outDir}/${name}.png`, Buffer.from(data.split(",")[1], "base64"));
    console.log("rendered", outDir, name);
  }
  await page.close();
}

const which = process.argv[2];
if (!which || which === "weapon") {
  const target = [0, -0.032, 0.004];
  await run("weapons/sidearms/huerfano-45/export/huerfano45.glb", "weapons/sidearms/huerfano-45/previews/babylon", [1200, 800], {
    left: { dir: [-1, 0, 0], target, dist: 1, ortho: 0.32 },
    hero: { dir: [-1, 0.38, 0.75], target, dist: 1.0 },
    // eye position of the game's viewmodel rest pose (x 0.2, y -0.17, z 0.34), vertical FOV 70 deg
    firstperson: { dir: [0, 0, -1], target: [-0.2, 0.17, 0.66], dist: 1.0, fov: 1.2217 },
  });
}
if (!which || which === "townie") {
  const full = { target: [0, 0.82, 0.04], dist: 5.6 };
  const front34 = [-0.65, 0.06, 1];
  const side = [-1, 0.04, 0.12];
  await run("characters/hollowed-townie/export/hollowed-townie.glb", "characters/hollowed-townie/previews/babylon", [600, 760], {
    bind: { dir: front34, ...full },
    face: { dir: [-0.25, 0, 1], target: [-0.015, 1.5, 0.12], dist: 1.4 },
    idle: { dir: front34, ...full, clip: "Townie_Idle", time: 2.65 },
    shamble_a: { dir: side, ...full, clip: "Townie_Shamble", time: 0 },
    shamble_b: { dir: side, ...full, clip: "Townie_Shamble", time: 0.8 },
    detect: { dir: front34, ...full, clip: "Townie_Detect", time: 0.3 },
    investigate: { dir: front34, ...full, clip: "Townie_Investigate", time: 0.8 },
    attack_windup: { dir: side, ...full, target: [0, 0.95, 0.04], dist: 6.4, clip: "Townie_Attack", time: 0.58 },
    attack_strike: { dir: side, ...full, clip: "Townie_Attack", time: 0.74 },
    hurt: { dir: front34, ...full, clip: "Townie_Hurt", time: 0.08 },
    death_buckle: { dir: side, ...full, clip: "Townie_Death", time: 0.6 },
    death_end: { dir: [-1, 0.45, 0.2], target: [0, 0.2, 0.05], dist: 9, clip: "Townie_Death", time: 1.4 },
  });
}
await browser.close();
