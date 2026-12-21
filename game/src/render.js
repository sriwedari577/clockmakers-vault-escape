// Canvas renderer: the whole vault room as ONE poster-dense frame — giant ticking
// grandfather clock, bookshelf, the clue painting under its spotlight, the triple-
// locked vault door with its turning gear train, dawn window, dial safe, lamplit
// desk and the guardian cat in the foreground — plus title-as-spec HUD, cause→effect
// objective strip, five-slot inventory, and the keypad / note / painting / safe
// close-ups. All vector shapes, no image assets; set dressing lives in props.js.
import { W, H, HOTSPOTS, ITEMS, LOCK_NAMES, KEYPAD, SAFE_UI, BEGIN_BTN, HINT_BTN, RESTART_BTN } from './config.js';
import { locksOpen, objective, timeLeft } from './world.js';
import { makeRandom } from './random.js';
import {
  INK, GOLD, CORAL, NAVY, rr, box, line, text, shadowText, star, glint, keyIcon,
  gear, woodGrain, glow, floorShadow, miniClock, guardianCat, keyRack, plant,
} from './props.js';

let c;
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const pill = (x, y, w, h, fill) => box(c, x, y, w, h, fill, h / 2);

function padlock(x, y, open, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8; c.shadowOffsetY = 4;
  c.strokeStyle = open ? '#7ee2a0' : '#e6eef6'; c.lineWidth = 9; c.beginPath();
  if (open) c.arc(8, -18, 17, Math.PI * 0.92, Math.PI * 2.18); else c.arc(0, -16, 17, Math.PI, 0);
  c.stroke(); c.shadowBlur = 0;
  const g = c.createLinearGradient(0, -18, 0, 30);
  g.addColorStop(0, open ? '#3d9d63' : '#b03a3a'); g.addColorStop(1, open ? '#256b41' : '#7c2626');
  box(c, -27, -18, 54, 48, g, 9);
  c.strokeStyle = 'rgba(255,233,163,.6)'; c.lineWidth = 2; rr(c, -27, -18, 54, 48, 9); c.stroke();
  c.fillStyle = '#101826'; c.beginPath(); c.arc(0, 2, 7, 0, 7); c.fill(); box(c, -3.5, 5, 7, 14, '#101826', 3);
  c.restore();
}

// The clue painting, drawn at any size: exactly 4 towers, 7 stars, 2 moons, 9 bells.
function paintingArt(x, y, w, h) {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#1d2b52'); g.addColorStop(0.62, '#7a4a63'); g.addColorStop(1, '#e8905a');
  box(c, x, y, w, h, g, 4);
  const sx = [0.06, 0.32, 0.44, 0.56, 0.67, 0.93, 0.5], sy = [0.14, 0.3, 0.12, 0.28, 0.13, 0.3, 0.4];
  sx.forEach((p, i) => star(c, x + p * w, y + sy[i] * h, Math.max(4.5, w * 0.03)));
  for (const p of [0.2, 0.8]) { // two crescent moons
    c.fillStyle = '#f7ecd2'; c.beginPath(); c.arc(x + p * w, y + h * 0.2, w * 0.058, 0, 7); c.fill();
    c.fillStyle = '#26335c'; c.beginPath(); c.arc(x + p * w + w * 0.032, y + h * 0.17, w * 0.05, 0, 7); c.fill();
  }
  c.fillStyle = '#141c30'; // four clock towers on the skyline
  [0.08, 0.34, 0.58, 0.82].forEach((p, i) => {
    const tw = w * 0.13, th = h * (0.42 + (i % 2) * 0.1), tx = x + p * w, ty = y + h - th;
    c.fillRect(tx, ty, tw, th);
    c.beginPath(); c.moveTo(tx - 3, ty); c.lineTo(tx + tw / 2, ty - h * 0.14); c.lineTo(tx + tw + 3, ty); c.fill();
    c.fillStyle = '#ffe9a3'; c.beginPath(); c.arc(tx + tw / 2, ty + th * 0.24, tw * 0.26, 0, 7); c.fill();
    c.fillStyle = '#141c30';
    line(c, tx + tw / 2, ty + th * 0.24, tx + tw / 2, ty + th * 0.24 - tw * 0.18, '#141c30', Math.max(1.6, w * 0.006));
  });
  for (let i = 0; i < 9; i++) { // nine golden bells along the bottom edge
    const bx = x + w * (0.06 + i * 0.11), by = y + h * 0.93;
    c.fillStyle = GOLD; c.beginPath();
    c.moveTo(bx - w * 0.026, by); c.quadraticCurveTo(bx, by - h * 0.11, bx + w * 0.026, by); c.fill();
    c.fillRect(bx - w * 0.03, by, w * 0.06, 3);
    c.beginPath(); c.arc(bx, by + 4, Math.max(1.8, w * 0.008), 0, 7); c.fill();
  }
}

