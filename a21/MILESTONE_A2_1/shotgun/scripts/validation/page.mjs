// Browser side: loads the exported GLB in Babylon.js 9.40.0. Placeholder hands exist only here, never in the asset.
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Vector3, Color3, Color4, Matrix, Quaternion } from "@babylonjs/core/Maths/math";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { EquiRectangularCubeTexture } from "@babylonjs/core/Materials/Textures/equiRectangularCubeTexture";
import { LoadAssetContainerAsync } from "@babylonjs/core/Loading/sceneLoader";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import "@babylonjs/core/Animations/animatable";
import "@babylonjs/loaders/glTF/2.0";

function studioImage() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#9aa3ad"); sky.addColorStop(0.5, "#55585c"); sky.addColorStop(1, "#1d1a17");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512); g.filter = "blur(10px)";
  for (const [x, y, w, h, col] of [[120, 110, 150, 130, "#fff4e2"], [520, 90, 90, 200, "#dbe6ff"], [800, 150, 120, 80, "#fff"], [360, 20, 200, 60, "#fff"]]) { g.fillStyle = col; g.fillRect(x, y, w, h); }
  return c.toDataURL("image/png");
}

let engine, scene, orbit, eye, group, hands, asset, byName = {}, clips = {}, marker;

function capsule(parent, a, b, r, mat) {
  const d = b.subtract(a), len = d.length();
  const m = MeshBuilder.CreateCapsule("placeholder", { height: len + 2 * r, radius: r, tessellation: 16 }, scene);
  m.position = a.add(b).scale(0.5);
  const q = new Quaternion(); Quaternion.FromUnitVectorsToRef(Vector3.Up(), d.normalize(), q); m.rotationQuaternion = q;
  m.material = mat; m.parent = parent; return m;
}

// Babylon asset space: x = the weapon's right, y up, z forward.
function makeHands() {
  const mat = new PBRMaterial("M_Placeholder", scene);
  mat.albedoColor = new Color3(0.20, 0.34, 0.42); mat.roughness = 0.8; mat.metallic = 0;
  const V = (x, y, z) => new Vector3(x, y, z);
  const chain = (p, pts, r) => pts.slice(1).forEach((b, i) => capsule(p, pts[i], b, r, mat));
  const right = new TransformNode("placeholder_hand_r", scene);
  chain(right, [V(0.028, 0.012, -0.022), V(0.030, -0.035, -0.040)], 0.017);
  chain(right, [V(0.024, 0.006, -0.038), V(0.000, -0.004, -0.043), V(-0.014, 0.012, -0.024)], 0.012);
  for (const y of [-0.006, -0.027, -0.047]) chain(right, [V(0.026, y, -0.012 + y * 0.4), V(0.012, y - 0.003, 0.024 + y * 0.45), V(-0.016, y - 0.004, 0.016 + y * 0.45)], 0.0095);
  chain(right, [V(0.024, 0.024, -0.002), V(0.026, 0.020, 0.030), V(0.018, 0.012, 0.047)], 0.0088);
  chain(right, [V(0.034, -0.045, -0.055), V(0.095, -0.135, -0.270)], 0.033);
  right.parent = byName.socket_grip_r;
  const left = new TransformNode("placeholder_hand_l", scene);   // socket is just under the pump
  chain(left, [V(-0.010, -0.020, -0.040), V(-0.004, -0.018, 0.035)], 0.017);
  for (const z of [-0.030, -0.008, 0.015, 0.037]) chain(left, [V(-0.006, -0.015, z), V(0.028, -0.006, z), V(0.038, 0.024, z)], 0.0095);
  chain(left, [V(-0.022, -0.012, -0.034), V(-0.038, 0.014, -0.012), V(-0.038, 0.028, 0.016)], 0.0105);
  chain(left, [V(-0.022, -0.036, -0.055), V(-0.170, -0.150, -0.250)], 0.033);
  left.parent = byName.socket_grip_l;
  return [right, left];
}

