# S12 Stoper asset specification (P2)
Coordinates are Babylon asset space: **+X weapon right, +Y up, +Z forward**, metres. Blender source: forward -Y, up Z.

- Triangles 34,246; length 1.039 m; one 2048x2048 set (BaseColor, Normal +Y, ORM) at about 1705 px/m.
- Root `S12Stoper` at the primary-hand grip.
- Mesh nodes: `receiver`, `sight_rear`, `barrel`, `shroud`, `tube`, `front_head`, `bolt_r`, `bolt_l`, `sight_front`, `pump`, `trigger_guard`, `trigger`, `grip`, `stock`, `cheek`, `carrier`, `shell_01`, `shell_02`, `shell_03`, `plate`. `shell_01..03` can be hidden individually.
- Materials `M_S12_*` share the one atlas.
- Clips: `S12_Pump` 0.733 s (node `pump`, 0.085 m rearward and back); `S12_Trigger` 0.333 s (node `trigger`). Neither loops.

## Sockets (identity rotation: socket axes equal weapon axes)
| Socket | Parent | Position x, y, z | Use |
| --- | --- | --- | --- |
| `socket_grip_r` | `S12Stoper` | -0.0000, 0.0000, 0.0000 | primary hand; coincides with weapon root |
| `socket_grip_l` | `pump` | -0.0000, -0.0060, 0.3840 | support hand; moves with pump |
| `socket_muzzle` | `S12Stoper` | -0.0000, 0.0960, 0.7010 | muzzle effects |
| `socket_eject` | `S12Stoper` | 0.0270, 0.0930, 0.0950 | shell ejection effect, on the right flank; eject toward +X |
| `socket_magwell` | `S12Stoper` | -0.0000, -0.0010, 0.1300 | loading gate |
| `socket_sight_rear` | `S12Stoper` | -0.0000, 0.1405, -0.0020 | rear sight |
| `socket_sight_front` | `S12Stoper` | -0.0000, 0.1430, 0.5830 | front sight |
| `socket_trigger` | `S12Stoper` | -0.0000, 0.0000, 0.0490 | trigger finger |
| `socket_stock` | `S12Stoper` | -0.0000, 0.0320, -0.3380 | shoulder contact |
| `socket_shell_grab` | `S12Stoper` | 0.0372, -0.0270, 0.1040 | spare-shell pickup on the right |

## Recommended weapon-to-hand standard (proposal for all weapons; needs Comrade Game's agreement)
1. **Attach by socket, never by assumed root position.** The game computes the weapon offset as the inverse of `socket_grip_r`. This works for the Huerfano unchanged, although its root is placed differently.
2. **New weapons put the root at `socket_grip_r`** (the palm seat on the primary grip).
3. +Z forward, +Y up, +X right; no rotation or scale on the root. Keep the loader's `__root__` node.
4. Support hand is always `socket_grip_l`, parented to whatever part it rides on.
5. Sockets carry weapon axes only. Per-weapon palm rotation and finger pose belong to the **hand asset** (A2.2), keyed by weapon name, so weapons never contain hand data.
6. Moving parts are named nodes with pivots at their mechanical axis; clips are `<Model>_<Action>`.

### Fit with the current game code
Branch `arena/ef5437ba-ethics-of-war-i` builds weapons in code, has no GLB import and no shotgun. Its `pose.ts` places the weapon in camera space (+x right, +y up, +z forward) and never nearer than `MIN_FORWARD` 0.16 m. Integration will need a GLB loader and a per-weapon rest pose in place of the single `REST` constant.
