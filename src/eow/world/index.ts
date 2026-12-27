import type { Builder } from '../kit/geo';
import { buildTerrain, buildTown } from './town';
import { buildPlant } from './plant';
import { buildVista } from './vista';

export interface World {
  parts: { name: string; builder: Builder }[];
  terrain: Builder; hatch: Builder; mine: Builder; skyline: Builder; vista: Builder;
}

let cached: World | null = null;
export function buildWorld(): World {
  if (cached) return cached;
  const terrain = buildTerrain(), town = buildTown(), plant = buildPlant(), vista = buildVista();
  cached = {
    parts: [
      { name: 'terrain', builder: terrain },
      { name: 'approach', builder: town.approach },
      { name: 'downtown', builder: town.downtown },
      { name: 'residential', builder: town.residential },
      { name: 'lizard_hill', builder: town.lizard_hill },
      { name: 'power_plant', builder: plant.main },
    ],
    terrain, hatch: plant.hatch, mine: plant.mine, skyline: plant.skyline, vista,
  };
  return cached;
}
