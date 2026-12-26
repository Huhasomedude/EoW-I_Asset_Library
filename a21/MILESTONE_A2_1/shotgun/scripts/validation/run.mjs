// node run.mjs  -> contract checks, Babylon stills, first-person studies, clip videos. Needs ffmpeg in FFMPEG.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { open, save, root } from "./studio.mjs";

const stats = JSON.parse(readFileSync(root + "metadata/stats.json"));
const s = await open(1600, 900);
const info = await s.call("info");
const checks = [];
const check = (name, ok, detail = "") => checks.push({ name, ok: !!ok, detail: String(detail) });
const near = (a, b, e = 0.001) => a.every((v, i) => Math.abs(v - b[i]) <= e);

check("GLB loads in Babylon.js 9.40.0", info.triangles > 0);
check("triangles within 55k first-person budget", info.triangles <= 55000, info.triangles);
check("triangles match build stats", info.triangles === stats.triangles, `${info.triangles} / ${stats.triangles}`);
check("three textures (base, normal, ORM) in one set", info.textures >= 3, info.textures);
check("materials use M_S12_ prefix", info.materials.every((m) => m.startsWith("M_S12_")), info.materials.join(" "));
check("every mesh has UVs", info.hasUv);
check("every mesh has tangents", info.hasTangents);
check("no hand geometry in the asset", !info.names.some((n) => /hand|arm_|finger/i.test(n)));
for (const node of stats.nodes) check(`node ${node}`, info.names.includes(node));
check("ten sockets", Object.keys(info.sockets).length === 10, Object.keys(info.sockets).length);
for (const sk of stats.sockets) {
  const got = info.sockets[sk.name];
  check(`${sk.name} position`, got && near(got.p, sk.babylon), got && got.p.map((v) => v.toFixed(4)).join(", "));
  check(`${sk.name} parent ${sk.parent}`, got && got.parent === sk.parent, got && got.parent);
}
check("origin is the primary grip", near(info.sockets.socket_grip_r.p, [0, 0, 0]));
check("muzzle is forward (+Z)", info.sockets.socket_muzzle.p[2] > 0.69);
check("butt is rearward (-Z)", info.sockets.socket_stock.p[2] < -0.3);
check("overall length 1.02-1.06 m", info.max[2] - info.min[2] > 1.02 && info.max[2] - info.min[2] < 1.06, (info.max[2] - info.min[2]).toFixed(4));
check("clips are exactly S12_Pump and S12_Trigger", Object.keys(info.clips).sort().join() === "S12_Pump,S12_Trigger", Object.keys(info.clips));
check("pump clip 0.73 s", Math.abs(info.clips.S12_Pump.seconds - 0.7333) < 0.02, info.clips.S12_Pump.seconds.toFixed(3));
check("trigger clip 0.33 s", Math.abs(info.clips.S12_Trigger.seconds - 0.3333) < 0.02, info.clips.S12_Trigger.seconds.toFixed(3));
check("pump clip moves only the pump", info.clips.S12_Pump.targets.join() === "pump", info.clips.S12_Pump.targets);
check("trigger clip moves only the trigger", info.clips.S12_Trigger.targets.join() === "trigger", info.clips.S12_Trigger.targets);
const a = await s.call("probe", "S12_Pump", 0), b = await s.call("probe", "S12_Pump", 0.3), c = await s.call("probe", "S12_Pump", 0.7333);
check("support socket travels 85 mm with the pump", Math.abs(a.support[2] - b.support[2] - 0.085) < 0.001, (a.support[2] - b.support[2]).toFixed(4));
check("support socket returns to rest", near(a.support, c.support));
check("primary grip stays still during pump", near(a.grip, b.grip));
const t0 = await s.call("probe", "S12_Trigger", 0), t1 = await s.call("probe", "S12_Trigger", 0.13);
check("trigger rotates", Math.abs(t0.trigger[0] - t1.trigger[0]) > 0.05);
const ix = JSON.parse(readFileSync(root + "metadata/intersections.json"));
check("no unintended moving-part intersections (Blender BVH)", Object.keys(ix.unexpected).length === 0, JSON.stringify(ix.unexpected));

