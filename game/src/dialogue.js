// Dialogue: what people say, and how Tobin remembers what you have done.
// Tobin is the game's NPC memory: his lines change with the story flags,
// so talking to him twice is never the same conversation.
import { say, addItem, setStage } from './state.js';

export function talkToTobin(state) {
  const f = state.flags;
  if (f.gaveCrane) {
    say(state, 'Tobin', 'The shrine waits past the gate, child. Light, then offering — and mind the bell rope.');
    return;
  }
  if (f.lit) {
    if (!f.gaveCrane) {
      f.gaveCrane = true;
      addItem(state, 'crane');
      setStage(state, 4);
    }
    say(state, 'Tobin', 'Festival gold! You did it, Mira. Here — my crane, for the altar. The shrine likes an offering with its light.');
    return;
  }
  if (f.metTobin) {
    say(state, 'Tobin', 'Still dark, that lantern? Oil, wick, then a match. The cabinet in your atelier holds the glass and oil — if you have the key.');
    return;
  }
  f.metTobin = true;
  say(state, 'Tobin', 'Evening, Mira. The festival lanterns are all dark and dusk is coming fast.');
  say(state, 'Tobin', 'Your lantern is the one that matters — the shrine bell only rings for a lit lantern. Oil, wick, then a match, in that order.');
  say(state, 'Mira', 'And the shrine itself? It is so dark in there.');
  say(state, 'Tobin', 'Light chases the dark out. Hold your lantern up and the shrine will show you its latch.');
}

export function miraThought(state, text) {
  say(state, 'Mira', text);
}

// The narrator line shown when the player examines the room.
export function sceneIntro(state) {
  if (state.scene === 'atelier') {
    say(state, 'Mira', 'My atelier. Workbench, cabinet, and the smell of sawdust and lamp oil. Dusk will not wait.');
  } else if (state.scene === 'garden') {
    say(state, 'Mira', 'The garden courtyard. Tobin is tending the beds, and the shrine gate stands open past the pond.');
  } else {
    say(state, 'Mira', 'The riverside shrine. Dark, cold stone — and somewhere in the dark, the festival bell.');
  }
}
