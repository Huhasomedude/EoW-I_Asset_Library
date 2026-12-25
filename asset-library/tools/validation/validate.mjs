// Contract validation of exported GLBs in Babylon.js (NullEngine).  Usage: node validate.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { NullEngine } from "@babylonjs/core/Engines/nullEngine.js";
import { Scene } from "@babylonjs/core/scene.js";
import { LoadAssetContainerAsync } from "@babylonjs/core/Loading/sceneLoader.js";
import { Vector3 } from "@babylonjs/core/Maths/math.vector.js";
import { Engine } from "@babylonjs/core/Engines/engine.js";
import "@babylonjs/core/Animations/animatable.js";
import "@babylonjs/loaders/glTF/2.0/index.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const results = [];
const check = (asset, name, pass, detail = "") => results.push({ asset, name, pass: !!pass, detail: String(detail) });
const f3 = (v) => `(${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)})`;

async function load(file) {
  const scene = new Scene(new NullEngine());
  const container = await LoadAssetContainerAsync(new Uint8Array(readFileSync(root + file)), scene, { pluginExtension: ".glb" });
  container.addAllToScene();
  container.animationGroups.forEach((g) => g.stop());
  const node = (n) => [...scene.transformNodes, ...scene.meshes].find((t) => t.name === n);
  const pos = (n) => {
    const t = node(n);
    const chain = [];
    for (let p = t; p; p = p.parent) chain.unshift(p);
    chain.forEach((p) => p.computeWorldMatrix(true));
    return t.getAbsolutePosition().clone();
  };
  return { scene, container, node, pos };
}

{
  const a = "huerfano-45";
  const { container, node, pos, scene } = await load("weapons/sidearms/huerfano-45/export/huerfano45.glb");
  for (const n of ["Huerfano45", "body", "slide", "barrel", "magazine", "trigger", "hammer", "socket_muzzle", "socket_eject",
    "socket_grip_r", "socket_grip_l", "socket_magwell", "socket_sight_rear", "socket_sight_front",
    "socket_trigger", "socket_slide_grab_l", "socket_slide_grab_r", "socket_mag_grab"]) check(a, `node ${n}`, node(n));
  const muzzle = pos("socket_muzzle");
  check(a, "muzzle points +Z", muzzle.z > 0.1 && Math.abs(muzzle.x) < 0.001, f3(muzzle));
  check(a, "bore axis 27 mm above origin", Math.abs(muzzle.y - 0.027) < 0.001, muzzle.y.toFixed(4));
  check(a, "ejection socket on +X (right)", pos("socket_eject").x > 0.01, f3(pos("socket_eject")));
  const sr = pos("socket_sight_rear"), sf = pos("socket_sight_front");
  check(a, "sight line parallel to bore", Math.abs(sr.y - sf.y) < 0.001, `${sr.y.toFixed(4)} / ${sf.y.toFixed(4)}`);
  const gz = pos("socket_grip_r").z, tz = pos("socket_trigger").z;
  check(a, "origin matches the game viewmodel (grip and trigger z)", Math.abs(gz + 0.043) < 0.012 && Math.abs(tz - 0.016) < 0.012, `grip ${gz.toFixed(3)}, trigger ${tz.toFixed(3)}`);
  const meshes = scene.meshes.filter((m) => m.getTotalVertices() > 0);
  const tris = meshes.reduce((s, m) => s + m.getTotalIndices() / 3, 0);
  check(a, "viewmodel triangles <= 55k", tris <= 55000, tris);
  check(a, "one baked PBR material plus two flat stamp materials", container.materials.length <= 3, container.materials.map((m) => m.name));
  check(a, "tangents on all meshes", meshes.every((m) => m.isVerticesDataPresent("tangent")));
}

