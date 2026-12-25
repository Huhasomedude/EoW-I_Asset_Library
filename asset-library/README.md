# Ethics of War: Asset Library

Models, textures, rigs and animations for *Ethics of War I*. Owned by **Comrade Art**; consumed by the game as a pinned submodule.

**Status: A0 prototypes, awaiting review. Nothing here is approved for integration.**

| Asset | Stage | Folder |
| --- | --- | --- |
| Huerfano .45 | prototype P1 | `weapons/sidearms/huerfano-45/` |
| Hollowed Townie | prototype P1 | `characters/hollowed-townie/` |

## Read

- `ART_DIRECTION.md`: the visual identity
- `ASSET_STANDARDS.md`: the technical contract
- `CONTRIBUTING.md`: branches, review, approval
- `docs/A0_REPORT.md`: milestone report
- `references/a0-briefing/README.md`: reference assessment

## Build and check

Needs Python 3.11 with `bpy==4.5.11` and `numpy` (or desktop Blender 4.5 LTS), and Node 22.

```sh
pip install bpy==4.5.11 numpy
python weapons/sidearms/huerfano-45/scripts/build_huerfano45.py
python characters/hollowed-townie/scripts/build_townie.py

cd tools/validation && npm install && npx playwright install chromium
npm run validate   # contract checks
node feet.mjs "" feet-report.json   # planted-foot skate (run before validate)
npm run render     # Babylon.js stills of the exported GLBs
node firstperson.mjs   # viewmodel framing study
node animate.mjs   # animation playback to MP4 (needs ffmpeg)
```

`EOW_QUICK=1` gives a fast low-resolution build. On a headless Linux box `bpy` also needs `libxrender1 libxi6 libxkbcommon0 libsm6 libgl1 libegl1`.

## Intended use by the game (not yet set up)

```sh
git submodule add <library-url> assets/library   # then pin an approved commit
```

## A0.1 layout additions
- `walsen-arms/` manufacturer identity (`tools/brand/walsen.py` is the source).
- `docs/a0_1/` art assessment, technical report, VR readiness. `CHANGELOG.md` lists changes.
- `python tools/package_handoff.py <previous-library> <out.zip>` builds the downloadable milestone archive.