// ---------- the room shell: wall, gear train, floor, rug, light ----------
function drawRoom(g, t) {
  const dawn = Math.min(1, g.elapsed / 600);
  const wall = c.createLinearGradient(0, 56, 0, 624);
  wall.addColorStop(0, '#27685c'); wall.addColorStop(0.55, '#1d4a43'); wall.addColorStop(1, '#14332e');
  box(c, 0, 56, W, 568, wall, 0);
  const rnd = makeRandom(7); c.fillStyle = 'rgba(247,236,210,.08)'; // damask diamonds
  for (let i = 0; i < 150; i++) {
    const x = rnd() * W, y = 66 + rnd() * 410;
    c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-4.5, -4.5, 9, 9); c.restore();
  }
  c.strokeStyle = 'rgba(232,182,76,.22)'; c.lineWidth = 3; // panel mouldings
  for (const [x, w] of [[14, 188], [210, 196], [398, 138], [802, 208], [1014, 252]]) { rr(c, x, 84, w, 384, 10); c.stroke(); }
  box(c, 0, 56, W, 26, '#2e1d11', 0); woodGrain(c, 0, 56, W, 26, 3, 'rgba(0,0,0,.35)'); // ceiling beam
  box(c, 0, 80, W, 5, GOLD, 0);
  for (const lx of [308, 972]) { // hanging lamps
    line(c, lx, 82, lx, 112, '#141c30', 4);
    c.fillStyle = '#274b5e'; c.beginPath();
    c.moveTo(lx - 26, 138); c.lineTo(lx + 26, 138); c.lineTo(lx + 13, 110); c.lineTo(lx - 13, 110); c.closePath(); c.fill();
    c.fillStyle = '#ffe9a3'; c.beginPath(); c.arc(lx, 140, 8, 0, 7); c.fill();
    glow(c, lx, 150, 150, '255,205,110', 0.30);
  }
  // turning gear train around the door and in the top corners
  gear(c, 556, 118, 44, t * 0.35, '#c98a2d');
  gear(c, 626, 84, 30, -t * 0.52, '#8a6420', '#5d4310');
  gear(c, 748, 96, 38, t * 0.42, '#b07a28');
  gear(c, 36, 118, 30, -t * 0.4, '#8a6420', '#5d4310');
  gear(c, 1246, 116, 34, t * 0.36, '#c98a2d');
  gear(c, 1196, 84, 22, -t * 0.55, '#8a6420', '#5d4310');
  box(c, 0, 452, W, 34, '#12332e', 0); box(c, 0, 452, W, 5, GOLD, 0); // wainscot
  for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(232,182,76,.18)'; c.lineWidth = 2; rr(c, 18 + i * 80, 460, 62, 20, 4); c.stroke(); }
  const fl = c.createLinearGradient(0, 486, 0, 624);
  fl.addColorStop(0, '#7a5136'); fl.addColorStop(1, '#3d281a');
  box(c, 0, 486, W, 138, fl, 0);
  for (let i = 0; i <= 12; i++) line(c, i * 112 - 40, 624, 640 + (i * 112 - 640) * 0.55, 486, 'rgba(0,0,0,.38)', 3);
  for (const y of [516, 552, 592]) line(c, 0, y, W, y, 'rgba(0,0,0,.3)', 3);
  woodGrain(c, 0, 486, W, 138, 9, 'rgba(0,0,0,.14)');
  c.fillStyle = 'rgba(180,205,255,.10)'; c.beginPath(); // moonlight shaft
  c.moveTo(838, 350); c.lineTo(986, 350); c.lineTo(1090, 624); c.lineTo(760, 624); c.closePath(); c.fill();
  // patterned rug: border, medallion gear, fringe
  c.fillStyle = '#7e2f3a'; c.beginPath();
  c.moveTo(300, 624); c.lineTo(980, 624); c.lineTo(900, 528); c.lineTo(380, 528); c.closePath(); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke();
  c.strokeStyle = 'rgba(247,236,210,.55)'; c.lineWidth = 2.4; c.beginPath();
  c.moveTo(330, 616); c.lineTo(950, 616); c.lineTo(884, 540); c.lineTo(396, 540); c.closePath(); c.stroke();
  c.save(); c.translate(640, 580); c.rotate(Math.PI / 4);
  c.strokeStyle = 'rgba(232,182,76,.75)'; c.lineWidth = 4; c.strokeRect(-42, -42, 84, 84); c.strokeRect(-24, -24, 48, 48); c.restore();
  gear(c, 640, 580, 20, t * 0.3, 'rgba(232,182,76,.8)', 'rgba(126,47,58,.9)');
  c.fillStyle = 'rgba(232,182,76,.55)';
  for (let i = 0; i < 9; i++) { c.save(); c.translate(400 + i * 60, 556); c.rotate(Math.PI / 4); c.fillRect(-8, -8, 16, 16); c.restore(); }
  for (let i = 0; i < 22; i++) line(c, 312 + i * 31, 624, 308 + i * 31, 612, 'rgba(247,236,210,.5)', 2.4);

  drawClock(g, t); drawShelf(g, t); drawPainting(g, t); drawDoor(g, t, dawn);
  drawWindow(g, dawn, t); drawSafe(g, t); drawDesk(g, t);
  // foreground: book stack left, gear pile + toolbox right, plant + guardian cat
  floorShadow(c, 96, 618, 78); floorShadow(c, 1170, 618, 92);
  ['#7a4a7d', '#3f7d8c', '#b84a4a'].forEach((col, i) => {
    box(c, 34 + i * 7, 592 - i * 22, 118 - i * 14, 22, col, 4);
    box(c, 40 + i * 7, 596 - i * 22, 106 - i * 14, 4, 'rgba(247,236,210,.7)', 2);
  });
  gear(c, 1128, 596, 30, t * 0.25, '#c98a2d'); gear(c, 1184, 606, 22, -t * 0.4, '#8a6420', '#5d4310');
  gear(c, 1156, 572, 17, t * 0.5, '#b07a28');
  box(c, 1206, 576, 58, 40, '#8c2f2f', 6);
  c.strokeStyle = GOLD; c.lineWidth = 4; rr(c, 1222, 562, 26, 18, 7); c.stroke();
  plant(c, 392, 622, 0.92);
  guardianCat(c, 472, 624, 1.02, t);
  const vg = c.createRadialGradient(640, 350, 420, 640, 350, 860); // vignette depth
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,8,14,.42)');
  c.fillStyle = vg; c.fillRect(0, 56, W, 568);
}

function drawClock(g, t) {
  floorShadow(c, 132, 580, 86);
  keyRack(c, 14, 196);
  box(c, 62, 148, 138, 428, '#4a2f1d', 14); woodGrain(c, 62, 148, 138, 428, 5);
  box(c, 52, 118, 158, 62, '#5d3b24', 28); woodGrain(c, 52, 118, 158, 62, 2);
  for (const fx of [66, 131, 196]) { // finials
    c.fillStyle = GOLD; c.beginPath(); c.arc(fx, fx === 131 ? 108 : 122, fx === 131 ? 11 : 8, 0, 7); c.fill();
    line(c, fx, fx === 131 ? 116 : 128, fx, 140, GOLD, 4);
  }
  for (const cx of [70, 192]) { // columns
    box(c, cx - 6, 196, 12, 356, '#6b4630', 6);
    c.fillStyle = GOLD; c.beginPath(); c.arc(cx, 192, 8, 0, 7); c.arc(cx, 556, 8, 0, 7); c.fill();
  }
  box(c, 52, 556, 158, 26, '#3d281a', 8); // plinth
  c.fillStyle = '#1d2b52'; c.beginPath(); c.arc(131, 196, 52, Math.PI, 0); c.fill(); // moonphase arch
  star(c, 104, 168, 6); star(c, 158, 164, 5);
  c.fillStyle = '#f7ecd2'; c.beginPath(); c.arc(131, 162, 13, 0, 7); c.fill();
  c.fillStyle = '#1d2b52'; c.beginPath(); c.arc(138, 157, 11, 0, 7); c.fill();
  const face = c.createRadialGradient(118, 182, 8, 131, 200, 54);
  face.addColorStop(0, '#fdf3d0'); face.addColorStop(1, '#ecd29a');
  c.fillStyle = face; c.beginPath(); c.arc(131, 200, 50, 0, 7); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 7; c.stroke();
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => {
    const a = i * Math.PI / 6;
    text(c, s, 131 + Math.sin(a) * 38, 200 - Math.cos(a) * 38, 12.5, '#4a2f1d', 'center', 900);
  });
  const mins = 55 + g.elapsed / 10, ha = (11 + mins / 60) * Math.PI / 6, ma = mins * Math.PI / 30;
  line(c, 131, 200, 131 + Math.sin(ha) * 25, 200 - Math.cos(ha) * 25, '#26303c', 7);
  line(c, 131, 200, 131 + Math.sin(ma) * 38, 200 - Math.cos(ma) * 38, '#26303c', 5);
  c.fillStyle = CORAL; c.beginPath(); c.arc(131, 200, 5, 0, 7); c.fill();
  // glass trunk: gears, weights on chains, swinging pendulum, the brass key
  box(c, 86, 262, 90, 268, 'rgba(20,28,40,.55)', 9);
  gear(c, 112, 306, 26, t * 0.6, '#c98a2d'); gear(c, 152, 340, 19, -t * 0.85, '#8a6420', '#5d4310');
  for (const wx of [100, 162]) {
    c.strokeStyle = 'rgba(230,238,246,.7)'; c.lineWidth = 2.4; c.setLineDash([4, 4]);
    c.beginPath(); c.moveTo(wx, 272); c.lineTo(wx, 404); c.stroke(); c.setLineDash([]);
    box(c, wx - 9, 404, 18, 44, '#54687e', 8); box(c, wx - 9, 404, 18, 8, GOLD, 4);
  }
  const swing = Math.sin(t * 2.2) * 0.30;
  const bx = 131 + Math.sin(swing) * 202, by = 276 + Math.cos(swing) * 202;
  line(c, 131, 276, bx, by, GOLD, 5);
  const bob = c.createRadialGradient(bx - 8, by - 8, 4, bx, by, 27);
  bob.addColorStop(0, '#ffe9a3'); bob.addColorStop(1, '#b07a28');
  c.fillStyle = bob; c.beginPath(); c.arc(bx, by, 25, 0, 7); c.fill();
  if (!g.items.has('brass')) { keyIcon(c, 112, 356, GOLD, 0.95); glint(c, 92, 336, t); glint(c, 138, 372, t + 1); }
  c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); // glass reflection
  c.moveTo(94, 530); c.lineTo(132, 262); c.lineTo(154, 262); c.lineTo(116, 530); c.closePath(); c.fill();
  c.strokeStyle = '#2e1d11'; c.lineWidth = 5; rr(c, 86, 262, 90, 268, 9); c.stroke();
  pill(76, 586, 110, 28, 'rgba(16,24,38,.92)'); text(c, 'CLOCK', 131, 601, 16, GOLD, 'center', 900);
}

