// The escape-room rules: one room, three locks, a five-step puzzle chain.
// Clock -> brass key -> desk drawer -> silver key + clue note -> chain padlock;
// bookshelf -> crank -> safe dial (7 stars) -> iron key; painting counts -> keypad 4729;
// iron key -> vault lock -> door. Pure state transitions; rendering reads this state.
import { DAWN_SECONDS, KEYPAD_CODE, SAFE_DIAL_TARGET } from './config.js';

export function newGame() {
  return {
    mode: 'title',            // title | playing | escaped | caught
    items: new Set(), locks: { chain: false, keypad: false, main: false },
    drawerOpen: false, safeOpen: false, overlay: null, // keypad | note | painting | safe
    entry: '', dial: 0, steps: 0, hints: 0, elapsed: 0,
    message: 'Locked in the clockmaker\'s vault room. Dawn — and the keeper — come in 10:00.',
    hover: null, focus: 3, shake: 0,
  };
}
export const locksOpen = (g) => Object.values(g.locks).filter(Boolean).length;
export const timeLeft = (g) => Math.max(0, DAWN_SECONDS - g.elapsed);

export function objective(g) {
  if (g.mode === 'escaped') return 'You are out. The cat follows, unimpressed.';
  if (g.mode === 'caught') return 'Caught at dawn. Press R and run the room again, faster.';
  if (g.overlay === 'keypad') return 'Keypad open: type towers, stars, moons, bells — then Enter.';
  if (g.overlay === 'painting') return 'Count the painting: towers, stars, moons, bells.';
  if (g.overlay === 'note') return 'The note points at the painting — and at the safe dial.';
  if (g.overlay === 'safe') return g.items.has('crank') ? 'Crank fitted: dial the number of stars, then OPEN SAFE.' : 'The safe dial needs its crank — search the bookshelf.';
  if (!g.items.has('brass')) return 'Search the room. Something glints behind the clock pendulum…';
  if (!g.drawerOpen) return 'The brass key fits somewhere low and wooden. Try the desk drawer.';
  if (!g.locks.chain) return 'Silver key in hand — the chain padlock on the door is waiting.';
  if (!g.items.has('crank')) return 'Chain open! Now find a handle for that stiff safe dial.';
  if (!g.items.has('iron')) return 'Crank the safe dial to the number of stars in the painting.';
  if (!g.locks.keypad) return 'Read the clue note, count the painting, then crack the keypad.';
  if (!g.locks.main) return 'Two locks down. The iron key turns the vault lock.';
  return 'All three locks open — push the door and run into the dawn!';
}

const say = (g, message, sound) => { g.message = message; return sound; };

