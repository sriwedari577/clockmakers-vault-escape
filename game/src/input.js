// Mouse and keyboard input: hotspot picking, keypad/safe/note overlay clicks, arrow-key
// focus cycling with Enter, digit entry, H for hint, R to restart, M to mute.
import { W, H, HOTSPOTS, KEYPAD, SAFE_UI, BEGIN_BTN, HINT_BTN, RESTART_BTN } from './config.js';
import { activate, keypadPress, dialTurn, safeOpenAttempt, hint } from './world.js';

const inBox = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
export function hotspotAt(x, y) { return HOTSPOTS.find((h) => inBox(x, y, h))?.id ?? null; }

export function attachInput(canvas, getGame, hooks) {
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  canvas.addEventListener('pointermove', (e) => { const game = getGame(); const [x, y] = pos(e); game.hover = hotspotAt(x, y); });
  canvas.addEventListener('pointerdown', (e) => {
    const game = getGame(); const [x, y] = pos(e);
    if (game.mode === 'title' || game.mode === 'escaped' || game.mode === 'caught') {
      if (game.mode === 'title') hooks.sound(activate(game, 'door'));
      else if (inBox(x, y, BEGIN_BTN) || game.mode === 'caught') hooks.restart();
      return;
    }
    if (inBox(x, y, HINT_BTN)) return hooks.sound(hint(game));
    if (inBox(x, y, RESTART_BTN)) return hooks.restart();
    if (game.overlay === 'keypad') {
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
      for (let i = 0; i < 12; i++) {
        const b = { x: KEYPAD.bx + (i % 3) * (KEYPAD.bw + KEYPAD.gap), y: KEYPAD.by + Math.floor(i / 3) * (KEYPAD.bh + KEYPAD.gap), w: KEYPAD.bw, h: KEYPAD.bh };
        if (inBox(x, y, b)) return hooks.sound(keypadPress(game, keys[i]));
      }
      if (!inBox(x, y, KEYPAD)) game.overlay = null;
      return;
    }
    if (game.overlay === 'safe') {
      if (inBox(x, y, { x: SAFE_UI.openX, y: SAFE_UI.openY, w: SAFE_UI.openW, h: SAFE_UI.openH })) return hooks.sound(safeOpenAttempt(game));
      const dx = x - SAFE_UI.cx, dy = y - SAFE_UI.cy;
      if (dx * dx + dy * dy < SAFE_UI.r * SAFE_UI.r) return hooks.sound(dialTurn(game, e.shiftKey ? -1 : 1));
      if (x < 400 || x > 880 || y < 104 || y > 604) game.overlay = null;
      return;
    }
    if (game.overlay) { game.overlay = null; return; }       // note / painting close on any click
    const id = hotspotAt(x, y);
    if (id) { game.focus = HOTSPOTS.findIndex((h) => h.id === id); hooks.sound(activate(game, id)); }
  });
  window.addEventListener('keydown', (e) => {
    const game = getGame(); const k = e.key;
    if (k === 'm' || k === 'M') return hooks.mute();
    if (k === 'r' || k === 'R') return hooks.restart();
    if (game.mode !== 'playing') { if (k === 'Enter' || k === ' ') { e.preventDefault(); game.mode === 'title' ? hooks.sound(activate(game, 'door')) : hooks.restart(); } return; }
    if (game.overlay === 'keypad') {
      if (/^[0-9]$/.test(k)) hooks.sound(keypadPress(game, k));
      else if (k === 'Enter') hooks.sound(keypadPress(game, '↵'));
      else if (k === 'Backspace') hooks.sound(keypadPress(game, '⌫'));
      else if (k === 'Escape') game.overlay = null;
      return;
    }
    if (game.overlay === 'safe') {
      if (k === 'ArrowRight' || k === 'ArrowUp') hooks.sound(dialTurn(game, 1));
      else if (k === 'ArrowLeft' || k === 'ArrowDown') hooks.sound(dialTurn(game, -1));
      else if (k === 'Enter') hooks.sound(safeOpenAttempt(game));
      else if (k === 'Escape') game.overlay = null;
      return;
    }
    if (game.overlay) { if (k === 'Escape' || k === 'Enter' || k === ' ') game.overlay = null; return; }
    if (k === 'h' || k === 'H') return hooks.sound(hint(game));
    if (k === 'Tab' || k.startsWith('Arrow')) {
      e.preventDefault();
      const dir = (k === 'ArrowLeft' || k === 'ArrowUp' || (k === 'Tab' && e.shiftKey)) ? -1 : 1;
      game.focus = (game.focus + dir + HOTSPOTS.length) % HOTSPOTS.length;
      game.hover = HOTSPOTS[game.focus].id;
    } else if (k === 'Enter' || k === ' ') { e.preventDefault(); hooks.sound(activate(game, HOTSPOTS[game.focus].id)); }
  });
}
