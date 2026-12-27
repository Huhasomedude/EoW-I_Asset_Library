/** Camera bookmarks: teleports, the fly-through tour, and the preview renders. */
import type { V3 } from '../kit/geo';
import { height, mp } from './layout';
import { ELEVATOR, MINE_FLOOR, WIDOW, plantWorld } from './plant';

const g = (x: number, z: number, lift = 0): V3 => [x, height(x, z) + lift, z];
const px = (a: number, b: number, lift = 0) => g(...mp(a, b), lift);
const pl = plantWorld;

export const PLACES: { name: string; pos: V3; look: V3; hint: string }[] = [
  { name: 'Drop-in (CO-10)', pos: px(1066, 196, 0.1), look: px(880, 305, 8), hint: 'Follow CO-10 south-west. The stacks are already on the horizon.' },
  { name: 'I-25 underpass', pos: px(948, 262, 0.1), look: px(880, 305, 4), hint: 'Under the interstate and into town.' },
  { name: 'E 5th Street', pos: px(760, 433, 0.1), look: px(612, 484, 6), hint: 'Courthouse ahead.' },
  { name: 'Main & 5th', pos: g(26, -2, 0.1), look: [4, 9, 30], hint: 'Huerfano County Courthouse. Turn north up Main.' },
  { name: 'Rail crossing', pos: g(-6, 18, 0.1), look: g(-22, 74, 5), hint: 'Over the tracks, then west on 2nd.' },
  { name: 'W 2nd at Kansas', pos: g(-34, 100, 0.1), look: g(-8, 141, 7), hint: 'The church corner. W 2nd St runs west from here.' },
  { name: 'W 2nd residential', pos: px(470, 450, 0.1), look: px(390, 495, 4), hint: 'Houses, yards, vacant lots. Keep west.' },
  { name: 'Foot of Lizard Hill', pos: px(388, 560, 0.1), look: [-450, 20, -150], hint: 'The pavement ends. Follow the amber marker posts.' },
  { name: 'Lizard Hill vista', pos: [-512.5, height(-500, -215) + 0.4, -221], look: pl(0, 60, 40), hint: 'That is where you are going.' },
  { name: 'Plant gate', pos: pl(4, 0, -112), look: pl(6, 62, 30), hint: 'WALSEN POWER & COKE. Climb starts to the right of the turbine hall.' },
  { name: 'Climb: stair tower', pos: pl(52.4 - 1.15, 0, -13), look: pl(51, 9, -4), hint: 'Walk in and keep climbing.' },
  { name: 'Climb: turbine roof 24 m', pos: pl(44, 24.3, -2), look: pl(-30, 40, 14), hint: 'Next stair is at the far end, against the bunkers.' },
  { name: 'Climb: bunker roof 48 m', pos: pl(-24, 48.3, 18), look: pl(18, 62, 36), hint: 'Cross the roof to the east stair.' },
  { name: 'Climb: boiler roof 72 m', pos: pl(14, 72.3, 44), look: pl(WIDOW.x, 120, WIDOW.z), hint: 'The catwalk on the east side reaches the black stack.' },
  { name: 'Spiral on No.7', pos: pl(44.5, 72.4, 56), look: pl(46, 84, 44), hint: 'Three turns around the Widow.' },
  { name: 'Crown gallery 140 m', pos: pl(...((): V3 => { const c = Math.cos((262 * Math.PI) / 180), s = Math.sin((262 * Math.PI) / 180); return [WIDOW.x + c * 9, WIDOW.crown + 0.1, WIDOW.z + s * 9]; })()), look: pl(WIDOW.x + 8.4, WIDOW.crown + 1.2, WIDOW.z - 3.6), hint: 'There is no door. Look for what does not belong. Follow the blue conduit.' },
  { name: 'The mine', pos: pl(WIDOW.x - 2.6, MINE_FLOOR, WIDOW.z), look: pl(WIDOW.x + 30, MINE_FLOOR + 2, WIDOW.z), hint: 'A different world under the station.' },
];

