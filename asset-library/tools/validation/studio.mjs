// Headless Babylon.js studio shared by render.mjs, firstperson.mjs, animate.mjs and feet.mjs.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { build } from "esbuild";
import { chromium } from "playwright";

const here = fileURLToPath(new URL("./", import.meta.url));
export const root = here + "../../";

export async function studio() {
  const bundle = (await build({ entryPoints: [here + "page.mjs"], bundle: true, write: false, format: "iife", logLevel: "error" })).outputFiles[0].text;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  return {
    close: () => browser.close(),
    async open(glbPath, [width, height]) {
      const page = await browser.newPage({ viewport: { width, height } });
      page.on("pageerror", (e) => console.error("page error:", e.message));
      await page.route("http://asset.local/**", (route) => {
        const u = route.request().url();
        if (u.endsWith(".glb")) return route.fulfill({ body: readFileSync(glbPath), contentType: "model/gltf-binary" });
        if (u.endsWith("page.js")) return route.fulfill({ body: bundle, contentType: "text/javascript" });
        return route.fulfill({ contentType: "text/html", body: `<body style="margin:0"><canvas width="${width}" height="${height}"></canvas><script src="page.js"></script>` });
      });
      await page.goto("http://asset.local/index.html");
      await page.evaluate(() => window.setup("http://asset.local/model.glb"));
      return {
        call: (fn, ...args) => page.evaluate(([f, a]) => window.api[f](...a), [fn, args]),
        close: () => page.close(),
      };
    },
  };
}

export function save(path, dataUrl) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, Buffer.from(dataUrl.split(",")[1], "base64"));
}
