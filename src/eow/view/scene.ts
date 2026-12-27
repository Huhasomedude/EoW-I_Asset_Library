/** Babylon 9.40 presentation of Builder data: materials, sky, light, shadows, smoke. */
import { Engine } from '@babylonjs/core/Engines/engine';
import '@babylonjs/core/Engines/Extensions/engine.rawTexture';
import { Scene } from '@babylonjs/core/scene';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent';
import { ParticleSystem } from '@babylonjs/core/Particles/particleSystem';
import '@babylonjs/core/Particles/particleSystemComponent';
import type { Builder } from '../kit/geo';
import { MATERIALS, TEXTURE_SIZE, texturePixels } from '../kit/textures';
import { vnoise } from '../world/layout';

export type TimeOfDay = 'day' | 'dusk';

export class Stage {
  engine: Engine;
  scene: Scene;
  camera: FreeCamera;
  private mats = new Map<string, StandardMaterial>();
  private hemi: HemisphericLight;
  private sun: DirectionalLight;
  private shadows: ShadowGenerator | null = null;
  private casters: Mesh[] = [];
  private lastShadow = new Vector3(1e9, 0, 0);
  private skyTex: RawTexture | null = null;
  private skyMesh: Mesh;
  time: TimeOfDay = 'day';

  constructor(canvas: HTMLCanvasElement, opts: { preserve?: boolean; shadows?: boolean } = {}) {
    this.engine = new Engine(canvas, true, { preserveDrawingBuffer: opts.preserve ?? false, stencil: true }, false);
    this.engine.setHardwareScalingLevel(Math.max(1, (window.devicePixelRatio || 1) / 1.5));
    const scene = (this.scene = new Scene(this.engine));
    this.camera = new FreeCamera('cam', new Vector3(0, 20, -60), scene);
    this.camera.minZ = 0.25;
    this.camera.maxZ = 9000;
    this.camera.fov = 1.05;
    this.camera.inputs.clear();
    this.hemi = new HemisphericLight('sky', new Vector3(0, 1, 0), scene);
    this.sun = new DirectionalLight('sun', new Vector3(-0.6, -0.65, 0.45).normalize(), scene);
    scene.fogMode = Scene.FOGMODE_EXP2;
    if (opts.shadows !== false) {
      this.sun.autoUpdateExtends = false;
      this.sun.shadowMinZ = 1;
      this.sun.shadowMaxZ = 900;
      this.sun.orthoLeft = this.sun.orthoBottom = -150;
      this.sun.orthoRight = this.sun.orthoTop = 150;
      const sg = (this.shadows = new ShadowGenerator(2048, this.sun));
      sg.usePercentageCloserFiltering = true;
      sg.bias = 0.0016;
      sg.normalBias = 0.06;
      sg.darkness = 0.25;
      sg.transparencyShadow = true;
    }
    this.skyMesh = CreateSphere('skydome', { diameter: 14000, segments: 24, sideOrientation: Mesh.BACKSIDE }, scene);
    this.skyMesh.infiniteDistance = true;
    this.skyMesh.isPickable = false;
    this.setTime('day');
  }

  setTime(t: TimeOfDay) {
    this.time = t;
    const day = t === 'day';
    this.sun.direction = (day ? new Vector3(-0.6, -0.65, 0.45) : new Vector3(0.82, -0.27, 0.34)).normalize();
    this.sun.diffuse = Color3.FromHexString(day ? '#fff0d6' : '#ff9e5c');
    this.sun.specular = this.sun.diffuse.scale(0.6);
    this.sun.intensity = day ? 1.3 : 1.35;
    this.hemi.diffuse = Color3.FromHexString(day ? '#c4d8f4' : '#8c90c4');
    this.hemi.groundColor = Color3.FromHexString(day ? '#8d7658' : '#5a3f36');
    this.hemi.specular = Color3.Black();
    this.hemi.intensity = day ? 0.72 : 0.66;
    const fog = Color3.FromHexString(day ? '#c3d2e2' : '#c98466');
    this.scene.fogColor = fog;
    this.scene.fogDensity = day ? 0.00019 : 0.00034;
    this.scene.clearColor = new Color4(fog.r, fog.g, fog.b, 1);
    this.paintSky(day);
    this.lastShadow.x = 1e9;
  }

