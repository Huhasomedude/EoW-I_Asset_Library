// Browser side of render.mjs: loads a GLB with Babylon.js and poses it for a screenshot.
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { Vector3, Color4, Color3 } from "@babylonjs/core/Maths/math";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { EquiRectangularCubeTexture } from "@babylonjs/core/Materials/Textures/equiRectangularCubeTexture";
import { LoadAssetContainerAsync } from "@babylonjs/core/Loading/sceneLoader";
import "@babylonjs/core/Animations/animatable";
import "@babylonjs/core/Materials/PBR/pbrMaterial";
import "@babylonjs/core/Misc/dds";
import "@babylonjs/loaders/glTF/2.0";

function studioImage() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#9aa3ad"); sky.addColorStop(0.5, "#55585c"); sky.addColorStop(1, "#1d1a17");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  for (const [x, y, w, h, col] of [[120, 110, 150, 130, "#fff4e2"], [520, 90, 90, 200, "#dbe6ff"], [800, 150, 120, 80, "#ffffff"], [360, 20, 200, 60, "#ffffff"]]) {
    g.fillStyle = col; g.filter = "blur(10px)"; g.fillRect(x, y, w, h);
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
  const camera = new ArcRotateCamera("cam", 0, 1.4, 1, Vector3.Zero(), scene);
  camera.minZ = 0.01;
  const container = await LoadAssetContainerAsync(url, scene, { pluginExtension: ".glb" });
  container.addAllToScene();
  // Skinned meshes keep their bind-pose bounds: without this Babylon culls e.g. the head during Death.
  container.meshes.forEach((m) => { if (m.skeleton) m.alwaysSelectAsActiveMesh = true; });
  container.animationGroups.forEach((g) => g.stop());
  await scene.whenReadyAsync();
  window.shot = async ({ dir, target, dist, fov = 0.3, ortho, clip, time = 0 }) => {
    container.animationGroups.forEach((g) => g.stop());
    if (clip) {
      const g = container.animationGroups.find((a) => a.name === clip);
      g.start(false); g.pause();
      g.goToFrame(Math.min(g.to, g.from + time * g.targetedAnimations[0].animation.framePerSecond));
    }
    camera.setTarget(new Vector3(...target));
    camera.setPosition(new Vector3(...target).add(new Vector3(...dir).normalize().scale(dist)));
    camera.fov = fov;
    if (ortho) {
      camera.mode = Camera.ORTHOGRAPHIC_CAMERA;
      const h = (ortho * canvas.height) / canvas.width / 2;
      camera.orthoLeft = -ortho / 2; camera.orthoRight = ortho / 2; camera.orthoTop = h; camera.orthoBottom = -h;
    } else camera.mode = Camera.PERSPECTIVE_CAMERA;
    for (let i = 0; i < 4; i++) { scene.render(); await new Promise((r) => requestAnimationFrame(r)); }
    scene.render();
    return canvas.toDataURL("image/png");
  };
};
