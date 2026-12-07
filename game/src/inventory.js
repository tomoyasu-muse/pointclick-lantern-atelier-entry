// Inventory combinations: what happens when one carried object is used
// on another. Wrong pairings answer with a story line and count a fumble,
// so guessing everything with everything is never the way through.
import { addItem, hasItem, removeItem, replaceItem, say, setStage } from './state.js';

function fumble(state, text) {
  state.fumbles += 1;
  say(state, 'Mira', text);
}

export function combine(state, a, b) {
  const pair = [a, b].sort().join('+');
  switch (pair) {
    case 'lantern+oil':
      if (state.flags.oiled) { say(state, 'Mira', 'It is already full of oil.'); return; }
      state.flags.oiled = true;
      removeItem(state, 'oil');
      say(state, 'Mira', 'Oil glugs into the lantern, clear and slow. Half full is plenty.');
      return;
    case 'lantern+wick':
      if (!state.flags.oiled) {
        fumble(state, 'A wick with nothing to drink would only smoke. Oil first, I think.');
        return;
      }
      if (state.flags.wicked) { say(state, 'Mira', 'The wick is already fitted.'); return; }
      state.flags.wicked = true;
      removeItem(state, 'wick');
      say(state, 'Mira', 'The wick seats into the burner with a soft click. Now it needs a spark.');
      return;
    case 'lantern+matches':
      if (!state.flags.oiled || !state.flags.wicked) {
        fumble(state, 'Nothing to catch yet — the lantern still needs oil and a wick first.');
        return;
      }
      replaceItem(state, 'lantern', 'lit');
      state.flags.lit = true;
      setStage(state, 3);
      say(state, 'Mira', 'It lights! Warm, steady — like a small sun in a jar.');
      return;
    case 'glass+lantern':
    case 'glass+lit':
      if (state.flags.glassed) { say(state, 'Mira', 'The amber glass is already fitted.'); return; }
      state.flags.glassed = true;
      removeItem(state, 'glass');
      say(state, 'Mira', 'The amber glass slides home. Now the light will burn gold, festival gold.');
      return;
    default:
      fumble(state, pickWrong(a, b));
  }
}

function pickWrong(a, b) {
  const lines = [
    'Those two were never meant to meet.',
    'I turn them over in my hands. No — that is not how they fit.',
    'A nice idea, but the pieces disagree.',
  ];
  return lines[(a.length + b.length) % lines.length];
}

// Using a carried object on a hotspot in the world.
export function useItemOn(state, item, hotspot) {
  if (hotspot === 'cabinet' && item === 'key') {
    if (state.flags.cabinetOpen) { say(state, 'Mira', 'The cabinet is already open.'); return true; }
    state.flags.cabinetOpen = true;
    say(state, 'Mira', 'The brass key turns. Inside: amber glass and a flask of lamp oil.');
    return true;
  }
  if (hotspot === 'tobin' && item === 'lit') {
    if (state.flags.gaveCrane) { say(state, 'Tobin', 'That light of yours — the shrine will love it. Go on, child.'); return true; }
    state.flags.gaveCrane = true;
    addItem(state, 'crane');
    setStage(state, 4);
    say(state, 'Tobin', 'Ah, there it is — festival gold! Take my crane, child. The shrine likes an offering with its light.');
    return true;
  }
  if (hotspot === 'tobin' && item === 'lantern') {
    say(state, 'Tobin', 'That lantern is still dark, child. Oil, wick, then a match — in that order.');
    return true;
  }
  if (hotspot === 'post' && item === 'lit') {
    if (state.flags.postLit) { say(state, 'Mira', 'The garden post already burns gold.'); return true; }
    state.flags.postLit = true;
    state.lanternsLit += 1;
    say(state, 'Mira', 'The garden post catches from my lantern. One light down — the garden glows.');
    return true;
  }
  if (hotspot === 'shrineDark' && item === 'lit') {
    if (state.flags.shrineLit) { say(state, 'Mira', 'The shrine already glows. The altar is waiting.'); return true; }
    state.flags.shrineLit = true;
    say(state, 'Mira', 'Lantern light spills across the shrine — and there, behind the bell rope, a brass latch gleams.');
    return true;
  }
  if (hotspot === 'altar' && item === 'lit') {
    if (!state.flags.shrineLit) { say(state, 'Mira', 'It is too dark to see the altar properly. Light the shrine first.'); return true; }
    if (state.flags.lanternPlaced) { say(state, 'Mira', 'My lantern already stands on the altar.'); return true; }
    state.flags.lanternPlaced = true;
    say(state, 'Mira', 'I set my lantern on the altar. Its gold light climbs the stone like sunrise.');
    return true;
  }
  if (hotspot === 'altar' && item === 'crane') {
    if (!state.flags.lanternPlaced) { say(state, 'Mira', 'The offering should come with the light, not before it.'); return true; }
    if (state.flags.cranePlaced) { say(state, 'Mira', 'The crane already rests beside the lantern.'); return true; }
    state.flags.cranePlaced = true;
    say(state, 'Mira', 'The paper crane settles beside the flame. Somewhere, a festival bell seems to breathe.');
    return true;
  }
  return false;
}

export function hasLitLantern(state) { return hasItem(state, 'lit'); }
