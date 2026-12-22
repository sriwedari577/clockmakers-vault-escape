// Reusable scene props for the clockmaker's room: turning gears, the guardian cat,
// wall clocks, hanging keys, wood grain and lamplight. Pure drawing helpers — each
// takes the canvas context first and holds no game state, so render.js stays the
// room/HUD/overlay orchestrator and this module owns the characterful set dressing.

export const INK = '#f7ecd2', GOLD = '#e8b64c', CORAL = '#ff7a59', NAVY = '#101826';

export const rr = (c, x, y, w, h, r = 10) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
export const box = (c, x, y, w, h, fill, r = 8) => { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); };
export function line(c, x1, y1, x2, y2, col, wdt = 3) {
  c.strokeStyle = col; c.lineWidth = wdt; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
export function text(c, s, x, y, size = 20, col = INK, align = 'left', weight = 800) {
  c.fillStyle = col; c.font = `${weight} ${size}px system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
export function shadowText(c, s, x, y, size, col, align = 'center') {
  c.save(); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 7; c.shadowOffsetY = 3;
  text(c, s, x, y, size, col, align, 900); c.restore();
}
export function star(c, x, y, r, col = '#ffe9a3') {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  c.closePath(); c.fill();
}
export const glint = (c, x, y, t) => star(c, x, y, 10 * (0.65 + 0.35 * Math.sin(t * 4)), 'rgba(255,233,163,.95)');

export function keyIcon(c, x, y, col, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.arc(-14, 0, 11, 0, 7); c.stroke();
  line(c, -3, 0, 30, 0, col, 6); line(c, 18, 0, 18, 12, col, 6); line(c, 29, 0, 29, 15, col, 6);
  c.restore();
}

// One toothed gear with hub, spokes and a highlight arc; angle drives the slow turn.
export function gear(c, x, y, r, angle, col = '#c98a2d', dark = '#7a5218') {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.fillStyle = col; c.beginPath();
  const teeth = Math.max(8, Math.round(r / 7));
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, step = Math.PI / teeth;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    c.lineTo(Math.cos(a + step * 0.45) * r, Math.sin(a + step * 0.45) * r);
    c.lineTo(Math.cos(a + step * 0.7) * r * 0.82, Math.sin(a + step * 0.7) * r * 0.82);
    c.lineTo(Math.cos(a + step * 1.55) * r * 0.82, Math.sin(a + step * 1.55) * r * 0.82);
  }
  c.closePath(); c.fill();
  c.fillStyle = dark; c.beginPath(); c.arc(0, 0, r * 0.62, 0, 7); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, r * 0.52, 0, 7); c.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    c.fillStyle = dark; c.beginPath();
    c.arc(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34, r * 0.13, 0, 7); c.fill();
  }
  c.fillStyle = '#3d2b18'; c.beginPath(); c.arc(0, 0, r * 0.16, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,233,163,.55)'; c.lineWidth = Math.max(2, r * 0.06);
  c.beginPath(); c.arc(0, 0, r * 0.9, -2.4, -1.2); c.stroke();
  c.restore();
}

// Deterministic wood grain: wavy darker streaks inside a plank rectangle.
export function woodGrain(c, x, y, w, h, seed = 1, col = 'rgba(0,0,0,.18)') {
  c.save(); rr(c, x, y, w, h, 6); c.clip(); c.strokeStyle = col; c.lineWidth = 2;
  for (let i = 0; i < Math.floor(h / 16); i++) {
    const yy = y + 8 + i * 16 + ((seed * (i + 3)) % 5);
    c.beginPath(); c.moveTo(x, yy);
    for (let px = 0; px <= w; px += 32) c.lineTo(x + px, yy + Math.sin((px + seed * 40) / 46) * 2.4);
    c.stroke();
  }
  c.restore();
}

// Soft pool of lamplight / moonlight.
export function glow(c, x, y, r, col = '255,205,110', alpha = 0.38) {
  const g = c.createRadialGradient(x, y, 8, x, y, r);
  g.addColorStop(0, `rgba(${col},${alpha})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
export const floorShadow = (c, x, y, rx, ry = 14) => {
  c.fillStyle = 'rgba(0,0,0,.38)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill();
};

// A small wall clock showing a fixed story time (minutes past eleven).
export function miniClock(c, x, y, r, mins, rim = '#8a6420') {
  c.fillStyle = rim; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = '#f3e2b3'; c.beginPath(); c.arc(x, y, r * 0.84, 0, 7); c.fill();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, x + Math.sin(a) * r * 0.66, y - Math.cos(a) * r * 0.66,
      x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78, '#4a2f1d', 2.4);
  }
  const ha = (11 + mins / 60) * Math.PI / 6, ma = mins * Math.PI / 30;
  line(c, x, y, x + Math.sin(ha) * r * 0.46, y - Math.cos(ha) * r * 0.46, '#26303c', 3.4);
  line(c, x, y, x + Math.sin(ma) * r * 0.68, y - Math.cos(ma) * r * 0.68, '#26303c', 2.6);
  c.fillStyle = GOLD; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill();
}

