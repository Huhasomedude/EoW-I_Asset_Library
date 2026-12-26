"""Checks a milestone ZIP against its own MANIFEST.json: integrity, both-way listing, sizes, SHA-256."""
import hashlib
import json
import sys
import zipfile

path = sys.argv[1]
with zipfile.ZipFile(path) as z:
    bad = z.testzip()
    entries = {i.filename: i for i in z.infolist() if not i.is_dir()}
    name = next(n for n in entries if n.endswith("/MANIFEST.json"))
    prefix = name[: -len("MANIFEST.json")]
    manifest = json.loads(z.read(name))
    declared = {prefix + f["path"]: f for f in manifest["files"]}
    problems = ["corrupt entry " + bad] if bad else []
    problems += ["declared but missing: " + n for n in declared if n not in entries]
    problems += ["present but undeclared: " + n for n in entries if n not in declared and n != name]
    for n, f in declared.items():
        if n in entries:
            data = z.read(n)
            if len(data) != f["bytes"]:
                problems.append("size differs: " + n)
            if hashlib.sha256(data).hexdigest() != f["sha256"]:
                problems.append("checksum differs: " + n)
print(f"entries {len(entries)} | declared {len(declared)} + MANIFEST.json | problems {len(problems)}")
for p in problems:
    print("  " + p)
sys.exit(1 if problems else 0)
