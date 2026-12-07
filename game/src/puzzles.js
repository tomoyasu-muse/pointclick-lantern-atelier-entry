// Puzzles: what happens when Mira acts on a hotspot. The story is solved
// from its own logic — a key opens a lock, oil and a wick make a flame —
// never by combining everything with everything.
import { addItem, hasItem, removeItem, say, setStage, setToast } from './state.js';
import { talkToTobin } from './dialogue.js';
import { useItemOn } from './inventory.js';

export function changeScene(state, scene, x) {
  state.scene = scene;
  state.mira.x = x;
  state.mira.tx = x;
  state.pending = null;
  state.selected = null;
  state.hover = null;
}

export function checkWin(state) {
  if (state.flags.lanternPlaced && state.flags.cranePlaced && state.screen === 'play') {
    state.screen = 'won';
    state.wonAt = state.timeLeft;
    const timeBonus = Math.round(state.timeLeft);
    state.score = 400 + timeBonus + state.lanternsLit * 150 - state.fumbles * 25 - state.clicks * 2;
    if (state.score < 100) state.score = 100;
    setStage(state, 5);
  }
}

// Act on a hotspot with the current verb (or a selected inventory item).
export function actOn(state, hotspot, verb) {
  const id = hotspot.id;
  const f = state.flags;

  // A selected inventory item always wins over the verb: use it on the thing.
  if (state.selected) {
    const item = state.selected;
    state.selected = null;
    if (useItemOn(state, item, id)) { checkWin(state); return; }
    state.fumbles += 1;
    say(state, 'Mira', `The ${item} does nothing useful with the ${hotspot.label.toLowerCase()}.`);
    return;
  }

  switch (id) {
    case 'doorGarden': changeScene(state, 'garden', 180); setToast(state, 'The garden courtyard, cool with evening air.'); return;
    case 'doorAtelier': changeScene(state, 'atelier', 1120); setToast(state, 'Back in the warm atelier.'); return;
    case 'gate': changeScene(state, 'shrine', 180); setToast(state, 'The riverside shrine. Dark stone, and the smell of river water.'); return;
    case 'gateBack': changeScene(state, 'garden', 1120); setToast(state, 'Back to the garden.'); return;
    default: break;
  }

  if (verb === 'talk') {
    if (id === 'tobin') { talkToTobin(state); return; }
    say(state, 'Mira', `The ${hotspot.label.toLowerCase()} has nothing to say.`);
    return;
  }

  if (verb === 'look') { lookAt(state, id); return; }
  if (verb === 'take') { takeFrom(state, id); return; }
  // use / walk fall through to the hotspot's default action.
  useOn(state, id);
}

function lookAt(state, id) {
  const lines = {
    workbench: 'My workbench: sawdust, a vice, and my box of matches. The drawer holds spare wicks.',
    cabinet: state.flags.cabinetOpen
      ? 'The cabinet stands open. Amber glass and lamp oil wait inside.'
      : 'The cabinet where I keep the coloured glass and lamp oil. Locked — and the key hangs by the door.',
    keyHook: 'A brass key hangs on its hook, catching the last of the light.',
    window: 'Dusk is coming down over the rooftops. The festival starts soon, lanterns or no lanterns.',
    shelves: 'Jars of pigment, coils of wire, and half-finished lanterns waiting for their glass.',
    tobin: 'Old Tobin, gardener of this courtyard for longer than I have been alive. He knows every lantern in town.',
    post: state.flags.postLit
      ? 'The garden post burns gold now. It throws long warm shadows across the stones.'
      : 'A garden lantern post, dark for now. It would catch a flame from a lit lantern.',
    pond: 'The pond holds the whole dusk sky. Somewhere under the water, a carp turns like a slow coin.',
    tree: 'The old plum tree, older than the town wall. Paper wishes hang from its lower branches.',
    shrineDark: state.flags.shrineLit
      ? 'Lantern light fills the shrine now. The altar waits, and the brass latch gleams by the bell rope.'
      : 'Darkness, thick as wool. I can barely see the altar. I need real light in here.',
    bell: 'The festival bell, green with age. They say it only rings for a lit lantern.',
    altar: 'A stone altar, worn smooth by a hundred festivals. A lantern and an offering belong here.',
    stoneLantern: 'A stone lantern, cold and patient. It has waited out a hundred dusks.',
    latch: 'A brass latch behind the bell rope. Pulling it should open the shrine’s inner gate.',
  };
  say(state, 'Mira', lines[id] || 'Nothing unusual.');
}

