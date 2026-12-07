// The Lantern Atelier — entry point. Wires the canvas, the loop, input,
// and the ?shot= staging used for the entry's screenshots.
import { VIEW_W, VIEW_H } from './config.js';
import { createState } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey, handleMove, handleRightClick, tick } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';
import { sceneIntro } from './dialogue.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const state = createState();
window.__game = state; // the playtest harness reads state through this

const shot = shotFromUrl();
if (shot) applyShot(state, shot);

let last = performance.now();
let lastStatus = '';

function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  tick(state, dt);
  render(ctx, state, now);
  const line = state.screen === 'play'
    ? `${state.scene}, ${state.dialogueOpen ? 'talking' : 'exploring'}. ${state.inventory.length} items.`
    : state.screen;
  if (line !== lastStatus) { status.textContent = line; lastStatus = line; }
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (e) => handleMove(state, canvas, e.clientX, e.clientY));
canvas.addEventListener('click', (e) => handleClick(state, canvas, e.clientX, e.clientY, e.button));
canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); handleRightClick(state); });
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
  handleKey(state, e.key);
});

requestAnimationFrame(frame);
if (shot) {
  // Give the first painted frame a beat to land, then signal readiness.
  setTimeout(() => { window.__shotReady = true; }, 350);
}
