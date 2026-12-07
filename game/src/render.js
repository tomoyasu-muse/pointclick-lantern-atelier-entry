// Rendering: every background is drawn in code — painted dusk scenes,
// two characters who read by silhouette, and a UI that stays off the road.
import { VIEW_W, VIEW_H, SCENE_H, VERB_Y, VERB_H, INV_Y, INV_H, FLOOR_Y, VERBS, STAGES } from './config.js';
import { ITEMS } from './state.js';
import { visibleHotspots } from './hotspots.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, SCENE_H);
}

function sun(ctx, x, y) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, 90);
  g.addColorStop(0, 'rgba(255,214,130,0.95)');
  g.addColorStop(0.4, 'rgba(255,170,90,0.55)');
  g.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 90, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill();
}

function stars(ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  const pts = [[90, 60], [210, 110], [330, 50], [470, 90], [620, 45], [760, 95], [900, 55], [1040, 100], [1160, 50], [150, 170], [540, 150], [980, 150]];
  for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }
}

function floor(ctx, y, c1, c2) {
  ctx.fillStyle = c1; ctx.fillRect(0, y, VIEW_W, SCENE_H - y);
  ctx.fillStyle = c2;
  for (let x = 0; x < VIEW_W; x += 90) ctx.fillRect(x, y, 2, SCENE_H - y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, y, VIEW_W, 4);
}

// ---- characters ----------------------------------------------------------

function drawMira(ctx, state, t) {
  const m = state.mira;
  const bob = m.walking ? Math.sin(t / 90) * 3 : Math.sin(t / 700) * 1.2;
  const x = m.x, y = m.y + bob * 0.2;
  const lit = state.inventory.includes('lit');
  // lantern glow in her hand
  if (lit) {
    const g = ctx.createRadialGradient(x + 34 * m.face, y - 40, 4, x + 34 * m.face, y - 40, 110);
    g.addColorStop(0, 'rgba(255,200,110,0.5)'); g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + 34 * m.face, y - 40, 110, 0, 7); ctx.fill();
  }
  // cloak
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x - 14, y - 62); ctx.lineTo(x + 14, y - 62); ctx.lineTo(x + 22, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#25605c'; ctx.fillRect(x - 14, y - 62, 28, 8);
  // legs / boots
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - 12 + (m.walking ? Math.sin(t / 90) * 5 : 0), y - 10, 9, 10);
  ctx.fillRect(x + 3 - (m.walking ? Math.sin(t / 90) * 5 : 0), y - 10, 9, 10);
  // head + hair bun
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(x, y - 76, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.arc(x, y - 82, 13, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.arc(x - 4, y - 94, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a4a22'; ctx.fillRect(x - 13, y - 86, 5, 18);
  // arm + lantern
  ctx.strokeStyle = '#2e6f6a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + 10 * m.face, y - 52); ctx.lineTo(x + 30 * m.face, y - 38); ctx.stroke();
  if (lit) {
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x + 32 * m.face, y - 30, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a5a1a'; ctx.fillRect(x + 28 * m.face - 4, y - 42, 16, 4);
    ctx.fillStyle = 'rgba(255,220,140,0.9)'; ctx.beginPath(); ctx.arc(x + 32 * m.face, y - 30, 5, 0, 7); ctx.fill();
  }
  // name tag
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 26, y - 112, 52, 16);
  ctx.fillStyle = '#ffe9b0'; ctx.fillText('MIRA', x, y - 100);
}

function drawTobin(ctx, x, y, t) {
  const bob = Math.sin(t / 800) * 1;
  // robe
  ctx.fillStyle = '#5a4a6e';
  ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x - 16, y - 70); ctx.lineTo(x + 16, y - 70); ctx.lineTo(x + 24, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d8c9a0'; ctx.fillRect(x - 16, y - 70, 32, 6);
  // head, beard, hat
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(x, y - 84, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath(); ctx.moveTo(x - 12, y - 78); ctx.quadraticCurveTo(x, y - 58, x + 12, y - 78); ctx.quadraticCurveTo(x, y - 68, x - 12, y - 78); ctx.fill();
  ctx.fillStyle = '#4a3a5e';
  ctx.beginPath(); ctx.ellipse(x, y - 92, 20, 7, 0, 0, 7); ctx.fill();
  ctx.fillRect(x - 11, y - 108, 22, 17);
  // cane
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 26, y - 60); ctx.lineTo(x + 30, y); ctx.stroke();
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 30, y - 128, 60, 16);
  ctx.fillStyle = '#ffe9b0'; ctx.fillText('TOBIN', x, y - 116);
}