window.setup = async (url) => {
  const canvas = document.querySelector("canvas");
  engine = new Engine(canvas, true, { preserveDrawingBuffer: true });
  scene = new Scene(engine);
  scene.clearColor = new Color4(0.23, 0.25, 0.27, 1);
  scene.environmentTexture = new EquiRectangularCubeTexture(studioImage(), scene, 256, false, true);
  scene.environmentIntensity = 1.5;
  const key = new DirectionalLight("key", new Vector3(-0.5, -0.8, 0.5), scene); key.intensity = 2.6; key.diffuse = new Color3(1, 0.94, 0.86);
  const fill = new DirectionalLight("fill", new Vector3(0.8, -0.2, -0.5), scene); fill.intensity = 0.8;
  orbit = new ArcRotateCamera("orbit", 0, 1.4, 1.5, Vector3.Zero(), scene); orbit.minZ = 0.02;
  eye = new FreeCamera("fp", Vector3.Zero(), scene); eye.minZ = 0.05; eye.fov = (70 * Math.PI) / 180;
  asset = await LoadAssetContainerAsync(url, scene, { pluginExtension: ".glb" });
  asset.addAllToScene();
  for (const n of [...asset.transformNodes, ...asset.meshes]) byName[n.name] = n;
  group = new TransformNode("viewmodel", scene);
  asset.rootNodes[0].parent = group;
  for (const g of asset.animationGroups) { g.stop(); clips[g.name] = g; }
  hands = makeHands();
  await scene.whenReadyAsync();
};

const pose = (name, seconds) => {
  const g = clips[name], fps = g.targetedAnimations[0].animation.framePerSecond;
  g.start(false, 1, g.from, g.to); g.pause(); g.goToFrame(Math.min(g.to, seconds * fps));
  scene.animationsEnabled = true;
};
const world = (n) => { byName[n].computeWorldMatrix(true); const p = byName[n].getAbsolutePosition(); return [p.x, p.y, p.z]; };
const flush = () => { scene.meshes.forEach((m) => m.computeWorldMatrix(true)); scene.render(); scene.render(); return document.querySelector("canvas").toDataURL("image/png"); };

window.api = {
  info() {
    scene.render();
    const meshes = asset.meshes.filter((m) => m.getTotalVertices() > 0);
    let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const m of meshes) { m.computeWorldMatrix(true); const b = m.getBoundingInfo().boundingBox;
      ["x", "y", "z"].forEach((k, i) => { min[i] = Math.min(min[i], b.minimumWorld[k]); max[i] = Math.max(max[i], b.maximumWorld[k]); }); }
    const names = Object.keys(byName);
    return {
      triangles: meshes.reduce((n, m) => n + m.getTotalIndices() / 3, 0),
      names, materials: [...new Set(meshes.map((m) => m.material.name))],
      textures: asset.textures.length, min, max,
      sockets: Object.fromEntries(names.filter((n) => n.startsWith("socket_")).map((n) => [n, { p: world(n), parent: byName[n].parent.name }])),
      clips: Object.fromEntries(Object.entries(clips).map(([k, g]) => [k, { seconds: (g.to - g.from) / g.targetedAnimations[0].animation.framePerSecond, targets: [...new Set(g.targetedAnimations.map((t) => t.target.name))] }])),
      hasTangents: meshes.every((m) => m.isVerticesDataPresent("tangent")), hasUv: meshes.every((m) => m.isVerticesDataPresent("uv")),
    };
  },
  probe(clip, t) { pose(clip, t); scene.render(); byName.trigger.computeWorldMatrix(true);
    const q = byName.trigger.rotationQuaternion; return { support: world("socket_grip_l"), grip: world("socket_grip_r"), trigger: [q.x, q.y, q.z, q.w] }; },
  orbitShot(alpha, beta, radius, target, showHands, clip, t) {
    scene.activeCamera = orbit; group.position.setAll(0); group.rotation.setAll(0);
    hands.forEach((h) => h.setEnabled(showHands));
    if (clip) pose(clip, t);
    orbit.setTarget(new Vector3(...target)); orbit.alpha = alpha; orbit.beta = beta; orbit.radius = radius; orbit.fov = 0.55;
    return flush();
  },
  fpShot(pos, yaw, roll, showHands, clip, t) {
    scene.activeCamera = eye; group.position.set(...pos); group.rotation.set(0, yaw, roll);
    hands.forEach((h) => h.setEnabled(showHands));
    if (clip) pose(clip, t);
    const url = flush();
    const screen = (n) => { byName[n].computeWorldMatrix(true); const p = Vector3.Project(byName[n].getAbsolutePosition(), Matrix.Identity(), scene.getTransformMatrix(), eye.viewport.toGlobal(1000, 1000)); return [Math.round(p.x) / 1000, Math.round(p.y) / 1000]; };
    return { url, grip: screen("socket_grip_r"), support: screen("socket_grip_l"), muzzle: screen("socket_muzzle") };
  },
};
