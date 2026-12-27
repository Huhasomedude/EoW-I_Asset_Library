/** Level loading screens are data. Add a location by adding an entry; no new layout code. */
export interface LoadingScreen {
  id: string; system: string; body: string; location: string; level: string; briefing: string; tip: string;
  accent: string; coords: string; gravity: string;
  art: { kind: 'render'; preview: string } | { kind: 'horizon'; sky: [string, string]; ground: string; far: string; disc: string; discSize: number; structure: 'dome' | 'spires' };
}

export const LOADING_SCREENS: LoadingScreen[] = [
  {
    id: 'earth-walsenburg', system: 'SOL III', body: 'EARTH', location: 'WALSENBURG', level: 'Huerfano County, Colorado', accent: '#f0a62e',
    briefing: 'The town still keeps its hours. The crossing lights still flash. Past Lizard Hill, Station No. 7 is burning coal that nobody is delivering.',
    tip: 'Two stacks smoke. The third one does not.', coords: '37.6242° N  104.7803° W', gravity: '1.00 g',
    art: { kind: 'render', preview: 'plant_dusk.jpg' },
  },
  {
    id: 'mars-example', system: 'SOL IV', body: 'MARS', location: 'THARSIS WORKS', level: 'Template example, not a planned level', accent: '#ff6a3d',
    briefing: 'An example entry showing the template carrying a different world with no layout changes.',
    tip: 'Dust settles slowly here. So do you.', coords: '1.5° N  112.8° W', gravity: '0.38 g',
    art: { kind: 'horizon', sky: ['#2a1410', '#d1784a'], ground: '#5a2416', far: '#8d3f27', disc: '#ffe0c0', discSize: 34, structure: 'dome' },
  },
  {
    id: 'europa-example', system: 'SOL V-II', body: 'EUROPA', location: 'SIDEWAYS ICE', level: 'Template example, not a planned level', accent: '#54e7f5',
    briefing: 'A second example: cold palette, a giant in the sky, different architecture on the horizon.',
    tip: 'The ice moves. Listen before you step.', coords: '9.0° S  271.0° W', gravity: '0.13 g',
    art: { kind: 'horizon', sky: ['#02060d', '#123247'], ground: '#9cc4d6', far: '#4b7d94', disc: '#c99a6c', discSize: 190, structure: 'spires' },
  },
];