// The guardian: a big sitting cat in the foreground, amber eyes half open,
// striped tail curled round its paws, brass bell on a red collar.
export function guardianCat(c, x, baseY, s = 1, t = 0) {
  c.save(); c.translate(x, baseY); c.scale(s, s);
  floorShadow(c, 0, 2, 92, 15);
  const fur = '#333344', furHi = '#5a5a76', stripe = 'rgba(255,233,163,.28)';
  // curled tail with stripes, tip flicking
  const flick = Math.sin(t * 1.7) * 7;
  c.strokeStyle = fur; c.lineWidth = 21; c.lineCap = 'round'; c.beginPath();
  c.moveTo(58, -16); c.quadraticCurveTo(118, -8, 104, -58 + flick); c.stroke();
  c.strokeStyle = stripe; c.lineWidth = 21;
  for (const [tx, ty] of [[92, -14], [106, -30], [106, -48]]) {
    c.beginPath(); c.moveTo(tx - 7, ty + 6); c.lineTo(tx + 7, ty - 6); c.stroke();
  }
  // haunches + chest
  c.fillStyle = fur; c.beginPath(); c.ellipse(0, -52, 66, 56, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(0, -96, 47, 58, 0, 0, 7); c.fill();
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.ellipse(0, -82, 27, 42, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,205,110,.5)'; c.lineWidth = 4; c.beginPath();
  c.ellipse(0, -78, 58, 72, 0, Math.PI * 1.12, Math.PI * 1.62); c.stroke();
  c.beginPath(); c.ellipse(0, -78, 58, 72, 0, Math.PI * 1.38, Math.PI * 1.88); c.stroke();
  // front legs + paws
  c.fillStyle = fur; box(c, -34, -72, 24, 68, fur, 11); box(c, 10, -72, 24, 68, fur, 11);
  c.beginPath(); c.ellipse(-22, -6, 19, 10, 0, 0, 7); c.ellipse(22, -6, 19, 10, 0, 0, 7); c.fill();
  c.strokeStyle = stripe; c.lineWidth = 3;
  for (const px of [-28, -18, 16, 26]) line(c, px, -13, px, -3, stripe, 3);
  // back stripes
  c.strokeStyle = stripe; c.lineWidth = 6;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, -66 - i * 22, 52 - i * 7, Math.PI * 1.18, Math.PI * 1.5); c.stroke(); }
  // head, ears with pink inners
  c.fillStyle = fur;
  c.beginPath(); c.moveTo(-40, -168); c.lineTo(-46, -212); c.lineTo(-12, -188); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(40, -168); c.lineTo(46, -212); c.lineTo(12, -188); c.closePath(); c.fill();
  c.fillStyle = '#c97a8a';
  c.beginPath(); c.moveTo(-36, -176); c.lineTo(-40, -200); c.lineTo(-19, -186); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(36, -176); c.lineTo(40, -200); c.lineTo(19, -186); c.closePath(); c.fill();
  c.fillStyle = fur; c.beginPath(); c.ellipse(0, -162, 48, 42, 0, 0, 7); c.fill();
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.ellipse(0, -144, 28, 21, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,205,110,.55)'; c.lineWidth = 3.5; c.beginPath();
  c.ellipse(0, -162, 48, 42, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  // forehead stripes
  c.strokeStyle = stripe; c.lineWidth = 5;
  for (const dx of [-16, 0, 16]) line(c, dx, -198, dx * 0.8, -182, stripe, 5);
  // half-open amber eyes, slow blink
  const blink = (t % 4.6) > 4.42 ? 0.12 : 1;
  for (const dx of [-20, 20]) {
    c.fillStyle = '#ffb84d'; c.beginPath(); c.ellipse(dx, -166, 12, 13 * blink, 0, 0, 7); c.fill();
    if (blink > 0.5) { c.fillStyle = '#14141c'; c.beginPath(); c.ellipse(dx, -166, 4, 9.5, 0, 0, 7); c.fill(); }
    c.strokeStyle = fur; c.lineWidth = 5; c.beginPath(); c.arc(dx, -170, 11, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  }
  // nose, mouth, whiskers
  c.fillStyle = '#c97a8a'; c.beginPath();
  c.moveTo(-6, -148); c.lineTo(6, -148); c.lineTo(0, -141); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(247,236,210,.75)'; c.lineWidth = 2.4;
  for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) {
    line(c, sgn * 14, -146 + i * 5, sgn * 58, -152 + i * 9, 'rgba(247,236,210,.65)', 2.2);
  }
  // collar + bell
  c.strokeStyle = '#e04a4a'; c.lineWidth = 13; c.beginPath(); c.arc(0, -128, 34, Math.PI * 0.18, Math.PI * 0.82); c.stroke();
  c.fillStyle = GOLD; c.beginPath(); c.arc(0, -102, 13, 0, 7); c.fill();
  line(c, -8, -100, 8, -100, '#7a5218', 3);
  c.fillStyle = '#7a5218'; c.beginPath(); c.arc(0, -97, 3, 0, 7); c.fill();
  c.restore();
}

