// Synthesised WebAudio feedback: no audio files, everything is oscillators.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind(streak) {
  const base = 523 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.26, 'sine', 0.16);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.12);
}

export function playMiss() {
  tone(160, 0, 0.24, 'sawtooth', 0.07);
  tone(118, 0.05, 0.28, 'sawtooth', 0.06);
}

export function playHint() {
  tone(880, 0, 0.18, 'triangle', 0.12);
  tone(1174, 0.1, 0.22, 'triangle', 0.1);
}

export function playTick() { tone(1046, 0, 0.07, 'square', 0.045); }

export function playComplete() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.16));
}

export function playGameOver() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, 'sine', 0.14));
}