function drawShelf(g, t) {
  floorShadow(c, 307, 546, 100);
  miniClock(c, 252, 112, 25, 52); miniClock(c, 322, 108, 29, 57, '#7a4a7d'); miniClock(c, 382, 114, 22, 49, '#3f7d8c');
  box(c, 216, 142, 182, 400, '#3d281a', 12); woodGrain(c, 216, 142, 182, 400, 7);
  c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, 216, 142, 182, 400, 12); c.stroke();
  const cols = ['#b84a4a', '#3f7d8c', '#c98a2d', '#5d7d4a', '#7a4a7d', '#a35d3a', '#44648c'];
  const rnd = makeRandom(21);
  for (let s = 0; s < 4; s++) {
    const y = 196 + s * 88;
    box(c, 226, y - 6, 162, 62, 'rgba(0,0,0,.28)', 4);
    box(c, 228, y + 56, 158, 11, '#5d3b24', 3);
    let x = 234;
    while (x < 366) {
      const bw = 13 + rnd() * 12, bh = 40 + rnd() * 16, col = cols[Math.floor(rnd() * 7)];
      if (rnd() < 0.12) {
        c.save(); c.translate(x + bw / 2, y + 56); c.rotate(0.16);
        box(c, -bw / 2, -bh, bw, bh, col, 2); c.restore();
      } else {
        box(c, x, y + 56 - bh, bw, bh, col, 2);
        box(c, x + 3, y + 63 - bh, bw - 6, 4, 'rgba(247,236,210,.7)', 1);
        box(c, x + 3, y + 46, bw - 6, 3, 'rgba(232,182,76,.8)', 1);
      }
      x += bw + 3;
    }
  }
  // hourglass + globe among the books
  c.fillStyle = 'rgba(190,225,235,.5)';
  c.beginPath(); c.moveTo(352, 292); c.lineTo(374, 292); c.lineTo(363, 312); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(352, 332); c.lineTo(374, 332); c.lineTo(363, 312); c.closePath(); c.fill();
  box(c, 348, 288, 30, 6, GOLD, 3); box(c, 348, 330, 30, 6, GOLD, 3);
  c.fillStyle = '#3f7d8c'; c.beginPath(); c.arc(356, 404, 24, 0, 7); c.fill();
  c.fillStyle = '#5d7d4a';
  c.beginPath(); c.ellipse(346, 396, 12, 8, 0.5, 0, 7); c.ellipse(366, 412, 10, 7, -0.4, 0, 7); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.arc(356, 404, 27, 0.4, 2.6); c.stroke();
  line(c, 356, 428, 356, 438, GOLD, 4);
  if (!g.items.has('crank')) { // the crank, big and glinting on the top shelf
    glow(c, 266, 214, 66, '255,205,110', 0.45);
    c.strokeStyle = 'rgba(255,233,163,.9)'; c.lineWidth = 3.4; c.setLineDash([7, 6]);
    c.beginPath(); c.arc(266, 214, 34, 0, 7); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#e07a4a'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath();
    c.moveTo(252, 238); c.lineTo(252, 204); c.lineTo(284, 204); c.lineTo(284, 182); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(252, 238, 12, 0, 7); c.arc(284, 182, 10, 0, 7); c.fill();
    glint(c, 284, 172, t); glint(c, 244, 230, t + 2);
  }
  line(c, 402, 542, 372, 210, '#6b4630', 8); line(c, 428, 542, 398, 210, '#6b4630', 8); // ladder
  for (let i = 0; i < 6; i++) line(c, 398 - i * 4.4, 492 - i * 50, 424 - i * 4.4, 492 - i * 50, '#8a6420', 6);
  pill(248, 500, 118, 34, '#274b5e'); text(c, 'ATLASES', 307, 518, 16, INK, 'center', 900);
}

function drawPainting(g, t) {
  c.fillStyle = 'rgba(255,224,150,.13)'; c.beginPath(); // spotlight cone
  c.moveTo(466, 86); c.lineTo(404, 306); c.lineTo(532, 306); c.closePath(); c.fill();
  box(c, 460, 80, 14, 16, '#141c30', 4); glow(c, 467, 200, 130, '255,224,150', 0.22);
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
  box(c, 402, 100, 132, 204, '#8a6420', 8); c.shadowBlur = 0; c.shadowOffsetY = 0;
  box(c, 408, 106, 120, 192, '#b07a28', 6);
  for (const [fx, fy] of [[412, 110], [524, 110], [412, 294], [524, 294]]) gear(c, fx, fy, 10, t * 0.2, GOLD, '#7a5218');
  paintingArt(416, 114, 104, 164);
  c.fillStyle = 'rgba(255,255,255,.10)'; c.beginPath();
  c.moveTo(424, 278); c.lineTo(462, 114); c.lineTo(484, 114); c.lineTo(446, 278); c.closePath(); c.fill();
  pill(420, 282, 96, 24, GOLD); text(c, 'DAWN COUNT', 468, 295, 13.5, '#3d281a', 'center', 900);
  if (g.items.has('note') && !g.locks.keypad && g.mode === 'playing' && !g.overlay) {
    pill(412, 312, 112, 28, 'rgba(16,24,38,.94)');
    text(c, 'count me! →', 468, 327, 16, CORAL, 'center', 900);
  }
}

