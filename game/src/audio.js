// WebAudio synthesis only: clicks, key jingles, lock clunks, keypad beeps and the dawn
// fanfare. No audio files, no network. M toggles mute; the context starts on first input.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slide = 0) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* audio is decoration; never break the game for it */ }
}
export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.08),
  pickup: () => { tone(880, 0.1, 'triangle', 0.12); tone(1318, 0.16, 'triangle', 0.12, 0.08); },
  unlock: () => { tone(220, 0.14, 'square', 0.07, 0, -90); tone(523, 0.12, 'triangle', 0.13, 0.1); tone(784, 0.2, 'triangle', 0.13, 0.2); },
  locked: () => { tone(160, 0.16, 'square', 0.08); tone(140, 0.2, 'square', 0.08, 0.13); },
  beep: (d) => tone(520 + Number(d) * 45, 0.09, 'sine', 0.1),
  dial: () => tone(340, 0.05, 'square', 0.05),
  error: () => tone(196, 0.3, 'sawtooth', 0.07, 0, -60),
  cat: () => tone(740, 0.22, 'sine', 0.09, 0, 260),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.34, 'triangle', 0.14, i * 0.13)),
};
