// Sound effects and vibration, generated in the browser (Web Audio API): no audio files needed.
// Ambience: earthquake rumble + falling debris, fire crackle + roar + fire alarm, distant people screaming.
// Short cues: footstep, correct / not-best / wrong answer, locked door, XP coin, success fanfare.
// Vibration uses navigator.vibrate (Android Chrome; iPhones do not support it).

const PREF = 'er101.fx';
const prefs = (() => {
  try {
    return { sound: true, vibrate: true, ...JSON.parse(localStorage.getItem(PREF)) };
  } catch {
    return { sound: true, vibrate: true };
  }
})();
const save = () => {
  try {
    localStorage.setItem(PREF, JSON.stringify(prefs));
  } catch {
    /* ignore */
  }
};

let ctx = null;
let master = null;
let amb = null; // running ambience
const listeners = new Set();

export const fxPrefs = () => ({ ...prefs });
export function setFx(k, v) {
  prefs[k] = v;
  save();
  if (master) master.gain.value = prefs.sound ? 0.9 : 0;
  if (k === 'vibrate' && !v) stopShake();
  listeners.forEach((f) => f({ ...prefs }));
}
export const onFxChange = (f) => (listeners.add(f), () => listeners.delete(f));
export const canVibrate = () => typeof navigator !== 'undefined' && 'vibrate' in navigator;

// Must be called from a user gesture (tap/click) the first time.
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = prefs.sound ? 0.9 : 0;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

// ---------- building blocks ----------
function noiseBuffer(seconds = 2, brown = false) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  return buf;
}
function loopNoise(brown, dest) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(3, brown);
  src.loop = true;
  src.connect(dest);
  src.start();
  return src;
}
const gainNode = (v, dest) => {
  const g = ctx.createGain();
  g.gain.value = v;
  if (dest) g.connect(dest);
  return g;
};
const filter = (type, freq, q, dest) => {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  if (q) f.Q.value = q;
  if (dest) f.connect(dest);
  return f;
};
function tone(freq, start, dur, { type = 'square', vol = 0.15, to } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (to) o.frequency.exponentialRampToValueAtTime(to, start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(master);
  o.start(start);
  o.stop(start + dur + 0.05);
}
function burst(start, dur, { freq = 1200, q = 1, vol = 0.2, type = 'bandpass', dest = master } = {}) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuffer(Math.max(dur, 0.05));
  const f = filter(type, freq, q);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  s.connect(f).connect(g).connect(dest);
  s.start(start);
  s.stop(start + dur + 0.05);
}

// A distant human scream: gliding sawtooth through vowel formants, with vibrato.
function scream(dest, vol = 0.05) {
  const t = ctx.currentTime;
  const dur = 0.8 + Math.random() * 0.9;
  const base = 420 + Math.random() * 380;
  const o = ctx.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(base, t);
  o.frequency.linearRampToValueAtTime(base * (1.5 + Math.random() * 0.5), t + dur * 0.3);
  o.frequency.linearRampToValueAtTime(base * 0.9, t + dur);
  const vib = ctx.createOscillator();
  const vibG = gainNode(base * 0.03);
  vib.frequency.value = 5 + Math.random() * 3;
  vib.connect(vibG).connect(o.frequency);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.08);
  g.gain.setValueAtTime(vol, t + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const out = filter('lowpass', 3000, 0, dest); // distance
  for (const [f, a] of [[850, 1], [1250, 0.6], [2800, 0.25]]) {
    const bp = filter('bandpass', f, 9);
    o.connect(bp).connect(gainNode(a, g));
  }
  g.connect(out);
  o.start(t);
  vib.start(t);
  o.stop(t + dur + 0.1);
  vib.stop(t + dur + 0.1);
}

// ---------- ambience ----------
let bellOn = true;
// The fire bell rings only once someone raises the alarm (small fire) or from the start (bigger fires).
export const setAlarmBell = (on) => (bellOn = on);

