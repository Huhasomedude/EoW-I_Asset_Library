# Walsen Arms Co. — identity and history (proposal P1, awaiting owner review)

**Everything below is fiction.** Walsen Arms Co. has no affiliation with, endorsement from or manufacturing relationship
with Trinidad State College or any real firm. The college's page (https://www.trinidadstate.edu/gunsmithing/) states it
has trained gunsmiths since 1947; that date is the only real-world fact borrowed. "Walsen" is also a real regional name
(Walsenburg), so the owner should clear it before any commercial release.

## The founder
**Delfina Archuleta** (1938–2004), born in a company camp outside Walsenburg. Her father ran a mine hoist.

| Year | |
|---|---|
| 1956 | Enrols in the gunsmithing programme at Trinidad State Junior College: bench metal, machining, stockmaking. |
| 1958 | No shop will hire her. She takes work rebuilding pneumatic rock drills and air tools for the mines. |
| 1963 | Opens Walsen Arms Co. in a shuttered company store. Most of the income is still drill repair. |
| 1968 | First Huerfano .45: a recoil system packaged like a drill's air cylinder, under an exposed rotating barrel. |
| 1970s | The mines close one by one. The shop survives on repairs, checkering and small runs for people she knows. |
| 2004 | Delfina dies. The shop is locked with parts on the bench. |
| Now | The Hollowing. Her tooling, patterns and unfinished receivers are still in the building. |

That last row gives the game a place: the workshop can be an environment, an upgrade bench and the source of every later
Walsen weapon.

## Why her guns look the way they do
These four rules are the recurring identity, more than any logo. Apply them to every future Walsen weapon.

1. **Serviceable on a mine bench.** Exposed screws, pins and linkage. No hidden fasteners.
2. **A drill man's plumbing.** Cylinders, collars, knurled caps and clamped tubes, borrowed from air tools.
3. **Oxide orange means a hand goes there.** Safety, takedown, floorplate. Nothing decorative is orange.
4. **Brass means information.** Plate, medallion, muzzle crown, sight bead. Walnut where the hand rests, hand-checkered,
   because she was trained as a stockmaker too.

## The mark: "The Orphan"
A lone butte over a level line inside an octagon. *Huérfano* means orphan, and the butte of that name stands alone on the
plain; the octagon is octagonal barrel stock seen end-on. It has no crosshair, eagle or crossed guns, and it stays
legible at 10 mm on the gun. Files: `../insignia/` (mark, lockup, brass plate). Source of truth: `tools/brand/walsen.py`.

## Lettering: "Walsen Pantograph"
An original single-stroke, chamfered capital alphabet, as cut with a graver on a shop pantograph. No curves and no font
licence. Specimen: `../typography/walsen-pantograph.svg`. Use capitals only; letter-space generously; never outline it.

## Marking conventions
| Marking | Format | Where on the Huerfano |
|---|---|---|
| Model plate | mark + model + company | brass plate, left of slide |
| Serial | `<model>-<4-digit sequence>`, e.g. `H45-0042` | left frame above the trigger |
| Calibre | `CAL .45 AUTO` | right of slide |
| Maker's medallion | the Orphan | left grip |
| **Owner's tally** | the buyer's mine tally number | brass disc, right grip |

Model codes: `H45` Huerfano .45; suggest `S12` shotgun, `R30` rifle, and `X##` for one-off shop experiments.

## A story hook for the owner to accept or reject
Delfina stamped each buyer's **mine tally number** into the grip, so a rescue crew could tell whose it was.
The prototype pistol carries **117**. The Hollowed Townie still wears tally **117** round his neck.
The player's first weapon was his. This needs no dialogue: a player who looks closely finds it.
It is a proposal, not canon; changing the number is a one-line edit if you would rather not commit.
