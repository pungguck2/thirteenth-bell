// 소리: 배경음악과 효과음을 모두 WebAudio로 합성한다.
'use strict';
const Snd = (() => {
  let ac, master, mus, on = true, track = null, step = 0, next = 0, timer;
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const fq = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12 - 69) / 12); };
  // 한 칸 = 8분음표, '-' 이어짐, '.' 쉼표
  const S = {
    title: { bpm: 76, vol: .8, lead: 'A4 - C5 - E5 - - D5 C5 - B4 - G4 - - - A4 - C5 - F5 - - E5 D5 - C5 - B4 - - -', bass: 'A2 - E3 - A3 - E3 - G2 - D3 - G3 - D3 - F2 - C3 - F3 - C3 - E2 - B2 - E3 - B2 -' },
    village: { bpm: 132, vol: .8, lead: 'D5 G5 B5 A5 - G5 E5 G5 A5 G5 - . D5 G5 B5 C6 B5 A5 G5 - - . . . E5 G5 C6 B5 - A5 G5 A5 B5 D5 - . C5 E5 A5 G5 F#5 E5 G5 - - . . .', bass: 'G2 D3 G3 G2 D3 G3 C3 G3 C4 G2 D3 G3 G2 D3 G3 D3 A3 D4 G2 D3 G3 G2 D3 G3 C3 G3 C4 C3 G3 C4 G2 D3 G3 G2 D3 G3 A2 E3 A3 D3 A3 D4 G2 D3 G3 G2 D3 G3' },
    lost: { bpm: 66, vol: .7, lead: 'E5 - - . D5 - - . C5 - - B4 A4 - - . F5 - - . E5 - - . D5 - C5 - B4 - - .', bass: 'A2 - E3 - G2 - D3 - F2 - C3 - A2 - E3 - D2 - A2 - A2 - E3 - E2 - B2 - E2 - B2 -' },
    forest: { bpm: 104, vol: .75, lead: 'D5 - . A4 F5 - E5 D5 C5 - . G4 E5 - D5 C5 Bb4 - . F4 D5 - C5 Bb4 A4 - C#5 - E5 - - .', bass: 'D2 A2 D3 F3 A3 F3 D3 A2 C2 G2 C3 E3 G3 E3 C3 G2 Bb2 F2 Bb2 D3 F3 D3 Bb2 F2 A2 E2 A2 C#3 E3 C#3 A2 E2' },
    battle: { bpm: 160, vol: .8, drum: 1, lead: 'E5 E5 . G5 . E5 A5 - G5 . E5 . D5 . B4 . C5 C5 . E5 . C5 F#5 - G5 . F#5 . D5 . B4 .', bass: 'E2 E3 E2 E3 E2 E3 E2 E3 G2 G3 G2 G3 D2 D3 D2 D3 C2 C3 C2 C3 C2 C3 C2 C3 D2 D3 D2 D3 B1 B2 B1 B2' },
    boss: { bpm: 172, vol: .85, drum: 1, lead: 'C5 - Eb5 - D5 C5 B4 . C5 - G5 - F#5 - Eb5 . Ab5 - G5 F5 Eb5 - D5 . C5 D5 Eb5 F#5 G5 - - .', bass: 'C2 C2 C3 C2 C2 C3 B1 B1 C2 C2 C3 C2 C2 C3 F#2 F#2 Ab2 Ab2 Ab3 Ab2 F2 F2 F3 F2 G2 G2 G3 G2 G2 G3 B1 B1' },
    tower: { bpm: 84, vol: .7, lead: 'C5 - - - Eb5 - D5 - . . G4 - B4 - - . Ab4 - - - C5 - B4 - . . D5 - G4 - - .', bass: 'C2 . G2 . C3 . G2 . B1 . G2 . B2 . G2 . Ab1 . Eb2 . Ab2 . Eb2 . G1 . D2 . G2 . D2 .' },
  };
  for (const k in S) for (const p of ['lead', 'bass']) S[k][p] = S[k][p].split(/\s+/);
  function tone(f, t, d, type, v, out = master, slide) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .03); }
  let nb; function hiss(t, d, v, f = 3000, out = master, type = 'bandpass') { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = nb; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .4, d + .05); }
  function pump() {
    if (!ac || !track || document.hidden) return; const s = S[track], sp = 30 / s.bpm; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      const play = (a, type, v) => { const i = step % a.length, n = a[i]; if (n === '-' || n === '.') return; let l = 1; while (a[(i + l) % a.length] === '-' && l < 8) l++; tone(fq(n), next, sp * l * 1.05 + .05, type, v * s.vol, mus); };
      play(s.lead, 'square', .07); play(s.bass, 'triangle', .17);
      if (s.drum) { if (step % 4 === 0) tone(130, next, .12, 'sine', .3, mus, 42); if (step % 4 === 2) hiss(next, .09, .12, 1900, mus); hiss(next, .025, .04, 7000, mus); }
      step++; next += sp;
    }
  }
  const fx = {
    tick: t => tone(880, t, .04, 'square', .05), ok: t => { tone(660, t, .06, 'square', .08); tone(990, t + .05, .08, 'square', .08); }, no: t => tone(150, t, .14, 'square', .1),
    hit: t => { hiss(t, .13, .5, 1200); tone(210, t, .12, 'square', .16, master, 60); }, swing: t => hiss(t, .12, .22, 3600), clang: t => { tone(1400, t, .2, 'square', .1); tone(2130, t, .25, 'triangle', .15); },
    fire: t => { hiss(t, .5, .5, 700); tone(300, t, .4, 'sawtooth', .1, master, 70); }, ice: t => [1900, 2500, 3200].forEach((f, i) => tone(f, t + i * .06, .25, 'triangle', .13)),
    heal: t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .07, .25, 'triangle', .16)), chest: t => [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * .09, .18, 'square', .09)),
    win: t => [523, 523, 523, 698, 659, 784, 1047].forEach((f, i) => tone(f, t + [0, .11, .22, .33, .55, .66, .8][i], i === 6 ? .8 : .16, 'square', .11)), level: t => [659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * .08, .22, 'square', .09)),
    dual: t => [330, 440, 660, 880, 1320].forEach((f, i) => tone(f, t + i * .05, .3, 'sawtooth', .07)), die: t => { tone(260, t, .5, 'square', .13, master, 45); hiss(t, .35, .25, 800); }, door: t => { tone(120, t, .2, 'square', .14, master, 80); hiss(t, .25, .25, 500); },
  };
  return {
    init() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = on ? .7 : 0; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .8; mus.connect(master); timer = setInterval(pump, 60); } if (ac.state === 'suspended') ac.resume(); } catch (e) { } },
    play(n) { if (ac && ac.state === 'running') fx[n](ac.currentTime + .01); },
    bell(f = 130, v = .4, d = 3.5) { if (!ac || ac.state !== 'running') return; const t = ac.currentTime + .01;[[.5, .5], [1, 1], [1.2, .5], [1.5, .35], [2, .5], [2.67, .25], [4.1, .15]].forEach(([m, a]) => tone(f * m, t, d / Math.sqrt(m + .5), 'sine', v * a * .5)); hiss(t, .05, v * .4, 2400); },
    music(n) { if (track !== n) { track = n; step = 0; next = 0; } },
    toggle() { on = !on; if (master) master.gain.value = on ? .7 : 0; return on; },
  };
})();