// ---- scenes --------------------------------------------------------------

function drawAtelier(ctx, state, t) {
  sky(ctx, '#3a2a4a', '#7a4a5a', '#c97a4a');
  // back wall
  ctx.fillStyle = '#6a4a30'; ctx.fillRect(0, 120, VIEW_W, 300);
  ctx.fillStyle = '#5a3d26'; for (let x = 0; x < VIEW_W; x += 110) ctx.fillRect(x, 120, 3, 300);
  // window with dusk sky
  ctx.fillStyle = '#2a1a2e'; ctx.fillRect(752, 132, 206, 186);
  const wg = ctx.createLinearGradient(0, 140, 0, 310);
  wg.addColorStop(0, '#2e2a55'); wg.addColorStop(0.6, '#b45a6a'); wg.addColorStop(1, '#e89a55');
  ctx.fillStyle = wg; ctx.fillRect(762, 142, 186, 166);
  sun(ctx, 900, 260);
  ctx.fillStyle = '#3a2a3a'; ctx.beginPath(); ctx.moveTo(762, 308); ctx.lineTo(830, 250); ctx.lineTo(900, 290); ctx.lineTo(948, 270); ctx.lineTo(948, 308); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2a1a2e'; ctx.lineWidth = 8; ctx.strokeRect(752, 132, 206, 186);
  ctx.beginPath(); ctx.moveTo(855, 142); ctx.lineTo(855, 308); ctx.moveTo(762, 225); ctx.lineTo(948, 225); ctx.stroke();
  floor(ctx, 420, '#8a6238', '#6a4a28');
  // shelves with jars
  ctx.fillStyle = '#4a3018'; ctx.fillRect(986, 166, 190, 16); ctx.fillRect(986, 250, 190, 16); ctx.fillRect(986, 334, 190, 16);
  const jars = ['#c96a4a', '#6a9a5a', '#4a7ab0', '#d8b04a', '#9a5a8a', '#5ab09a'];
  jars.forEach((c, i) => {
    ctx.fillStyle = c; const jx = 1000 + (i % 3) * 58, jy = 130 + Math.floor(i / 3) * 84;
    rr(ctx, jx, jy, 34, 36, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(jx + 5, jy + 4, 8, 22);
  });
  // cabinet
  ctx.fillStyle = '#4a2e18'; rr(ctx, 428, 208, 154, 244, 8); ctx.fill();
  ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 4; ctx.strokeRect(438, 218, 62, 224); ctx.strokeRect(512, 218, 62, 224);
  ctx.fillStyle = state.flags.cabinetOpen ? '#ffd98a' : '#c9a24a';
  ctx.beginPath(); ctx.arc(500, 330, 7, 0, 7); ctx.fill();
  if (state.flags.cabinetOpen) {
    ctx.fillStyle = '#ffe9b0'; ctx.fillRect(446, 230, 46, 60); ctx.fillRect(520, 230, 46, 60);
    ctx.fillStyle = '#d8a24a'; ctx.fillRect(452, 240, 34, 40);
    ctx.fillStyle = '#7ab0c9'; ctx.fillRect(526, 240, 34, 40);
  }
  // workbench
  ctx.fillStyle = '#5a3d22'; ctx.fillRect(86, 330, 308, 22); ctx.fillRect(100, 352, 18, 100); ctx.fillRect(360, 352, 18, 100);
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(120, 306, 60, 24); // matches box
  ctx.fillStyle = '#e8e8e8'; ctx.fillRect(200, 310, 40, 20); // wick spool
  ctx.fillStyle = '#8a5a2a'; ctx.fillRect(280, 300, 70, 30); // tools
  // key hook
  ctx.fillStyle = '#2e1c0c'; ctx.beginPath(); ctx.arc(685, 190, 8, 0, 7); ctx.fill();
  if (!state.flags.keyTaken) {
    ctx.strokeStyle = '#e8c24a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(685, 222, 12, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(685, 234); ctx.lineTo(685, 256); ctx.moveTo(685, 244); ctx.lineTo(676, 250); ctx.moveTo(685, 244); ctx.lineTo(694, 250); ctx.stroke();
  }
  // garden door
  ctx.fillStyle = '#3a2412'; ctx.fillRect(1176, 216, 98, 240);
  ctx.fillStyle = '#5a3d22'; ctx.fillRect(1186, 226, 78, 220);
  ctx.fillStyle = '#e8c24a'; ctx.beginPath(); ctx.arc(1250, 340, 6, 0, 7); ctx.fill();
  // hanging lanterns
  for (const [hx, on] of [[560, true], [1090, false]]) {
    ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, 120); ctx.lineTo(hx, 150); ctx.stroke();
    ctx.fillStyle = on ? '#ffd98a' : '#8a7a6a'; rr(ctx, hx - 16, 150, 32, 40, 8); ctx.fill();
  }
  drawMira(ctx, state, t);
}

