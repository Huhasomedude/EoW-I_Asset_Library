"use client";

import { useEffect, useRef, useState } from "react";
import type { AnimationGroup } from "@babylonjs/core/Animations/animationGroup";

/** A small painted studio so the metals have something to reflect. */
function studio() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#9aa3ad");
  sky.addColorStop(0.5, "#55585c");
  sky.addColorStop(1, "#1d1a17");
  g.fillStyle = sky;
  g.fillRect(0, 0, 1024, 512);
  g.filter = "blur(10px)";
  g.fillStyle = "#fff4e2";
  g.fillRect(120, 110, 150, 130);
  g.fillRect(360, 20, 200, 60);
  g.fillRect(800, 150, 120, 80);
  return c.toDataURL("image/png");
}

export default function Viewer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clips = useRef<Record<string, AnimationGroup>>({});
  const [status, setStatus] = useState("Loading model…");

  useEffect(() => {
    let dispose = () => {};
    let gone = false;
    (async () => {
      const [{ Engine }, { Scene }, { ArcRotateCamera }, { Vector3, Color4 }, { DirectionalLight }, { LoadAssetContainerAsync }] = await Promise.all([
        import("@babylonjs/core/Engines/engine"), import("@babylonjs/core/scene"), import("@babylonjs/core/Cameras/arcRotateCamera"),
        import("@babylonjs/core/Maths/math"), import("@babylonjs/core/Lights/directionalLight"),
        import("@babylonjs/core/Loading/sceneLoader"),
      ]);
      const { EquiRectangularCubeTexture } = await import("@babylonjs/core/Materials/Textures/equiRectangularCubeTexture");
      await Promise.all([import("@babylonjs/loaders/glTF/2.0"), import("@babylonjs/core/Animations/animatable")]);
      if (gone || !canvas.current) return;
      const engine = new Engine(canvas.current, true);
      const scene = new Scene(engine);
      scene.clearColor = new Color4(0.14, 0.15, 0.16, 1);
      const camera = new ArcRotateCamera("c", Math.PI - 0.6, 1.34, 1.15, new Vector3(0, 0.02, 0.18), scene);
      camera.minZ = 0.02;
      camera.lowerRadiusLimit = 0.3;
      camera.upperRadiusLimit = 4;
      camera.wheelDeltaPercentage = 0.02;
      camera.attachControl(canvas.current, true);
      scene.environmentTexture = new EquiRectangularCubeTexture(studio(), scene, 256, false, true);
      scene.environmentIntensity = 1.5;
      new DirectionalLight("k", new Vector3(0.6, -0.7, -0.4), scene).intensity = 2.2;
      const asset = await LoadAssetContainerAsync("/s12/s12.glb", scene);
      asset.addAllToScene();
      for (const g of asset.animationGroups) {
        g.stop();
        clips.current[g.name] = g;
      }
      engine.runRenderLoop(() => scene.render());
      const resize = () => engine.resize();
      window.addEventListener("resize", resize);
      dispose = () => {
        window.removeEventListener("resize", resize);
        engine.dispose();
      };
      setStatus("Drag to rotate, scroll to zoom");
    })().catch((error) => setStatus(`Could not load the model: ${error.message}`));
    return () => {
      gone = true;
      dispose();
    };
  }, []);

  return (
    <div>
      <canvas ref={canvas} className="h-[460px] w-full touch-none rounded-lg" />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {["S12_Pump", "S12_Trigger"].map((name) => (
          <button key={name} onClick={() => clips.current[name]?.start(false)} className="rounded bg-amber-600 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-500">
            Play {name.slice(4).toLowerCase()}
          </button>
        ))}
        <span className="text-sm text-stone-400">{status}</span>
      </div>
    </div>
  );
}
