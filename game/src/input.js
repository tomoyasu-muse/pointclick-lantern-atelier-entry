// Input: mouse and keyboard. Clicks land in three bands — scene, verb bar,
// inventory strip — and the game answers at once: Mira walks to the thing
// and acts when she arrives, so a click never feels ignored.
import { VIEW_W, VERB_Y, VERB_H, INV_Y, INV_H, VERBS, FLOOR_Y } from './config.js';
import { ITEMS, createState, hasItem } from './state.js';
import { hotspotAt } from './hotspots.js';
import { actOn, changeScene } from './puzzles.js';
import { combine } from './inventory.js';
import { playSound, ensureAudio } from './audio.js';

export function toGameCoords(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (clientX - r.left) * (canvas.width / r.width),
    y: (clientY - r.top) * (canvas.height / r.height),
  };
}

function inventorySlotAt(x, y, state) {
  if (y < INV_Y + 60 || y > INV_Y + 112) return null;
  const i = Math.floor((x - 16) / 162);
  if (i < 0 || i >= state.inventory.length) return null;
  if (x - 16 - i * 162 > 150) return null;
  return state.inventory[i];
}

function verbAt(x, y, state) {
  if (y < VERB_Y + 6 || y > VERB_Y + 32) return null;
  // Recompute the verb button layout exactly as render.js draws it.
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = 'bold 16px sans-serif';
  let vx = 16;
  for (const v of VERBS) {
    const w = ctx.measureText(`${v.label} [${v.key}]`).width + 30;
    if (x >= vx && x <= vx + w) return v.id;
    vx += w + 10;
  }
  return null;
}

export function handleMove(state, canvas, clientX, clientY) {
  const p = toGameCoords(canvas, clientX, clientY);
  state.hover = null;
  state.hoverItem = null;
  if (p.y < 560 && state.screen === 'play') {
    const h = hotspotAt(state, p.x, p.y);
    state.hover = h ? h.id : null;
    canvas.style.cursor = h ? 'pointer' : 'default';
  } else if (p.y >= INV_Y + 60 && p.y <= INV_Y + 112) {
    state.hoverItem = inventorySlotAt(p.x, p.y, state);
    canvas.style.cursor = state.hoverItem ? 'pointer' : 'default';
  } else {
    canvas.style.cursor = 'default';
  }
}

export function handleClick(state, canvas, clientX, clientY, button = 0) {
  ensureAudio(state);
  if (state.screen === 'title') { startGame(state); return; }
  if (state.screen === 'dusk') { restartGame(state); return; }
  if (state.screen === 'won') return;
  if (state.screen === 'paused') { state.screen = 'play'; return; }
  const p = toGameCoords(canvas, clientX, clientY);
  state.clicks += 1;

  // Dialogue consumes scene clicks first: advance the conversation.
  if (state.dialogueOpen && p.y < 560 && button === 0) {
    state.dialogue.shift();
    playSound(state, 'talk');
    if (state.dialogue.length === 0) state.dialogueOpen = false;
    return;
  }

  // Verb bar.
  if (p.y >= VERB_Y && p.y < VERB_Y + VERB_H) {
    const v = verbAt(p.x, p.y, state);
    if (v) { state.verb = v; state.selected = null; playSound(state, 'click'); }
    return;
  }

  // Inventory strip: select, or combine with the held item.
  if (p.y >= INV_Y && p.y < INV_Y + INV_H) {
    const id = inventorySlotAt(p.x, p.y, state);
    if (id) {
      if (state.selected && state.selected !== id) {
        const a = state.selected;
        state.selected = null;
        combine(state, a, id);
        playSound(state, state.dialogueOpen ? 'success' : 'click');
      } else {
        state.selected = state.selected === id ? null : id;
        playSound(state, 'click');
      }
    }
    return;
  }

  // Scene.
  if (p.y >= 560) return;
  const h = hotspotAt(state, p.x, p.y);
  if (h) {
    const verb = state.selected ? 'use' : state.verb;
    // Walk to the hotspot, then act — unless it is an exit, which acts now
    // so moving between rooms never makes the player wait.
    if (h.id.startsWith('door') || h.id.startsWith('gate')) {
      actOn(state, h, verb);
      playSound(state, 'click');
      return;
    }
    state.pending = { hotspot: h, verb };
    state.mira.tx = Math.max(40, Math.min(VIEW_W - 40, h.sx));
    state.mira.walking = true;
    state.mira.face = state.mira.tx >= state.mira.x ? 1 : -1;
    return;
  }
  // Empty floor: just walk there.
  state.pending = null;
  state.mira.tx = Math.max(40, Math.min(VIEW_W - 40, p.x));
  state.mira.walking = true;
  state.mira.face = state.mira.tx >= state.mira.x ? 1 : -1;
  playSound(state, 'step');
}

export function handleRightClick(state) {
  const i = VERBS.findIndex((v) => v.id === state.verb);
  state.verb = VERBS[(i + 1) % VERBS.length].id;
  state.selected = null;
}

export function startGame(state) {
  state.screen = 'play';
  state.startedAt = performance.now();
  playSound(state, 'success');
}

export function restartGame(state) {
  const muted = state.muted;
  const fresh = createState();
  fresh.muted = muted;
  fresh.screen = 'play';
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, fresh);
}

export function handleKey(state, key) {
  ensureAudio(state);
  if (key === 'm' || key === 'M') { state.muted = !state.muted; return; }
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) { startGame(state); return; }
  if (state.screen === 'won' && (key === 'r' || key === 'R')) { restartGame(state); return; }
  if (state.screen === 'dusk' && (key === 'Enter' || key === ' ')) { restartGame(state); return; }
  if (key === 'p' || key === 'P' || key === 'Escape') {
    if (state.screen === 'play') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'play';
    return;
  }
  if (state.screen !== 'play') return;
  if (key === 'r' || key === 'R') { restartGame(state); return; }
  const v = VERBS.find((vv) => vv.key === key);
  if (v) { state.verb = v.id; state.selected = null; return; }
  if (key === 'Enter' || key === ' ') {
    if (state.dialogueOpen) {
      state.dialogue.shift();
      if (state.dialogue.length === 0) state.dialogueOpen = false;
    }
  }
}

// Called every frame: walk Mira, run pending actions on arrival, tick dusk.
export function tick(state, dt) {
  if (state.screen !== 'play') return;
  state.timeLeft -= dt / 1000;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = 'dusk';
    state.dialogue = [];
    state.dialogueOpen = false;
    return;
  }
  const m = state.mira;
  if (m.walking) {
    const dx = m.tx - m.x;
    const step = (300 * dt) / 1000;
    if (Math.abs(dx) <= step) {
      m.x = m.tx;
      m.walking = false;
      if (state.pending) {
        const p = state.pending;
        state.pending = null;
        actOn(state, p.hotspot, p.verb);
        playSound(state, 'click');
      }
    } else {
      m.x += Math.sign(dx) * step;
    }
  }
}

export { hasItem };
export { changeScene };