{
  const a = "hollowed-townie";
  const { container, pos, scene } = await load("characters/hollowed-townie/export/hollowed-townie.glb");
  const bones = container.skeletons.flatMap((s) => s.bones.map((b) => b.name));
  const need = ["Root", "Pelvis", "Spine", "Chest", "Neck", "Head", "Jaw",
    ...["L", "R"].flatMap((s) => ["Shoulder", "UpperArm", "Forearm", "Hand", "Thigh", "Shin", "Foot"].map((b) => `${b}.${s}`))];
  check(a, "skeleton has the 21 core bones plus Eye.L/R and Lid.L/R", [...need, "Eye.L", "Eye.R", "Lid.L", "Lid.R"].every((n) => bones.includes(n)), `${new Set(bones).size} unique`);
  check(a, "left hand on -X when facing +Z", pos("Hand.L").x < -0.1 && pos("Hand.R").x > 0.1, `L ${f3(pos("Hand.L"))}  R ${f3(pos("Hand.R"))}`);
  check(a, "faces +Z (head ahead of pelvis)", pos("Head").z > pos("Pelvis").z + 0.03, `head ${f3(pos("Head"))}`);
  const meshes = scene.meshes.filter((m) => m.getTotalVertices() > 0);
  const tris = meshes.reduce((s, m) => s + m.getTotalIndices() / 3, 0);
  check(a, "triangles <= 80k", tris <= 80000, tris);
  const groups = Object.fromEntries(container.animationGroups.map((g) => [g.name, g]));
  const clips = { Townie_Idle: 4.0, Townie_Shamble: 1.0, Townie_Pursue: 0.733, Townie_Detect: 0.6, Townie_Investigate: 3.2, Townie_Attack: 1.94, Townie_Hurt: 0.35, Townie_Death: 1.4 };
  const sample = (g, t, bone) => {
    g.start(false); g.pause();
    const fps = g.targetedAnimations[0].animation.framePerSecond;
    g.goToFrame(Math.min(g.to, g.from + t * fps));
    const p = pos(bone);
    g.stop();
    return p;
  };
  for (const [name, seconds] of Object.entries(clips)) {
    const g = groups[name];
    check(a, `clip ${name}`, g, g ? "" : "missing");
    if (!g) continue;
    const len = (g.to - g.from) / g.targetedAnimations[0].animation.framePerSecond;
    check(a, `${name} duration ${seconds}s`, Math.abs(len - seconds) < 0.05, len.toFixed(3));
    let moved = 0;
    const first = sample(g, 0, "Hand.R");
    for (let i = 1; i < 12; i++) moved = Math.max(moved, Vector3.Distance(first, sample(g, (len * i) / 12, "Hand.R")));
    check(a, `${name} moves the rig`, moved > 0.01, `right hand travels ${moved.toFixed(3)} m`);
  }
  const feet = JSON.parse(readFileSync(root + "tools/validation/feet-report.json", "utf8"));
  for (const clip of ["Townie_Idle", "Townie_Investigate", "Townie_Shamble", "Townie_Pursue"])
    check(a, `${clip} planted feet slide < 0.05 m/s`, feet[clip].mean_slide_mps < 0.05, `${feet[clip].mean_slide_mps} (run feet.mjs first)`);
  const turn = (bone, t) => {
    const g = groups.Townie_Detect;
    const q = () => scene.transformNodes.find((n) => n.name === bone).rotationQuaternion.clone();
    g.start(false); g.pause(); g.goToFrame(g.from); const a0 = q();
    g.goToFrame(g.from + t * g.targetedAnimations[0].animation.framePerSecond); const a1 = q(); g.stop();
    return 2 * Math.acos(Math.min(1, Math.abs(a0.x * a1.x + a0.y * a1.y + a0.z * a1.z + a0.w * a1.w))) * 180 / Math.PI;
  };
  const h = turn("Head", 0.2), c = turn("Chest", 0.2);
  check(a, "detect is head-first (at 0.2 s the head has turned, the chest has not)", h > 8 && c < 1, `head ${h.toFixed(1)} deg, chest ${c.toFixed(1)} deg`);
  const dead = sample(groups.Townie_Death, 1.4, "Head");
  check(a, "death ends with head below 0.4 m, forward", dead.y < 0.4 && dead.z > 0.3, f3(dead));
  const wind = sample(groups.Townie_Attack, 0.58, "Hand.R"), hit = sample(groups.Townie_Attack, 0.74, "Hand.R");
  check(a, "attack: hand travels forward at the 0.6-0.74 s strike", hit.z - wind.z > 0.25, `windup ${f3(wind)} strike ${f3(hit)}`);
}

const report = { babylon: Engine.Version, date: new Date().toISOString().slice(0, 10), passed: results.filter((r) => r.pass).length, total: results.length, results };
writeFileSync(root + "tools/validation/report.json", JSON.stringify(report, null, 2) + "\n");
for (const r of results) console.log(r.pass ? "PASS" : "FAIL", r.asset, "|", r.name, "|", r.detail);
console.log(`${report.passed}/${report.total} (Babylon ${report.babylon})`);
process.exit(report.passed === report.total ? 0 : 1);
