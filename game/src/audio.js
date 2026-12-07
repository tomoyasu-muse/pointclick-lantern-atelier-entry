// Sound: synthesised WebAudio only — a few soft blips, no samples, no files.
// The context is created lazily on the first user gesture, so autoplay
// policy never blocks the game.
let ctx = null;

export function ensureAudio(state) {
  if (ctx || state.muted) return;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', vol = 0.06, when = 0) {
  if (!ctx || ctx.state === 'suspended') return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playSound(state, name) {
  if (state.muted) return;
  ensureAudio(state);
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  switch (name) {
    case 'click': tone(660, 0.07, 'triangle', 0.05); break;
    case 'pickup': tone(520, 0.09, 'sine', 0.07); tone(780, 0.12, 'sine', 0.06, 0.07); break;
    case 'success': tone(523, 0.12, 'sine', 0.07); tone(659, 0.12, 'sine', 0.07, 0.1); tone(784, 0.22, 'sine', 0.07, 0.2); break;
    case 'fail': tone(220, 0.18, 'triangle', 0.05); tone(165, 0.22, 'triangle', 0.05, 0.1); break;
    case 'talk': tone(440, 0.06, 'sine', 0.04); tone(494, 0.06, 'sine', 0.04, 0.06); break;
    case 'step': tone(300, 0.04, 'sine', 0.02); break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'sine', 0.07, i * 0.14));
      break;
    default: break;
  }
}