// A rack of spare keys hanging on the wall — none of them fit, of course.
export function keyRack(c, x, y) {
  box(c, x, y, 34, 168, '#3d281a', 8);
  c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, x, y, 34, 168, 8); c.stroke();
  const cols = [GOLD, '#d7e3ee', '#e07a4a', '#9fb4c7'];
  cols.forEach((col, i) => {
    const ky = y + 26 + i * 42;
    c.fillStyle = GOLD; c.beginPath(); c.arc(x + 17, ky - 12, 3.4, 0, 7); c.fill();
    c.save(); c.translate(x + 17, ky); c.rotate(Math.PI / 2 + (i % 2 ? 0.14 : -0.1));
    keyIcon(c, 0, 0, col, 0.62); c.restore();
  });
}

// Leafy plant in a terracotta pot.
export function plant(c, x, baseY, s = 1) {
  c.save(); c.translate(x, baseY); c.scale(s, s);
  c.strokeStyle = '#4a8c5a'; c.lineWidth = 7; c.lineCap = 'round';
  for (const dx of [-34, -16, 0, 18, 36]) {
    c.beginPath(); c.moveTo(0, -44);
    c.quadraticCurveTo(dx * 0.7, -96, dx * 1.35, -118 + Math.abs(dx) * 0.7); c.stroke();
    c.fillStyle = '#5da86e'; c.beginPath();
    c.ellipse(dx * 1.35, -118 + Math.abs(dx) * 0.7, 13, 7, dx / 40, 0, 7); c.fill();
  }
  c.fillStyle = '#a35d3a'; c.beginPath();
  c.moveTo(-34, -48); c.lineTo(34, -48); c.lineTo(26, 0); c.lineTo(-26, 0); c.closePath(); c.fill();
  box(c, -38, -58, 76, 16, '#8c4a2c', 5);
  c.restore();
}
