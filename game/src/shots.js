// Shot staging: deterministic scenes for the entry's screenshots.
// ?shot=start | play | puzzle | finish  (plus &seed=, accepted and ignored
// beyond fixing the scene). Each shot sets the state, renders once, and
// raises window.__shotReady so the screenshot tool knows the frame is done.
import { createState, addItem, say, setStage } from './state.js';

export function applyShot(state, name) {
  const fresh = createState();
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, fresh);
  state.screen = 'play';
  state.timeLeft = 487; // 8:07 left on the dusk clock in every shot

  if (name === 'start') {
    state.screen = 'title';
    state.scene = 'atelier';
    return;
  }

  if (name === 'play') {
    // COVER: garden, Tobin mid-conversation, inventory full, hotspots lit.
    state.scene = 'garden';
    state.mira.x = 520; state.mira.tx = 520; state.mira.face = -1;
    addItem(state, 'matches');
    addItem(state, 'oil');
    addItem(state, 'wick');
    state.flags.metTobin = true;
    state.flags.keyTaken = true;
    state.flags.cabinetOpen = true;
    setStage(state, 2);
    say(state, 'Tobin', 'The shrine bell only rings for a lit lantern, child. Oil, wick, then a match — in that order.');
    return;
  }

  if (name === 'puzzle') {
    // The lantern, just lit, in the atelier.
    state.scene = 'atelier';
    state.mira.x = 300; state.mira.tx = 300; state.mira.face = 1;
    addItem(state, 'matches');
    addItem(state, 'key');
    state.inventory = ['notebook', 'lit', 'matches', 'key'];
    state.flags.keyTaken = true;
    state.flags.cabinetOpen = true;
    state.flags.oiled = true;
    state.flags.wicked = true;
    state.flags.lit = true;
    state.flags.glassed = true;
    setStage(state, 3);
    say(state, 'Mira', 'It lights! Warm, steady — like a small sun in a jar.');
    return;
  }

  if (name === 'finish') {
    // The win screen at the shrine.
    state.scene = 'shrine';
    state.mira.x = 640; state.mira.tx = 640;
    state.inventory = ['notebook', 'lit', 'crane'];
    state.flags.shrineLit = true;
    state.flags.lanternPlaced = true;
    state.flags.cranePlaced = true;
    state.flags.gaveCrane = true;
    state.flags.lit = true;
    state.clicks = 41;
    state.fumbles = 1;
    state.lanternsLit = 1;
    state.wonAt = 312;
    state.timeLeft = 312;
    state.score = 400 + 312 + 150 - 25 - 82;
    setStage(state, 5);
    state.screen = 'won';
    return;
  }

  // Unknown shot name: plain play in the atelier.
  state.scene = 'atelier';
}

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  return q.get('shot');
}
