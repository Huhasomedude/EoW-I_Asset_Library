# Contributing

- Branch from `main`: `art/<asset>-<topic>`. One asset or concern per pull request. Authors never merge their own work.
- A visual change needs fresh Blender **and** Babylon renders in the same pull request. Look at them before asking for review.
- Flow: brief → prototype → renders → review → revision → approved (`asset.json` `status`) → handoff to Comrade Game.
- Commit scripts, `.blend`, `.glb`, textures, previews and animation previews. Never commit caches, `.blend1`, or `node_modules`.
- Change the script and rebuild; if you hand-edit a `.blend`, say so in the asset README, because the script will overwrite it.
- Do not change the game or engine repositories from here. Send them written requests.

## Git LFS

Not enabled. A0 binaries are tens of megabytes and every rebuild adds a new copy. Recommendation: enable LFS for `*.blend *.glb *.png` before the third asset or at 200 MB, whichever comes first. Note that submodule consumers then need LFS too.