// Activate one hotspot. Returns a sound name for main.js to play.
export function activate(g, id) {
  if (g.mode === 'title') { g.mode = 'playing'; return say(g, 'The door clicks shut behind you. Find a way out before dawn!', 'click'); }
  if (g.mode !== 'playing' || g.overlay) return null;
  g.steps++;
  switch (id) {
    case 'clock':
      if (!g.items.has('brass')) { g.items.add('brass'); return say(g, 'Behind the pendulum: a BRASS KEY, still warm from the gears.', 'pickup'); }
      return say(g, 'The clock ticks toward dawn. Eleven fifty-five… and counting.', 'click');
    case 'shelf':
      if (!g.items.has('crank')) { g.items.add('crank'); return say(g, 'Between two atlases: a CRANK HANDLE. It must turn something stiff.', 'pickup'); }
      return say(g, 'Clockmaking manuals, tide tables, one book of cat poems.', 'click');
    case 'painting': g.overlay = 'painting'; return say(g, '"Dawn Count" — towers, stars, moons and bells, hidden in plain sight.', 'click');
    case 'drawer':
      if (!g.items.has('brass')) { g.shake = 1; return say(g, 'Locked. A small brass keyhole winks at you.', 'locked'); }
      if (!g.drawerOpen) {
        g.drawerOpen = true; g.items.add('silver'); g.items.add('note'); g.overlay = 'note';
        return say(g, 'The drawer slides open: a SILVER KEY and a CLUE NOTE!', 'pickup');
      }
      g.overlay = 'note'; return say(g, 'You re-read the clue note.', 'click');
    case 'chain':
      if (g.locks.chain) return say(g, 'The chain hangs open, defeated.', 'click');
      if (!g.items.has('silver')) { g.shake = 1; return say(g, 'A heavy chain padlock. It wants a silver key.', 'locked'); }
      g.locks.chain = true; return say(g, 'CLUNK! Lock 1 of 3 — the chain falls away.', 'unlock');
    case 'keypad':
      if (g.locks.keypad) return say(g, 'The keypad glows green. Lock 2 stays open.', 'click');
      g.overlay = 'keypad'; g.entry = '';
      return say(g, 'Four digits. The painting knows them — towers, stars, moons, bells.', 'click');
    case 'safe':
      if (g.safeOpen) return say(g, 'The safe is empty but for dust and one cat hair.', 'click');
      g.overlay = 'safe';
      return say(g, g.items.has('crank') ? 'Fit the crank and dial the number of stars.' : 'A dial safe — but its handle is missing. Find a crank.', 'click');
    case 'mainlock':
      if (g.locks.main) return say(g, 'The vault lock stands open.', 'click');
      if (!g.items.has('iron')) { g.shake = 1; return say(g, 'The great vault lock wants a heavy iron key.', 'locked'); }
      g.locks.main = true; return say(g, 'GRIND… CLACK! Lock 3 of 3 — the vault lock opens!', 'unlock');
    case 'door': {
      const left = 3 - locksOpen(g);
      if (left > 0) { g.shake = 1; return say(g, `The door holds fast: ${left} lock${left > 1 ? 's' : ''} still shut.`, 'locked'); }
      g.mode = 'escaped'; return say(g, 'Dawn air! You slip out as the first bell rings.', 'win');
    }
    case 'window': return say(g, 'Rooftops, a paling sky, and bars. The door is the only way.', 'click');
    case 'cat': return say(g, 'The guardian cat stares you down, bell silent. It has seen every escape attempt.', 'cat');
    default: return null;
  }
}

export function keypadPress(g, key) {
  if (key === 'C') { g.entry = ''; return 'click'; }
  if (key === '⌫') { g.entry = g.entry.slice(0, -1); return 'click'; }
  if (key === '↵') {
    if (g.entry === KEYPAD_CODE) {
      g.locks.keypad = true; g.overlay = null; g.steps++;
      return say(g, 'BEEP-BEEP-CLICK! Lock 2 of 3 — keypad cracked: 4·7·2·9.', 'unlock');
    }
    g.entry = ''; g.shake = 1; return say(g, 'Wrong code. Count the painting again: towers, stars, moons, bells.', 'error');
  }
  if (/^[0-9]$/.test(key) && g.entry.length < 4) { g.entry += key; return 'beep'; }
  return null;
}

export function dialTurn(g, dir) {
  if (!g.items.has('crank')) { g.shake = 1; return say(g, 'The dial will not budge without its crank handle.', 'locked'); }
  g.dial = (g.dial + dir + 10) % 10; return 'dial';
}
export function safeOpenAttempt(g) {
  if (!g.items.has('crank')) { g.shake = 1; return say(g, 'No crank, no turning. Search the bookshelf.', 'locked'); }
  if (g.dial !== SAFE_DIAL_TARGET) { g.shake = 1; return say(g, `The safe stays shut at ${g.dial}. The stars in the painting… count them.`, 'error'); }
  g.safeOpen = true; g.items.add('iron'); g.overlay = null; g.steps++;
  return say(g, 'The safe swings open: the heavy IRON KEY!', 'pickup');
}

export function hint(g) {
  g.hints++;
  return say(g, 'HINT: ' + objective(g), 'click');
}
export function tick(g, dt) {
  if (g.mode === 'playing') {
    g.elapsed += dt;
    if (g.elapsed >= DAWN_SECONDS) { g.mode = 'caught'; g.overlay = null; g.message = 'Dawn! The keeper finds you mid-escape. Press R to try again.'; }
  }
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 3);
}