function drawGarden(ctx, state, t) {
  sky(ctx, '#241a3e', '#6a3a5e', '#c96a4a');
  stars(ctx); sun(ctx, 1080, 130);
  // far rooftops
  ctx.fillStyle = '#2e2238';
  ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(120, 270); ctx.lineTo(240, 330); ctx.lineTo(360, 280); ctx.lineTo(480, 330); ctx.lineTo(1280, 330); ctx.lineTo(1280, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();
  // ground + path
  ctx.fillStyle = '#4a6a3a'; ctx.fillRect(0, 330, VIEW_W, 230);
  ctx.fillStyle = '#8a7a5a';
  ctx.beginPath(); ctx.moveTo(60, 560); ctx.lineTo(1220, 560); ctx.lineTo(1150, 420); ctx.lineTo(130, 420); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a6a4a'; for (let i = 0; i < 8; i++) ctx.fillRect(180 + i * 130, 440 + (i % 2) * 40, 60, 26);
  // plum tree
  ctx.fillStyle = '#4a2e1c'; ctx.fillRect(1010, 260, 26, 190);
  ctx.fillStyle = '#5a3a24'; ctx.beginPath(); ctx.moveTo(1023, 300); ctx.lineTo(960, 220); ctx.lineTo(980, 320); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a4a6a'; ctx.beginPath(); ctx.arc(1023, 210, 78, 0, 7); ctx.fill();
  ctx.fillStyle = '#a05a7a'; ctx.beginPath(); ctx.arc(960, 240, 40, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(1090, 235, 44, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; for (const [wx, wy] of [[990, 300], [1050, 320], [1010, 350]]) ctx.fillRect(wx, wy, 10, 16);
  // pond
  ctx.fillStyle = '#2a4a6a'; ctx.beginPath(); ctx.ellipse(810, 440, 120, 42, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a6a8a'; ctx.beginPath(); ctx.ellipse(810, 436, 100, 32, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e89a55'; ctx.beginPath(); ctx.ellipse(770, 436, 34, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8a24a'; ctx.beginPath(); ctx.ellipse(840, 448, 14, 6, 0, 0, 7); ctx.fill();
  // lantern post
  ctx.fillStyle = '#2e1c0c'; ctx.fillRect(600, 240, 10, 220);
  ctx.fillStyle = state.flags.postLit ? '#ffd98a' : '#6a5a4a'; rr(ctx, 578, 200, 54, 48, 8); ctx.fill();
  if (state.flags.postLit) {
    const g = ctx.createRadialGradient(605, 224, 4, 605, 224, 90);
    g.addColorStop(0, 'rgba(255,200,110,0.55)'); g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(605, 224, 90, 0, 7); ctx.fill();
  }
  // shrine gate (torii-like, original shape)
  ctx.fillStyle = '#8a2a2a'; ctx.fillRect(1140, 210, 120, 18); ctx.fillRect(1152, 236, 96, 12);
  ctx.fillStyle = '#6a1e1e'; ctx.fillRect(1156, 254, 14, 200); ctx.fillRect(1230, 254, 14, 200);
  // atelier door
  ctx.fillStyle = '#3a2412'; ctx.fillRect(16, 216, 98, 240);
  ctx.fillStyle = '#5a3d22'; ctx.fillRect(26, 226, 78, 220);
  ctx.fillStyle = '#e8c24a'; ctx.beginPath(); ctx.arc(90, 340, 6, 0, 7); ctx.fill();
  drawTobin(ctx, 360, FLOOR_Y, t);
  drawMira(ctx, state, t);
}

function drawShrine(ctx, state, t) {
  sky(ctx, '#1a1430', '#4a2a4e', '#8a4a4a');
  stars(ctx);
  // river
  ctx.fillStyle = '#22384e'; ctx.fillRect(0, 300, VIEW_W, 60);
  ctx.fillStyle = '#2e4a66'; for (let i = 0; i < 12; i++) ctx.fillRect((i * 110 + (t / 40 % 110)) % 1280, 318 + (i % 3) * 12, 46, 3);
  // stone steps + platform
  ctx.fillStyle = '#5a5a62'; ctx.fillRect(0, 360, VIEW_W, 200);
  ctx.fillStyle = '#6a6a72'; ctx.fillRect(0, 360, VIEW_W, 14); ctx.fillRect(0, 420, VIEW_W, 12);
  // shrine hall (dark unless lit)
  const lit = state.flags.shrineLit;
  ctx.fillStyle = lit ? '#7a4a3a' : '#241c28'; ctx.fillRect(430, 150, 420, 230);
  ctx.fillStyle = lit ? '#ffd98a' : '#17121a'; ctx.fillRect(450, 170, 380, 190);
  if (lit) {
    const g = ctx.createRadialGradient(640, 260, 10, 640, 260, 260);
    g.addColorStop(0, 'rgba(255,200,110,0.5)'); g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(640, 260, 260, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2412'; ctx.fillRect(560, 380, 160, 80); // altar
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(640, 360, 22, 0, 7); ctx.fill();
    if (state.flags.lanternPlaced) {
      ctx.fillStyle = '#ffd98a'; rr(ctx, 596, 330, 34, 40, 8); ctx.fill();
      ctx.fillStyle = '#fff2c0'; ctx.beginPath(); ctx.arc(613, 350, 8, 0, 7); ctx.fill();
    }
    if (state.flags.cranePlaced) {
      ctx.fillStyle = '#ffe9f0'; ctx.beginPath(); ctx.moveTo(680, 372); ctx.lineTo(660, 384); ctx.lineTo(680, 392); ctx.lineTo(700, 380); ctx.closePath(); ctx.fill();
    }
    // brass latch gleaming
    if (!state.flags.latchPulled) {
      ctx.fillStyle = '#e8c24a'; ctx.fillRect(700, 300, 80, 14); ctx.fillRect(730, 300, 14, 40);
      ctx.fillStyle = '#fff2b0'; ctx.fillRect(704, 303, 72, 4);
    }
  } else {
    ctx.fillStyle = '#0e0a12'; ctx.fillRect(450, 170, 380, 190);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.font = 'italic 20px serif'; ctx.textAlign = 'center';
    ctx.fillText('too dark to see…', 640, 270);
  }
  // roof
  ctx.fillStyle = '#3a1e2e'; ctx.beginPath(); ctx.moveTo(400, 160); ctx.lineTo(640, 90); ctx.lineTo(880, 160); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a2a3a'; ctx.fillRect(400, 150, 480, 14);
  // bell
  ctx.fillStyle = '#3a5a4a'; ctx.beginPath(); ctx.moveTo(880, 160); ctx.lineTo(1010, 160); ctx.lineTo(990, 210); ctx.lineTo(900, 210); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a6a4a'; ctx.beginPath(); ctx.arc(945, 250, 34, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(911, 250, 68, 40);
  ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(945, 296, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a2a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(945, 210); ctx.lineTo(945, 290); ctx.stroke();
  // stone lantern
  ctx.fillStyle = '#6a6a72'; ctx.fillRect(216, 400, 40, 80); ctx.fillRect(200, 380, 72, 22); ctx.fillRect(206, 340, 60, 40);
  ctx.fillStyle = '#8a8a92'; ctx.beginPath(); ctx.moveTo(196, 340); ctx.lineTo(236, 310); ctx.lineTo(276, 340); ctx.closePath(); ctx.fill();
  // garden gate back
  ctx.fillStyle = '#8a2a2a'; ctx.fillRect(20, 210, 90, 16);
  ctx.fillStyle = '#6a1e1e'; ctx.fillRect(32, 232, 12, 220); ctx.fillRect(86, 232, 12, 220);
  drawMira(ctx, state, t);
}

// ---- item icons ----------------------------------------------------------

export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  const u = s / 48;
  ctx.lineWidth = 2 * u;
  switch (id) {
    case 'notebook':
      ctx.fillStyle = '#d8c9a0'; rr(ctx, -14 * u, -18 * u, 28 * u, 36 * u, 4); ctx.fill();
      ctx.strokeStyle = '#8a2a2a'; ctx.strokeRect(-14 * u, -18 * u, 28 * u, 36 * u);
      ctx.strokeStyle = '#5a4a3a'; ctx.beginPath(); ctx.moveTo(-6 * u, -8 * u); ctx.lineTo(8 * u, -8 * u); ctx.moveTo(-6 * u, 0); ctx.lineTo(8 * u, 0); ctx.moveTo(-6 * u, 8 * u); ctx.lineTo(4 * u, 8 * u); ctx.stroke();
      break;
    case 'lantern': case 'lit': {
      const glow = id === 'lit';
      if (glow) { ctx.fillStyle = 'rgba(255,200,110,0.5)'; ctx.beginPath(); ctx.arc(0, 0, 24 * u, 0, 7); ctx.fill(); }
      ctx.fillStyle = glow ? '#ffd98a' : '#8a7a6a'; rr(ctx, -12 * u, -14 * u, 24 * u, 30 * u, 6); ctx.fill();
      ctx.fillStyle = '#8a5a1a'; ctx.fillRect(-14 * u, -18 * u, 28 * u, 5 * u);
      ctx.fillStyle = glow ? '#fff2c0' : '#c9c9c9'; ctx.beginPath(); ctx.arc(0, 2 * u, 6 * u, 0, 7); ctx.fill();
      break;
    }
    case 'matches':
      ctx.fillStyle = '#c96a4a'; rr(ctx, -16 * u, -12 * u, 32 * u, 24 * u, 3); ctx.fill();
      ctx.fillStyle = '#e8e8e8'; ctx.fillRect(-12 * u, -6 * u, 24 * u, 4 * u);
      ctx.fillStyle = '#8a2a2a'; ctx.fillRect(-16 * u, 8 * u, 32 * u, 4 * u);
      break;
    case 'key':
      ctx.strokeStyle = '#e8c24a'; ctx.lineWidth = 5 * u;
      ctx.beginPath(); ctx.arc(-6 * u, -4 * u, 9 * u, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2 * u, 2 * u); ctx.lineTo(14 * u, 14 * u); ctx.moveTo(10 * u, 10 * u); ctx.lineTo(14 * u, 6 * u); ctx.stroke();
      break;
    case 'wick':
      ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 5 * u;
      ctx.beginPath(); ctx.arc(0, 0, 12 * u, 0, 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12 * u, 0); ctx.lineTo(16 * u, 12 * u); ctx.stroke();
      break;
    case 'glass':
      ctx.fillStyle = 'rgba(216,162,74,0.85)'; ctx.beginPath(); ctx.moveTo(-12 * u, 14 * u); ctx.lineTo(-8 * u, -14 * u); ctx.lineTo(8 * u, -14 * u); ctx.lineTo(12 * u, 14 * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-6 * u, -10 * u, 4 * u, 20 * u);
      break;
    case 'oil':
      ctx.fillStyle = '#7ab0c9'; rr(ctx, -10 * u, -6 * u, 20 * u, 24 * u, 6); ctx.fill();
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-4 * u, -16 * u, 8 * u, 10 * u);
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-7 * u, 0, 4 * u, 12 * u);
      break;
    case 'crane':
      ctx.fillStyle = '#ffe9f0'; ctx.beginPath(); ctx.moveTo(0, -12 * u); ctx.lineTo(-14 * u, 10 * u); ctx.lineTo(0, 4 * u); ctx.lineTo(14 * u, 12 * u); ctx.lineTo(6 * u, -4 * u); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c98a9a'; ctx.lineWidth = 1.5 * u; ctx.stroke();
      break;
    default: ctx.fillStyle = '#888'; ctx.fillRect(-10 * u, -10 * u, 20 * u, 20 * u);
  }
  ctx.restore();
}

// ---- UI ------------------------------------------------------------------

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(10,8,18,0.72)'; ctx.fillRect(0, 0, VIEW_W, 46);
  ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`◆ ${STAGES[state.stage]}`, 16, 29);
  const m = Math.floor(state.timeLeft / 60), s = Math.floor(state.timeLeft % 60);
  ctx.textAlign = 'right';
  ctx.fillStyle = state.timeLeft < 120 ? '#ff7a6a' : '#ffe9b0';
  ctx.fillText(`DUSK IN ${m}:${String(s).padStart(2, '0')}`, VIEW_W - 16, 29);
  ctx.textAlign = 'left';
}

function drawHotspotMarkers(ctx, state, t) {
  const hovered = state.hover;
  for (const h of visibleHotspots(state)) {
    const cx = h.x + h.w / 2, cy = h.y + 14;
    const pulse = 1 + Math.sin(t / 300 + cx) * 0.25;
    ctx.fillStyle = 'rgba(255,217,138,0.9)';
    ctx.beginPath(); ctx.arc(cx, cy, 5 * pulse, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,138,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 10 * pulse, 0, 7); ctx.stroke();
    if (hovered === h.id) {
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
      ctx.strokeRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8); ctx.setLineDash([]);
      ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
      const tw = ctx.measureText(h.label).width + 20;
      ctx.fillStyle = 'rgba(10,8,18,0.85)'; rr(ctx, cx - tw / 2, h.y - 34, tw, 26, 6); ctx.fill();
      ctx.fillStyle = '#ffe9b0'; ctx.fillText(h.label, cx, h.y - 15);
      ctx.textAlign = 'left';
    }
  }
}

function drawDialogue(ctx, state) {
  if (!state.dialogueOpen || state.dialogue.length === 0) return;
  const d = state.dialogue[0];
  ctx.fillStyle = 'rgba(20,14,10,0.92)'; rr(ctx, 90, 446, 1100, 108, 12); ctx.fill();
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 3; rr(ctx, 90, 446, 1100, 108, 12); ctx.stroke();
  ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = d.speaker === 'Tobin' ? '#b0a0d8' : '#8ad8c9';
  ctx.fillText(d.speaker, 116, 476);
  ctx.font = '18px sans-serif'; ctx.fillStyle = '#fdf6e0';
  const lines = wrapText(ctx, d.text, 1040);
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 116, 502 + i * 22));
  ctx.font = '15px sans-serif'; ctx.fillStyle = '#c9a24a'; ctx.textAlign = 'right';
  ctx.fillText(state.dialogue.length > 1 ? '▼ click to continue…' : '▼ click', 1164, 544);
  ctx.textAlign = 'left';
}

