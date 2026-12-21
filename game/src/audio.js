// Synthesized WebAudio sounds — no audio files, no network.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.15, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur = 0.12, vol = 0.1, when = 0, freq = 1800) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + when;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  get muted() { return muted; },
  toggle() { muted = !muted; return muted; },
  click() { tone(660, 0.06, 'triangle', 0.08); },
  key() { tone(880 + Math.random() * 120, 0.07, 'square', 0.045); noise(0.03, 0.03, 0, 3200); },
  denied() { tone(196, 0.22, 'sawtooth', 0.07); tone(185, 0.3, 'sawtooth', 0.07, 0.1); },
  unlock() { noise(0.08, 0.14, 0, 900); tone(392, 0.14, 'triangle', 0.14, 0.05); tone(587, 0.22, 'triangle', 0.14, 0.16); tone(784, 0.34, 'sine', 0.12, 0.28); },
  pickup() { tone(523, 0.1, 'triangle', 0.12); tone(784, 0.16, 'triangle', 0.12, 0.08); tone(1046, 0.24, 'sine', 0.1, 0.16); },
  tick() { noise(0.03, 0.08, 0, 2400); },
  gear() { for (let i = 0; i < 6; i++) noise(0.05, 0.1, i * 0.09, 700 + i * 160); tone(262, 0.4, 'triangle', 0.1, 0.55); },
  page() { noise(0.18, 0.06, 0, 1200); },
  bell(n = 3) { for (let i = 0; i < n; i++) { tone(659, 1.1, 'sine', 0.14, i * 0.55); tone(1318, 0.7, 'sine', 0.05, i * 0.55); tone(1975, 0.4, 'sine', 0.025, i * 0.55); } },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.55, 'triangle', 0.13, i * 0.13)); this.bell(2); },
};
