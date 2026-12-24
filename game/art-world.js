// 나무, 건물, 소품, 바닥 질감. art-chars.js 다음에 불러온다.
'use strict';
function tree2(seed, base, tall) {
  const W = 68, H = 80, p = pad(W, H), R = i => hash(i, seed, 91), c = 34, B = ramp('#8a5c48');
  poly(p, [[27, 78], [30, 70], [30, 48], [38, 48], [39, 70], [43, 78], [37, 76], [34, 79], [31, 76]], B[1], true); poly(p, [[29, 77], [31, 69], [31, 48], [34, 48], [34, 72]], B[2], true); for (let i = 0; i < 6; i++) p.r(32 + R(i) * 5 | 0, 50 + i * 4, 1, 3, B[0]); p.r(31, 54, 1, 14, B[3]);
  poly(p, [[33, 56], [20, 44], [22, 42], [35, 52]], B[1]); poly(p, [[36, 55], [48, 42], [50, 44], [38, 58]], B[0]);
  const q = tree2.pal[base], bl = []; for (let i = 0; i < 46; i++) { const a = R(i) * 6.28, d = Math.sqrt(R(i + 50)); const x = c + Math.cos(a) * d * 23, y = 29 + Math.sin(a) * d * (tall ? 23 : 19); bl.push([x, y, 6 + R(i + 100) * 3]); }
  bl.sort((a, b) => a[1] - b[1]); const inside = (x, y) => { const X = (x - c) / 30, Y = (y - 29) / 27; return X * X + Y * Y; };
  p.e(c, 31, 24, 20, q[0]);
  const leaf = (x, y, r, t) => { for (let i = 0; i < r * 5; i++) { const a = hash(i, x * 7 | 0, seed) * 6.28, d = Math.sqrt(hash(i, y * 7 | 0, seed + 1)) * r; p.r(x + Math.cos(a) * d | 0, y + Math.sin(a) * d * .8 | 0, 2 + (i % 2), 2, t); } };
  for (const [x, y, r] of bl) { const L = -(x - c) / 40 - (y - 29) / 30; const k = L > .42 ? 2 : L > -.12 ? 1 : 0; leaf(x, y + 2, r, q[k]); leaf(x - 1, y - 1, r * .8, q[k + 1]); leaf(x - 2, y - 3, r * .5, q[Math.min(4, k + 2)]); }
  for (let i = 0; i < 16; i++) { const x = 14 + R(i + 200) * 30 | 0, y = 8 + R(i + 230) * 22 | 0; if (inside(x, y) < .75) p.r(x, y, 2, 1, q[4]); }
  const o = softLine(p, .55); o.tree = 1; return o;
}
tree2.pal = {
  pine: ['#12283c', '#1c4450', '#2b6660', '#4a8e74', '#86bc8c'], moss: ['#162c3a', '#23504c', '#3c7656', '#66a064', '#a6cc7c'],
  red: ['#421a34', '#7c2a3a', '#b8443a', '#e27444', '#ffb866'], gold: ['#4a2836', '#8c4c30', '#c88434', '#eab44a', '#ffe08a'], green: ['#1c3438', '#305a42', '#54844a', '#8aac54', '#ccd478'],
};
TREES.forest = [tree2(1, 'pine', 1), tree2(2, 'moss'), tree2(3, 'pine'), tree2(4, 'moss', 1)]; TREES.fall = [tree2(5, 'red'), tree2(6, 'gold', 1), tree2(7, 'green'), tree2(8, 'gold')];