// The vault door: iron-banded wood, spoked wheel, porthole, and the three locks —
// chain padlock (1), glowing keypad (2), great vault lock (3) — each with a big
// numbered badge so the goal reads at a glance in the cover shot.
function drawDoor(g, t, dawn) {
  const open = g.mode === 'escaped';
  floorShadow(c, 667, 622, 150, 12);
  box(c, 532, 88, 270, 536, '#241608', 16);
  c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, 532, 88, 270, 536, 16); c.stroke();
  if (open) { // sunrise street beyond the open door
    const gr = c.createLinearGradient(0, 100, 0, 624);
    gr.addColorStop(0, '#ffd98a'); gr.addColorStop(0.6, '#ff9a5a'); gr.addColorStop(1, '#c95d4a');
    box(c, 548, 104, 238, 520, gr, 10);
    for (let i = 0; i < 9; i++) { // sun rays
      const a = -Math.PI / 2 + (i - 4) * 0.32;
      line(c, 680, 440, 680 + Math.cos(a) * 210, 440 + Math.sin(a) * 210, 'rgba(255,243,196,.35)', 9);
    }
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(680, 440, 64, 0, 7); c.fill();
    c.fillStyle = '#5d3040';
    [[548, 470, 62, 154], [618, 502, 46, 122], [712, 486, 74, 138]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
    c.fillStyle = '#ffe9a3';
    for (let i = 0; i < 6; i++) c.fillRect(560 + (i % 3) * 18, 492 + Math.floor(i / 3) * 34, 9, 13);
    for (const [bx, by] of [[612, 196], [664, 168], [722, 206]]) { // dawn birds
      c.strokeStyle = '#5d3040'; c.lineWidth = 3.4; c.beginPath();
      c.arc(bx - 9, by, 9, Math.PI * 1.15, Math.PI * 1.85); c.arc(bx + 9, by, 9, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    }
    box(c, 548, 104, 54, 520, '#5d3b24', 8); woodGrain(c, 548, 104, 54, 520, 4); // door swung inward
    gear(c, 575, 300, 20, t * 0.3, '#c98a2d');
    return;
  }
  const dg = c.createLinearGradient(548, 104, 786, 624);
  dg.addColorStop(0, '#7a5136'); dg.addColorStop(1, '#54371f');
  box(c, 548, 104, 238, 520, dg, 10); woodGrain(c, 548, 104, 238, 520, 11, 'rgba(0,0,0,.22)');
  for (const [x, y, w, h] of [[566, 196, 92, 118], [676, 196, 92, 118], [566, 470, 92, 126], [676, 470, 92, 126]]) {
    box(c, x, y, w, h, 'rgba(0,0,0,.20)', 9);
    c.strokeStyle = 'rgba(232,182,76,.75)'; c.lineWidth = 3; rr(c, x, y, w, h, 9); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; rr(c, x + 9, y + 9, w - 18, h - 18, 7); c.stroke();
  }
  for (const by of [186, 330, 456, 606]) { // iron bands with rivets
    box(c, 548, by, 238, 17, '#26303c', 4);
    for (let i = 0; i < 8; i++) { c.fillStyle = GOLD; c.beginPath(); c.arc(566 + i * 29, by + 8.5, 4, 0, 7); c.fill(); }
  }
  gear(c, 612, 255, 30, t * 0.3, 'rgba(201,138,45,.55)', 'rgba(84,55,31,.9)');
  gear(c, 722, 255, 30, -t * 0.3, 'rgba(201,138,45,.55)', 'rgba(84,55,31,.9)');
  // porthole with the paling sky + VAULT sign
  c.fillStyle = '#16264a'; c.beginPath(); c.arc(612, 146, 30, 0, 7); c.fill();
  star(c, 596, 132, 5); star(c, 626, 126, 4);
  c.fillStyle = '#f7ecd2'; c.beginPath(); c.arc(620, 152, 11, 0, 7); c.fill();
  c.fillStyle = '#16264a'; c.beginPath(); c.arc(626, 147, 9.5, 0, 7); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath(); c.arc(612, 146, 30, 0, 7); c.stroke();
  pill(654, 126, 118, 38, GOLD); text(c, '★ VAULT ★', 713, 146, 20, '#3d281a', 'center', 900);
  // spoked vault wheel, turning a hair as locks open
  const wheelA = locksOpen(g) * 0.5 + Math.sin(t * 0.8) * 0.02;
  c.save(); c.translate(612, 398); c.rotate(wheelA);
  c.strokeStyle = '#9fb4c7'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, 46, 0, 7); c.stroke();
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    line(c, 0, 0, Math.cos(a) * 46, Math.sin(a) * 46, '#9fb4c7', 8);
    c.fillStyle = GOLD; c.beginPath(); c.arc(Math.cos(a) * 46, Math.sin(a) * 46, 7, 0, 7); c.fill();
  }
  c.restore();
  c.fillStyle = '#26303c'; c.beginPath(); c.arc(612, 398, 15, 0, 7); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke();
  // chain of real links across the door (lock 1)
  const chainPts = [];
  for (let i = 0; i <= 12; i++) {
    const p = i / 12;
    chainPts.push(g.locks.chain
      ? [556 + p * 96, 372 + Math.sin(p * Math.PI) * 74]
      : [552 + p * 232, 352 + p * 58 + Math.sin(p * Math.PI) * 10]);
  }
  chainPts.forEach(([x, y], i) => {
    c.save(); c.translate(x, y); c.rotate(i % 2 ? 0.7 : -0.35);
    c.strokeStyle = g.locks.chain ? 'rgba(160,175,190,.5)' : '#cfd9e4'; c.lineWidth = 4.2;
    c.beginPath(); c.ellipse(0, 0, 9, 5.5, 0, 0, 7); c.stroke(); c.restore();
  });
  padlock(656, 388, g.locks.chain, 1.3);
  // keypad (lock 2), glowing coral until cracked
  glow(c, 743, 290, 76, g.locks.keypad ? '126,226,160' : '255,122,89', 0.34);
  box(c, 706, 232, 74, 116, '#1b2636', 12);
  c.strokeStyle = g.locks.keypad ? '#7ee2a0' : CORAL; c.lineWidth = 5; rr(c, 706, 232, 74, 116, 12); c.stroke();
  box(c, 715, 243, 56, 26, g.locks.keypad ? '#2e7d4f' : '#0d1520', 5);
  text(c, g.locks.keypad ? 'OPEN' : '····', 743, 257, 15, g.locks.keypad ? '#eaffef' : GOLD, 'center', 900);
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    box(c, 717 + col * 19, 278 + r * 21, 15, 16, '#3d546e', 4);
    c.fillStyle = 'rgba(247,236,210,.75)'; c.beginPath(); c.arc(724.5 + col * 19, 286 + r * 21, 2.2, 0, 7); c.fill();
  }
  // great vault lock (lock 3)
  glow(c, 724, 524, 62, '232,182,76', 0.3);
  c.fillStyle = '#26303c'; c.beginPath(); c.arc(724, 524, 40, 0, 7); c.fill();
  c.strokeStyle = g.locks.main ? '#7ee2a0' : GOLD; c.lineWidth = 6; c.stroke();
  c.strokeStyle = 'rgba(159,180,199,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(724, 524, 30, 0, 7); c.stroke();
  if (g.locks.main) text(c, '✓', 724, 526, 40, '#7ee2a0', 'center', 900);
  else {
    c.fillStyle = GOLD; c.beginPath(); c.arc(724, 514, 9.5, 0, 7); c.fill();
    box(c, 719.5, 519, 9, 24, GOLD, 4);
    if (g.items.has('iron')) glint(c, 752, 494, t);
  }
  // numbered lock badges — the goal, readable across the room
  for (const [id, x, y, bw] of [['chain', 656, 452, 104], ['keypad', 738, 366, 90], ['main', 716, 584, 104]]) {
    pill(x - bw / 2, y - 15, bw, 30, g.locks[id] ? '#2e7d4f' : '#8c2f2f');
    c.strokeStyle = 'rgba(255,233,163,.8)'; c.lineWidth = 2; rr(c, x - bw / 2, y - 15, bw, 30, 15); c.stroke();
    text(c, (g.locks[id] ? '✓ ' : '✕ ') + LOCK_NAMES[id], x, y + 1, 15.5, '#fff', 'center', 900);
  }
}

