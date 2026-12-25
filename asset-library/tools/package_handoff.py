#!/usr/bin/env python3
"""Builds MILESTONE_A0_1.zip with a MANIFEST.json that compares every file to the previous library.

Usage: python tools/package_handoff.py <previous-asset-library> <out.zip> [review-app-src]
"""
import hashlib
import json
import os
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.dirname(HERE)
SKIP_DIRS = {"node_modules", "__pycache__", ".git"}
SKIP_EXT = (".blend1", ".pyc", ".log")


def files(root):
    for base, dirs, names in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not os.path.islink(os.path.join(base, d)))
        for n in sorted(names):
            full = os.path.join(base, n)
            if not n.endswith(SKIP_EXT) and not os.path.islink(full):
                yield os.path.relpath(full, root).replace(os.sep, "/"), full


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def role(rel):
    if "/previews/" in rel or "/animations/" in rel:
        return "preview-only"
    if "/export/" in rel:
        return "export"
    if "/textures/" in rel and not rel.startswith("textures/"):
        return "texture"
    if "/source/" in rel:
        return "editable-source"
    if "/scripts/" in rel or rel.startswith("tools/"):
        return "script-or-tool"
    return "documentation-or-metadata"


def main():
    previous, out = sys.argv[1], sys.argv[2]
    old = {rel: sha(p) for rel, p in files(previous)}
    entries, payload = [], []
    for rel, full in files(LIB):
        digest = sha(full)
        change = "new" if rel not in old else "retained" if old[rel] == digest else "replaced"
        experimental = "/previews/firstperson/" in rel or rel.startswith("walsen-arms/")
        entries.append({"path": "asset-library/" + rel, "change": change, "role": role(rel), "experimental": experimental,
                        "bytes": os.path.getsize(full), "sha256": digest})
        payload.append(("asset-library/" + rel, full))
    present = {e["path"] for e in entries}
    removed = sorted("asset-library/" + r for r in old if "asset-library/" + r not in present)
    if len(sys.argv) > 3:
        for rel, full in files(sys.argv[3]):
            name = "review-app/src/" + rel
            entries.append({"path": name, "change": "replaced-or-new", "role": "preview-only", "experimental": False,
                            "bytes": os.path.getsize(full), "sha256": sha(full)})
            payload.append((name, full))
    report = json.load(open(os.path.join(LIB, "tools/validation/report.json")))
    counts = {}
    for e in entries:
        counts[e["change"]] = counts.get(e["change"], 0) + 1
    manifest = {
        "milestone": "A0.1",
        "uploaded_to_github": False,
        "approved_assets": [],
        "contract_validation": {"babylon": report["babylon"], "passed": report["passed"], "total": report["total"],
                                "note": "Automated checks show wiring, not artistic quality."},
        "assets": {
            "huerfano-45": {"version": "0.2.0", "state": "implemented, validated, rendered; awaiting review"},
            "hollowed-townie": {"version": "0.2.0", "state": "implemented, validated, rendered; awaiting review",
                                "experimental_clips": ["Townie_Pursue"]},
            "walsen-arms": {"state": "proposed identity and history; awaiting review"},
            "viewmodel-rest-pose": {"state": "proposed to Comrade Game; not integrated"},
            "vr-conventions": {"state": "proposed; untested in a headset"},
        },
        "change_counts": counts,
        "removed_since_previous": removed,
        "files": entries,
    }
    top = """# MILESTONE A0.1 handoff (Comrade Art)

Nothing here has been uploaded to GitHub, and nothing is approved.

- `asset-library/` mirrors the repository. Copy its contents over the repository's `asset-library/` folder.
- `review-app/src/` is the preview web app (optional; not part of the asset library).
- `MANIFEST.json` lists every file: new, replaced or retained; its role; whether it is experimental.
- Start with `asset-library/docs/a0_1/ART_ASSESSMENT.md`, then `TECHNICAL_REPORT.md`.

Suggested branch: `art/a0.1-refinement`. Binaries make Git LFS worth enabling before this upload.
The GitHub web uploader rejects files over 25 MB; `git push` accepts up to 100 MB.
"""
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        z.writestr("MILESTONE_A0_1/README.md", top)
        z.write(os.path.join(LIB, "CHANGELOG.md"), "MILESTONE_A0_1/CHANGELOG.md")
        z.writestr("MILESTONE_A0_1/MANIFEST.json", json.dumps(manifest, indent=1))
        for name, full in payload:
            z.write(full, "MILESTONE_A0_1/" + name)
    print(out, f"{os.path.getsize(out) / 1e6:.1f} MB", counts, "removed:", len(removed),
          "largest:", max(e["bytes"] for e in entries) / 1e6, "MB")


if __name__ == "__main__":
    main()