function drawVerbBar(ctx, state) {
  ctx.fillStyle = '#1c1426'; ctx.fillRect(0, VERB_Y, VIEW_W, VERB_H);
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(0, VERB_Y, VIEW_W, 2);
  let x = 16;
  ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
  for (const v of VERBS) {
    const label = `${v.label} [${v.key}]`;
    const w = ctx.measureText(label).width + 30;
    const active = state.verb === v.id;
    ctx.fillStyle = active ? '#c9a24a' : '#2e2238';
    rr(ctx, x, VERB_Y + 6, w, 26, 6); ctx.fill();
    ctx.fillStyle = active ? '#1c1426' : '#e8dcc0';
    ctx.fillText(label, x + 15, VERB_Y + 24);
    x += w + 10;
  }
  ctx.fillStyle = '#8a7a9a'; ctx.font = '14px sans-serif';
  ctx.fillText(state.selected ? `Holding: ${ITEMS[state.selected].name} — click a thing to use it, or another item to combine.` : 'Click a thing to act. Click an item below, then a thing, to use it.  Right-click cycles verbs.', x + 8, VERB_Y + 24);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#14101c'; ctx.fillRect(0, INV_Y, VIEW_W, INV_H);
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(0, INV_Y, VIEW_W, 2);
  ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#c9a24a';
  ctx.fillText('INVENTORY', 16, INV_Y + 24);
  ctx.font = '13px sans-serif'; ctx.fillStyle = '#8a7a9a';
  const hovered = state.hoverItem ? ITEMS[state.hoverItem] : null;
  const selected = state.selected ? ITEMS[state.selected] : null;
  ctx.fillText(hovered ? hovered.blurb : selected ? `${selected.name} — click a hotspot to use it.` : 'Hover an item to see what it is.', 16, INV_Y + 48);
  let x = 16;
  for (const id of state.inventory) {
    const sel = state.selected === id;
    ctx.fillStyle = sel ? '#c9a24a' : '#2e2238';
    rr(ctx, x, INV_Y + 60, 150, 52, 8); ctx.fill();
    if (state.hoverItem === id) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; rr(ctx, x, INV_Y + 60, 150, 52, 8); ctx.stroke(); }
    drawItemIcon(ctx, id, x + 26, INV_Y + 86, 40);
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = sel ? '#1c1426' : '#e8dcc0'; ctx.textAlign = 'left';
    ctx.fillText(ITEMS[id].short, x + 52, INV_Y + 82);
    ctx.font = '11px sans-serif'; ctx.fillStyle = sel ? '#1c1426' : '#8a7a9a';
    ctx.fillText(sel ? 'SELECTED' : 'click to hold', x + 52, INV_Y + 100);
    x += 162;
  }
  if (state.inventory.length === 0) {
    ctx.font = '15px sans-serif'; ctx.fillStyle = '#8a7a9a'; ctx.fillText('(empty)', 16, INV_Y + 92);
  }
}