function drawWindow(g, dawn, t) {
  box(c, 806, 104, 202, 266, '#2e1d11', 12); woodGrain(c, 806, 104, 202, 266, 6);
  const gr = c.createLinearGradient(0, 114, 0, 360);
  gr.addColorStop(0, '#16264a'); gr.addColorStop(0.7, dawn > 0.5 ? '#c97a5a' : '#3a4a74'); gr.addColorStop(1, '#e8905a');
  box(c, 817, 115, 180, 244, gr, 7);
  const rnd = makeRandom(4);
  for (let i = 0; i < 30; i++) star(c, 826 + rnd() * 162, 124 + rnd() * 118, 3.6, 'rgba(255,255,255,.9)');
  glow(c, 948, 168, 66, '247,236,210', 0.35);
  c.fillStyle = '#f7ecd2'; c.beginPath(); c.arc(948, 168, 26, 0, 7); c.fill();
  c.fillStyle = '#22335c'; c.beginPath(); c.arc(961, 159, 22, 0, 7); c.fill();
  c.fillStyle = '#101826'; // rooftops, chimneys, lit windows
  [[817, 292, 54, 67], [877, 308, 42, 51], [925, 284, 72, 75]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
  c.fillRect(838, 272, 12, 24); c.fillRect(952, 262, 12, 26);
  c.fillStyle = 'rgba(247,236,210,.35)';
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(844 + i * 7, 262 - i * 13, 6 + i * 2.4, 0, 7); c.fill(); }
  c.fillStyle = GOLD;
  for (let i = 0; i < 9; i++) c.fillRect(828 + (i % 4) * 42, 306 + Math.floor(i / 4) * 26, 10, 13);
  line(c, 907, 115, 907, 359, '#2e1d11', 9); line(c, 817, 237, 997, 237, '#2e1d11', 9);
  c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, 817, 115, 180, 244, 7); c.stroke();
  // tied-back curtains with folds and tassels
  for (const sgn of [0, 1]) {
    const x0 = sgn ? 1008 : 806;
    c.fillStyle = '#7e2f3a'; c.beginPath();
    c.moveTo(x0, 104); c.lineTo(x0 + (sgn ? -34 : 34), 104);
    c.quadraticCurveTo(x0 + (sgn ? -8 : 8), 240, x0 + (sgn ? -30 : 30), 370);
    c.lineTo(x0, 370); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {
      c.beginPath(); c.moveTo(x0 + (sgn ? -i * 9 : i * 9), 108);
      c.quadraticCurveTo(x0 + (sgn ? -i * 3 : i * 3), 240, x0 + (sgn ? -i * 8 : i * 8), 366); c.stroke();
    }
    c.fillStyle = GOLD; c.beginPath(); c.arc(x0 + (sgn ? -16 : 16), 300, 6, 0, 7); c.fill();
    line(c, x0 + (sgn ? -16 : 16), 306, x0 + (sgn ? -16 : 16), 326, GOLD, 4);
  }
  box(c, 800, 366, 214, 14, '#5d3b24', 5); // sill + candle
  box(c, 962, 338, 14, 28, '#f3e2b3', 3);
  c.fillStyle = '#ffb84d'; c.beginPath(); c.ellipse(969, 330, 5, 9 + Math.sin(t * 9) * 1.6, 0, 0, 7); c.fill();
  glow(c, 969, 332, 52, '255,184,77', 0.4);
  pill(824, 314, 166, 27, 'rgba(16,24,38,.88)');
  text(c, g.mode === 'escaped' ? 'dawn — out you go!' : dawn > 0.92 ? 'DAWN IS HERE!' : dawn > 0.6 ? 'dawn is close…' : 'dawn approaches…',
    907, 328, 15.5, dawn > 0.6 ? CORAL : INK, 'center', 900);
}

function drawSafe(g, t) {
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 6;
  box(c, 1018, 138, 206, 216, '#26303c', 16); c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = '#54687e'; c.lineWidth = 5; rr(c, 1018, 138, 206, 216, 16); c.stroke();
  box(c, 1034, 154, 174, 184, g.safeOpen ? '#0d1520' : '#1b2636', 11);
  for (const [rx, ry] of [[1032, 152], [1210, 152], [1032, 340], [1210, 340]]) {
    c.fillStyle = GOLD; c.beginPath(); c.arc(rx, ry, 5, 0, 7); c.fill();
  }
  box(c, 1018, 196, 14, 44, '#54687e', 5); box(c, 1018, 272, 14, 44, '#54687e', 5); // hinges
  if (g.safeOpen) {
    box(c, 1050, 198, 142, 10, '#3d546e', 4); box(c, 1050, 254, 142, 10, '#3d546e', 4);
    gear(c, 1082, 176, 17, t * 0.3, '#c98a2d'); gear(c, 1162, 232, 14, -t * 0.4, '#8a6420', '#5d4310');
    keyIcon(c, 1100, 230, 'rgba(159,180,199,.4)', 0.95);
    text(c, '✓ IRON KEY', 1121, 286, 18, '#7ee2a0', 'center', 900);
    text(c, 'TAKEN', 1121, 308, 14, '#7d93ab', 'center', 900);
  } else {
    // spoked handle ring around the numbered dial
    c.save(); c.translate(1121, 234); c.rotate(g.dial * Math.PI / 5);
    c.strokeStyle = '#54687e'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 66, 0, 7); c.stroke();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      line(c, Math.cos(a) * 52, Math.sin(a) * 52, Math.cos(a) * 66, Math.sin(a) * 66, '#54687e', 9);
    }
    c.restore();
    const dg = c.createRadialGradient(1104, 216, 8, 1121, 234, 56);
    dg.addColorStop(0, '#4a6178'); dg.addColorStop(1, '#2c3e50');
    c.fillStyle = dg; c.beginPath(); c.arc(1121, 234, 54, 0, 7); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      text(c, String(i), 1121 + Math.sin(a) * 40, 234 - Math.cos(a) * 40, 17,
        i === g.dial ? CORAL : INK, 'center', 900);
    }
    const a = g.dial * Math.PI / 5;
    line(c, 1121, 234, 1121 + Math.sin(a) * 31, 234 - Math.cos(a) * 31, CORAL, 7);
    c.fillStyle = GOLD; c.beginPath(); c.arc(1121, 234, 11, 0, 7); c.fill();
    if (g.items.has('crank')) glint(c, 1182, 300, t);
  }
  for (let i = 0; i < 7; i++) { // hazard stripe
    c.fillStyle = i % 2 ? '#26303c' : GOLD;
    c.save(); c.translate(1046 + i * 22, 344); c.transform(1, 0, -0.5, 1, 0, 0); c.fillRect(0, 0, 22, 9); c.restore();
  }
  pill(1062, 314, 118, 28, '#54687e'); text(c, 'DIAL SAFE', 1121, 329, 15.5, '#fff', 'center', 900);
}

