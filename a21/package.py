import hashlib, json, pathlib, shutil, subprocess, sys, zipfile
base = pathlib.Path("/app/a21"); M = base / "MILESTONE_A2_1"
pub = pathlib.Path("/app/public/s12"); shutil.rmtree(pub, ignore_errors=True); pub.mkdir(parents=True)
for junk in list(M.rglob("__pycache__")) + [M/"shotgun/scripts/validation/node_modules", M/"shotgun/scripts/validation/try.mjs"]:
    if junk.is_symlink() or junk.is_file(): junk.unlink()
    elif junk.is_dir(): shutil.rmtree(junk)
for j in M.rglob("*.blend1"): j.unlink()
def category(p):
    if p.startswith("concepts/"): return "reference-record (owner screenshot or note)"
    if p.startswith("shotgun/models/") or p.startswith("shotgun/textures/"): return "export (P2, awaiting approval)"
    if p.startswith("shotgun/source/") or p.startswith("shotgun/scripts/"): return "revision (P2 source, rebuilt)"
    if "placeholder_" in p or "with_placeholder" in p: return "experimental study"
    if "p1_" in p: return "reference-record (P1 screenshot)"
    if p.startswith("shotgun/previews/"): return "preview-only"
    return "new document or metadata"
files = []
for f in sorted(p for p in M.rglob("*") if p.is_file() and p.name != "MANIFEST.json"):
    rel = f.relative_to(M).as_posix(); data = f.read_bytes()
    files.append({"path": rel, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest(), "category": category(rel)})
(M / "MANIFEST.json").write_text(json.dumps({"milestone": "A2.1", "asset": "Walsen S12 Stoper P2", "note": "Every file listed is in the archive. MANIFEST.json cannot list its own hash.", "fileCountExcludingManifest": len(files), "files": files}, indent=1))
zpath = pathlib.Path("/app/public/MILESTONE_A2_1_STOPER_FINALIZATION.zip")
with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in sorted(p for p in M.rglob("*") if p.is_file()):
        z.write(f, "MILESTONE_A2_1/" + f.relative_to(M).as_posix())
subprocess.run([sys.executable, str(M / "build-instructions/verify.py"), str(zpath)], check=True)
for sub in ["previews/babylon", "previews/blender", "previews/animation", "previews/first_person", "previews/comparisons"]:
    for f in (M / "shotgun" / sub).iterdir(): shutil.copy(f, pub / f.name)
shutil.copy(M / "shotgun/models/walsen_s12_stoper.glb", pub / "s12.glb")
info = {"files": len(files) + 1, "bytes": zpath.stat().st_size, "sha256": hashlib.sha256(zpath.read_bytes()).hexdigest()}
pathlib.Path("/app/src/app").mkdir(parents=True, exist_ok=True)
pathlib.Path("/app/src/app/archive.json").write_text(json.dumps(info))
print("ARCHIVE", json.dumps(info))
