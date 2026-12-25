// Kurze gezupfte Töne. Kein Rauschen, das klingt auf dem Handy schlecht.
let ac, aus = false;
export const stumm = v => { if (v !== undefined) aus = v; return aus; };
function zupf(f, t = 0, v = .12, l = .7) { if (aus) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, z); g.gain.linearRampToValueAtTime(v, z + .008); g.gain.exponentialRampToValueAtTime(.0004, z + l); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + l + .05); } catch {} }
const TON = [146.8, 174.6, 220, 261.6, 329.6];
export const klang = {
  schicht: e => { zupf(TON[e]); zupf(TON[e] * 2, .06, .06); }, bau: () => { zupf(220, 0, .08, .3); zupf(293.7, .09, .08, .4); },
  gut: () => [261.6, 329.6, 392].forEach((f, i) => zupf(f, i * .09, .1)), schlecht: () => { zupf(155.6, 0, .14, 1); zupf(146.8, .16, .14, 1.2); },
  flut: () => [220, 185, 146.8, 110].forEach((f, i) => zupf(f, i * .14, .15, 1.4)), nein: () => zupf(110, 0, .08, .2),
};