function drawDesk(g, t) {
  glow(c, 898, 392, 230, '255,205,110', 0.36); // lamplight pool
  floorShadow(c, 1010, 582, 190);
  // chair tucked at the left end
  box(c, 792, 452, 16, 104, '#3d281a', 6); box(c, 792, 452, 62, 14, '#5d3b24', 6);
  box(c, 800, 506, 72, 16, '#7e2f3a', 7);
  line(c, 806, 522, 800, 578, '#3d281a', 9); line(c, 862, 522, 868, 578, '#3d281a', 9);
  // desk body, side drawers, main drawer
  box(c, 832, 432, 356, 22, '#6b4630', 7); woodGrain(c, 832, 432, 356, 22, 8);
  box(c, 846, 454, 328, 122, '#4a2f1d', 9); woodGrain(c, 846, 454, 328, 122, 13);
  for (const sx of [856, 1106]) for (let i = 0; i < 3; i++) {
    box(c, sx, 464 + i * 37, 58, 30, '#5d3b24', 6);
    c.strokeStyle = 'rgba(232,182,76,.6)'; c.lineWidth = 2; rr(c, sx, 464 + i * 37, 58, 30, 6); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(sx + 29, 479 + i * 37, 5, 0, 7); c.fill();
  }
  box(c, 922, 462, 176, 66, g.drawerOpen ? '#241608' : '#5d3b24', 9);
  c.strokeStyle = GOLD; c.lineWidth = 4; rr(c, 922, 462, 176, 66, 9); c.stroke();
  if (g.drawerOpen) { // contents taken: only their outlines remain
    c.strokeStyle = 'rgba(243,226,179,.4)'; c.lineWidth = 3; rr(c, 938, 476, 72, 38, 4); c.stroke();
    text(c, 'CLUE ✓', 974, 496, 15, 'rgba(243,226,179,.6)', 'center', 900);
    keyIcon(c, 1044, 496, 'rgba(215,227,238,.35)', 1.05);
    text(c, '✓', 1084, 496, 18, '#7ee2a0', 'center', 900);
  } else {
    box(c, 972, 486, 76, 15, GOLD, 7);
    c.fillStyle = '#241608'; c.beginPath(); c.arc(1010, 516, 5, 0, 7); c.fill(); box(c, 1007.5, 518, 5, 8, '#241608', 2);
    if (g.items.has('brass')) glint(c, 1010, 478, t);
  }
  pill(936, 538, 148, 28, 'rgba(16,24,38,.9)');
  text(c, g.drawerOpen ? 'DRAWER — OPEN' : 'DESK DRAWER', 1010, 553, 15, GOLD, 'center', 900);
  // lamp with green shade, open ledger, magnifier, teapot, book stack, gear
  line(c, 884, 434, 900, 382, '#26303c', 8);
  c.fillStyle = '#2e7d4f'; c.beginPath();
  c.moveTo(862, 388); c.lineTo(938, 388); c.lineTo(918, 346); c.lineTo(882, 346); c.closePath(); c.fill();
  c.fillStyle = '#ffe9a3'; c.beginPath(); c.ellipse(900, 390, 34, 7, 0, 0, 7); c.fill();
  box(c, 946, 408, 104, 26, '#f3e2b3', 3); line(c, 998, 408, 998, 434, '#c9b183', 3);
  for (let i = 0; i < 3; i++) {
    line(c, 954, 415 + i * 7, 990, 415 + i * 7, '#8c2f2f', 2.6);
    line(c, 1006, 415 + i * 7, 1042, 415 + i * 7, '#54687e', 2.6);
  }
  c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); c.arc(1072, 414, 17, 0, 7); c.stroke();
  c.fillStyle = 'rgba(190,225,235,.35)'; c.beginPath(); c.arc(1072, 414, 15, 0, 7); c.fill();
  line(c, 1084, 426, 1102, 440, '#8a6420', 7);
  c.fillStyle = '#3f7d8c'; c.beginPath(); c.ellipse(1136, 416, 24, 18, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(1156, 410); c.lineTo(1178, 398); c.lineTo(1160, 422); c.closePath(); c.fill();
  c.strokeStyle = '#3f7d8c'; c.lineWidth = 6; c.beginPath(); c.arc(1116, 412, 11, Math.PI * 0.6, Math.PI * 1.5); c.stroke();
  c.fillStyle = GOLD; c.beginPath(); c.arc(1136, 397, 6, 0, 7); c.fill();
  c.strokeStyle = 'rgba(247,236,210,.55)'; c.lineWidth = 3; // tea steam
  for (const dx of [-6, 5]) {
    c.beginPath(); c.moveTo(1174 + dx, 392);
    c.quadraticCurveTo(1168 + dx + Math.sin(t * 3 + dx) * 4, 376, 1176 + dx, 362); c.stroke();
  }
  gear(c, 902, 420, 15, t * 0.4, '#c98a2d');
}

// ---------- HUD: title-as-spec, dawn/lock pills, cause→effect strip, inventory ----------
function drawHud(g) {
  box(c, 0, 0, W, 56, NAVY, 0); box(c, 0, 56, W, 4, GOLD, 0);
  gear(c, 34, 28, 17, g.elapsed * 0.4, '#c98a2d');
  text(c, "THE CLOCKMAKER'S VAULT", 60, 20, 25, GOLD, 'left', 900);
  text(c, '3 locks · clue in plain sight · brass→drawer→silver · count→keypad · crank→dial→iron',
    60, 43, 14.5, INK, 'left', 700);
  const left = timeLeft(g);
  pill(700, 8, 164, 40, left < 120 ? '#8c2f2f' : '#1b2636');
  text(c, '☀ DAWN ' + fmt(left), 782, 29, 19, left < 120 ? '#fff' : GOLD, 'center', 900);
  pill(872, 8, 144, 40, '#1b2636');
  text(c, `LOCKS ${locksOpen(g)}/3`, 926, 29, 17, INK, 'center', 900);
  for (let i = 0; i < 3; i++) {
    const open = [g.locks.chain, g.locks.keypad, g.locks.main][i];
    c.fillStyle = open ? '#7ee2a0' : '#8c2f2f';
    c.beginPath(); c.arc(976 + i * 13, 29, 5, 0, 7); c.fill();
  }
  pill(1024, 8, 234, 40, '#1b2636');
  c.strokeStyle = 'rgba(232,182,76,.55)'; c.lineWidth = 2;
  for (const [px, pw] of [[700, 164], [872, 144], [1024, 234]]) { rr(c, px, 8, pw, 40, 20); c.stroke(); }
  text(c, `STEPS ${g.steps} · HINTS ${g.hints}`, 1141, 29, 17, INK, 'center', 900);
  // bottom bar: synced objective (cause→effect) + message + inventory + buttons
  box(c, 0, 624, W, 96, NAVY, 0); box(c, 0, 624, W, 4, GOLD, 0);
  text(c, '▸ ' + objective(g), 22, 644, 19, '#ffe9a3', 'left', 800);
  text(c, g.message, 22, 670, 16, 'rgba(247,236,210,.88)', 'left', 600);
  text(c, 'INVENTORY', 22, 700, 15, GOLD, 'left', 900);
  ITEMS.forEach((it, i) => {
    const x = 128 + i * 158, has = g.items.has(it.id);
    box(c, x, 682, 148, 32, has ? '#274b5e' : 'rgba(255,255,255,.07)', 9);
    c.strokeStyle = has ? it.color : 'rgba(247,236,210,.25)'; c.lineWidth = 2; rr(c, x, 682, 148, 32, 9); c.stroke();
    if (has) {
      if (it.id === 'note') { box(c, x + 12, 690, 22, 17, it.color, 2); text(c, '?', x + 23, 699, 15, '#8c2f2f', 'center', 900); }
      else if (it.id === 'crank') {
        c.strokeStyle = it.color; c.lineWidth = 5; c.beginPath();
        c.moveTo(x + 14, 706); c.lineTo(x + 14, 692); c.lineTo(x + 34, 692); c.lineTo(x + 34, 686); c.stroke();
      } else keyIcon(c, x + 24, 698, it.color, 0.62);
    }
    text(c, has ? it.name : '· · ·', x + (has ? 54 : 74), 699, 15,
      has ? INK : 'rgba(247,236,210,.4)', has ? 'left' : 'center', 900);
  });
  for (const [b, label] of [[HINT_BTN, 'H  HINT'], [RESTART_BTN, 'R  RESTART']]) {
    box(c, b.x, b.y, b.w, b.h, '#274b5e', 12);
    c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, b.x, b.y, b.w, b.h, 12); c.stroke();
    text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 16, INK, 'center', 900);
  }
  if (g.hover && g.mode === 'playing' && !g.overlay) {
    const hs = HOTSPOTS.find((h) => h.id === g.hover);
    if (hs) {
      c.strokeStyle = 'rgba(255,233,163,.95)'; c.lineWidth = 4; c.setLineDash([10, 7]);
      rr(c, hs.x, hs.y, hs.w, hs.h, 12); c.stroke(); c.setLineDash([]);
      const lw = Math.max(130, hs.label.length * 10.5);
      const lx = Math.min(Math.max(14, hs.x), W - lw - 14), ly = Math.max(64, hs.y - 36);
      pill(lx, ly, lw, 28, 'rgba(16,24,38,.94)');
      text(c, hs.label, lx + lw / 2, ly + 15, 16, '#ffe9a3', 'center', 800);
    }
  }
}

