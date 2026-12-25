import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

export const LIBRARY = path.join(process.cwd(), "asset-library");

export const ASSETS = {
  "huerfano-45": {
    dir: "weapons/sidearms/huerfano-45",
    glb: "export/huerfano45.glb",
    blend: "source/huerfano45.blend",
    title: "Huerfano .45",
    kind: "weapon" as const,
    blurb: "Rotating-barrel .45 with an exposed barrel waist, vented shroud and recoil tube.",
    hero: "previews/hero.png",
  },
  "hollowed-townie": {
    dir: "characters/hollowed-townie",
    glb: "export/hollowed-townie.glb",
    blend: "source/hollowed-townie.blend",
    title: "Hollowed Townie",
    kind: "character" as const,
    blurb: "A mine hand, months into the Hollowing. Rigged, with seven clips.",
    hero: "previews/hero.png",
  },
};

export type Slug = keyof typeof ASSETS;
export const isSlug = (s: string): s is Slug => Object.hasOwn(ASSETS, s);

export const DOCS: Record<string, { file: string; title: string }> = {
  report: { file: "docs/A0_REPORT.md", title: "A0 report" },
  "art-direction": { file: "ART_DIRECTION.md", title: "Art direction" },
  standards: { file: "ASSET_STANDARDS.md", title: "Asset contract" },
  "brief-huerfano": { file: "weapons/sidearms/huerfano-45/BRIEF.md", title: "Huerfano brief" },
  "brief-townie": { file: "characters/hollowed-townie/BRIEF.md", title: "Townie brief" },
  references: { file: "references/a0-briefing/README.md", title: "Reference assessment" },
};

export const fileUrl = (p: string) => `/library/${p}`;

export async function readText(p: string): Promise<string> {
  try {
    return await readFile(path.join(LIBRARY, p), "utf8");
  } catch {
    return "";
  }
}

export async function readJson<T>(p: string): Promise<T | null> {
  const t = await readText(p);
  return t ? (JSON.parse(t) as T) : null;
}

export async function listImages(dir: string): Promise<string[]> {
  try {
    const names = await readdir(path.join(LIBRARY, dir));
    return names.filter((n) => n.endsWith(".png")).sort().map((n) => `${dir}/${n}`);
  } catch {
    return [];
  }
}

export type Report = {
  babylon: string;
  date: string;
  passed: number;
  total: number;
  results: { asset: string; name: string; pass: boolean; detail: string }[];
};