  private paintSky(day: boolean) {
    const W = 512, H = 256, d = new Uint8Array(W * H * 4);
    const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const zen = hex(day ? '#2f6bc4' : '#232b55'), mid = hex(day ? '#7fb0e6' : '#8a5a78'), hor = hex(day ? '#c9d8e6' : '#f29a58'), cloud = hex(day ? '#ffffff' : '#ffc39a'), shade = hex(day ? '#aeb9c9' : '#6e4a66');
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const el = Math.max(0, 1 - (y / (H - 1)) * 2); // 0 horizon, 1 zenith
        const a = x / W, f = (s: number, k: number) => vnoise(a * s, el * k);
        let n = f(12, 9) * 0.55 + vnoise(a * 48, el * 30 + 5) * 0.3 + vnoise(a * 128, el * 80) * 0.15;
        n = Math.max(0, Math.min(1, (n - 0.52) * 3.6)) * Math.min(1, el * 7) * (1 - Math.max(0, el - 0.6) * 2);
        const under = vnoise(a * 48, el * 30 + 5.9) > 0.55 ? 0.6 : 0;
        const i = (y * W + x) * 4;
        for (let c = 0; c < 3; c++) {
          let v = el < 0.22 ? hor[c] + (mid[c] - hor[c]) * (el / 0.22) : mid[c] + (zen[c] - mid[c]) * Math.min(1, (el - 0.22) / 0.6);
          const cl = cloud[c] + (shade[c] - cloud[c]) * under;
          v += (cl - v) * Math.max(0, n);
          d[i + c] = v;
        }
        d[i + 3] = 255;
      }
    this.skyTex?.dispose();
    this.skyTex = RawTexture.CreateRGBATexture(d, W, H, this.scene, false, false, Texture.BILINEAR_SAMPLINGMODE);
    this.skyTex.wrapU = Texture.WRAP_ADDRESSMODE;
    this.skyTex.wrapV = Texture.CLAMP_ADDRESSMODE;
    let m = this.skyMesh.material as StandardMaterial | null;
    if (!m) {
      m = new StandardMaterial('skymat', this.scene);
      m.disableLighting = true;
      m.backFaceCulling = false;
      m.fogEnabled = false;
      this.skyMesh.material = m;
    }
    m.emissiveTexture = this.skyTex;
  }

  /** Dark workshop lighting for the logo reveal and the kit gallery. */
  studio(clear: string) {
    this.skyMesh.setEnabled(false);
    this.scene.fogMode = Scene.FOGMODE_NONE;
    this.scene.clearColor = Color4.FromHexString(clear + 'ff');
  }

  material(key: string): StandardMaterial {
    let m = this.mats.get(key);
    if (m) return m;
    const def = MATERIALS[key] ?? MATERIALS.paint;
    m = new StandardMaterial(key, this.scene);
    m.diffuseColor = new Color3(...def.color);
    const spec = def.metallic * 0.22 + (1 - def.roughness) * 0.18;
    m.specularColor = new Color3(spec, spec, spec);
    m.specularPower = 24;
    if (def.texture) {
      const t = RawTexture.CreateRGBATexture(texturePixels(def.texture), TEXTURE_SIZE, TEXTURE_SIZE, this.scene, true, false, Texture.TRILINEAR_SAMPLINGMODE);
      t.wrapU = t.wrapV = Texture.WRAP_ADDRESSMODE;
      t.anisotropicFilteringLevel = 8;
      if (def.cutout) { t.hasAlpha = true; m.useAlphaFromDiffuseTexture = true; m.transparencyMode = 1; m.alphaCutOff = 0.3; }
      m.diffuseTexture = t;
    }
    if (def.emissive) {
      m.emissiveColor = new Color3(...def.emissive);
      m.disableLighting = true;
    }
    if (key === 'haze') {
      m.disableLighting = true;
      m.emissiveColor = Color3.White();
      m.specularColor = Color3.Black();
    }
    m.backFaceCulling = !def.doubleSided;
    m.twoSidedLighting = !!def.doubleSided;
    this.mats.set(key, m);
    return m;
  }

  /** Builder -> meshes, split into 220 m cells so the camera and shadow pass can cull. */
  add(b: Builder, name: string, opts: { cast?: boolean; cell?: number } = {}): Mesh[] {
    const out: Mesh[] = [], cell = opts.cell ?? 220;
    for (const [key, bk] of b.buckets) {
      const groups = new Map<string, number[]>();
      for (let t = 0; t < bk.p.length / 9; t++) {
        const k = cell ? `${Math.floor(bk.p[t * 9] / cell)}_${Math.floor(bk.p[t * 9 + 2] / cell)}` : '0';
        let g = groups.get(k);
        if (!g) groups.set(k, (g = []));
        g.push(t);
      }
      for (const [gk, tris] of groups) {
        const n = tris.length * 3;
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 4), idx = new Uint32Array(n);
        tris.forEach((t, ti) => {
          for (let v = 0; v < 3; v++) {
            const s = t * 3 + v, d = ti * 3 + v;
            for (let c = 0; c < 3; c++) { pos[d * 3 + c] = bk.p[s * 3 + c]; nor[d * 3 + c] = bk.n[s * 3 + c]; }
            uv[d * 2] = bk.uv[s * 2]; uv[d * 2 + 1] = bk.uv[s * 2 + 1];
            for (let c = 0; c < 4; c++) col[d * 4 + c] = bk.c[s * 4 + c];
          }
          idx[ti * 3] = ti * 3; idx[ti * 3 + 1] = ti * 3 + 2; idx[ti * 3 + 2] = ti * 3 + 1; // Babylon LH winding
        });
        const mesh = new Mesh(`${name}:${key}:${gk}`, this.scene);
        const vd = new VertexData();
        vd.positions = pos; vd.normals = nor; vd.uvs = uv; vd.colors = col; vd.indices = idx;
        vd.applyToMesh(mesh);
        mesh.material = this.material(key);
        mesh.hasVertexAlpha = false;
        mesh.isPickable = false;
        mesh.freezeWorldMatrix();
        mesh.doNotSyncBoundingInfo = true;
        const emissive = !!MATERIALS[key]?.emissive;
        if (key === 'haze') mesh.applyFog = true;
        else if (this.shadows) {
          mesh.receiveShadows = !emissive;
          if (opts.cast !== false && !emissive && key !== 'ground') this.casters.push(mesh);
        }
        out.push(mesh);
      }
    }
    this.lastShadow.x = 1e9;
    return out;
  }

  updateShadows(focus: Vector3) {
    if (!this.shadows || Vector3.DistanceSquared(focus, this.lastShadow) < 400) return;
    this.lastShadow.copyFrom(focus);
    this.sun.position = focus.subtract(this.sun.direction.scale(420));
    const map = this.shadows.getShadowMap()!;
    map.renderList = this.casters.filter((m) => !m.isDisposed() && Vector3.Distance(m.getBoundingInfo().boundingSphere.centerWorld, focus) < 190 + m.getBoundingInfo().boundingSphere.radiusWorld * 0.3);
  }

  smoke(x: number, y: number, z: number) {
    const S = 64, d = new Uint8Array(S * S * 4);
    for (let j = 0; j < S; j++)
      for (let i = 0; i < S; i++) {
        const r = Math.hypot(i - 31.5, j - 31.5) / 32, k = (j * S + i) * 4;
        d[k] = d[k + 1] = d[k + 2] = 255;
        d[k + 3] = Math.max(0, 1 - r) * (0.55 + vnoise(i / 7, j / 7) * 0.45) * 255;
      }
    const tex = RawTexture.CreateRGBATexture(d, S, S, this.scene, false, false);
    const ps = new ParticleSystem('smoke', 140, this.scene);
    ps.particleTexture = tex;
    ps.emitter = new Vector3(x, y, z);
    ps.minEmitBox = new Vector3(-2, 0, -2); ps.maxEmitBox = new Vector3(2, 1, 2);
    ps.color1 = new Color4(0.86, 0.83, 0.8, 0.7); ps.color2 = new Color4(0.62, 0.6, 0.6, 0.55); ps.colorDead = new Color4(0.7, 0.7, 0.72, 0);
    ps.minSize = 7; ps.maxSize = 13;
    ps.addSizeGradient(0, 0.7); ps.addSizeGradient(1, 3);
    ps.minLifeTime = 9; ps.maxLifeTime = 15;
    ps.emitRate = 9;
    ps.direction1 = new Vector3(2, 6, 1); ps.direction2 = new Vector3(5, 8, 3);
    ps.minEmitPower = 0.7; ps.maxEmitPower = 1.1;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.preWarmCycles = 260; ps.preWarmStepOffset = 4;
    ps.start();
    return ps;
  }

  dispose() {
    this.engine.stopRenderLoop();
    this.scene.dispose();
    this.engine.dispose();
  }
}