function house2(w, roofC, seed) {
  const H = 100, p = pad(w, H), R = ramp(roofC), wt = 52, W4 = ramp('#ecd6a8'), B4 = ramp('#80503c'), st = ramp('#968aa0'), hh = (x, y) => hash(x, y, seed + 60);
  // 벽
  for (let y = wt; y < H - 1; y++) for (let x = 6; x < w - 6; x++) p.r(x, y, 1, 1, y < wt + 9 ? W4[1] : x > w - 16 ? mix(W4[2], W4[1], .5) : hh(x >> 1, y >> 1) > .93 ? W4[1] : hh(x, y) > .97 ? W4[3] : W4[2]);
  for (let y = H - 13; y < H - 1; y += 4) for (let x = 6 - ((y >> 2) % 2) * 4; x < w - 6; x += 8) { const a = Math.max(6, x), b = Math.min(w - 6, x + 8); if (b > a) { p.r(a, y, b - a, 4, st[hh(x, y) > .5 ? 2 : 1]).r(a, y, b - a, 1, st[3]).r(a, y + 3, b - a, 1, st[0]).r(b - 1, y, 1, 4, st[0]); } }
  const beam = (x, y, a, b) => { p.r(x, y, a, b, B4[2]); a > b ? p.r(x, y, a, 1, B4[3]).r(x, y + b - 1, a, 1, B4[0]) : p.r(x, y, 1, b, B4[3]).r(x + a - 1, y, 1, b, B4[0]); };
  beam(6, wt + 8, w - 12, 4); for (const x of [6, w - 10]) beam(x, wt, 4, H - wt - 1); const m = w >> 1; for (const s of [-1, 1]) for (let j = 0; j < 10; j++) p.r(m + s * (13 + j), wt + 21 - j, 3, 2, B4[1]);
  // 문
  for (let y = 0; y < 34; y++) { const h = y < 5 ? [5, 8, 9, 10, 10][y] : 10; p.r(m - h, H - 35 + y, h * 2, 1, st[y < 5 ? 3 : 2]); } for (let y = 0; y < 32; y++) { const h = y < 4 ? [4, 6, 7, 8][y] : 8; p.r(m - h, H - 33 + y, h * 2, 1, B4[1]); } for (let i = 0; i < 4; i++) p.r(m - 7 + i * 4, H - 30, 3, 28, i % 2 ? '#a4603e' : '#b87048').r(m - 7 + i * 4, H - 30, 1, 28, '#d08a58'); p.r(m - 8, H - 26, 7, 2, '#4a3a50').r(m - 8, H - 11, 7, 2, '#4a3a50').r(m + 4, H - 17, 3, 3, '#f0c860').r(m + 4, H - 17, 1, 1, '#fff'); p.r(m - 11, H - 2, 22, 2, st[3]);
  // 창문
  for (const x of [13, w - 27]) { const y = wt + 16; p.r(x - 1, y - 1, 16, 17, B4[0]).r(x, y, 14, 15, '#ffc860').r(x, y, 14, 7, '#ffdf8c').r(x + 2, y + 1, 4, 5, '#fff6cc').r(x + 9, y + 9, 4, 5, '#f0a448').r(x + 6, y, 2, 15, B4[1]).r(x, y + 7, 14, 1, B4[1]).r(x - 2, y - 2, 18, 2, B4[3]).r(x, y, 2, 15, '#e88a4a').r(x + 12, y, 2, 15, '#d0703c'); p.r(x - 2, y + 15, 18, 4, B4[1]).r(x - 2, y + 15, 18, 1, B4[3]); for (let i = 0; i < 8; i++) p.e(x + i * 2, y + 14 - i % 2, 1, 1, ['#ea5a5a', '#5c9450', '#ffc850', '#7ab060'][i % 4]); }
  // 지붕: 둥근 기와
  const left = y => Math.round((1 - (y - 6) / wt) * 13 + (y > wt ? -1 : 0)); for (let y = 6; y < wt + 6; y++) { const a = Math.max(0, left(y)); p.r(a, y, w - a * 2, 1, R[1]); }
  p.g.globalCompositeOperation = 'source-atop'; for (let r = 0, y = 7; y < wt + 6; y += 6, r++) for (let x = -8 + (r % 2) * 4; x < w; x += 8) { const v = hh(x, r), l = x < w * .4 ? 1 : 0, c = v > .86 ? R[1] : v < .14 ? mix(R[2], R[3], .5) : R[2]; if (y + 6 > wt + 5 && 0) continue; for (let j = 0; j < 6; j++) { const q = j < 4 ? 0 : j - 3; p.g.fillStyle = c; p.g.fillRect(x + q, y + j, 7 - q * 2, 1); } p.g.fillStyle = l || v > .4 ? R[3] : mix(R[2], R[3], .4); p.g.fillRect(x + 1, y, 4, 1); p.g.fillRect(x, y + 1, 1, 2); p.g.fillStyle = R[0]; p.g.fillRect(x + 7, y, 1, 4); p.g.fillRect(x + 2, y + 5, 3, 1); }
  p.g.fillStyle = 'rgba(30,12,48,.24)'; p.g.beginPath(); p.g.fillRect(w * .72, 6, w, wt); p.g.globalCompositeOperation = 'source-over';
  p.r(11, 3, w - 22, 4, R[3]).r(11, 6, w - 22, 1, R[0]); for (let x = 14; x < w - 12; x += 8) p.r(x, 3, 1, 3, R[1]); p.r(1, wt + 5, w - 2, 2, B4[2]).r(1, wt + 7, w - 2, 1, B4[0]);
  // 다락창
  { const x = m - 9, y = 20; for (let j = 0; j < 9; j++) p.r(m - 1 - j, y + j, 3 + j * 2, 1, j < 2 ? R[3] : R[2]); p.r(x + 1, y + 9, 17, 13, W4[1]).r(x + 4, y + 10, 11, 11, B4[0]).r(x + 5, y + 11, 9, 9, '#ffd070').r(x + 5, y + 11, 4, 4, '#fff0b8').r(x + 9, y + 11, 1, 9, B4[1]).r(x - 1, y + 8, 21, 2, R[0]).r(x, y + 22, 19, 1, R[0]); }
  // 굴뚝과 담쟁이
  const cxx = w - 29; for (let y = 0; y < 20; y += 4) for (let i = 0; i < 2; i++) p.r(cxx + i * 6, y, 6, 4, st[hh(i, y) > .5 ? 2 : 1]).r(cxx + i * 6, y, 6, 1, st[3]).r(cxx + i * 6 + 5, y, 1, 4, st[0]); p.r(cxx - 1, 0, 14, 3, st[3]).r(cxx + 1, 0, 10, 1, '#2a1838');
  if (seed % 2) for (let i = 0; i < 70; i++) { const y = H - 2 - hh(i, 1) * 40 | 0, x = 6 + hh(i, 2) * (3 + (y - (H - 42)) * .2) | 0; p.r(x, y, 2, 2, ['#2c5a48', '#4a8054', '#7cab5c'][i % 3]); }
  const o = softLine(p, .7); o.house = 1; return o;
}
OBJ.houseA = house2(88, '#b84c3e', 1); OBJ.houseB = house2(80, '#46868c', 2); OBJ.houseC = house2(94, '#94609a', 3); OBJ.houseD = house2(80, '#c4843e', 5);

