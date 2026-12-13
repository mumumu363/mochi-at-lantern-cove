// Tiny WebAudio blips: a plip for the cast, a rising chirp for the
// bite, a happy arpeggio for a catch, a low thud for a lost fish.
// No audio files, nothing over the network; silent until first input.

let ctx = null;

function ensure() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
  const ac = ensure();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export const sfx = {
  cast() { tone(520, 0.22, 'sine', 0.08, 0, 190); },
  plip() { tone(340, 0.14, 'sine', 0.1, 0, 140); },
  nibble() { tone(760, 0.07, 'triangle', 0.07); tone(760, 0.07, 'triangle', 0.07, 0.12); },
  bite() { tone(880, 0.12, 'square', 0.07); tone(1320, 0.18, 'square', 0.07, 0.1); },
  hook() { tone(440, 0.16, 'triangle', 0.12, 0, 880); },
  caught() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.1)); },
  lost() { tone(220, 0.35, 'sawtooth', 0.06, 0, 110); },
  buy() { tone(988, 0.12, 'triangle', 0.1); tone(1319, 0.2, 'triangle', 0.1, 0.09); },
  click() { tone(660, 0.06, 'triangle', 0.06); },
};
