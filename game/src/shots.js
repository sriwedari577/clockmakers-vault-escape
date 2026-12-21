// Deterministic screenshot staging behind ?shot=1..4&seed=1: each scene is a real game
// state reached through the same flags the puzzle chain sets, with the clock frozen.
// Shot 1 is the poster cover (whole room, 3 locks, clue, inventory, dawn timer),
// shot 2 the keypad mid-code with its clue icons, shot 3 the safe dial turned to
// the painting's stars with the crank fitted, shot 4 the dawn escape.
export function stageShot(g, shot) {
  if (!shot) return false;
  g.elapsed = [0, 184, 326, 421][shot - 1] ?? 0;
  if (shot === 1) { g.mode = 'playing'; return true; }               // poster cover
  g.mode = 'playing';
  ['brass', 'silver', 'note', 'crank'].forEach((i) => g.items.add(i));
  g.drawerOpen = true; g.locks.chain = true; g.steps = 9;
  if (shot === 2) { g.overlay = 'keypad'; g.entry = '47';             // keypad mid-code
    g.message = 'Four digits. The painting knows them — towers, stars, moons, bells.'; return true; }
  g.locks.keypad = true; g.dial = 7; g.steps = 16;
  if (shot === 3) { g.overlay = 'safe';                              // dial on the stars, crank fitted
    g.message = 'Crank fitted, dial on the stars. Open the safe for the iron key.'; return true; }
  g.items.add('iron'); g.safeOpen = true; g.locks.main = true; g.mode = 'escaped'; g.steps = 21;
  g.message = 'Dawn air! You slip out as the first bell rings.';     // dawn ending
  return true;
}