// 바닥
const tuft = (g, x, y, a, b, c) => { g.fillStyle = a; g.fillRect(x, y + 3, 6, 1); g.fillStyle = b; g.fillRect(x, y + 1, 1, 2); g.fillRect(x + 2, y, 1, 3); g.fillRect(x + 5, y + 1, 1, 2); g.fillStyle = c; g.fillRect(x + 1, y + 1, 1, 2); g.fillRect(x + 3, y, 1, 3); };
GROUND.g = (x, y, p) => { const n = noise(x / 34, y / 26, 1) * .75 + noise(x / 11, y / 9, 2) * .25, d = ((x & 1) ^ (y & 1)) * .035, v = n + d; return v > .66 ? mix(p.grass[1], p.grass[2], .7) : v > .5 ? mix(p.grass[1], p.grass[2], .28) : v > .33 ? p.grass[1] : mix(p.grass[0], p.grass[1], .45); };
GROUND.p = (x, y, p) => { const n = noise(x / 20, y / 13, 4) + ((x + y) & 1) * .04; return n > .62 ? mix(p.path[2], p.path[3], .25) : n > .36 ? p.path[2] : mix(p.path[1], p.path[2], .5); };
GROUND.c = (x, y) => { // 둥근 자갈돌
  const r = Math.floor(y / 8), off = (r % 2) * 6 + Math.floor(hash(r, 0, 7) * 5), X = x + off, k = Math.floor(X / 12), mx = X - k * 12, my = y - r * 8, b = hash(k, r, 8), C = b > .75 ? '#a497ac' : b > .4 ? '#92869e' : b > .15 ? '#847892' : '#9a8898';
  if (mx > 10 || my > 6) return '#4a3f5e'; const cr = (mx < 1 || mx > 9) + (my < 1 || my > 5); if (cr === 2) return '#4a3f5e'; if (my === 0 || mx === 0) return mix(C, '#fff0d8', .28); if (my === 6 || mx === 10) return mix(C, '#2c1a48', .38); return hash(x, y, 18) > .94 ? mix(C, '#2c1a48', .2) : C;
};
GROUND.s = (x, y) => { const Y = y >> 4, off = 0, X = x >> 4, mx = x & 15, my = y & 15, b = hash(X, Y, 9), C = mix(b > .6 ? '#6a6086' : b > .25 ? '#61577c' : '#5a5074', '#7a6a90', noise(x / 40, y / 40, 19) * .5); if (!my || !mx) return '#352b4a'; if (my === 1 || mx === 1) return mix(C, '#d0c0e0', .3); if (my === 15 || mx === 15) return mix(C, '#1c1034', .35); if (b > .82) { const q = 8 + Math.round(Math.sin(my * .9 + X) * 2 + (my - 8) * .35); if (mx === q) return '#342a48'; if (mx === q + 1) return mix(C, '#d0c0e0', .22); } return hash(x, y, 10) > .95 ? mix(C, '#1c1034', .18) : C; };
GROUND.k = (x, y) => { const r = Math.floor(y / 9), my = y - r * 9, off = Math.floor(hash(r, 1, 12) * 48), k = Math.floor((x + off) / 48), mx = x + off - k * 48, h = hash(r, k, 13), C = h > .66 ? '#bc8458' : h > .33 ? '#b07a50' : '#a46e48'; if (my === 8 || !mx) return '#5c362e'; if (my === 0) return mix(C, '#ffe8b8', .3); if ((mx === 2 || mx === 46) && my === 4) return '#5c362e'; return noise(x / 14, y * .9 + h * 40, 14) > .66 ? mix(C, '#5c362e', .24) : C; };
function decorate(M, g, pal, at) {
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) {
    const t = at(x, y); for (let i = 0; i < 3; i++) { const h = hash(x * 3 + i, y, 30), X = x * T + hash(x * 3 + i, y, 31) * 11 | 0, Y = y * T + hash(x * 3 + i, y, 32) * 12 | 0;
      if (t === 'g') { if (h > .42) tuft(g, X, Y, pal.grass[0], h > .8 ? pal.grass[3] : pal.grass[2], h > .8 ? mix(pal.grass[3], '#fff2a0', .3) : pal.grass[3]); else if (h < .07) { const f = M.pal === 'village' ? ['#ffd060', '#f08a80', '#fff4dc'][(x + y) % 3] : ['#a8e0f4', '#ceb0ec', '#f0e8ff'][(x + y) % 3]; g.fillStyle = pal.grass[0]; g.fillRect(X + 1, Y + 3, 1, 3); g.fillRect(X + 2, Y + 4, 2, 1); g.fillStyle = f; g.fillRect(X, Y + 1, 3, 1); g.fillRect(X + 1, Y, 1, 3); g.fillStyle = '#e89a3a'; g.fillRect(X + 1, Y + 1, 1, 1); } }
      if (t === 'p' && h > .8) { g.fillStyle = pal.path[0]; g.fillRect(X, Y + 2, 4, 1); g.fillStyle = pal.path[1]; g.fillRect(X, Y, 4, 2); g.fillStyle = pal.path[3]; g.fillRect(X, Y, 3, 1); }
      if (M.pal === 'village' && (t === 'g' || t === 'p' || t === 'c') && h < .13 && h > .07) { g.fillStyle = ['#d8603c', '#eab048', '#a83c3c'][(x + y + i) % 3]; g.fillRect(X, Y, 3, 1); g.fillRect(X + 1, Y + 1, 2, 1); } }
  }
}
// 소품 다듬기: 버섯·고사리·바위
OBJ.fern = (() => { const p = pad(22, 18), C = ['#1e4a4c', '#347460', '#5ca078']; for (let i = 0; i < 7; i++) { const a = -2.75 + i * .4, l = 9 - Math.abs(i - 3); for (let j = 0; j < l; j++) { const x = 11 + Math.cos(a) * j, y = 16 + Math.sin(a) * j * 1.25 + j * j * .05; p.r(x, y, 2, 1, C[i % 2 ? 1 : 2]); if (j % 2) p.r(x - 1, y + 1, 1, 1, C[1]).r(x + 1, y - 1, 1, 1, C[2]); } } return softLine(p, .5); })();
OBJ.toad = (() => { const p = pad(20, 18); for (const [x, y, r] of [[6, 9, 4], [13, 6, 5]]) { p.r(x - 1, y, 3, 16 - y, '#f0e4cc').r(x + 1, y, 1, 16 - y, '#a89cb0'); poly(p, [[x - r, y + 1], [x - r + 1, y - 3], [x, y - 5], [x + r, y - 2], [x + r + 1, y + 1], [x, y + 2]], '#3f9cb4', true); p.r(x - r + 2, y - 3, 3, 1, '#b8fcf4').r(x + 1, y - 2, 2, 1, '#8ae8e8'); } return softLine(p, .5); })();
OBJ.rock = (() => { const p = pad(28, 22), R = ramp('#8e86a2'); poly(p, [[2, 19], [4, 10], [11, 3], [19, 5], [25, 12], [26, 19], [14, 21]], R[1], true); poly(p, [[4, 16], [5, 10], [11, 4], [17, 6], [15, 12], [8, 17]], R[2], true); poly(p, [[6, 10], [11, 5], [15, 6], [11, 10]], R[3], true); p.r(17, 11, 1, 5, R[0]).r(18, 15, 3, 1, R[0]).e(8, 19, 5, 1, '#4a7a5c').e(21, 18, 3, 1, '#5c8c60'); return softLine(p, .7); })();
OBJ.lamp = (() => { const p = pad(17, 48), I = ramp('#5e4c66'); p.r(7, 14, 3, 32, I[1]).r(7, 14, 1, 32, I[3]).r(5, 43, 7, 2, I[2]).r(4, 45, 9, 2, I[1]).r(6, 24, 5, 2, I[2]); p.r(4, 4, 9, 11, '#ffb850').r(5, 5, 7, 9, '#ffe08c').r(6, 7, 3, 5, '#fffbe0').r(3, 3, 11, 2, I[2]).r(5, 1, 7, 2, I[1]).r(8, 0, 1, 1, I[3]).r(3, 14, 11, 2, I[1]).r(4, 5, 1, 9, I[1]).r(12, 5, 1, 9, I[0]); return softLine(p); })();
