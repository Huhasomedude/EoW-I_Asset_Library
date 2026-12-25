"use client";

import { useEffect, useRef, useState } from "react";

const GAME_REST = { x: 0.2, y: -0.17, z: 0.34, yaw: -0.07, pitch: 0, roll: 0.035 };
const PROPOSED_REST = { x: 0.185, y: -0.135, z: 0.37, yaw: 0, pitch: -0.02, roll: 0.02 };

type Controls = {
  play: (clip: string | null) => void;
  view: (name: "orbit" | "game" | "proposed") => void;
  dispose: () => void;
};

function studioImage() {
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
  const panels: [number, number, number, number, string][] = [
    [120, 110, 150, 130, "#fff4e2"],
    [520, 90, 90, 200, "#dbe6ff"],
    [800, 150, 120, 80, "#ffffff"],
    [360, 20, 200, 60, "#ffffff"],
  ];
  g.filter = "blur(10px)";
  for (const [x, y, w, h, col] of panels) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  }
  return c.toDataURL("image/png");
}

async function start(canvas: HTMLCanvasElement, url: string, kind: "weapon" | "character") {
  const [{ Engine }, { Scene }, { ArcRotateCamera }, math, { DirectionalLight }, { EquiRectangularCubeTexture }, loader, { TransformNode }] =
    await Promise.all([
      import("@babylonjs/core/Engines/engine"),
      import("@babylonjs/core/scene"),
      import("@babylonjs/core/Cameras/arcRotateCamera"),
      import("@babylonjs/core/Maths/math"),
      import("@babylonjs/core/Lights/directionalLight"),
      import("@babylonjs/core/Materials/Textures/equiRectangularCubeTexture"),
      import("@babylonjs/core/Loading/sceneLoader"),
      import("@babylonjs/core/Meshes/transformNode"),
    ]);
  await Promise.all([
    import("@babylonjs/core/Animations/animatable"),
    import("@babylonjs/core/Materials/PBR/pbrMaterial"),
    import("@babylonjs/loaders/glTF/2.0"),
  ]);
  const { Vector3, Color3, Color4 } = math;
  const engine = new Engine(canvas, true);
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.22, 0.24, 0.26, 1);
  scene.environmentTexture = new EquiRectangularCubeTexture(studioImage(), scene, 256, false, true);
  scene.environmentIntensity = 1.5;
  const key = new DirectionalLight("key", new Vector3(-0.5, -0.8, -0.6), scene);
  key.intensity = 2.8;
  key.diffuse = new Color3(1, 0.94, 0.86);
  const camera = new ArcRotateCamera("cam", 0, 1.4, 1, Vector3.Zero(), scene);
  camera.minZ = 0.01;
  camera.wheelDeltaPercentage = 0.02;
  camera.pinchDeltaPercentage = 0.002;
  camera.panningSensibility = 0;
  const orbit = () => {
    const target = kind === "weapon" ? new Vector3(0, -0.028, 0.045) : new Vector3(0, 0.82, 0.05);
    camera.fov = 0.4;
    camera.setTarget(target);
    const dir = kind === "weapon" ? new Vector3(-1, 0.3, 0.55) : new Vector3(-0.55, 0.1, 1);
    camera.setPosition(target.add(dir.normalize().scale(kind === "weapon" ? 1.05 : 5)));
    camera.lowerRadiusLimit = kind === "weapon" ? 0.15 : 0.35;
    camera.upperRadiusLimit = kind === "weapon" ? 2 : 9;
  };
  orbit();
  const container = await loader.LoadAssetContainerAsync(url, scene, { pluginExtension: ".glb" });
  container.addAllToScene();
  // skinned meshes keep bind-pose bounds; never cull them
  container.meshes.forEach((m) => {
    if (m.skeleton) m.alwaysSelectAsActiveMesh = true;
  });
  container.animationGroups.forEach((g) => g.stop());
  engine.runRenderLoop(() => scene.render());
  const resize = new ResizeObserver(() => engine.resize());
  resize.observe(canvas);

  const controls: Controls = {
    play(clip) {
      container.animationGroups.forEach((g) => {
        g.reset();
        g.stop();
      });
      container.animationGroups.find((g) => g.name === clip)?.start(true);
    },
    view(name) {
      container.meshes[0].position.setAll(0);
      container.meshes[0].parent = null;
      if (name === "orbit") return orbit();
      // Comrade Game's viewmodel transform (or the proposed one): weapon root relative to a 70 degree eye camera.
      const r = name === "game" ? GAME_REST : PROPOSED_REST;
      const holder = scene.getTransformNodeByName("holder") ?? new TransformNode("holder", scene);
      holder.position.set(r.x, r.y, r.z);
      holder.rotation.set(r.pitch, r.yaw, r.roll);
      container.meshes[0].parent = holder;
      camera.lowerRadiusLimit = camera.upperRadiusLimit = null;
      camera.fov = 1.2217;
      camera.setTarget(new Vector3(0, 0, 1));
      camera.setPosition(Vector3.Zero());
    },
    dispose() {
      resize.disconnect();
      engine.dispose();
    },
  };
  return { controls, clips: container.animationGroups.map((g) => g.name) };
}

export default function Viewer({ url, kind }: { url: string; kind: "weapon" | "character" }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<Controls | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [clips, setClips] = useState<string[]>([]);
  const [active, setActive] = useState("rest");

  useEffect(() => {
    let gone = false;
    let mine: Controls | null = null;
    start(canvas.current!, url, kind)
      .then((r) => {
        if (gone) return r.controls.dispose();
        mine = controls.current = r.controls;
        setClips(r.clips);
        setState("ready");
      })
      .catch((e) => {
        console.error(e);
        if (!gone) setState("error");
      });
    return () => {
      gone = true;
      mine?.dispose();
      controls.current = null;
    };
  }, [url, kind]);

  const button = (id: string, label: string, run: (c: Controls) => void) => (
    <button
      key={id}
      type="button"
      disabled={state !== "ready"}
      onClick={() => {
        if (!controls.current) return;
        run(controls.current);
        setActive(id);
      }}
      className={`rounded border px-3 py-1.5 text-xs disabled:opacity-40 ${active === id ? "border-[#c49a58] bg-[#c49a58] text-black" : "border-stone-700 hover:border-stone-400"}`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="relative overflow-hidden rounded-lg border border-stone-800 bg-[#383d43]">
        <canvas ref={canvas} aria-label="Interactive 3D model" className="block h-[28rem] w-full touch-none outline-none sm:h-[34rem]" />
        {state !== "ready" && (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-stone-300">
            {state === "loading" ? "Loading the exported GLB…" : "The 3D viewer could not start (WebGL is required)."}
          </p>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {button("rest", kind === "weapon" ? "Orbit" : "Rest pose", (c) => {
          c.play(null);
          c.view("orbit");
        })}
        {kind === "weapon" && button("game", "First person: game rest pose", (c) => c.view("game"))}
        {kind === "weapon" && button("proposed", "First person: proposed rest pose", (c) => c.view("proposed"))}
        {clips.map((n) => button(n, n.replace("Townie_", ""), (c) => c.play(n)))}
      </div>
      <p className="mt-2 text-xs text-stone-500">Drag to turn, scroll or pinch to zoom. Clips loop here for review.</p>
    </div>
  );
}
