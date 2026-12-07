// The Lantern Atelier — shared constants for the whole game.
// One fixed internal resolution; the canvas is scaled by CSS to the window.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_H = 560;          // scene area ends here
export const VERB_Y = 560;            // verb bar
export const VERB_H = 38;
export const INV_Y = 598;             // inventory strip
export const INV_H = 122;
export const FLOOR_Y = 486;           // where Mira walks in every scene
export const DUSK_SECONDS = 600;      // 10 minutes of dusk before the soft fail
export const WALK_SPEED = 300;        // px per second

export const VERBS = [
  { id: 'walk', label: 'Walk', key: '1' },
  { id: 'look', label: 'Look', key: '2' },
  { id: 'take', label: 'Take', key: '3' },
  { id: 'use', label: 'Use', key: '4' },
  { id: 'talk', label: 'Talk', key: '5' },
];

// The story's puzzle chain, in order. The objective line follows this.
export const STAGES = [
  'Find the brass key, then open the cabinet',
  'Gather oil, a wick and coloured glass',
  'Fill and light your lantern',
  'Show the lit lantern to Tobin in the garden',
  'Light the shrine and make the offering',
  'The festival is saved',
];