function overlay(ctx, title, lines, hint) {
  ctx.fillStyle = 'rgba(10,8,18,0.78)'; ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(title, VIEW_W / 2, 210);
  ctx.fillStyle = '#fdf6e0'; ctx.font = '21px Georgia, serif';
  lines.forEach((ln, i) => ctx.fillText(ln, VIEW_W / 2, 270 + i * 34));
  ctx.fillStyle = '#c9a24a'; ctx.font = 'bold 19px sans-serif';
  ctx.fillText(hint, VIEW_W / 2, 270 + lines.length * 34 + 28);
  ctx.textAlign = 'left';
}

export function render(ctx, state, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#14101c'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (state.scene === 'atelier') drawAtelier(ctx, state, t);
  else if (state.scene === 'garden') drawGarden(ctx, state, t);
  else drawShrine(ctx, state, t);
  if (state.screen === 'play' || state.screen === 'paused') drawHotspotMarkers(ctx, state, t);
  drawTopBar(ctx, state);
  drawDialogue(ctx, state);
  if (state.toast && performance.now() < state.toastUntil) {
    ctx.font = 'italic 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,8,18,0.8)'; const w = ctx.measureText(state.toast).width + 30;
    rr(ctx, VIEW_W / 2 - w / 2, 52, w, 30, 8); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.fillText(state.toast, VIEW_W / 2, 73);
    ctx.textAlign = 'left';
  }
  drawVerbBar(ctx, state);
  drawInventory(ctx, state);

  if (state.screen === 'title') {
    overlay(ctx, 'The Lantern Atelier', [
      'A point-and-click tale of one lantern-maker,',
      'three dark rooms, and a festival that must not go dark.',
      '',
      'Click to walk. Use the verbs — Look, Take, Use, Talk —',
      'and your inventory to relight the festival before dusk.',
    ], '— click anywhere to begin —');
  } else if (state.screen === 'paused') {
    overlay(ctx, 'Paused', ['The dusk waits for no one — except just now, it does.', 'Mira catches her breath.'], '— press P or click to carry on —');
  } else if (state.screen === 'won') {
    const mins = Math.floor((600 - state.wonAt) / 60), secs = Math.floor((600 - state.wonAt) % 60);
    overlay(ctx, 'The Festival Is Lit!', [
      'Lantern light climbs the shrine, gold spills down the river,',
      'and somewhere above the rooftops, the festival bell rings.',
      '',
      `Finished in ${mins}:${String(secs).padStart(2, '0')}  •  ${state.clicks} clicks  •  ${state.fumbles} fumbles`,
      `Score: ${state.score}`,
    ], '— press R to play again —');
  } else if (state.screen === 'dusk') {
    overlay(ctx, 'Dusk Has Fallen', [
      'The sky goes dark and the festival waits, unlit.',
      'But a lantern-maker never gives up — the evening can be tried again.',
    ], '— click to try again —');
  }
}
