// Static configuration: stage size, the dawn deadline, the keypad code, every clickable
// hotspot in the one room, and the inventory catalogue. No game state lives here.
export const W = 1280, H = 720;
export const DAWN_SECONDS = 600;              // ten minutes until the vault keeper returns
export const KEYPAD_CODE = '4729';            // 4 towers, 7 stars, 2 moons, 9 bells (the painting)
export const SAFE_DIAL_TARGET = 7;            // the seven stars again, on the safe dial

// Hotspots are tested in array order, so the small locks on the door come before the door itself.
export const HOTSPOTS = [
  { id: 'keypad',   x: 698, y: 222, w: 90,  h: 132, label: 'Keypad lock' },
  { id: 'chain',    x: 606, y: 340, w: 86,  h: 104, label: 'Chain padlock' },
  { id: 'mainlock', x: 676, y: 476, w: 96,  h: 96,  label: 'Vault lock' },
  { id: 'clock',    x: 58,  y: 122, w: 146, h: 452, label: 'Grandfather clock' },
  { id: 'shelf',    x: 216, y: 146, w: 182, h: 338, label: 'Bookshelf' },
  { id: 'painting', x: 398, y: 92,  w: 140, h: 222, label: 'Painting: Dawn Count' },
  { id: 'door',     x: 544, y: 100, w: 246, h: 524, label: 'Vault door' },
  { id: 'window',   x: 808, y: 110, w: 196, h: 252, label: 'Window' },
  { id: 'safe',     x: 1020, y: 142, w: 202, h: 210, label: 'Wall safe with dial' },
  { id: 'drawer',   x: 838, y: 448, w: 344, h: 104, label: 'Desk drawer' },
  { id: 'cat',      x: 372, y: 368, w: 204, h: 256,  label: 'Guardian cat' },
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
export const KEYPAD = { x: 440, y: 118, w: 400, h: 470, bx: 481, by: 308, bw: 98, bh: 52, gap: 12 };
export const SAFE_UI = { cx: 640, cy: 374, r: 128, openX: 540, openY: 528, openW: 200, openH: 54 };
export const BEGIN_BTN = { x: 465, y: 534, w: 350, h: 66 };
export const HINT_BTN = { x: 1036, y: 640, w: 104, h: 52 };
export const RESTART_BTN = { x: 1152, y: 640, w: 104, h: 52 };
