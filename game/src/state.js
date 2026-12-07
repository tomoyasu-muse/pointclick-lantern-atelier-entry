// Game state: one plain object, created fresh for every new game.
// Nothing here is copied from another game; the shape is this game's own.
import { DUSK_SECONDS, FLOOR_Y } from './config.js';

export function createState() {
  return {
    screen: 'title',          // title | play | paused | won | dusk
    scene: 'atelier',         // atelier | garden | shrine
    mira: { x: 640, y: FLOOR_Y, tx: 640, walking: false, face: 1, bob: 0 },
    verb: 'walk',
    selected: null,           // selected inventory item id, or null
    inventory: ['notebook', 'lantern'],
    dialogue: [],             // queued { speaker, text }
    dialogueOpen: false,
    hover: null,              // hovered hotspot id
    hoverItem: null,
    flags: {},                // story flags: keyTaken, cabinetOpen, ...
    stage: 0,
    timeLeft: DUSK_SECONDS,
    clicks: 0,
    fumbles: 0,
    lanternsLit: 0,
    muted: false,
    pending: null,            // { hotspot, verb } to run when Mira arrives
    toast: '',                // one-line narration under the scene
    toastUntil: 0,
    startedAt: 0,
    wonAt: 0,
    score: 0,
  };
}

// Every object the player can carry. icon is drawn by render.js from this key.
export const ITEMS = {
  notebook: { name: "Mira's Notebook", short: 'Notebook', blurb: 'Recipes, sketches, and a list: oil, wick, glass, light.' },
  lantern: { name: 'Unlit Lantern', short: 'Unlit Lantern', blurb: 'Mira’s own lantern. It needs oil, a wick, and a match.' },
  matches: { name: 'Matches', short: 'Matches', blurb: 'A small box of matches, struck on the side.' },
  key: { name: 'Brass Key', short: 'Brass Key', blurb: 'Warm brass, cut for the cabinet lock.' },
  wick: { name: 'Cotton Wick', short: 'Cotton Wick', blurb: 'A clean white wick, trimmed and ready.' },
  glass: { name: 'Amber Glass', short: 'Amber Glass', blurb: 'Coloured glass that turns lamplight gold.' },
  oil: { name: 'Lamp Oil', short: 'Lamp Oil', blurb: 'Clear lamp oil in a stoppered flask.' },
  lit: { name: 'Lit Lantern', short: 'Lit Lantern', blurb: 'Burning warm and steady — a small sun in a jar.' },
  crane: { name: 'Paper Crane', short: 'Paper Crane', blurb: 'Tobin folded it from a festival flyer. An offering.' },
};

export function hasItem(state, id) { return state.inventory.includes(id); }
export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
}
export function replaceItem(state, from, to) {
  removeItem(state, from);
  addItem(state, to);
}

export function setStage(state, n) {
  if (n > state.stage) state.stage = n;
}

export function say(state, speaker, text) {
  state.dialogue.push({ speaker, text });
  state.dialogueOpen = true;
}

export function setToast(state, text, ms = 2600) {
  state.toast = text;
  state.toastUntil = performance.now() + ms;
}