export function startAmbience(disaster, severity, { bell = true } = {}) {
  bellOn = bell;
  if (!ctx) return;
  stopAmbience();
  const level = { minor: 0.5, severe: 0.8, extreme: 1 }[severity] || 0.6;
  const bus = gainNode(0, master);
  bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
  const nodes = [];
  const timers = [];
  const every = (min, max, fn) => {
    const go = () => {
      fn();
      timers.push(setTimeout(go, min + Math.random() * (max - min)));
    };
    timers.push(setTimeout(go, min * Math.random()));
  };

  let rumbleGain = null;
  if (disaster === 'earthquake') {
    rumbleGain = gainNode(0.25 * level, bus);
    const lp = filter('lowpass', 110, 0, rumbleGain);
    nodes.push(loopNoise(true, lp));
    // slow throb
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.7;
    const lfoG = gainNode(0.12 * level);
    lfo.connect(lfoG).connect(rumbleGain.gain);
    lfo.start();
    nodes.push(lfo);
    every(500, 1600, () => burst(ctx.currentTime, 0.12 + Math.random() * 0.2, { freq: 700 + Math.random() * 1800, q: 2, vol: 0.12 * level, dest: bus }));
  } else {
    const roar = gainNode(0.12 * level, bus);
    nodes.push(loopNoise(true, filter('lowpass', 450, 0, roar)));
    every(40, 160, () => burst(ctx.currentTime, 0.02 + Math.random() * 0.04, { freq: 1800 + Math.random() * 3000, q: 3, vol: (0.06 + Math.random() * 0.12) * level, dest: bus }));
    // fire alarm bell: two-tone ring, 1s on / 1s off
    every(2000, 2000, () => {
      if (!bellOn) return;
      const t = ctx.currentTime;
      for (let i = 0; i < 8; i++) tone(i % 2 ? 950 : 780, t + i * 0.12, 0.11, { type: 'square', vol: 0.035 });
    });
  }
  // distant people screaming / panicking
  every(2500 / level, 6500 / level, () => scream(bus, 0.035 + 0.03 * level));

  amb = { bus, nodes, timers, rumbleGain, level };
}

export function setShaking(on) {
  if (!amb?.rumbleGain || !ctx) return;
  amb.rumbleGain.gain.setTargetAtTime(on ? 0.55 * amb.level : 0.12 * amb.level, ctx.currentTime, 0.4);
  on ? startShake() : stopShake();
}

export function stopAmbience() {
  if (!amb) return;
  const a = amb;
  amb = null;
  a.timers.forEach(clearTimeout);
  a.bus.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
  setTimeout(() => {
    a.nodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    });
    a.bus.disconnect();
  }, 1200);
  stopShake();
}

// ---------- cues ----------
export function sfx(name) {
  if (!ctx || !prefs.sound) return;
  const t = ctx.currentTime;
  switch (name) {
    case 'step':
      burst(t, 0.09, { freq: 180, q: 1, vol: 0.35, type: 'lowpass' });
      burst(t + 0.22, 0.09, { freq: 160, q: 1, vol: 0.3, type: 'lowpass' });
      break;
    case 'best':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.07, 0.16, { type: 'square', vol: 0.09 }));
      break;
    case 'acceptable':
      [523, 659].forEach((f, i) => tone(f, t + i * 0.1, 0.18, { type: 'triangle', vol: 0.14 }));
      break;
    case 'wrong':
      tone(160, t, 0.35, { type: 'sawtooth', vol: 0.12, to: 90 });
      break;
    case 'locked':
      burst(t, 0.08, { freq: 300, q: 2, vol: 0.4 });
      burst(t + 0.1, 0.06, { freq: 1500, q: 8, vol: 0.2 });
      burst(t + 0.16, 0.06, { freq: 1400, q: 8, vol: 0.15 });
      break;
    case 'coin':
      tone(988, t, 0.08, { vol: 0.07 });
      tone(1319, t + 0.08, 0.25, { vol: 0.07 });
      break;
    case 'open':
      tone(392, t, 0.08, { type: 'triangle', vol: 0.1 });
      break;
    case 'glass':
      burst(t, 0.25, { freq: 4200, q: 1.5, vol: 0.35, type: 'highpass' });
      [2600, 3400, 3000].forEach((f, i) => tone(f, t + 0.03 * i, 0.12, { type: 'triangle', vol: 0.05 }));
      break;
    case 'alarm':
      for (let i = 0; i < 10; i++) tone(i % 2 ? 950 : 780, t + i * 0.12, 0.11, { type: 'square', vol: 0.06 });
      break;
    case 'clank':
      burst(t, 0.12, { freq: 900, q: 6, vol: 0.4 });
      tone(220, t, 0.15, { type: 'square', vol: 0.06 });
      break;
    case 'spray':
      burst(t, 0.35, { freq: 2500, q: 0.6, vol: 0.25 });
      break;
    case 'win':
      [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.11, 0.14, { vol: 0.08 }));
      break;
    default:
  }
}

// ---------- vibration ----------
let shakeTimer = null;
export function vibrate(pattern) {
  if (!prefs.vibrate || !canVibrate()) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* ignore */
  }
}
function startShake() {
  if (!prefs.vibrate || !canVibrate() || shakeTimer) return;
  const pulse = () => vibrate([220, 60, 160, 80, 300, 50, 120]);
  pulse();
  shakeTimer = setInterval(pulse, 1100);
}
function stopShake() {
  if (shakeTimer) clearInterval(shakeTimer);
  shakeTimer = null;
  if (canVibrate()) {
    try {
      navigator.vibrate(0);
    } catch {
      /* ignore */
    }
  }
}
export const HAPTIC = { best: [30], acceptable: [40, 40, 40], wrong: [90, 50, 90], blocked: [160], locked: [60, 30, 60], win: [50, 60, 50, 60, 200] };
