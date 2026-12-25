// Browser side of the studio: loads a GLB with Babylon.js 9.40.0 and poses it for capture.
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { Vector3, Color3, Color4, Matrix, Quaternion } from "@babylonjs/core/Maths/math";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { EquiRectangularCubeTexture } from "@babylonjs/core/Materials/Textures/equiRectangularCubeTexture";
import { LoadAssetContainerAsync } from "@babylonjs/core/Loading/sceneLoader";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { VertexBuffer } from "@babylonjs/core/Buffers/buffer";
import "@babylonjs/core/Animations/animatable";
import "@babylonjs/core/Materials/PBR/pbrMaterial";
import "@babylonjs/loaders/glTF/2.0";

function studioImage() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#9aa3ad"); sky.addColorStop(0.5, "#55585c"); sky.addColorStop(1, "#1d1a17");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  g.filter = "blur(10px)";
  for (const [x, y, w, h, col] of [[120, 110, 150, 130, "#fff4e2"], [520, 90, 90, 200, "#dbe6ff"], [800, 150, 120, 80, "#ffffff"], [360, 20, 200, 60, "#ffffff"]]) {
    g.fillStyle = col; g.fillRect(x, y, w, h);
  }
  return c.toDataURL("image/png");
}

window.setup = async (url) => {
  const canvas = document.querySelector("canvas");
  const engine = new Engine(canvas, true, { preserveDrawingBuffer: true });
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.23, 0.25, 0.27, 1);
  scene.environmentTexture = new EquiRectangularCubeTexture(studioImage(), scene, 256, false, true);
  scene.environmentIntensity = 1.5;
  const key = new DirectionalLight("key", new Vector3(-0.5, -0.8, -0.6), scene);
  key.intensity = 2.8; key.diffuse = new Color3(1, 0.94, 0.86);
  const orbit = new ArcRotateCamera("cam", 0, 1.4, 1, Vector3.Zero(), scene);
  orbit.minZ = 0.01;
  const eye = new FreeCamera("first-person", Vector3.Zero(), scene);
  eye.minZ = 0.05;
  const container = await LoadAssetContainerAsync(url, scene, { pluginExtension: ".glb" });
  container.addAllToScene();
  // Skinned meshes keep their bind-pose bounds: without this Babylon culls e.g. the head during Death.
  container.meshes.forEach((m) => { if (m.skeleton) m.alwaysSelectAsActiveMesh = true; });
  container.animationGroups.forEach((g) => g.stop());
  const holder = new TransformNode("holder", scene);
  container.meshes.filter((m) => !m.parent).forEach((m) => { m.parent = holder; });

  // floor tiles, 0.5 m: they slide under a walking character so foot skate is visible
  const floor = new TransformNode("floor", scene);
  floor.setEnabled(false);
  const mat = new StandardMaterial("floorMat", scene);
  mat.disableLighting = true; mat.emissiveColor = new Color3(0.36, 0.37, 0.38);
  for (let i = -16; i <= 16; i++) {
    for (const along of [true, false]) {
      const line = MeshBuilder.CreateGround("l", { width: along ? 0.008 : 8, height: along ? 16 : 0.008 }, scene);
      line.material = mat; line.parent = floor;
      line.position.set(along ? i * 0.5 : 0, -0.001, along ? 0 : i * 0.5);
    }
  }

  const groups = Object.fromEntries(container.animationGroups.map((g) => [g.name, g]));
  const nodes = container.transformNodes.concat(container.meshes).filter((n) => n.rotationQuaternion);
  const length = (name) => { const g = groups[name]; return (g.to - g.from) / g.targetedAnimations[0].animation.framePerSecond; };
  const evaluate = (clip, time) => {
    const g = groups[clip];
    g.start(false, 1, g.from, g.to); g.pause();
    g.goToFrame(Math.min(g.to, g.from + time * g.targetedAnimations[0].animation.framePerSecond));
    g.stop();
  };
  const snapshot = () => nodes.map((n) => [n.rotationQuaternion.clone(), n.position.clone()]);
  const rest = snapshot();
  const restore = (s) => nodes.forEach((n, i) => { n.rotationQuaternion.copyFrom(s[i][0]); n.position.copyFrom(s[i][1]); });
  // pose = null | {clip, time} | {a:{clip,time}, b:{clip,time}, w}
  const pose = (p) => {
    restore(rest);
    if (!p) return;
    if (p.clip) return evaluate(p.clip, p.time);
    evaluate(p.a.clip, p.a.time);
    const first = snapshot();
    restore(rest);
    evaluate(p.b.clip, p.b.time);
    nodes.forEach((n, i) => {
      n.rotationQuaternion.copyFrom(Quaternion.Slerp(first[i][0], n.rotationQuaternion, p.w));
      n.position.copyFrom(Vector3.Lerp(first[i][1], n.position, p.w));
    });
  };

  const draw = async (frames) => {
    for (let i = 0; i < frames; i++) { scene.render(); await new Promise((r) => requestAnimationFrame(r)); }
    scene.render();
    return canvas.toDataURL("image/png");
  };

  window.api = {
    async shot({ dir, target, dist, fov = 0.3, ortho, anim, ground, frames = 3 }) {
      pose(anim);
      holder.position.setAll(0); holder.rotation.setAll(0);
      floor.setEnabled(ground !== undefined);
      if (ground !== undefined) floor.position.z = -(ground % 0.5);
      scene.activeCamera = orbit;
      orbit.setTarget(new Vector3(...target));
      orbit.setPosition(new Vector3(...target).add(new Vector3(...dir).normalize().scale(dist)));
      orbit.fov = fov;
      if (ortho) {
        orbit.mode = Camera.ORTHOGRAPHIC_CAMERA;
        const h = (ortho * canvas.height) / canvas.width / 2;
        orbit.orthoLeft = -ortho / 2; orbit.orthoRight = ortho / 2; orbit.orthoTop = h; orbit.orthoBottom = -h;
      } else orbit.mode = Camera.PERSPECTIVE_CAMERA;
      return draw(frames);
    },
    // The game's viewmodel: weapon root parented to the first-person camera at `rest`, vertical FOV in degrees.
    async viewmodel({ fov, rest: r }) {
      pose(null);
      floor.setEnabled(false);
      scene.activeCamera = eye;
      eye.fov = (fov * Math.PI) / 180;
      holder.position.set(r.x, r.y, r.z);
      holder.rotation.set(r.pitch, r.yaw, r.roll);
      const image = await draw(3);
      // how much of the weapon is inside the frame, from its vertices
      const vp = eye.getViewMatrix(true).multiply(eye.getProjectionMatrix(true));
      // area-weighted share of the surface inside the frame (independent of mesh density)
      let inside = 0, total = 0;
      for (const m of container.meshes) {
        const d = m.getVerticesData(VertexBuffer.PositionKind);
        if (!d) continue;
        const idx = m.getIndices();
        const world = m.computeWorldMatrix(true);
        const at = (i) => Vector3.TransformCoordinates(new Vector3(d[3 * i], d[3 * i + 1], d[3 * i + 2]), world);
        for (let t = 0; t < idx.length; t += 3) {
          const a = at(idx[t]), b = at(idx[t + 1]), c = at(idx[t + 2]);
          const area = Vector3.Cross(b.subtract(a), c.subtract(a)).length();
          const q = Vector3.TransformCoordinates(a.add(b).add(c).scale(1 / 3), vp);
          total += area;
          if (Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1) inside += area;
        }
      }
      // key points, as fractions of the screen from the top left
      const points = {};
      for (const n of ["socket_muzzle", "socket_grip_r", "socket_sight_rear", "socket_sight_front"]) {
        const node = container.transformNodes.find((t) => t.name === n);
        if (!node) continue;
        const chain = [];
        for (let p = node; p; p = p.parent) chain.unshift(p);
        chain.forEach((p) => p.computeWorldMatrix(true));
        const q = Vector3.TransformCoordinates(node.getAbsolutePosition(), vp);
        points[n] = [+((q.x + 1) / 2).toFixed(3), +((1 - q.y) / 2).toFixed(3)];
      }
      return { image, visible: inside / total, points };
    },
    // world position of named joints for a pose (metres)
    joints(anim, names) {
      pose(anim);
      holder.position.setAll(0); holder.rotation.setAll(0);
      return names.map((n) => {
        const node = container.transformNodes.find((t) => t.name === n);
        node.computeWorldMatrix(true);
        const chain = [];
        for (let p = node; p; p = p.parent) chain.unshift(p);
        chain.forEach((p) => p.computeWorldMatrix(true));
        const v = node.getAbsolutePosition();
        return [v.x, v.y, v.z];
      });
    },
    info: () => ({ clips: Object.fromEntries(Object.keys(groups).map((n) => [n, length(n)])) }),
  };
  await scene.whenReadyAsync();
};