// stills
const out = root + "previews/babylon/";
const rest = ["S12_Pump", 0];
for (const [name, al, be, r, tgt] of [["three_quarter", Math.PI - 0.62, 1.34, 1.35, [0, 0.02, 0.17]], ["side_left", Math.PI, 1.5708, 1.3, [0, 0.02, 0.18]],
  ["rear_right", -0.6, 1.22, 1.35, [0, 0.02, 0.14]], ["front_head", Math.PI - 1.15, 1.3, 0.8, [0, 0.05, 0.56]], ["grip_close", Math.PI - 0.15, 1.45, 0.62, [0, 0.02, 0.02]],
  ["top", Math.PI, 0.15, 1.3, [0, 0.02, 0.18]]]) save(out + name + ".png", await s.call("orbitShot", al, be, r, tgt, false, ...rest));
for (const [name, al, be] of [["hands_left", Math.PI, 1.5], ["hands_three_quarter", Math.PI - 0.7, 1.25], ["hands_right", 0.25, 1.4]])
  save(root + "previews/first_person/placeholder_" + name + ".png", await s.call("orbitShot", al, be, 1.55, [0, -0.04, 0.1], true, ...rest));

// provisional first person: camera space +x right, +y up, +z forward, 70 degrees vertical, as Comrade Game's pose.ts
const REST = { position: [0.2, -0.155, 0.3], yaw: -0.1, roll: 0.04 };
const framing = { status: "provisional - do not finalise before real hands exist", verticalFovDeg: 70, aspect: "16:9", rest: REST, screenFractions: {} };
for (const [name, pos, yaw, roll, hands] of [["weapon_only", REST.position, REST.yaw, REST.roll, false], ["with_placeholder_hands", REST.position, REST.yaw, REST.roll, true],
  ["comparison_pistol_rest", [0.2, -0.17, 0.34], -0.07, 0.035, false]]) {
  const res = await s.call("fpShot", pos, yaw, roll, hands, ...rest);
  save(root + "previews/first_person/" + name + ".png", res.url);
  framing.screenFractions[name] = { grip: res.grip, support: res.support, muzzle: res.muzzle };
}
writeFileSync(root + "metadata/first_person.json", JSON.stringify(framing, null, 2));
await s.close();

const report = { engine: "@babylonjs/core 9.40.0 + loaders 9.40.0, headless Chromium (SwiftShader)", passed: checks.filter((x) => x.ok).length, total: checks.length, checks };
writeFileSync(root + "metadata/validation.json", JSON.stringify(report, null, 2));
console.log("VALIDATION", report.passed, "/", report.total, JSON.stringify(checks.filter((x) => !x.ok)));

// videos: twice at real speed, once at quarter speed
const v = await open(960, 540);
mkdirSync(root + "previews/animation", { recursive: true });
const times = (dur) => {
  const real = Array.from({ length: Math.round(dur * 30) + 1 }, (_, i) => i / 30), hold = Array(9).fill(0);
  const slow = Array.from({ length: Math.round(dur * 120) + 1 }, (_, i) => i / 120);
  return [...hold, ...real, ...hold, ...real, ...hold, ...slow, ...hold];
};
for (const [name, clip, dur, shot] of [
  ["pump_three_quarter", "S12_Pump", 0.7333, (t) => v.call("orbitShot", Math.PI - 0.55, 1.32, 1.25, [0, 0.02, 0.18], false, "S12_Pump", t)],
  ["pump_side_with_hands", "S12_Pump", 0.7333, (t) => v.call("orbitShot", Math.PI, 1.55, 1.4, [0, -0.02, 0.15], true, "S12_Pump", t)],
  ["pump_first_person", "S12_Pump", 0.7333, async (t) => (await v.call("fpShot", REST.position, REST.yaw, REST.roll, true, "S12_Pump", t)).url],
  ["trigger_close", "S12_Trigger", 0.3333, (t) => v.call("orbitShot", Math.PI, 1.55, 0.42, [0, 0.01, 0.05], false, "S12_Trigger", t)],
]) {
  const tmp = `/tmp/frames_${name}/`;
  rmSync(tmp, { recursive: true, force: true });
  const cache = new Map();
  let i = 0;
  for (const t of times(dur)) {
    if (!cache.has(t)) cache.set(t, await shot(t));
    save(`${tmp}${String(i++).padStart(4, "0")}.png`, cache.get(t));
  }
  execFileSync(process.env.FFMPEG, ["-y", "-loglevel", "error", "-framerate", "30", "-i", tmp + "%04d.png", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23",
    root + `previews/animation/${name}.mp4`]);
  console.log("video", name, i, "frames");
}
await v.close();