export interface Shot { name: string; title: string; pos: V3; look: V3; fov?: number; time?: 'day' | 'dusk'; open?: boolean }
export const SHOTS: Shot[] = [
  { name: 'plant_hero', title: 'Station No. 7 from the approach', pos: pl(150, 42, -250), look: pl(-4, 76, 40), fov: 0.95, time: 'day' },
  { name: 'plant_dusk', title: 'Silhouette at dusk', pos: ((): V3 => { const [x, , z] = pl(215, 0, -150); return g(x, z, 7); })(), look: pl(0, 82, 40), fov: 0.95, time: 'dusk' },
  { name: 'lizard_vista', title: 'First full sight from Lizard Hill', pos: [-462, 66, -188], look: pl(0, 62, 40), fov: 1.0, time: 'day' },
  { name: 'climb_roofs', title: 'The climb: roofs, catwalk, spiral', pos: pl(130, 108, -40), look: pl(20, 70, 48), fov: 0.95, time: 'day' },
  { name: 'widow_crown', title: 'The Widow: crown, gallery, concealed head', pos: pl(WIDOW.x + 30, 168, WIDOW.z - 40), look: pl(WIDOW.x, 148, WIDOW.z), fov: 0.95, time: 'day' },
  { name: 'secret_cage', title: 'The hatch, open', pos: pl(WIDOW.x + 7.4, 142.4, WIDOW.z + 10.8), look: pl(WIDOW.x, 141.6, WIDOW.z), fov: 1.0, time: 'day', open: true },
  { name: 'mine', title: 'Beneath the station', pos: pl(WIDOW.x - 20, MINE_FLOOR + 3, WIDOW.z - 8), look: pl(WIDOW.x + 20, MINE_FLOOR + 3, WIDOW.z + 4), fov: 1.15, time: 'day' },
  { name: 'courthouse', title: 'Main & 5th', pos: [33, 6, -5], look: [6, 9.5, 33], fov: 1.15, time: 'day' },
  { name: 'downtown_aerial', title: 'Downtown, tracks and streets', pos: [190, 110, -150], look: [-30, 0, 50], fov: 0.95, time: 'day' },
  { name: 'main_crossing', title: 'Main Street rail crossing', pos: g(-3, 16, 3.2), look: g(-28, 100, 3), fov: 1.05, time: 'day' },
  { name: 'residential', title: 'W 2nd Street', pos: px(505, 431, 4.5), look: px(420, 482, 2), fov: 1.05, time: 'day' },
  { name: 'approach', title: 'CO-10 drop-in', pos: px(1078, 191, 5), look: px(930, 275, 4), fov: 1.05, time: 'day' },
  { name: 'route_aerial', title: 'The whole journey', pos: [240, 300, -470], look: [-270, 0, -60], fov: 0.95, time: 'day' },
];

export const TOUR: { pos: V3; look: V3 }[] = [
  { pos: px(1085, 188, 14), look: px(930, 270, 4) }, { pos: px(940, 266, 4), look: px(850, 320, 4) }, { pos: px(830, 350, 14), look: px(700, 450, 3) },
  { pos: px(700, 455, 10), look: [8, 10, 26] }, { pos: [34, 14, -18], look: [4, 9, 34] }, { pos: [-2, 14, 30], look: [-30, 4, 110] }, { pos: px(560, 405, 16), look: px(450, 465, 2) },
  { pos: px(400, 500, 22), look: [-500, 40, -215] }, { pos: [-420, 75, -140], look: [-520, 45, -230] }, { pos: [-462, 78, -186], look: pl(0, 55, 40) },
  { pos: pl(40, 58, -225), look: pl(0, 65, 30) }, { pos: pl(110, 60, -60), look: pl(20, 50, 30) }, { pos: pl(130, 120, 60), look: pl(30, 90, 56) },
  { pos: pl(100, 175, 0), look: pl(WIDOW.x, 148, WIDOW.z) }, { pos: pl(ELEVATOR.door[0] + 9, 146, ELEVATOR.door[2] + 16), look: pl(...ELEVATOR.cage) },
];
