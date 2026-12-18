// Synthesized sound effects with WebAudio: no audio files, everything is
// oscillators and filtered noise shaped per event.

let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  const ac = audio();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, filterFreq, gain = 0.14, delay = 0, type = 'bandpass') {
  const ac = audio();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const length = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  draw() { noise(0.09, 2400, 0.05); },
  play() { noise(0.16, 1200, 0.1); tone(340, 0.12, 'triangle', 0.06, 520); },
  hit(big = false) {
    noise(0.18, 300, big ? 0.3 : 0.18, 0, 'lowpass');
    tone(big ? 90 : 120, 0.22, 'sine', big ? 0.34 : 0.22, 45);
  },
  block() { tone(620, 0.14, 'square', 0.05, 480); noise(0.08, 3200, 0.06); },
  ember() { noise(0.3, 900, 0.1); tone(210, 0.28, 'sawtooth', 0.04, 130); },
  heal() { tone(660, 0.22, 'sine', 0.1); tone(880, 0.3, 'sine', 0.09, null, 0.1); },
  buff() { tone(440, 0.16, 'triangle', 0.1, 660); },
  turn() { tone(392, 0.14, 'triangle', 0.08); tone(523, 0.18, 'triangle', 0.08, null, 0.09); },
  denied() { tone(160, 0.16, 'square', 0.07, 120); },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.14, null, i * 0.13));
    noise(0.5, 5000, 0.04, 0.2, 'highpass');
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, null, i * 0.18));
  },
  reward() { tone(784, 0.2, 'sine', 0.1); tone(1046, 0.34, 'sine', 0.1, null, 0.11); },
};
