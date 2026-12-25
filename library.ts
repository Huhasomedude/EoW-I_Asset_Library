import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

export const LIBRARY = path.join(process.cwd(), "asset-library");

export const ASSETS = {
  "huerfano-45": {
    dir: "weapons/sidearms/huerfano-45",
    glb: "export/huerfano45.glb",
    blend: "source/huerfano45.blend",
    title: "Huerfano .45",
    kind: "weapon" as const,
    blurb: "Revision P2: sculpted walnut grip, Walsen Arms identity, corrected origin.",
  },
  "hollowed-townie": {
    dir: "characters/hollowed-townie",
    glb: "export/hollowed-townie.glb",
    blend: "source/hollowed-townie.blend",
    title: "Hollowed Townie",
    kind: "character" as const,
    blurb: "Revision P2: blinking lids, moving eyes, planted feet, head-first detection.",
  },
};

export type Slug = keyof typeof ASSETS;
export const isSlug = (s: string): s is Slug => Object.hasOwn(ASSETS, s);

export const DOCS: Record<string, { file: string; title: string }> = {
  assessment: { file: "docs/a0_1/ART_ASSESSMENT.md", title: "Art assessment" },
  technical: { file: "docs/a0_1/TECHNICAL_REPORT.md", title: "Technical report" },
  vr: { file: "docs/a0_1/VR_READINESS.md", title: "VR readiness" },
  walsen: { file: "walsen-arms/documentation/WALSEN_ARMS.md", title: "Walsen Arms" },
  changelog: { file: "CHANGELOG.md", title: "Changelog" },
  "art-direction": { file: "ART_DIRECTION.md", title: "Art direction" },
  standards: { file: "ASSET_STANDARDS.md", title: "Asset contract" },
  a0: { file: "docs/A0_REPORT.md", title: "A0 report (history)" },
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

export async function exists(p: string): Promise<boolean> {
  return stat(path.join(LIBRARY, p)).then(() => true, () => false);
}

export async function listFiles(dir: string, ext: string): Promise<string[]> {
  try {
    const names = await readdir(path.join(LIBRARY, dir));
    return names.filter((n) => n.endsWith(ext)).sort().map((n) => `${dir}/${n}`);
  } catch {
    return [];
  }
}

export type Report = { results: { asset: string; name: string; pass: boolean; detail: string }[] };
