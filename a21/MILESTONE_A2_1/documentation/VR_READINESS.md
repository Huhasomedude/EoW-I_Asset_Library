# VR readiness (design intent only)
**Nothing here has been tried on a PSVR2 or any headset.**

- Real-world scale: 1 unit = 1 m, length about 1.04 m.
- `socket_grip_r` (origin) to `socket_grip_l` is 0.38 m at rest and 0.30 m at full pump: a comfortable two-hand span on paper.
- `socket_grip_l` is a child of `pump`, so a controller-driven pump can drive the node and the hand follows. Travel: 0.085 m along local -Z.
- Sight line runs at about y = +0.141 m, rear notch to front blade. Aim and recoil behaviour are not defined here.
- Close range: chequering and grain hold at arm's length. At under 0.2 m the single 2048 atlas and faceted bolt nuts will show.
- Single-eye concerns: the 1-2 mm spring wire and sight blade may shimmer. Needs MSAA and headset testing.
- Still needed: a controller-to-palm offset per weapon, collision proxies, an LOD chain, and a comfort check of the grip rake.