// ---------- overlays (close-ups keep the room visible behind a light dim) ----------
const dim = () => { c.fillStyle = 'rgba(8,12,20,.62)'; c.fillRect(0, 56, W, 568); };
function panel(x, y, w, h, fill, edge) {
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
  box(c, x, y, w, h, fill, 22); c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = edge; c.lineWidth = 5; rr(c, x, y, w, h, 22); c.stroke();
}
function drawKeypad(g) {
  dim(); panel(KEYPAD.x, KEYPAD.y, KEYPAD.w, KEYPAD.h, '#1b2636', CORAL);
  gear(c, KEYPAD.x + 38, KEYPAD.y + 36, 18, g.entry.length * 0.8, '#c98a2d');
  gear(c, KEYPAD.x + KEYPAD.w - 38, KEYPAD.y + 36, 18, -g.entry.length * 0.8, '#8a6420', '#5d4310');
  text(c, 'KEYPAD LOCK', 640, KEYPAD.y + 36, 30, GOLD, 'center', 900);
  // the clue, as icons: count each row of the painting, in this order
  const clues = [['♜', 'TOWERS'], ['★', 'STARS'], ['☾', 'MOONS'], ['♪', 'BELLS']];
  clues.forEach(([icon, label], i) => {
    const x = 492 + i * 80;
    pill(x, KEYPAD.y + 54, 72, 28, i < g.entry.length ? '#2e7d4f' : 'rgba(255,255,255,.10)');
    text(c, `${icon} ${i < g.entry.length ? g.entry[i] : '?'}`, x + 36, KEYPAD.y + 69, 17, '#fff', 'center', 900);
    text(c, label, x + 36, KEYPAD.y + 96, 11.5, 'rgba(247,236,210,.75)', 'center', 800);
  });
  box(c, 540, KEYPAD.y + 106, 200, 42, '#0d1520', 10);
  c.strokeStyle = 'rgba(126,226,160,.6)'; c.lineWidth = 2; rr(c, 540, KEYPAD.y + 106, 200, 42, 10); c.stroke();
  text(c, (g.entry + '····').slice(0, 4).split('').join(' '), 640, KEYPAD.y + 128, 32, '#7ee2a0', 'center', 900);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
  keys.forEach((k, i) => {
    const x = KEYPAD.bx + (i % 3) * (KEYPAD.bw + KEYPAD.gap);
    const y = KEYPAD.by + Math.floor(i / 3) * (KEYPAD.bh + KEYPAD.gap);
    box(c, x, y + 4, KEYPAD.bw, KEYPAD.bh, 'rgba(0,0,0,.45)', 12); // key shadow / bevel
    box(c, x, y, KEYPAD.bw, KEYPAD.bh, k === '↵' ? '#2e7d4f' : k === 'C' ? '#8c2f2f' : '#3d546e', 12);
    c.strokeStyle = 'rgba(247,236,210,.35)'; c.lineWidth = 2; rr(c, x, y, KEYPAD.bw, KEYPAD.bh, 12); c.stroke();
    text(c, k, x + KEYPAD.bw / 2, y + KEYPAD.bh / 2 + 1, 28, '#fff', 'center', 900);
  });
  text(c, 'type digits · Enter = ↵ · Esc = step back', 640, KEYPAD.y + KEYPAD.h - 18, 15, 'rgba(247,236,210,.8)', 'center', 600);
}
function drawNote() {
  dim(); c.save(); c.translate(640, 372); c.rotate(-0.02);
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
  box(c, -270, -196, 540, 392, '#f3e2b3', 8); c.shadowBlur = 0; c.shadowOffsetY = 0;
  box(c, -270, -196, 540, 46, '#e8d194', 8);
  for (let i = 0; i < 9; i++) line(c, -238, -96 + i * 34, 238, -96 + i * 34, 'rgba(140,47,47,.16)', 2);
  text(c, "✎  THE CLOCKMAKER'S NOTE", 0, -172, 26, '#8c2f2f', 'center', 900);
  const lines = ['"If you are reading this, the vault has', 'locked you in again. Sorry. — E."', '',
    'The keypad code hides in plain sight:', 'count the DAWN COUNT painting —', '', 'TOWERS → STARS → MOONS → BELLS', '',
    'And the safe dial? It turns to the stars.', 'The crank lives with the atlases.'];
  lines.forEach((s, i) => text(c, s, 0, -118 + i * 34, i === 6 ? 27 : 21,
    i === 6 ? '#8c2f2f' : '#3d2b18', 'center', i === 6 ? 900 : 700));
  c.fillStyle = '#8c2f2f'; c.beginPath(); c.arc(196, 138, 30, 0, 7); c.fill(); // wax seal
  gear(c, 196, 138, 19, 0.4, '#b84a4a', '#7c2626');
  c.restore();
  pill(440, 590, 400, 30, 'rgba(16,24,38,.94)');
  text(c, 'click anywhere to put the note down', 640, 606, 16, INK, 'center', 700);
}
function drawPaintingClose() {
  dim();
  c.fillStyle = 'rgba(255,224,150,.10)'; c.beginPath();
  c.moveTo(640, 62); c.lineTo(340, 592); c.lineTo(940, 592); c.closePath(); c.fill();
  panel(330, 88, 620, 504, '#8a6420', GOLD);
  box(c, 346, 104, 588, 400, NAVY, 8);
  paintingArt(354, 112, 572, 384);
  pill(430, 516, 420, 44, GOLD);
  text(c, '"DAWN COUNT" — count carefully', 640, 539, 21, '#3d281a', 'center', 900);
  const clues = [['♜', 'TOWERS ?'], ['★', 'STARS ?'], ['☾', 'MOONS ?'], ['♪', 'BELLS ?']];
  clues.forEach(([icon, label], i) => {
    const x = 372 + i * 140;
    pill(x, 596, 128, 30, 'rgba(16,24,38,.94)');
    text(c, `${icon} ${label}`, x + 64, 612, 15.5, '#ffe9a3', 'center', 900);
  });
}
function drawSafeClose(g) {
  dim(); panel(400, 100, 480, 508, '#26303c', '#54687e');
  gear(c, 448, 148, 26, g.dial * 0.63, '#c98a2d');
  gear(c, 832, 148, 26, -g.dial * 0.63, '#8a6420', '#5d4310');
  text(c, 'DIAL SAFE', 640, 142, 32, GOLD, 'center', 900);
  text(c, g.items.has('crank') ? 'crank fitted — click the dial (or ← →) to turn it'
    : 'the crank handle is missing…', 640, 178, 18, INK, 'center', 700);
  // the cause, drawn: the painting's stars are the number to dial
  for (let i = 0; i < 7; i++) star(c, 556 + i * 28, 208, 11, i < g.dial ? GOLD : 'rgba(255,233,163,.45)');
  text(c, 'count the stars → dial that number', 640, 232, 15, 'rgba(247,236,210,.85)', 'center', 700);
  const dg = c.createRadialGradient(600, 320, 12, SAFE_UI.cx, SAFE_UI.cy, SAFE_UI.r);
  dg.addColorStop(0, '#4a6178'); dg.addColorStop(1, '#2c3e50');
  c.fillStyle = dg; c.beginPath(); c.arc(SAFE_UI.cx, SAFE_UI.cy, SAFE_UI.r, 0, 7); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 7; c.stroke();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    if (i === g.dial) { c.fillStyle = CORAL; c.beginPath(); c.arc(SAFE_UI.cx + Math.sin(a) * 88, SAFE_UI.cy - Math.cos(a) * 88, 21, 0, 7); c.fill(); }
    text(c, String(i), SAFE_UI.cx + Math.sin(a) * 88, SAFE_UI.cy - Math.cos(a) * 88, 30,
      i === g.dial ? '#fff' : INK, 'center', 900);
  }
  const a = g.dial * Math.PI / 5;
  line(c, SAFE_UI.cx, SAFE_UI.cy, SAFE_UI.cx + Math.sin(a) * 64, SAFE_UI.cy - Math.cos(a) * 64, CORAL, 10);
  c.fillStyle = GOLD; c.beginPath(); c.arc(SAFE_UI.cx, SAFE_UI.cy, 20, 0, 7); c.fill();
  if (g.items.has('crank')) { // the fitted crank, turning with the dial
    const rot = (g.dial - 7) * Math.PI / 5, cs = Math.cos(rot), sn = Math.sin(rot);
    const pt = (dx, dy) => [SAFE_UI.cx + dx * cs - dy * sn, SAFE_UI.cy + dx * sn + dy * cs];
    const [ax, ay] = pt(92, 58), [hx, hy] = pt(92, 104);
    c.strokeStyle = '#e07a4a'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath();
    c.moveTo(SAFE_UI.cx, SAFE_UI.cy); c.lineTo(ax, ay); c.lineTo(hx, hy); c.stroke();
    c.fillStyle = GOLD; c.beginPath(); c.arc(hx, hy, 12, 0, 7); c.fill();
    const lx = Math.min(Math.max(hx - 42, 414), 794), ly = Math.min(Math.max(hy + 14, 118), 566);
    pill(lx, ly, 84, 24, 'rgba(16,24,38,.9)');
    text(c, 'CRANK', lx + 42, ly + 13, 13, GOLD, 'center', 900);
  }
  box(c, SAFE_UI.openX, SAFE_UI.openY + 4, SAFE_UI.openW, SAFE_UI.openH, 'rgba(0,0,0,.45)', 14);
  box(c, SAFE_UI.openX, SAFE_UI.openY, SAFE_UI.openW, SAFE_UI.openH, '#2e7d4f', 14);
  c.strokeStyle = 'rgba(247,236,210,.5)'; c.lineWidth = 2;
  rr(c, SAFE_UI.openX, SAFE_UI.openY, SAFE_UI.openW, SAFE_UI.openH, 14); c.stroke();
  text(c, 'OPEN SAFE', 640, SAFE_UI.openY + 27, 24, '#fff', 'center', 900);
  text(c, 'dial to the number of stars · Esc = step back', 640, 592, 16, 'rgba(247,236,210,.85)', 'center', 600);
}
function drawTitle(g) {
  c.fillStyle = 'rgba(8,12,20,.30)'; c.fillRect(0, 56, W, 568);
  shadowText(c, 'ESCAPE THE VAULT', 640, 440, 56, '#ffe9a3');
  pill(330, 466, 620, 36, 'rgba(16,24,38,.92)');
  text(c, 'One room · 3 locks · a clue in plain sight · out before dawn', 640, 485, 20, INK, 'center', 800);
  box(c, BEGIN_BTN.x, BEGIN_BTN.y + 5, BEGIN_BTN.w, BEGIN_BTN.h, 'rgba(0,0,0,.45)', 16);
  box(c, BEGIN_BTN.x, BEGIN_BTN.y, BEGIN_BTN.w, BEGIN_BTN.h, CORAL, 16);
  c.strokeStyle = '#ffe9a3'; c.lineWidth = 4; rr(c, BEGIN_BTN.x, BEGIN_BTN.y, BEGIN_BTN.w, BEGIN_BTN.h, 16); c.stroke();
  text(c, '▶  BEGIN ESCAPE', 640, BEGIN_BTN.y + 30, 27, '#fff', 'center', 900);
}
function drawEnd(g, t) {
  if (g.mode === 'escaped') {
    for (let i = 0; i < 26; i++) { // falling stars + gears celebration
      const x = (i * 173) % 1240 + 20, y = 90 + ((i * 97 + t * 46) % 380);
      if (i % 3) star(c, x, y, 8, 'rgba(255,233,163,.9)');
      else gear(c, x, y, 13, t + i, 'rgba(201,138,45,.9)', 'rgba(93,67,16,.9)');
    }
    shadowText(c, 'ESCAPED!', 640, 196, 86, '#ffe9a3');
    pill(390, 238, 500, 58, 'rgba(16,24,38,.9)');
    text(c, `Out with ${fmt(timeLeft(g))} to spare · ${g.steps} steps · ${g.hints} hints`, 640, 268, 23, INK, 'center', 800);
    box(c, BEGIN_BTN.x, BEGIN_BTN.y, BEGIN_BTN.w, BEGIN_BTN.h, '#2e7d4f', 16);
    c.strokeStyle = '#ffe9a3'; c.lineWidth = 3; rr(c, BEGIN_BTN.x, BEGIN_BTN.y, BEGIN_BTN.w, BEGIN_BTN.h, 16); c.stroke();
    text(c, '↻  PLAY AGAIN (R)', 640, BEGIN_BTN.y + 30, 25, '#fff', 'center', 900);
  } else if (g.mode === 'caught') {
    dim(); shadowText(c, 'DAWN! CAUGHT.', 640, 300, 68, CORAL);
    shadowText(c, 'The keeper is not amused. The cat pretends it never saw you.', 640, 356, 22, INK);
    box(c, BEGIN_BTN.x, BEGIN_BTN.y - 110, BEGIN_BTN.w, BEGIN_BTN.h, CORAL, 16);
    text(c, '↻  TRY AGAIN (R)', 640, BEGIN_BTN.y - 80, 25, '#fff', 'center', 900);
  }
}

export function render(ctx, g, t) {
  c = ctx;
  c.save();
  if (g.shake > 0) c.translate(Math.sin(t * 70) * 6 * g.shake, 0);
  drawRoom(g, t);
  c.restore();
  drawHud(g);
  if (g.overlay === 'keypad') drawKeypad(g);
  else if (g.overlay === 'note') drawNote();
  else if (g.overlay === 'painting') drawPaintingClose();
  else if (g.overlay === 'safe') drawSafeClose(g);
  if (g.mode === 'title') drawTitle(g);
  drawEnd(g, t);
}
