// Static configuration: stage size, the dawn deadline, the keypad code, every clickable
// hotspot in the one room, and the inventory catalogue. No game state lives here.
export const W = 1280, H = 720;
export const DAWN_SECONDS = 600;              // ten minutes until the vault keeper returns
export const KEYPAD_CODE = '4729';            // 4 towers, 7 stars, 2 moons, 9 bells (the painting)
export const SAFE_DIAL_TARGET = 7;            // the seven stars again, on the safe dial

// Hotspots are tested in array order, so the small locks on the door come before the door itself.
export const HOTSPOTS = [
  { id: 'keypad',   x: 706, y: 232, w: 74,  h: 116, label: 'Keypad lock' },
  { id: 'chain',    x: 618, y: 348, w: 76,  h: 84,  label: 'Chain padlock' },
  { id: 'mainlock', x: 684, y: 484, w: 80,  h: 80,  label: 'Vault lock' },
  { id: 'clock',    x: 58,  y: 122, w: 146, h: 452, label: 'Grandfather clock' },
  { id: 'shelf',    x: 216, y: 146, w: 182, h: 338, label: 'Bookshelf' },
  { id: 'painting', x: 402, y: 100, w: 132, h: 204, label: 'Painting: Dawn Count' },
  { id: 'door',     x: 544, y: 100, w: 246, h: 524, label: 'Vault door' },
  { id: 'window',   x: 808, y: 110, w: 196, h: 252, label: 'Window' },
  { id: 'safe',     x: 1020, y: 142, w: 202, h: 210, label: 'Wall safe with dial' },
  { id: 'drawer',   x: 838, y: 448, w: 344, h: 104, label: 'Desk drawer' },
  { id: 'cat',      x: 382, y: 408, w: 196, h: 216,  label: 'Guardian cat' },
];
export const ITEMS = [
  { id: 'brass',  name: 'BRASS KEY',  color: '#e8b64c' },
  { id: 'silver', name: 'SILVER KEY', color: '#d7e3ee' },
  { id: 'note',   name: 'CLUE NOTE',  color: '#f3e2b3' },
  { id: 'crank',  name: 'CRANK',      color: '#e07a4a' },
  { id: 'iron',   name: 'IRON KEY',   color: '#9fb4c7' },
];
export const LOCK_NAMES = { chain: '1 CHAIN', keypad: '2 KEYPAD', main: '3 VAULT' };
// Keypad overlay geometry, shared by the renderer and the input handler.
export const KEYPAD = { x: 470, y: 150, w: 340, h: 430, bx: 505, by: 302, bw: 82, bh: 50, gap: 10 };
export const SAFE_UI = { cx: 640, cy: 360, r: 118, openX: 545, openY: 510, openW: 190, openH: 52 };
export const BEGIN_BTN = { x: 490, y: 540, w: 300, h: 58 };
export const HINT_BTN = { x: 1036, y: 640, w: 104, h: 52 };
export const RESTART_BTN = { x: 1152, y: 640, w: 104, h: 52 };
