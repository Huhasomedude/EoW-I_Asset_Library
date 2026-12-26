import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";
export const root = fileURLToPath(new URL("../../", import.meta.url));
export async function open(width, height) {
  const here = fileURLToPath(new URL("./", import.meta.url));
  const js = (await build({ entryPoints: [here + "page.mjs"], bundle: true, write: false, format: "iife", logLevel: "error" })).outputFiles[0].text;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("pageerror", (e) => console.error("page error:", e.message));
  await page.route("http://asset.local/**", (route) => {
    const u = route.request().url();
    if (u.endsWith(".glb")) return route.fulfill({ body: readFileSync(root + "models/walsen_s12_stoper.glb"), contentType: "model/gltf-binary" });
    if (u.endsWith("page.js")) return route.fulfill({ body: js, contentType: "text/javascript" });
    return route.fulfill({ contentType: "text/html", body: `<body style="margin:0"><canvas width="${width}" height="${height}"></canvas><script src="page.js"></script>` });
  });
  await page.goto("http://asset.local/index.html");
  await page.evaluate(() => window.setup("http://asset.local/model.glb"));
  return { call: (fn, ...a) => page.evaluate(([f, args]) => window.api[f](...args), [fn, a]), close: () => browser.close() };
}
export function save(path, dataUrl) { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, Buffer.from(dataUrl.split(",")[1], "base64")); }