function takeFrom(state, id) {
  const f = state.flags;
  switch (id) {
    case 'workbench':
      if (!hasItem(state, 'matches')) { addItem(state, 'matches'); say(state, 'Mira', 'Matches, into my pocket. Struck on the side of the box.'); return; }
      if (!hasItem(state, 'wick')) { addItem(state, 'wick'); say(state, 'Mira', 'A clean cotton wick from the drawer. Trimmed and ready.'); return; }
      say(state, 'Mira', 'The workbench has given me all it can for now.');
      return;
    case 'keyHook':
      if (!f.keyTaken) { f.keyTaken = true; addItem(state, 'key'); setStage(state, 1); say(state, 'Mira', 'The brass key! Warm from the evening sun. The cabinet, then.'); return; }
      say(state, 'Mira', 'The hook is empty now.');
      return;
    case 'cabinet':
      if (!f.cabinetOpen) { say(state, 'Mira', 'Locked tight. The key hangs by the door — I should use it here.'); return; }
      if (!hasItem(state, 'glass')) { addItem(state, 'glass'); say(state, 'Mira', 'Amber glass, the colour of festival light.'); return; }
      if (!hasItem(state, 'oil')) { addItem(state, 'oil'); setStage(state, 2); say(state, 'Mira', 'Lamp oil, stoppered tight. Now: oil, wick, glass — then a match.'); return; }
      say(state, 'Mira', 'The cabinet is empty now.');
      return;
    case 'pond': say(state, 'Mira', 'I will not take the pond. The carp would object.'); return;
    case 'tree': say(state, 'Mira', 'The paper wishes belong to the tree. I leave them.'); return;
    case 'tobin': say(state, 'Mira', 'I can hardly put Tobin in my pocket.'); return;
    default: say(state, 'Mira', 'There is nothing to take there.');
  }
}

function useOn(state, id) {
  const f = state.flags;
  switch (id) {
    case 'workbench': takeFrom(state, 'workbench'); return;
    case 'cabinet':
      if (!f.cabinetOpen) { say(state, 'Mira', 'Locked. I need the brass key — use it on the cabinet.'); return; }
      takeFrom(state, 'cabinet'); return;
    case 'keyHook': takeFrom(state, 'keyHook'); return;
    case 'tobin': talkToTobin(state); return;
    case 'post':
      if (hasItem(state, 'lit')) { useItemOn(state, 'lit', 'post'); return; }
      say(state, 'Mira', 'Dark. It needs a lit lantern to catch from.');
      return;
    case 'shrineDark':
      if (hasItem(state, 'lit')) { useItemOn(state, 'lit', 'shrineDark'); return; }
      say(state, 'Mira', 'Too dark to do anything here. I need a lit lantern.');
      return;
    case 'latch':
      if (!f.shrineLit) { say(state, 'Mira', 'I cannot even see a latch in this dark.'); return; }
      f.latchPulled = true;
      state.lanternsLit += 0;
      say(state, 'Mira', 'The latch gives with a deep click. The inner gate swings open — the altar is clear now.');
      return;
    case 'bell':
      if (f.lanternPlaced && f.cranePlaced) { checkWin(state); return; }
      say(state, 'Mira', 'The bell is silent. It rings for a lit lantern and an offering, or so Tobin says.');
      return;
    case 'altar':
      if (!f.lanternPlaced) { say(state, 'Mira', 'The altar waits for a lit lantern — use mine on it.'); return; }
      if (!f.cranePlaced) { say(state, 'Mira', 'The lantern burns. Now the offering — the paper crane, on the altar.'); return; }
      checkWin(state); return;
    case 'stoneLantern': say(state, 'Mira', 'Cold stone. It will stay cold until the festival is lit.'); return;
    default: lookAt(state, id);
  }
}
