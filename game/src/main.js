// Boot and game loop: fixed 1280x720 stage scaled to the window, dawn timer, sound
// dispatch, and the deterministic ?shot=N staging used for the dossier screenshots.
import { newGame, tick } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot')) || 0;

let game = newGame();
const staged = stageShot(game, shot);
window.__vault = () => game; // playtest/debug handle: read-only inspection of live state

const hooks = {
  sound(name) { if (name && sfx[name]) sfx[name](game.entry.slice(-1)); status.textContent = game.message; },
  restart() { game = newGame(); game.mode = 'playing'; status.textContent = game.message; },
  mute() { status.textContent = toggleMute() ? 'Sound off' : 'Sound on'; },
};
attachInput(canvas, () => game, hooks);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!staged) tick(game, dt);
  render(ctx, game, staged ? 2.5 : now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
