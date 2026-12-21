// Canvas renderer: the whole vault room in one poster-dense frame — grandfather clock,
// bookshelf, the clue painting, the triple-locked door, dawn window, dial safe, desk and
// cat — plus title/objective/inventory HUD and the keypad, note, painting and safe close-ups.
// Everything is drawn with vector shapes; there are no image assets.
import { W, H, HOTSPOTS, ITEMS, LOCK_NAMES, KEYPAD, SAFE_UI, BEGIN_BTN, HINT_BTN, RESTART_BTN } from './config.js';
import { locksOpen, objective, timeLeft } from './world.js';
import { makeRandom } from './random.js';

const INK = '#f7ecd2', GOLD = '#e8b64c', CORAL = '#ff7a59', TEAL = '#173f3a', NAVY = '#101826';
let c;
const rr = (x, y, w, h, r = 10) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const box = (x, y, w, h, fill, r = 8) => { rr(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
const line = (x1, y1, x2, y2, col, wdt = 3) => { c.strokeStyle = col; c.lineWidth = wdt; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
function text(s, x, y, size = 20, col = INK, align = 'left', weight = 800) {
  c.fillStyle = col; c.font = `${weight} ${size}px system-ui, sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function shadowText(s, x, y, size, col, align = 'center') {
  c.save(); c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 6; c.shadowOffsetY = 3; text(s, x, y, size, col, align, 900); c.restore();
}
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// ---------- small props ----------
function keyIcon(x, y, col, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 6;
  c.beginPath(); c.arc(-14, 0, 11, 0, 7); c.stroke(); line(-3, 0, 30, 0, col, 6);
  line(18, 0, 18, 12, col, 6); line(29, 0, 29, 15, col, 6); c.restore();
}
function padlock(x, y, open, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = open ? '#7ee2a0' : '#cfd9e4'; c.lineWidth = 8; c.beginPath();
  if (open) c.arc(6, -16, 15, Math.PI * 0.95, Math.PI * 2.15); else c.arc(0, -14, 15, Math.PI, 0);
  c.stroke(); box(-24, -16, 48, 42, open ? '#2e7d4f' : '#8c2f2f', 8);
  c.fillStyle = '#101826'; c.beginPath(); c.arc(0, 2, 6, 0, 7); c.fill(); box(-3, 4, 6, 12, '#101826', 3);
  c.restore();
}
function star(x, y, r, col = '#ffe9a3') {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  c.closePath(); c.fill();
}
function glint(x, y, t) { const p = 0.6 + 0.4 * Math.sin(t * 4); star(x, y, 9 * p, 'rgba(255,233,163,.95)'); }

// The clue painting, drawn at any size: exactly 4 towers, 7 stars, 2 moons, 9 bells.
function paintingArt(x, y, w, h) {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#1d2b52'); g.addColorStop(0.62, '#7a4a63'); g.addColorStop(1, '#e8905a');
  box(x, y, w, h, g, 4);
  const sx = [0.06, 0.32, 0.44, 0.56, 0.67, 0.93, 0.5], sy = [0.14, 0.3, 0.12, 0.28, 0.13, 0.3, 0.4];
  sx.forEach((p, i) => star(x + p * w, y + sy[i] * h, Math.max(4, w * 0.028)));
  for (const p of [0.2, 0.8]) { // two crescent moons
    c.fillStyle = '#f7ecd2'; c.beginPath(); c.arc(x + p * w, y + h * 0.2, w * 0.055, 0, 7); c.fill();
    c.fillStyle = '#26335c'; c.beginPath(); c.arc(x + p * w + w * 0.03, y + h * 0.17, w * 0.048, 0, 7); c.fill();
  }
  c.fillStyle = '#141c30'; // four clock towers on the skyline
  [0.08, 0.34, 0.58, 0.82].forEach((p, i) => {
    const tw = w * 0.13, th = h * (0.42 + (i % 2) * 0.1), tx = x + p * w, ty = y + h - th;
    c.fillRect(tx, ty, tw, th);
    c.beginPath(); c.moveTo(tx - 3, ty); c.lineTo(tx + tw / 2, ty - h * 0.14); c.lineTo(tx + tw + 3, ty); c.fill();
    c.fillStyle = '#ffe9a3'; c.beginPath(); c.arc(tx + tw / 2, ty + th * 0.24, tw * 0.26, 0, 7); c.fill(); c.fillStyle = '#141c30';
  });
  for (let i = 0; i < 9; i++) { // nine golden bells along the bottom edge
    const bx = x + w * (0.06 + i * 0.11), by = y + h * 0.93;
    c.fillStyle = GOLD; c.beginPath(); c.moveTo(bx - w * 0.026, by); c.quadraticCurveTo(bx, by - h * 0.11, bx + w * 0.026, by); c.fill();
    c.fillRect(bx - w * 0.03, by, w * 0.06, 3);
  }
}

// ---------- the room ----------
function drawRoom(g, t) {
  const dawn = Math.min(1, g.elapsed / 600);
  box(0, 56, W, 568, '#1d4a43', 0);                                   // teal wall
  const rnd = makeRandom(7); c.fillStyle = 'rgba(247,236,210,.07)';   // wallpaper diamonds
  for (let i = 0; i < 130; i++) { const x = rnd() * W, y = 66 + rnd() * 420; c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-4, -4, 8, 8); c.restore(); }
  box(0, 470, W, 14, '#12332e', 0);                                   // dado rail
  const fl = c.createLinearGradient(0, 484, 0, 624); fl.addColorStop(0, '#6b4630'); fl.addColorStop(1, '#3d281a');
  box(0, 484, W, 140, fl, 0);                                         // floor
  for (let i = 0; i <= 12; i++) line(i * 112 - 40, 624, 640 + (i * 112 - 640) * 0.55, 484, 'rgba(0,0,0,.35)', 3);
  for (const y of [516, 552, 592]) line(0, y, W, y, 'rgba(0,0,0,.28)', 3);
  // rug
  c.fillStyle = '#7e2f3a'; c.beginPath(); c.moveTo(330, 624); c.lineTo(950, 624); c.lineTo(880, 536); c.lineTo(400, 536); c.closePath(); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke();
  c.fillStyle = 'rgba(232,182,76,.5)';
  for (let i = 0; i < 7; i++) { c.save(); c.translate(430 + i * 70, 582); c.rotate(Math.PI / 4); c.fillRect(-11, -11, 22, 22); c.restore(); }

  drawClock(g, t); drawShelf(g, t); drawPainting(g); drawDoor(g, t, dawn);
  drawWindow(g, dawn); drawSafe(g, t); drawDesk(g, t); drawCat(t);
}
function drawClock(g, t) {
  box(66, 150, 130, 424, '#4a2f1d', 12); box(58, 122, 146, 58, '#5d3b24', 26);
  c.fillStyle = '#f3e2b3'; c.beginPath(); c.arc(131, 196, 46, 0, 7); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(131 + Math.sin(a) * 36, 196 - Math.cos(a) * 36, 131 + Math.sin(a) * 43, 196 - Math.cos(a) * 43, '#4a2f1d', 4); }
  const mins = 55 + g.elapsed / 10, ha = (11 + mins / 60) * Math.PI / 6, ma = mins * Math.PI / 30;
  line(131, 196, 131 + Math.sin(ha) * 24, 196 - Math.cos(ha) * 24, '#26303c', 7);
  line(131, 196, 131 + Math.sin(ma) * 36, 196 - Math.cos(ma) * 36, '#26303c', 5);
  box(88, 262, 86, 262, 'rgba(190,225,235,.16)', 8); c.strokeStyle = '#2e1d11'; c.lineWidth = 5; rr(88, 262, 86, 262, 8); c.stroke();
  const swing = Math.sin(t * 2.2) * 0.32;
  line(131, 272, 131 + Math.sin(swing) * 190, 272 + Math.cos(swing) * 190, GOLD, 5);
  c.fillStyle = GOLD; c.beginPath(); c.arc(131 + Math.sin(swing) * 196, 272 + Math.cos(swing) * 196, 24, 0, 7); c.fill();
  if (!g.items.has('brass')) { keyIcon(112, 330, GOLD, 0.8); glint(96, 312, t); }
  text('CLOCK', 131, 596, 17, GOLD, 'center');
}
function drawShelf(g, t) {
  box(216, 146, 182, 392, '#3d281a', 10);
  const cols = ['#b84a4a', '#3f7d8c', '#c98a2d', '#5d7d4a', '#7a4a7d', '#a35d3a', '#44648c'];
  const rnd = makeRandom(21);
  for (let s = 0; s < 4; s++) {
    const y = 196 + s * 88; box(228, y + 58, 158, 10, '#5d3b24', 3);
    let x = 234;
    while (x < 368) { const bw = 13 + rnd() * 12, bh = 40 + rnd() * 16; box(x, y + 58 - bh, bw, bh, cols[Math.floor(rnd() * 7)], 2); box(x + 3, y + 58 - bh + 7, bw - 6, 4, 'rgba(247,236,210,.65)', 1); x += bw + 3; }
  }
  if (!g.items.has('crank')) { // crank handle on the top shelf
    c.fillStyle = '#e07a4a'; c.beginPath(); c.arc(330, 186, 11, 0, 7); c.fill(); c.strokeStyle = '#e07a4a'; c.lineWidth = 8; c.beginPath(); c.moveTo(330, 186); c.lineTo(330, 162); c.lineTo(356, 162); c.lineTo(356, 146); c.stroke(); c.fillStyle = GOLD; c.beginPath(); c.arc(356, 146, 7, 0, 7); c.fill();
    glint(356, 140, t);
  }
  box(252, 500, 110, 38, '#274b5e', 6); text('ATLASES', 307, 519, 16, INK, 'center');
}
function drawPainting(g) {
  box(404, 108, 130, 188, '#8a6420', 6); box(412, 116, 114, 152, NAVY, 3);
  paintingArt(416, 120, 106, 144);
  box(428, 272, 82, 20, GOLD, 4); text('DAWN COUNT', 469, 282, 13, '#3d281a', 'center', 900);
  if (g.items.has('note') && !g.locks.keypad && g.mode === 'playing') { box(414, 294, 110, 26, 'rgba(16,24,38,.9)', 13); text('count me!', 469, 308, 16, CORAL, 'center', 900); }
}
function drawDoor(g, t, dawn) {
  const open = g.mode === 'escaped';
  box(536, 92, 262, 532, '#2e1d11', 14);
  if (open) { // sunrise street beyond the open door
    const gr = c.createLinearGradient(0, 100, 0, 624); gr.addColorStop(0, '#ffd98a'); gr.addColorStop(0.6, '#ff9a5a'); gr.addColorStop(1, '#c95d4a');
    box(552, 108, 230, 516, gr, 8);
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(667, 430, 62, 0, 7); c.fill();
    c.fillStyle = '#5d3040';
    [[552, 470, 60, 154], [612, 500, 46, 124], [700, 486, 82, 138]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
    for (let i = 0; i < 5; i++) star(590 + i * 42, 170 + (i % 2) * 44, 7, 'rgba(255,255,255,.8)');
    box(552, 108, 52, 516, '#5d3b24', 8); // door swung inward
  } else {
    box(552, 108, 230, 516, '#6b4630', 8);
    for (const [x, y, w, h] of [[572, 132, 84, 150], [678, 132, 84, 150], [572, 470, 84, 126], [678, 470, 84, 126]]) {
      box(x, y, w, h, '#593a27', 8); c.strokeStyle = GOLD; c.lineWidth = 3; rr(x, y, w, h, 8); c.stroke();
    }
    box(596, 118, 140, 34, GOLD, 8); text('★ VAULT ★', 666, 136, 20, '#3d281a', 'center', 900);
    for (let i = 0; i < 5; i++) line(606 + i * 30, 168, 606 + i * 30, 214, 'rgba(232,182,76,.55)', 5);
    for (let i = 0; i < 8; i++) { c.fillStyle = GOLD; c.beginPath(); c.arc(562, 140 + i * 66, 5, 0, 7); c.arc(772, 140 + i * 66, 5, 0, 7); c.fill(); }
    c.fillStyle = GOLD; c.beginPath(); c.arc(748, 410, 15, 0, 7); c.fill(); box(740, 410, 16, 34, GOLD, 7);
    // chain across the door (lock 1)
    c.strokeStyle = g.locks.chain ? 'rgba(160,175,190,.45)' : '#aebccb'; c.lineWidth = 7; c.setLineDash([13, 8]);
    c.beginPath();
    if (g.locks.chain) { c.moveTo(556, 384); c.quadraticCurveTo(600, 470, 648, 452); }
    else { c.moveTo(556, 348); c.lineTo(778, 408); }
    c.stroke(); c.setLineDash([]);
    padlock(654, 384, g.locks.chain, 1.15);
    // keypad (lock 2)
    box(712, 238, 62, 104, '#1b2636', 10); c.strokeStyle = g.locks.keypad ? '#7ee2a0' : CORAL; c.lineWidth = 4; rr(712, 238, 62, 104, 10); c.stroke();
    box(720, 248, 46, 22, g.locks.keypad ? '#2e7d4f' : '#0d1520', 4);
    text(g.locks.keypad ? 'OPEN' : '····', 743, 259, 14, g.locks.keypad ? '#eaffef' : GOLD, 'center', 900);
    for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) box(722 + col * 16, 280 + r * 18, 12, 13, '#3d546e', 3);
    // vault lock (lock 3)
    c.fillStyle = '#26303c'; c.beginPath(); c.arc(730, 482, 34, 0, 7); c.fill();
    c.strokeStyle = g.locks.main ? '#7ee2a0' : GOLD; c.lineWidth = 5; c.stroke();
    if (g.locks.main) text('✓', 730, 484, 34, '#7ee2a0', 'center', 900);
    else { c.fillStyle = GOLD; c.beginPath(); c.arc(730, 474, 8, 0, 7); c.fill(); box(726, 478, 8, 20, GOLD, 4); }
    for (const [id, x, y] of [['chain', 654, 442], ['keypad', 734, 360], ['main', 722, 534]]) {
      box(x - 44, y - 13, 88, 26, g.locks[id] ? '#2e7d4f' : '#8c2f2f', 13);
      text((g.locks[id] ? '✓ ' : '✕ ') + LOCK_NAMES[id], x, y + 1, 14, '#fff', 'center', 900);
    }
  }
}
function drawWindow(g, dawn) {
  box(808, 110, 196, 252, '#2e1d11', 10);
  const gr = c.createLinearGradient(0, 118, 0, 354);
  gr.addColorStop(0, '#16264a'); gr.addColorStop(0.7, dawn > 0.5 ? '#c97a5a' : '#3a4a74'); gr.addColorStop(1, '#e8905a');
  box(818, 120, 176, 232, gr, 6);
  const rnd = makeRandom(4); for (let i = 0; i < 26; i++) star(826 + rnd() * 160, 128 + rnd() * 110, 3.5, 'rgba(255,255,255,.85)');
  c.fillStyle = '#f7ecd2'; c.beginPath(); c.arc(950, 168, 24, 0, 7); c.fill();
  c.fillStyle = '#22335c'; c.beginPath(); c.arc(962, 160, 21, 0, 7); c.fill();
  c.fillStyle = '#101826'; [[818, 292, 52, 60], [876, 306, 40, 46], [922, 286, 72, 66]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
  c.fillStyle = GOLD; for (let i = 0; i < 8; i++) c.fillRect(828 + (i % 4) * 42, 306 + Math.floor(i / 4) * 24, 9, 12);
  line(906, 120, 906, 352, '#2e1d11', 8); line(818, 236, 994, 236, '#2e1d11', 8);
  box(808, 110, 26, 252, '#7e2f3a', 8); box(978, 110, 26, 252, '#7e2f3a', 8);
  box(826, 322, 160, 26, 'rgba(16,24,38,.85)', 13); text(dawn > 0.92 ? 'DAWN IS HERE!' : dawn > 0.6 ? 'dawn is close…' : 'dawn approaches…', 906, 336, 15, dawn > 0.6 ? CORAL : INK, 'center', 900);
}
function drawSafe(g, t) {
  box(1020, 142, 202, 210, '#26303c', 14); c.strokeStyle = '#54687e'; c.lineWidth = 5; rr(1020, 142, 202, 210, 14); c.stroke();
  box(1036, 158, 170, 178, g.safeOpen ? '#0d1520' : '#1b2636', 10);
  if (g.safeOpen) { box(1052, 196, 138, 10, '#3d546e', 4); box(1052, 252, 138, 10, '#3d546e', 4);
    keyIcon(1102, 228, 'rgba(159,180,199,.35)', 0.9); text('✓ IRON KEY', 1121, 282, 17, '#7ee2a0', 'center', 900); text('TAKEN', 1121, 302, 14, '#7d93ab', 'center', 900); }
  else {
    c.fillStyle = '#3d546e'; c.beginPath(); c.arc(1121, 232, 52, 0, 7); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; text(String(i), 1121 + Math.sin(a) * 38, 232 - Math.cos(a) * 38, 16, INK, 'center', 900); }
    const a = g.dial * Math.PI / 5; line(1121, 232, 1121 + Math.sin(a) * 30, 232 - Math.cos(a) * 30, CORAL, 6);
    c.fillStyle = GOLD; c.beginPath(); c.arc(1121, 232, 10, 0, 7); c.fill();
    if (g.items.has('crank')) glint(1176, 300, t);
  }
  box(1066, 316, 110, 26, '#54687e', 13); text('DIAL SAFE', 1121, 329, 15, '#fff', 'center', 900);
}
function drawDesk(g, t) {
  const glow = c.createRadialGradient(900, 400, 10, 900, 400, 210);
  glow.addColorStop(0, 'rgba(255,205,110,.4)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  c.fillStyle = glow; c.fillRect(680, 190, 440, 420);
  box(838, 436, 344, 20, '#5d3b24', 6); box(852, 456, 316, 118, '#4a2f1d', 8);
  box(866, 466, 288, 62, g.drawerOpen ? '#2e1d11' : '#5d3b24', 8);
  c.strokeStyle = GOLD; c.lineWidth = 4; rr(866, 466, 288, 62, 8); c.stroke();
  if (g.drawerOpen) { // contents taken into inventory: only their outlines remain
    c.strokeStyle = 'rgba(243,226,179,.35)'; c.lineWidth = 3; rr(892, 478, 86, 40, 4); c.stroke();
    text('CLUE ✓', 935, 498, 15, 'rgba(243,226,179,.55)', 'center', 900);
    keyIcon(1064, 498, 'rgba(215,227,238,.3)', 1.1); text('✓', 1108, 498, 18, '#7ee2a0', 'center', 900);
  } else { box(972, 490, 76, 14, GOLD, 7); if (g.items.has('brass')) glint(1010, 482, t); }
  text(g.drawerOpen ? 'DRAWER — OPEN' : 'DESK DRAWER', 1010, 554, 16, GOLD, 'center');
  line(884, 436, 900, 384, '#26303c', 8); c.fillStyle = '#e8b64c';
  c.beginPath(); c.moveTo(868, 388); c.lineTo(932, 388); c.lineTo(916, 350); c.lineTo(884, 350); c.closePath(); c.fill();
  box(1030, 412, 92, 24, '#f3e2b3', 3); line(1040, 420, 1112, 420, '#8c2f2f', 3); line(1040, 428, 1096, 428, '#54687e', 3);
  box(1140, 404, 34, 32, '#b84a4a', 6); text('TEA', 1157, 421, 12, '#fff', 'center', 900);
  // plant beside the desk
  box(404, 520, 64, 56, '#a35d3a', 8);
  c.strokeStyle = '#4a8c5a'; c.lineWidth = 7;
  for (const dx of [-26, -8, 10, 28]) { c.beginPath(); c.moveTo(436, 522); c.quadraticCurveTo(436 + dx, 478, 436 + dx * 1.5, 446 + Math.abs(dx)); c.stroke(); }
}
function drawCat(t) {
  c.fillStyle = '#2b2b33'; c.beginPath(); c.ellipse(492, 586, 62, 26, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(442, 572, 24, 0, 7); c.fill();
  c.beginPath(); c.moveTo(426, 556); c.lineTo(430, 536); c.lineTo(444, 550); c.moveTo(448, 550); c.lineTo(460, 536); c.lineTo(462, 556); c.fill();
  c.strokeStyle = '#2b2b33'; c.lineWidth = 10; c.beginPath();
  c.moveTo(548, 592); c.quadraticCurveTo(592, 586 + Math.sin(t * 1.6) * 7, 600, 560); c.stroke();
  line(430, 574, 440, 574, GOLD, 3); text('z z', 414, 540, 18, 'rgba(247,236,210,.8)', 'center');
}

// ---------- HUD ----------
function drawHud(g) {
  box(0, 0, W, 56, NAVY, 0); box(0, 56, W, 4, GOLD, 0);
  text("THE CLOCKMAKER'S VAULT", 22, 20, 25, GOLD, 'left', 900);
  text('Find 3 keys → crack the keypad → escape before dawn', 22, 43, 16, INK, 'left', 700);
  const left = timeLeft(g);
  box(806, 8, 150, 40, left < 120 ? '#8c2f2f' : '#1b2636', 10);
  text('☀ DAWN ' + fmt(left), 881, 29, 21, left < 120 ? '#fff' : GOLD, 'center', 900);
  box(966, 8, 118, 40, '#1b2636', 10); text(`LOCKS ${locksOpen(g)}/3`, 1025, 29, 19, INK, 'center', 900);
  box(1094, 8, 164, 40, '#1b2636', 10); text(`STEPS ${g.steps} · HINTS ${g.hints}`, 1176, 29, 17, INK, 'center', 900);
  // bottom bar: objective + inventory + buttons
  box(0, 624, W, 96, NAVY, 0); box(0, 624, W, 4, GOLD, 0);
  text('▸ ' + objective(g), 22, 644, 19, '#ffe9a3', 'left', 800);
  text(g.message, 22, 670, 16, 'rgba(247,236,210,.88)', 'left', 600);
  text('INVENTORY', 22, 700, 15, GOLD, 'left', 900);
  ITEMS.forEach((it, i) => {
    const x = 128 + i * 158, has = g.items.has(it.id);
    box(x, 682, 148, 32, has ? '#274b5e' : 'rgba(255,255,255,.07)', 9);
    c.strokeStyle = has ? it.color : 'rgba(247,236,210,.25)'; c.lineWidth = 2; rr(x, 682, 148, 32, 9); c.stroke();
    if (has) { if (it.id === 'note') { box(x + 12, 690, 22, 17, it.color, 2); text('?', x + 23, 699, 15, '#8c2f2f', 'center', 900); }
      else if (it.id === 'crank') { c.strokeStyle = it.color; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 14, 706); c.lineTo(x + 14, 692); c.lineTo(x + 34, 692); c.lineTo(x + 34, 686); c.stroke(); }
      else keyIcon(x + 24, 698, it.color, 0.62); }
    text(has ? it.name : '· · ·', x + (has ? 54 : 74), 699, 15, has ? INK : 'rgba(247,236,210,.4)', has ? 'left' : 'center', 900);
  });
  for (const [b, label] of [[HINT_BTN, 'H  HINT'], [RESTART_BTN, 'R  RESTART']]) {
    box(b.x, b.y, b.w, b.h, '#274b5e', 12); c.strokeStyle = GOLD; c.lineWidth = 2; rr(b.x, b.y, b.w, b.h, 12); c.stroke();
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 1, 16, INK, 'center', 900);
  }
  if (g.hover && g.mode === 'playing' && !g.overlay) {
    const hs = HOTSPOTS.find((h) => h.id === g.hover);
    if (hs) { c.strokeStyle = 'rgba(255,233,163,.95)'; c.lineWidth = 4; c.setLineDash([10, 7]); rr(hs.x, hs.y, hs.w, hs.h, 12); c.stroke(); c.setLineDash([]);
      box(hs.x, Math.max(64, hs.y - 34), Math.max(120, hs.label.length * 10), 28, 'rgba(16,24,38,.92)', 8);
      text(hs.label, hs.x + 10, Math.max(64, hs.y - 34) + 15, 16, '#ffe9a3', 'left', 800); }
  }
}

// ---------- overlays ----------
function dim() { c.fillStyle = 'rgba(8,12,20,.68)'; c.fillRect(0, 56, W, 568); }
function drawKeypad(g) {
  dim(); box(KEYPAD.x, KEYPAD.y, KEYPAD.w, KEYPAD.h, '#1b2636', 20);
  c.strokeStyle = CORAL; c.lineWidth = 5; rr(KEYPAD.x, KEYPAD.y, KEYPAD.w, KEYPAD.h, 20); c.stroke();
  text('KEYPAD LOCK', 640, KEYPAD.y + 38, 30, GOLD, 'center', 900);
  text('towers · stars · moons · bells', 640, KEYPAD.y + 72, 18, INK, 'center', 700);
  box(540, KEYPAD.y + 92, 200, 48, '#0d1520', 10);
  text((g.entry + '····').slice(0, 4).split('').join(' '), 640, KEYPAD.y + 117, 34, '#7ee2a0', 'center', 900);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
  keys.forEach((k, i) => {
    const x = KEYPAD.bx + (i % 3) * (KEYPAD.bw + KEYPAD.gap), y = KEYPAD.by + Math.floor(i / 3) * (KEYPAD.bh + KEYPAD.gap);
    box(x, y, KEYPAD.bw, KEYPAD.bh, k === '↵' ? '#2e7d4f' : k === 'C' ? '#8c2f2f' : '#3d546e', 12);
    text(k, x + KEYPAD.bw / 2, y + KEYPAD.bh / 2 + 1, 28, '#fff', 'center', 900);
  });
  text('type digits · Enter = ↵ · Esc = step back', 640, KEYPAD.y + KEYPAD.h - 18, 15, 'rgba(247,236,210,.75)', 'center', 600);
}
function drawNote() {
  dim(); c.save(); c.translate(640, 372); c.rotate(-0.02);
  box(-270, -196, 540, 392, '#f3e2b3', 8); box(-270, -196, 540, 46, '#e8d194', 8);
  text('✎  THE CLOCKMAKER\'S NOTE', 0, -172, 26, '#8c2f2f', 'center', 900);
  const lines = ['"If you are reading this, the vault has', 'locked you in again. Sorry. — E."', '',
    'The keypad code hides in plain sight:', 'count the DAWN COUNT painting —', '', 'TOWERS → STARS → MOONS → BELLS', '',
    'And the safe dial? It turns to the stars.', 'The crank lives with the atlases.'];
  lines.forEach((s, i) => text(s, 0, -118 + i * 34, i === 6 ? 27 : 21, i === 6 ? '#8c2f2f' : '#3d2b18', 'center', i === 6 ? 900 : 700));
  c.restore(); box(440, 590, 400, 30, 'rgba(16,24,38,.92)', 15); text('click anywhere to put the note down', 640, 606, 16, INK, 'center', 700);
}
function drawPaintingClose() {
  dim(); box(330, 92, 620, 500, '#8a6420', 14); box(346, 108, 588, 404, NAVY, 8);
  paintingArt(354, 116, 572, 388);
  box(430, 522, 420, 44, GOLD, 8); text('"DAWN COUNT" — count carefully', 640, 545, 21, '#3d281a', 'center', 900);
  box(380, 590, 520, 30, 'rgba(16,24,38,.92)', 15); text('towers → stars → moons → bells   ·   click to step back', 640, 606, 17, INK, 'center', 700);
}
function drawSafeClose(g) {
  dim(); box(400, 104, 480, 500, '#26303c', 22); c.strokeStyle = '#54687e'; c.lineWidth = 6; rr(400, 104, 480, 500, 22); c.stroke();
  text('DIAL SAFE', 640, 146, 32, GOLD, 'center', 900);
  text(g.items.has('crank') ? 'crank fitted — click the dial (or ← →) to turn it' : 'the crank handle is missing…', 640, 182, 18, INK, 'center', 700);
  c.fillStyle = '#3d546e'; c.beginPath(); c.arc(SAFE_UI.cx, SAFE_UI.cy, SAFE_UI.r, 0, 7); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 7; c.stroke();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; text(String(i), SAFE_UI.cx + Math.sin(a) * 88, SAFE_UI.cy - Math.cos(a) * 88, 30, i === g.dial ? CORAL : INK, 'center', 900); }
  const a = g.dial * Math.PI / 5;
  line(SAFE_UI.cx, SAFE_UI.cy, SAFE_UI.cx + Math.sin(a) * 66, SAFE_UI.cy - Math.cos(a) * 66, CORAL, 10);
  c.fillStyle = GOLD; c.beginPath(); c.arc(SAFE_UI.cx, SAFE_UI.cy, 20, 0, 7); c.fill();
  if (g.items.has('crank')) { c.strokeStyle = '#e07a4a'; c.lineWidth = 12; c.beginPath(); c.moveTo(640, 360); c.lineTo(712, 428); c.lineTo(712, 466); c.stroke(); }
  box(SAFE_UI.openX, SAFE_UI.openY, SAFE_UI.openW, SAFE_UI.openH, '#2e7d4f', 14);
  text('OPEN SAFE', 640, SAFE_UI.openY + 27, 24, '#fff', 'center', 900);
  text('dial to the number of stars · Esc = step back', 640, 592, 16, 'rgba(247,236,210,.8)', 'center', 600);
}
function drawTitle(g) {
  c.fillStyle = 'rgba(8,12,20,.34)'; c.fillRect(0, 56, W, 568);
  shadowText('ESCAPE THE VAULT', 640, 452, 54, '#ffe9a3');
  shadowText('One room · 3 locks · a clue in plain sight · out before dawn', 640, 494, 22, INK);
  box(BEGIN_BTN.x, BEGIN_BTN.y, BEGIN_BTN.w, BEGIN_BTN.h, CORAL, 16);
  c.strokeStyle = '#ffe9a3'; c.lineWidth = 4; rr(BEGIN_BTN.x, BEGIN_BTN.y, BEGIN_BTN.w, BEGIN_BTN.h, 16); c.stroke();
  text('▶  BEGIN ESCAPE', 640, BEGIN_BTN.y + 30, 27, '#fff', 'center', 900);
}
function drawEnd(g) {
  if (g.mode === 'escaped') {
    shadowText('ESCAPED!', 640, 196, 84, '#ffe9a3');
    box(390, 238, 500, 58, 'rgba(16,24,38,.88)', 14);
    text(`Out with ${fmt(timeLeft(g))} to spare · ${g.steps} steps · ${g.hints} hints`, 640, 268, 23, INK, 'center', 800);
    box(BEGIN_BTN.x, BEGIN_BTN.y, BEGIN_BTN.w, BEGIN_BTN.h, '#2e7d4f', 16);
    text('↻  PLAY AGAIN (R)', 640, BEGIN_BTN.y + 30, 25, '#fff', 'center', 900);
  } else if (g.mode === 'caught') {
    dim(); shadowText('DAWN! CAUGHT.', 640, 300, 68, CORAL);
    shadowText('The keeper is not amused. The cat pretends it never saw you.', 640, 356, 22, INK);
    box(BEGIN_BTN.x, BEGIN_BTN.y - 110, BEGIN_BTN.w, BEGIN_BTN.h, CORAL, 16);
    text('↻  TRY AGAIN (R)', 640, BEGIN_BTN.y - 80, 25, '#fff', 'center', 900);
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
  drawEnd(g);
}
