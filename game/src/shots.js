// Deterministic screenshot staging behind ?shot=1..4&seed=1: each scene is a real game
// state reached through the same flags the puzzle chain sets, with the clock frozen.
export function stageShot(g, shot) {
  if (!shot) return false;
  g.elapsed = [0, 184, 326, 421][shot - 1] ?? 0;
  if (shot === 1) { g.mode = 'playing'; g.hover = 'clock'; return true; }   // poster cover: whole room, 3 locks
  g.mode = 'playing';
  ['brass', 'silver', 'note', 'crank'].forEach((i) => g.items.add(i));
  g.drawerOpen = true; g.locks.chain = true; g.steps = 9;
  if (shot === 2) { g.overlay = 'keypad'; g.entry = '47';                   // keypad mid-code
    g.message = 'Four digits. The painting knows them — towers, stars, moons, bells.'; return true; }
  g.items.add('iron'); g.safeOpen = true; g.locks.keypad = true; g.dial = 7; g.steps = 16;
  if (shot === 3) { g.overlay = 'painting';                                 // clue + full inventory, 2 locks open
    g.message = 'Two locks open, iron key in hand. One last turn…'; return true; }
  g.locks.main = true; g.mode = 'escaped'; g.steps = 21;                    // dawn ending
  g.message = 'Dawn air! You slip out as the first bell rings.';
  return true;
}
