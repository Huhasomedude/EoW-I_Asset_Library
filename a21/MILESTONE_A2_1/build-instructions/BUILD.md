# Rebuild from source
Needs Python 3.11 and Node 22 on Linux.

    pip install bpy==4.5.11 pillow scipy imageio-ffmpeg
    cd shotgun/scripts
    python3 build_s12.py          # blend, GLB, textures, Blender renders, silhouettes
    python3 check_pump.py         # moving-part intersections
    cd validation
    npm install @babylonjs/core@9.40.0 @babylonjs/loaders@9.40.0 playwright esbuild
    npx playwright install --with-deps chromium
    FFMPEG=$(python3 -c "import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())") node run.mjs

`S12_QUICK=1` gives a fast 1024 build; `S12_NORENDER=1` skips Blender renders.
The text sources are enough to regenerate every binary except the owner screenshots in `concepts/` and `comparisons/`. A rebuild is not guaranteed to be byte-identical. The P1 v P2 silhouette sheet and first-person screenshot are static records.
