// 캐릭터, 몬스터, 대화 초상화. art.js 다음에 불러와 SPR를 새 그림으로 바꾼다.
'use strict';
const ramp = c => [mix(c, '#1a0e34', .62), mix(c, '#2c1650', .32), c, mix(c, '#fff0c4', .34)];
// 외곽선을 옆 픽셀 색에 맞춰 어둡게: 검은 테두리보다 부드럽다
function softLine(p, k = .74) {
  const { g, w, h } = p, im = g.getImageData(0, 0, w, h), d = im.data, s = d.slice(), o = rgb('#160a24');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (s[i + 3]) continue; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = (Y * w + X) * 4; if (s[j + 3]) { for (let q = 0; q < 3; q++) d[i + q] = s[j + q] + (o[q] - s[j + q]) * k; d[i + 3] = 255; break; } } }
  g.putImageData(im, 0, 0); return p.c;
}
// 한 줄을 왼쪽 위 빛에 맞춰 네 가지 명도로 칠한다
const span = (p, y, a, b, R) => { const n = b - a + 1; for (let x = a; x <= b; x++) { const t = (x - a + .5) / n; p.r(x, y, 1, 1, t < .1 ? R[2] : t < .34 ? R[3] : t < .68 ? R[2] : t < .9 || n < 4 ? R[1] : R[0]); } };
const HF = ['.....bbcc', '...bbcccd', '..bccccdd', '.bcccdddd', '.bccddddc', '.bcccdccc', '.bccgcccg', '.bcggcggg', '.bcgkkggg', '.aegwkggg', '.aegwiggg', '..egrgggg', '...fggggm', '....ffggg', '......eff'].map(r => r + [...r.slice(0, 8)].reverse().join(''));
const HB = ['.....bbcc', '...bbcccd', '..bccccdd', '.bcccdddd', '.bccddddc', '.bccddccc', '.bcccccbc', '.bccbcccc', '.abccbccc', '.abcccbcc', '..abccbcb', '..aabbcbb', '...aabaab', '.....eeef', '......eef'].map(r => r + [...r.slice(0, 8)].reverse().join(''));
const HS = ['.....bccccb......', '...bbccdddccb....', '..bccddddddccb...', '.bbccdddddddccb..', '.bbccddddcccccb..', '.abcccdccccccccb.', '.abccccccccccgc..', '.abccccccbcgggg..', '.abcccccbgggkkg..', '.abccccbegggwkgg.', '..abbbbaegggwigg.', '..aabbaaeggrrgg..', '...aaaaeefggggm..', '........eeffff...', '........eee......'];
const SPK = { f: ['.....c....c......', '...c.cc..ccc.c...', '..cc.cdccddccc.c.', '.cccccdddddcccccc'], b: ['.....c....c......', '...c.cc..ccc.c...', '..cc.cdccddccc.c.', '.cccccdddddcccccc'], s: ['....c..c..c......', '.c..cc.ccccc.....', '.cccccdddddccc...', 'ccccccdddddcccc..'] };

// 전투 자세: lean 기울기, c 웅크림, l 다리 벌림, h 앞손, b 뒷손, a 무기 각도(도)
const POSE = {
  ready: { lean: 1, c: 1, l: [-4, 4], h: [7, 5], b: [5, 6], a: 38 }, wind: { lean: -3, c: 2, l: [-5, 5], h: [-8, -5], b: [7, 3], a: -75 }, slash: { lean: 5, c: 3, l: [-7, 7], h: [11, 5], b: [-6, 5], a: 102, yell: 1 },
  cast: { lean: -1, c: 0, l: [-3, 3], h: [8, -8], b: [8, 0], a: 8, yell: 1 }, hurt: { lean: -5, c: 2, l: [-1, 5], h: [-4, 7], b: [6, 6], a: 130, shut: 1 }, guard: { lean: -2, c: 3, l: [-5, 5], h: [7, 0], b: [6, 3], a: -8 }, win: { a: 12 },
};
function person2(o) {
  const W = 39, H = 58, cx = 19, feet = H - 2, kid = o.kid, tl = kid ? 6 : 9 + (o.tall || 0), ll = kid ? 6 : 8, bt = feet - ll - tl, ht = bt - 14;
  const A = ramp(o.hair), T4 = ramp(o.top), L4 = ramp(o.leg || '#5a4668'), B4 = ramp(o.boot || '#7a4830'), S4 = ramp(o.skin || '#f4bf98'), G4 = ramp(o.trim || '#e8bc60'), C4 = o.cape && ramp(o.cape), M4 = o.armor && ramp(o.armor), K4 = o.hatC && ramp(o.hatC), sk = o.skin || '#f4bf98';
  const col = { a: A[0], b: A[1], c: A[2], d: A[3], e: mix(sk, '#a04a58', .42), f: mix(sk, '#c8705c', .22), g: sk, k: '#241434', w: '#ffffff', i: o.eye || '#4a5a90', r: mix(sk, '#f0605c', .4), m: mix(sk, '#90303c', .6) };
  const stamp = (p, rows, x, y) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') p.r(x + i, y + j, 1, 1, col[c]); }));
  const robeHw = i => 5 + Math.round(3.4 * (i / (tl + ll)) ** 1.2);
  function hat(p, d) {
    const x = cx, y = ht; if (o.hat === 'witch') {
      for (let j = 0; j < 11; j++) { const w = [1, 2, 2, 3, 3, 4, 5, 5, 6, 7, 7][j], s = [6, 5, 4, 2, 1, 1, 0, 0, 0, 0, 0][j] * (d === 'side' ? -1 : 1); span(p, y - 8 + j, x - w + s, x + w + s, K4); }
      span(p, y + 1, x - 7, x + 7, G4); span(p, y + 2, x - 7, x + 7, G4); span(p, y + 3, x - 10, x + 10, K4); span(p, y + 4, x - 12, x + 12, K4); p.r(x - 11, y + 5, 23, 1, K4[0]); if (d !== 'up') p.r(x + (d === 'side' ? 3 : -1), y + 1, 3, 2, '#fff4c8');
    } else if (o.hat === 'helm') {
      for (let j = 0; j < 8; j++) span(p, y - 2 + j, x - [4, 6, 7, 8, 8, 8, 8, 8][j], x + [4, 6, 7, 8, 8, 8, 8, 8][j], K4); p.r(x - 8, y + 5, 17, 1, K4[0]); p.r(x - 8, y + 4, 17, 1, G4[2]); if (d !== 'up') p.r(d === 'side' ? x + 6 : x, y + 5, 1, 4, K4[2]); p.r(x - 9, y + 5, 2, 6, K4[1]); if (d !== 'side') p.r(x + 8, y + 5, 2, 6, K4[1]);
      const P = ramp(o.plume || '#c83a40'); if (d === 'side') { for (let j = 0; j < 5; j++) span(p, y - 7 + j, x - 7 - (j >> 1), x + 3 - j, P); p.r(x - 10, y - 3, 4, 6, P[1]); } else { for (let j = 0; j < 7; j++) span(p, y - 8 + j, x - 2, x + 2, P); }
      p.r(x - 4, y, 2, 1, '#ffffff');
    } else if (o.hat === 'hood') {
      for (let j = 0; j < 6; j++) span(p, y - 2 + j, x - [3, 5, 7, 8, 9, 9][j], x + [3, 5, 7, 8, 9, 9][j], K4); if (d === 'up') for (let j = 4; j < 17; j++) span(p, y + j, x - 9, x + 9, K4); else if (d === 'side') for (let j = 4; j < 17; j++) span(p, y + j, x - 9, x + (j < 6 ? 5 : 0), K4); else for (let j = 4; j < 17; j++) { p.r(x - 9, y + j, 2, 1, K4[2]).r(x - 7, y + j, 1, 1, K4[0]).r(x + 8, y + j, 2, 1, K4[1]).r(x + 7, y + j, 1, 1, K4[0]); } if (d === 'down') p.r(x - 6, y + 4, 13, 1, K4[0]).r(x - 6, y + 5, 13, 1, G4[1]);
    } else if (o.hat === 'cap') { for (let j = 0; j < 5; j++) span(p, y - 1 + j, x - [4, 6, 7, 8, 8][j], x + [4, 6, 7, 8, 8][j], K4); if (d === 'side') p.r(x + 4, y + 4, 8, 2, K4[1]); else if (d === 'down') p.r(x - 7, y + 4, 15, 2, K4[1]).r(x - 7, y + 4, 15, 1, K4[3]); }
    else if (o.hat === 'scarf') { for (let j = 0; j < 6; j++) span(p, y - 1 + j, x - [4, 6, 7, 8, 8, 8][j], x + [4, 6, 7, 8, 8, 8][j], K4); p.r(x - 9, y + 5, 2, 7, K4[1]); if (d !== 'side') p.r(x + 8, y + 5, 2, 7, K4[0]); if (d === 'up') for (let j = 5; j < 13; j++) span(p, y + j, x - 8 + (j > 9 ? j - 9 : 0), x + 8 - (j > 9 ? j - 9 : 0), K4); }
  }
  const leg = (p, x0, dx, lift, w, R, BR) => { for (let j = 0; j < ll - lift; j++) { const y = bt + tl + j, t = j / ll, x = x0 + Math.round(dx * t); j >= ll - lift - 4 ? span(p, y, x - (j >= ll - lift - 2 ? 0 : 0), x + w - 1 + (dx || o._side ? (j >= ll - lift - 2 ? 1 : 0) : 0), BR) : span(p, y, x, x + w - 1, R); if (j === ll - lift - 4) p.r(x, y, w, 1, BR[3]); } };
  const arm = (p, x, y, n, R, hand = 1) => { for (let j = 0; j < n; j++) { p.r(x, y + j, 1, 1, R[3]).r(x + 1, y + j, 1, 1, R[2]).r(x + 2, y + j, 1, 1, R[0]); } p.r(x, y + n - 1, 3, 1, G4[2]); if (hand) p.r(x, y + n, 3, 2, col.g).r(x + 2, y + n, 1, 2, col.e); };
  const limb = (p, x0, y0, x1, y1, R) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n + 2; i++) { const t = i / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t), h = i > n - 1; if (h) p.r(x - 1, y - 1, 3, 3, col.g).r(x + 1, y, 1, 2, col.e); else p.r(x - 1, y - 1, 3, 3, R[2]).r(x - 1, y - 1, 2, 1, R[3]).r(x + 1, y, 1, 2, R[i > n - 3 ? 3 : 1]); } };
  const fr = (d, f, q) => {
    const p = pad(W, H), sw = f === 1 ? 1 : f === 2 ? -1 : 0, side = d === 'side', up = d === 'up', dy = f ? 0 : 0, dark4 = R => [R[0], R[0], R[1], R[2]]; o._side = side;
    if (side) {
      if (C4) for (let j = 0; j < tl + ll - 3; j++) span(p, bt + 1 + j, cx - 6 - Math.round(j * (f ? .42 : .22)), cx - 1, C4);
      if (o.style === 'long') for (let j = 0; j < 14; j++) span(p, ht + 9 + j, cx - 8 - (j > 3 && j < 11 ? 1 : 0), cx - 2 - (j > 10 ? j - 10 : 0), A);
      q ? limb(p, cx + 1, bt + 3, cx + 1 + q.b[0], bt + 3 + q.b[1], dark4(T4)) : arm(p, cx + 1 - sw * 4, bt + 2, 5, dark4(T4));
      if (o.robe) { p.r(cx - 3 + sw * 3, feet - 2, 6, 2, B4[1]); for (let j = 0; j < tl + ll - 1; j++) { const h = robeHw(j) - 1; span(p, bt + j, cx - h - (f && j > tl ? 1 : 0), cx + h - 1, T4); } for (let j = tl - 1; j < tl + ll - 1; j++) p.r(cx - 2 + (j >> 2), bt + j, 1, 1, T4[0]).r(cx - 5, bt + j, 1, 1, T4[1]); const h = robeHw(tl + ll - 2) - 1; span(p, feet - 3, cx - h, cx + h - 1, G4); }
      else { leg(p, cx - 2, q ? q.l[0] : -sw * 5, f ? 1 : 0, 4, dark4(L4), dark4(B4)); leg(p, cx - 2, q ? q.l[1] : sw * 5, 0, 4, L4, B4); for (let j = 0; j < tl + 2; j++) { const h = [3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 6, 6, 6][j]; span(p, bt + j, cx - h, cx + h - 1, T4); } }
      const wy = bt + tl - 3; span(p, wy, cx - 4, cx + 3, o.robe && !o.belt ? G4 : ramp('#7a4a34')); p.r(cx + 1, wy, 2, 1, G4[3]);
      if (M4) { for (let j = 1; j < 6; j++) span(p, bt + j, cx - 4, cx + 4, M4); } if (o.apron) for (let j = 2; j < tl + 4; j++) p.r(cx + 1, bt + j, 4, 1, j % 5 ? o.apron : dark(o.apron, .15));
      if (!q) arm(p, cx - 2 + sw * 4, bt + 2, 5, T4); if (M4) { p.e(cx - 1 + sw, bt + 2, 4, 2, M4[1]); p.e(cx - 1 + sw, bt + 1, 3, 1, M4[3]); }
      stamp(p, HS, cx - 8, ht); if (o.style === 'spiky') stamp(p, SPK.s, cx - 8, ht - 2);
    } else {
      if (C4 && !up) for (let j = 0; j < tl + ll - 3; j++) { const h = 7 + Math.round(j * .16); span(p, bt + 1 + j, cx - h, cx + h, dark4(C4)); }
      if (o.style === 'long' && !up) for (let j = 0; j < 15; j++) span(p, ht + 8 + j, cx - 9 + (j > 12 ? 2 : 0), cx + 9 - (j > 12 ? 2 : 0), dark4(A));
      if (o.robe) { p.r(cx - 5, feet - 2 + (sw > 0 ? -1 : 0), 4, 2, B4[2]).r(cx + 2, feet - 2 + (sw < 0 ? -1 : 0), 4, 2, B4[1]); for (let j = 0; j < tl + ll - 1; j++) { const h = robeHw(j); span(p, bt + j, cx - h + (sw < 0 && j > tl ? 1 : 0), cx + h - (sw > 0 && j > tl ? 1 : 0), T4); } for (let j = tl; j < tl + ll - 2; j++) p.r(cx + 1, bt + j, 1, 1, T4[1]).r(cx + 4 + (j > tl + 3), bt + j, 1, 1, T4[0]).r(cx - 4 - (j > tl + 3), bt + j, 1, 1, T4[1]); const h = robeHw(tl + ll - 2); span(p, feet - 3, cx - h, cx + h, G4); }
      else { leg(p, cx - 5, 0, sw > 0 ? 2 : 0, 4, L4, B4); leg(p, cx + 1, 0, sw < 0 ? 2 : 0, 4, L4, B4); for (let j = 0; j < tl + 2; j++) { const h = [4, 5, 5, 5, 5, 5, 5, 5, 6, 6, 7, 7, 7][j]; span(p, bt + j, cx - h, cx + h, T4); } p.r(cx - 2, bt + tl, 1, 2, T4[1]).r(cx + 2, bt + tl, 1, 2, T4[0]); }
      if (!up) { p.r(cx - 1, bt, 3, 2, col.f); p.r(cx, bt + 2, 1, tl - 5, T4[1]); }
      const wy = bt + tl - 3; span(p, wy, cx - 5, cx + 5, o.robe && !o.belt ? G4 : ramp('#7a4a34')); if (!up) p.r(cx - 1, wy - 1, 3, 3, G4[1]).r(cx - 1, wy - 1, 2, 2, G4[3]);
      if (o.apron && !up) for (let j = 2; j < tl + 5; j++) p.r(cx - 4, bt + j, 9, 1, o.apron).r(cx + 4, bt + j, 1, 1, dark(o.apron, .2)).r(cx - 1, bt + j, 1, 1, j > tl ? dark(o.apron, .12) : o.apron);
      if (M4) { for (let j = 1; j < 6; j++) span(p, bt + j, cx - 5, cx + 5, M4); if (!up) p.r(cx, bt + 1, 1, 5, M4[0]).r(cx - 3, bt + 2, 2, 1, '#ffffff'); }
      if (C4 && up) { for (let j = 0; j < tl + ll - 3; j++) { const h = 6 + Math.round(j * .2); span(p, bt + j, cx - h, cx + h, C4); if (j > 3) p.r(cx - 3, bt + j, 1, 1, C4[1]).r(cx + 2, bt + j, 1, 1, C4[0]); } }
      arm(p, cx - 8, bt + 1 + (sw > 0 ? -1 : 0), tl > 7 ? 6 : 4, T4); if (q) limb(p, cx + 6, bt + 2, cx + 10, bt - 8, dark4(T4)); else arm(p, cx + 6, bt + 1 + (sw < 0 ? -1 : 0), tl > 7 ? 6 : 4, dark4(T4));
      if (M4) { p.e(cx - 7, bt + 2, 3, 2, M4[1]).e(cx - 7, bt + 1, 2, 1, M4[3]).e(cx + 7, bt + 2, 3, 2, M4[0]).e(cx + 7, bt + 1, 2, 1, M4[2]); }
      stamp(p, up ? HB : HF, cx - 8, ht); if (o.style === 'spiky') stamp(p, up ? SPK.b : SPK.f, cx - 8, ht - 2);
      if (o.style === 'long') { if (up) for (let j = 0; j < 16; j++) { const e = j > 12 ? j - 12 : 0; span(p, ht + 7 + j, cx - 8 + e, cx + 8 - e, A); p.r(cx - 3, ht + 7 + j, 1, 1, A[1]).r(cx + 3, ht + 7 + j, 1, 1, A[0]); } else for (let j = 0; j < 13; j++) p.r(cx - 9, ht + 6 + j, 1, 1, A[1]).r(cx - 8, ht + 6 + j, 1, 1, A[3]).r(cx - 7, ht + 9 + j, 1, 1, A[2]).r(cx + 7, ht + 9 + j, 1, 1, A[1]).r(cx + 8, ht + 6 + j, 1, 1, A[2]).r(cx + 9, ht + 6 + j, 1, 1, A[0]); }
    }
    if (o.shadow && !up) { const x = side ? cx + 1 : cx - 6; p.r(x, ht + 6, side ? 8 : 13, 9, '#1a0e2c'); p.r(side ? cx + 3 : cx - 4, ht + 9, 2, 2, o.eye).r(side ? cx + 6 : cx + 3, ht + 9, 2, 2, o.eye); }
    if (o.scarf) { const Q = ramp(o.scarf); for (let j = 0; j < 3; j++) span(p, bt - 1 + j, cx - 5 - (j === 1), cx + 5 + (j === 1 && !side), Q); const l = f ? 2 : 0; if (side) for (let j = 0; j < 4; j++) p.r(cx - 12 - l + j, bt + (f ? 0 : j) + (j >> 1), 6, 1, Q[j > 1 ? 1 : 2]); else for (let j = 0; j < 7; j++) p.r(cx + (up ? 2 : -5), bt + 2 + j, 3, 1, Q[j % 3 ? 2 : 1]); }
    if (o.style === 'tail') { if (side) { for (let j = 0; j < 11; j++) span(p, ht + 4 + j, cx - 12 + (j > 7 ? 1 : 0) - (f && j > 4 ? 1 : 0), cx - 7 - (j > 8 ? 2 : 0), A); p.r(cx - 8, ht + 5, 2, 3, '#e2543f'); } else for (const s of [-1, 1]) { for (let j = 0; j < 10; j++) p.r(cx + s * 10 - 1 + (j > 7 ? 0 : 0), ht + 6 + j, j > 7 ? 2 : 3, 1, A[s < 0 ? 3 - (j > 5) : 1]); p.r(cx + s * 9 - 1, ht + 5, 3, 2, '#e2543f'); } }
    if (o.style === 'bun') { p.e(cx - (side ? 6 : 0), ht - 2, 4, 3, A[1]); p.e(cx - 1 - (side ? 6 : 0), ht - 3, 2, 1, A[3]); }
    if (o.band) { const Q = ramp(o.band); side ? span(p, ht + 6, cx - 7, cx + 6, Q) : span(p, ht + (up ? 6 : 5), cx - 7, cx + 7, Q); if (side || up) p.r(side ? cx - 10 : cx - 3, ht + 7, 3, 2, Q[2]).r(side ? cx - 11 : cx - 4, ht + 9, 3, 1, Q[1]); }
    if (o.beard && !up) { const Q = ramp(o.beard), x = side ? cx + 3 : cx, rows = side ? [5, 5, 5, 5, 5, 4, 3, 2] : [6, 6, 6, 5, 5, 4, 3, 1]; rows.forEach((h, j) => span(p, ht + 11 + j, x - h + (side ? 1 : 0), x + h - (side ? 1 : 0), Q)); p.r(x - 2, ht + 12, 4, 1, Q[0]).r(x - 1, ht + 11, 3, 1, col.f).r(x + 1, ht + 15, 1, 3, Q[1]); }
    hat(p, d);
    if (q) { // 전투 자세: 팔을 덧그리고 상체를 기울인다
      if (!side) { softLine(p); return { im: p.c, hx: cx + 10, hy: bt - 9, a: q.a }; }
      if (q.shut) p.r(cx + 3, ht + 8, 3, 3, col.g).r(cx + 2, ht + 9, 4, 1, col.k); if (q.yell) p.r(cx + 4, ht + 12, 3, 2, col.m); limb(p, cx - 1, bt + 3, cx + q.h[0], bt + 3 + q.h[1], T4);
      if (M4) { p.e(cx - 1, bt + 2, 4, 2, M4[1]); p.e(cx - 1, bt + 1, 3, 1, M4[3]); }
      const z = pad(W, H), base = bt + tl, off = y => Math.round(q.lean * (base - y) / (tl + 14)); z.g.drawImage(p.c, 0, base, W, H - base, 0, base, W, H - base); for (let y = 0; y < base; y++) z.g.drawImage(p.c, 0, y, W, 1, off(y), y + q.c, W, 1); softLine(z); return { im: z.c, hx: cx + q.h[0] + off(bt + 3 + q.h[1]), hy: bt + 3 + q.h[1] + q.c, a: q.a };
    } return softLine(p);
  };
  const S = {}; for (const d of ['down', 'up', 'side']) S[d] = [0, 1, 2].map(f => fr(d, f)); if (o.act) { S.act = {}; for (const k in POSE) S.act[k] = fr(k === 'win' ? 'down' : 'side', 0, POSE[k]); } S.right = S.side; S.left = S.side.map(flip); S.h = feet - ht + ({ witch: 8, helm: 7, hood: 2 }[o.hat] || 2); return S;
}

// ───── 다각형으로 그리는 몬스터와 초상화 ─────
function poly(p, pts, c, smooth) {
  let q = pts; if (smooth) { q = []; const n = pts.length; for (let i = 0; i < n; i++) { const [a, b, d, e] = [0, 1, 2, 3].map(k => pts[(i + k - 1 + n) % n]); for (let t = 0; t < 1; t += .125) q.push([0, 1].map(k => .5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t))); } }
  p.g.fillStyle = c; for (let y = 0; y < p.h; y++) { const X = [], Y = y + .5; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if ((a[1] <= Y) !== (b[1] <= Y)) X.push(a[0] + (Y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) { const a = Math.round(X[i]), b = Math.round(X[i + 1]); if (b > a) p.g.fillRect(a, y, b - a, 1); } } return p;
}
function wolf2(f) {
  const p = pad(46, 36), R = ramp('#7a7392'), y = f ? 1 : 0, s = 1;
  poly(p, [[33, 15], [38, 9 - y], [43, 4 - y], [44, 9], [41, 15], [36, 19]], R[1], s); poly(p, [[36, 14], [40, 9 - y], [43, 6 - y], [41, 12]], R[3], s);
  for (const [x, d, c] of [[16, -f * 2, R[0]], [32, f * 2, R[0]], [12, f * 2, R[1]], [28, -f * 2, R[1]]]) { poly(p, [[x, 19], [x + 6, 19], [x + 5 + d, 27], [x + 4 + d, 33], [x + d, 33], [x + 1 + d, 27]], c); p.r(x - 1 + d, 32, 5, 2, c === R[0] ? R[0] : R[2]); }
  poly(p, [[10, 14 + y], [16, 9 + y], [26, 10 + y], [34, 13], [36, 19], [32, 23], [24, 22], [16, 26 + y], [10, 22 + y]], R[2], s); poly(p, [[15, 10 + y], [22, 9 + y], [33, 13], [31, 15], [20, 13 + y]], R[3], s); poly(p, [[13, 21 + y], [22, 20], [31, 21], [30, 23], [22, 23], [15, 26 + y]], R[1], s);
  poly(p, [[9, 14 + y], [14, 13 + y], [18, 18 + y], [16, 25 + y], [12, 27 + y], [8, 21 + y]], '#c8c0d4', s); for (let i = 0; i < 5; i++) p.r(11 + i, 18 + i % 3 * 2 + y, 1, 3, R[2]);
  poly(p, [[8, 5 + y], [9, 0 + y], [13, 5 + y]], R[1]); poly(p, [[13, 5 + y], [16, 0 + y], [17, 8 + y]], R[2]); p.r(15, 3 + y, 1, 3, '#d89aa8');
  poly(p, [[6, 6 + y], [13, 4 + y], [18, 9 + y], [16, 15 + y], [10, 17 + y], [3, 15 + y], [1, 12 + y], [4, 9 + y]], R[2], s); poly(p, [[7, 6 + y], [13, 5 + y], [15, 8 + y], [8, 9 + y]], R[3], s); poly(p, [[2, 13 + y], [8, 12 + y], [12, 15 + y], [9, 18 + y], [4, 17 + y]], '#d8d0de', s);
  p.r(1, 11 + y, 3, 2, '#241434').r(8, 9 + y, 3, 1, '#241434').r(8, 10 + y, 3, 2, '#ffcf4a').r(9, 10 + y, 1, 2, '#d8302c').r(3, 15 + y, 7, 1, '#3a1830').r(4, 16 + y, 1, 2, '#fff').r(7, 16 + y, 1, 2, '#fff'); return softLine(p);
}
function shroom2(f) {
  const p = pad(38, 38), y = f, s = 1, R = ramp('#c23e54'), Q = ramp('#f0dcb4');
  poly(p, [[12, 18], [26, 18], [29, 30], [27, 35], [11, 35], [9, 30]], Q[2], s); poly(p, [[23, 18], [26, 19], [29, 30], [27, 35], [21, 35], [24, 28]], Q[1], s); p.r(11, 34, 6, 3, '#a87850').r(21, 34, 6, 3, '#7c5040').r(5, 26 - f, 5, 3, Q[2]).r(28, 25 + f, 5, 3, Q[1]);
  poly(p, [[2, 17 + y], [5, 8 + y], [13, 2 + y], [24, 2 + y], [33, 8 + y], [36, 17 + y], [30, 21 + y], [19, 22 + y], [8, 21 + y]], R[1], s); poly(p, [[3, 15 + y], [6, 8 + y], [13, 3 + y], [23, 3 + y], [30, 8 + y], [31, 14 + y], [18, 17 + y]], R[2], s); poly(p, [[6, 11 + y], [9, 6 + y], [16, 4 + y], [14, 8 + y], [9, 13 + y]], R[3], s); poly(p, [[8, 20 + y], [19, 18 + y], [30, 20 + y], [19, 23 + y]], '#6a2844', s); for (let i = 0; i < 7; i++) p.r(11 + i * 3, 20 + y, 1, 2, '#944060');
  for (const [a, b, r] of [[11, 9, 3], [22, 7, 4], [29, 14, 2], [17, 14, 2]]) p.e(a, b + y, r, r * .7, '#d8c0a0').e(a - 1, b - 1 + y, r - 1, r * .5, '#fff6de');
  p.r(13, 25, 3, 4, '#241434').r(22, 25, 3, 4, '#241434').r(13, 25, 1, 2, '#fff').r(22, 25, 1, 2, '#fff').r(12, 23, 4, 1, '#8a5848').r(22, 23, 4, 1, '#8a5848').r(17, 30, 4, 2, '#7a2c40').r(18, 30, 1, 1, '#fff').r(11, 29, 2, 1, '#f09088').r(25, 29, 2, 1, '#f09088'); return softLine(p);
}

const LOOK = {
  lian: { hair: '#c4522e', style: 'spiky', band: '#f6e8c0', top: '#2c9490', trim: '#ecc468', leg: '#66507a', boot: '#8a5232', scarf: '#ea5640', eye: '#2c7a68' },
  mina: { kid: true, hair: '#d4603a', style: 'tail', top: '#f0b848', trim: '#fff0c8', robe: true, eye: '#2c7a68' },
  sera: { hair: '#dcd4f0', style: 'long', hat: 'witch', hatC: '#70388a', top: '#8c4298', trim: '#f4c860', robe: true, eye: '#3e6ad0' },
  bor: { hair: '#d4d0d8', beard: '#ebe7ea', hat: 'helm', hatC: '#8494b4', top: '#5c6c8c', armor: '#9caed0', trim: '#d8ac54', cape: '#b03040', leg: '#525e7a', boot: '#4a5470', eye: '#4a5a80' },
  morden: { tall: 5, hair: '#4a4058', skin: '#d4c6c4', hat: 'hood', hatC: '#49306a', top: '#3c2a5a', trim: '#cc9a44', robe: true, eye: '#ff9a2c', beard: '#b4aabe' },
  mother: { hair: '#9a4834', style: 'bun', top: '#5f7cae', apron: '#f6ead2', robe: true, eye: '#6a4a38' },
  elder: { hair: '#dcd6d0', beard: '#eeeae2', top: '#8a6440', trim: '#d8ac60', robe: true, eye: '#5a5a70' },
  vendor: { hair: '#5a3e2c', hat: 'cap', hatC: '#cc4e3c', top: '#d4943e', apron: '#f6ead2', leg: '#54486a', eye: '#5a4030' },
  guard: { hair: '#6a4832', hat: 'helm', hatC: '#9a98a8', plume: '#3f9f98', top: '#4e7682', armor: '#b0b4c4', leg: '#4c4660', eye: '#4a6a50' },
  girl: { hair: '#ecc060', style: 'long', top: '#d06480', robe: true, eye: '#4a8a60' },
  boy: { kid: true, hair: '#5a443a', style: 'spiky', top: '#62a058', leg: '#6a4a38', eye: '#5a4030' },
  baker: { hair: '#b87840', hat: 'scarf', hatC: '#f0e2c0', top: '#b0524e', apron: '#faf0dc', robe: true, eye: '#6a4a38' },
  shadow: { hair: '#2a1a40', shadow: true, eye: '#8afcf4', hat: 'helm', hatC: '#6c56a8', plume: '#a884f0', top: '#4c3a7c', armor: '#7c66ba', trim: '#b494f4', leg: '#3a2c64', boot: '#30225a', cape: '#54348a', skin: '#241638' },
};
for (const k of ['lian', 'sera', 'bor', 'shadow']) LOOK[k].act = 1;
for (const k in LOOK) SPR[k] = person2(LOOK[k]);
{ const w = [wolf2(0), wolf2(1)], s = [shroom2(0), shroom2(1)]; SPR.wolf = mono(...w); SPR.shroom = mono(...s); }

// ───── 초상화 64×64 ─────
function bust(k, mood = '', shut = 0, talk = 0, bare = 0) {
  const o = LOOK[k], p = pad(64, 64), s = 1, sk = o.skin || '#f6c4a0', S = [mix(sk, '#7a3050', .5), mix(sk, '#c0645c', .28), sk, mix(sk, '#fff6e0', .5)], A = ramp(o.hair), T4 = ramp(o.top), G4 = ramp(o.trim || '#ecc468'), K4 = o.hatC && ramp(o.hatC), kid = o.kid, fem = ['mina', 'sera', 'mother', 'girl', 'baker'].includes(k), old = !!o.beard, jaw = kid ? 1 : fem ? 0 : 2;
  const P = (c, ...a) => poly(p, a, c, s), Q = (c, ...a) => poly(p, a, c);
  // 뒷머리
  if (o.style === 'long') { P(A[1], [14, 20], [20, 8], [44, 8], [50, 20], [53, 40], [54, 60], [44, 64], [20, 64], [10, 60], [11, 40]); P(A[0], [18, 30], [46, 30], [47, 60], [17, 60]); }
  else if (o.style === 'tail') { for (const m of [0, 1]) { const x = v => m ? 64 - v : v; P(A[m ? 1 : 2], [x(16), 20], [x(7), 22], [x(4), 34], [x(8), 48], [x(12), 42], [x(17), 30]); P(A[m ? 2 : 3], [x(14), 23], [x(8), 27], [x(7), 36], [x(12), 30]); Q('#ea5640', [x(18), 18], [x(12), 17], [x(13), 25], [x(18), 25]); } }
  else P(A[1], [15, 20], [22, 8], [42, 8], [49, 20], [48, 36], [16, 36]);
  if (o.style === 'bun') { P(A[1], [24, 8], [27, 1], [37, 1], [40, 8], [32, 13]); P(A[3], [27, 6], [30, 2], [34, 3], [31, 7]); }
  // 몸
  if (o.cape) P(ramp(o.cape)[1], [4, 64], [8, 50], [22, 45], [42, 45], [56, 50], [60, 64]);
  P(T4[2], [6, 66], [10, 53], [24, 47], [40, 47], [54, 53], [58, 66]); P(T4[1], [40, 47], [54, 53], [58, 66], [42, 66]); P(T4[3], [11, 56], [17, 51], [23, 50], [16, 56]); 
  Q(S[1], [27, 38], [37, 38], [38, 50], [32, 55], [26, 50]); Q(S[0], [27, 41], [37, 40], [38, 46], [30, 46]); 
  if (o.robe) { Q(G4[2], [24, 47], [27, 47], [33, 57], [32, 60]); Q(G4[1], [40, 47], [37, 47], [31, 57], [32, 60]); } else Q(G4[1], [23, 47], [27, 46], [32, 52], [37, 46], [41, 47], [32, 56]);
  if (o.armor) { const M = ramp(o.armor); P(M[2], [14, 66], [16, 54], [26, 50], [38, 50], [48, 54], [50, 66]); P(M[3], [18, 60], [20, 55], [27, 52], [24, 60]); P(M[1], [36, 51], [47, 54], [49, 66], [38, 66]); for (const [x, c, l] of [[10, 2, 3], [54, 1, 2]]) { p.e(x, 57, 9, 7, M[c]); p.e(x - 2, 54, 5, 2, M[l]); } p.r(32, 52, 1, 12, M[0]); Q(G4[2], [22, 48], [42, 48], [40, 52], [24, 52]); }
  if (o.apron) { Q(o.apron, [22, 55], [42, 55], [44, 66], [20, 66]); Q(dark(o.apron, .15), [38, 55], [42, 55], [44, 66], [38, 66]); Q(o.apron, [20, 49], [23, 48], [25, 56], [22, 56]); Q(o.apron, [44, 49], [41, 48], [39, 56], [42, 56]); }
  if (o.scarf) { const R = ramp(o.scarf); P(R[1], [18, 48], [24, 42], [40, 42], [46, 48], [40, 54], [24, 54]); P(R[2], [19, 47], [26, 43], [38, 44], [42, 48], [30, 51]); P(R[3], [22, 47], [28, 45], [34, 46], [27, 48]); Q(R[2], [22, 52], [30, 53], [27, 64], [19, 64]); Q(R[1], [27, 53], [30, 53], [27, 64], [24, 64]); }
  // 얼굴
  if (!o.hat || o.hat === 'cap') { P(S[1], [15, 27], [18, 26], [19, 34], [16, 33]); P(S[0], [49, 27], [46, 26], [45, 34], [48, 33]); }
  P(S[2], [17, 18], [32, 12], [47, 18], [47, 29], [44 + jaw * .6, 37], [38, 43], [32, 45 - (kid ? 1 : 0)], [26, 43], [20 - jaw * .6, 37], [17, 29]);
  P(S[1], [47, 18], [47, 29], [44 + jaw * .6, 37], [38, 43], [32, 45], [38, 39], [43, 31], [44, 20]); P(S[1], [18, 15], [46, 15], [46, 23], [38, 21], [32, 24], [26, 21], [18, 24]);
  p.g.globalAlpha = .55; p.e(22, 35, 3, 1, '#f07868').e(42, 35, 3, 1, '#e06060'); p.g.globalAlpha = 1;
  // 눈: 표정에 따라 눈꺼풀, 눈동자, 눈썹이 바뀐다
  const ey = kid ? 28 : 27, eh = (kid ? 7 : fem ? 7 : old ? 4 : 6) + (mood === 'wow' ? 1 : 0), I = ramp(o.eye), LN = '#2a1430', by = ey - 4 - (mood === 'wow' ? 3 : 0), bc = old ? ramp(o.beard)[1] : A[0];
  for (const x of [21, 37]) {
    const L = x < 30, m = L ? 1 : -1, ix = L ? x + 6 : x; // ix: 코 쪽 끝
    if (mood === 'joy') { p.r(x + 1, ey + 3, 1, 2, LN).r(x + 2, ey + 2, 3, 1, LN).r(x + 5, ey + 3, 1, 2, LN).r(x + 2, ey + 1, 3, 1, LN).r(x, ey + 4, 1, 1, LN).r(x + 6, ey + 4, 1, 1, LN); }
    else if (shut) p.r(x, ey + eh - 2, 7, 1, LN).r(x + 1, ey + eh - 1, 5, 1, S[0]).r(x, ey + eh - 4, 7, 2, S[1]);
    else {
      const lid = mood === 'sad' ? 2 : mood === 'mad' ? 1 : 0, sm = mood === 'wow'; p.r(x, ey, 7, 1, LN).r(x + (L ? -1 : 1), ey + 1, 7, 1, LN).r(x, ey + 2, 7, eh - 2, '#fffaf0');
      if (sm) p.r(x + 2, ey + 3, 3, 4, I[1]).r(x + 3, ey + 4, 1, 2, '#1c1030').r(x + 2, ey + 3, 1, 1, '#fff'); else p.r(x + 1, ey + 1, 5, eh - 1, I[1]).r(x + 2, ey + 2, 3, eh - 3, I[2]).r(x + 2, ey + 1, 3, 2, '#1c1030').r(x + 1, ey + 2, 2, 2, '#ffffff').r(x + 4, ey + eh - 2, 1, 1, I[3]);
      p.r(x + 1, ey + eh, 5, 1, S[0]); if (fem) p.r(L ? x - 2 : x + 8, ey, 1, 2, LN);
      if (lid) { for (let j = 0; j < 7; j++) { const d = mood === 'mad' ? (L ? j : 6 - j) >> 1 : (L ? 6 - j : j) >> 1; p.r(x + j, ey, 1, Math.min(eh - 2, d), S[1]).r(x + j, ey + Math.min(eh - 2, d), 1, 1, LN); } }
      if (mood === 'sad') p.r(x + 1, ey + eh - 1, 5, 1, '#bfe6ff').r(L ? x + 1 : x + 5, ey + eh, 1, 4, '#d8f2ff');
    }
    if (old) { const d = mood === 'mad' ? 2 : mood === 'sad' ? -2 : 0; Q(bc, [L ? x - 2 : x + 9, by + 1 - d], [ix, by + 2 + d], [ix, by + 5 + d], [L ? x - 1 : x + 8, by + 3 - d]); }
    else for (let j = 0; j < 8; j++) { const t = L ? j : 7 - j, d = mood === 'mad' ? (t >> 1) - 1 : mood === 'sad' ? 3 - (t * .6 | 0) : mood === 'joy' || mood === 'wow' ? -Math.round(Math.sin(t / 7 * 3.14) * 1.5) : -Math.round(Math.sin(t / 7 * 3.14)); p.r(x - (L ? 0 : 1) + j, by + d + (fem ? 0 : 1), 1, fem || t < 2 ? 1 : 2, bc); }
  }
  if (mood === 'mad') p.r(31, ey - 2, 1, 2, S[0]).r(33, ey - 2, 1, 2, S[0]);
  p.r(32, 35, 2, 1, S[1]).r(33, 34, 1, 2, S[0]).r(31, 34, 1, 1, S[3]); const mouth = y => { const D = '#6a1c34', Tn = '#e0686c', Wt = '#fff4ec', l = '#a04048'; if (mood === 'wow') p.r(30, y - 1, 4, 5, D).r(31, y - 2, 2, 7, D).r(31, y + 2, 2, 2, Tn); else if (talk) p.r(28, y - 1, 8, 1, D).r(29, y, 6, mood === 'joy' || mood === 'mad' ? 4 : 3, D).r(29, y - 1, 6, 1, Wt).r(30, y + 2, 4, 1, Tn); else if (mood === 'joy') p.r(27, y - 1, 10, 1, l).r(28, y, 8, 2, D).r(29, y, 6, 1, Wt).r(29, y + 2, 6, 1, D).r(30, y + 1, 4, 1, Tn); else if (mood === 'sad') p.r(30, y, 4, 1, l).r(29, y + 1, 1, 1, l).r(34, y + 1, 1, 1, l); else if (mood === 'mad') p.r(29, y, 6, 1, l).r(28, y + 1, 1, 1, l).r(35, y + 1, 1, 1, l).r(29, y + 1, 6, 1, Wt); else p.r(29, y, 6, 1, l).r(28, y - 1, 1, 1, l).r(35, y - 1, 1, 1, S[0]).r(31, y + 2, 3, 1, S[1]); };
  if (!old) mouth(39);
  if (old) { const R = ramp(o.beard); P(R[1], [17, 31], [21, 37], [32, 36], [43, 37], [47, 31], [47, 42], [41, 52], [32, 59], [23, 52], [17, 42]); P(R[2], [18, 34], [22, 38], [32, 37], [40, 39], [40, 47], [31, 56], [22, 48]); P(R[3], [20, 38], [25, 40], [26, 47], [23, 47]); for (let i = 0; i < 6; i++) Q(R[1], [24 + i * 3, 43], [25 + i * 3, 43], [27 + i * 2.4, 54]); P(R[3], [21, 38], [27, 35], [32, 37], [37, 35], [43, 38], [37, 40], [32, 39], [27, 40]); mouth(41); }
  // 앞머리
  const lock = (c, a, b, x, y) => Q(c, [a, 15], [b, 13], [x, y]);
  if (o.style === 'spiky') { P(A[2], [13, 24], [14, 12], [20, 7], [32, 5], [44, 7], [50, 13], [51, 24], [44, 19], [32, 17], [20, 19]);[[14, 12, 6, 6, 18, 6], [18, 8, 15, 0, 27, 6], [26, 6, 29, -1, 37, 6], [35, 6, 44, 0, 44, 9], [44, 8, 56, 5, 50, 16], [48, 14, 59, 16, 50, 24], [14, 14, 5, 17, 14, 25]].forEach(([a, b, c, d, e, f], i) => Q(A[i > 3 && i < 6 ? 1 : 2], [a, b], [c, d], [e, f])); lock(A[2], 15, 25, 17, 30); lock(A[2], 21, 31, 24, 27); lock(A[1], 29, 37, 34, 27); lock(A[2], 34, 44, 41, 26); lock(A[1], 41, 50, 48, 31); P(A[3], [19, 12], [27, 8], [38, 8], [42, 11], [31, 11], [22, 15]); }
  else { P(A[2], [14, 28], [14, 14], [22, 6], [32, 4], [42, 6], [50, 14], [50, 28], [46, 20], [33, 15], [18, 21]); lock(A[2], 14, 28, 18, 32); lock(A[2], 19, 33, 23, 26); lock(A[1], 28, 38, 32, 24); lock(A[2], 33, 45, 42, 25); lock(A[1], 41, 50, 47, 32); P(A[3], [18, 14], [25, 9], [37, 8], [44, 12], [35, 11], [25, 13]); if (o.style === 'long') { P(A[2], [13, 22], [19, 24], [19, 40], [16, 56], [11, 50], [11, 34]); P(A[3], [13, 28], [16, 30], [15, 44], [13, 40]); P(A[1], [51, 22], [45, 24], [45, 40], [48, 56], [53, 50], [53, 34]); } }
  if (o.band) { const R = ramp(o.band); P(R[2], [14, 19], [32, 14], [50, 19], [50, 23], [32, 18], [14, 23]); P(R[1], [38, 16], [50, 19], [50, 23], [38, 20]); lock(A[2], 22, 30, 24, 26); lock(A[2], 35, 43, 41, 25); }
  // 모자
  if (o.hat === 'witch') { Q(K4[1], [18, 16], [24, 2], [28, -6], [46, -6], [40, 2], [46, 16]); Q(K4[2], [18, 16], [24, 2], [28, -6], [38, -6], [35, 4], [36, 16]); Q(K4[3], [21, 13], [26, 1], [29, 0], [26, 13]); P(K4[1], [2, 20], [16, 14], [32, 12], [48, 14], [62, 20], [48, 23], [32, 20], [16, 23]); P(K4[2], [3, 19], [16, 14], [32, 12], [46, 15], [32, 17], [16, 21]); Q(G4[2], [18, 12], [46, 12], [47, 16], [32, 14], [17, 16]); p.r(29, 9, 7, 7, G4[1]).r(29, 9, 6, 6, G4[3]).r(31, 11, 2, 2, '#c03a50'); }
  if (o.hat === 'helm') { P(K4[2], [14, 24], [14, 12], [22, 4], [32, 2], [42, 4], [50, 12], [50, 24], [32, 20]); P(K4[1], [38, 3], [46, 7], [50, 14], [50, 24], [42, 22]); P(K4[3], [18, 15], [22, 8], [30, 5], [26, 12], [20, 19]); Q(G4[2], [13, 19], [32, 15], [51, 19], [51, 24], [32, 20], [13, 24]); Q(K4[2], [30, 17], [34, 17], [33, 30], [31, 30]); Q(K4[2], [12, 22], [18, 23], [18, 38], [14, 36]); Q(K4[1], [52, 22], [46, 23], [46, 38], [50, 36]); const R = ramp(o.plume || '#c83a40'); P(R[2], [28, 5], [28, -4], [40, -6], [54, 2], [58, 14], [50, 6], [36, 4]); P(R[3], [31, 1], [40, -2], [48, 2], [38, 1]); }
  if (o.hat === 'hood') { Q(K4[1], [8, 66], [9, 30], [15, 10], [32, -2], [49, 10], [55, 30], [56, 66], [48, 58], [47, 24], [32, 14], [17, 24], [16, 58]); Q(K4[2], [8, 62], [9, 30], [15, 10], [32, -2], [32, 13], [17, 23], [15, 56]); Q(K4[3], [11, 40], [13, 24], [19, 10], [28, 3], [20, 15], [15, 28]); Q(G4[2], [32, 13], [17, 23], [16, 40], [18, 40], [19, 25], [32, 16]); Q(G4[1], [32, 13], [47, 23], [48, 40], [46, 40], [45, 25], [32, 16]); }
  if (o.hat === 'cap') { P(K4[2], [13, 18], [16, 6], [32, 0], [48, 6], [51, 18], [32, 14]); P(K4[3], [18, 12], [22, 6], [32, 3], [26, 10]); P(K4[1], [11, 18], [32, 12], [53, 18], [50, 23], [32, 18], [14, 23]); }
  if (o.hat === 'scarf') { P(K4[2], [13, 28], [14, 12], [24, 3], [40, 3], [50, 12], [51, 28], [46, 18], [32, 13], [18, 18]); P(K4[1], [40, 3], [50, 12], [51, 28], [46, 18], [38, 14]); P(K4[3], [18, 12], [26, 6], [34, 5], [24, 11]);[[22, 8], [32, 7], [42, 10], [17, 17]].forEach(([x, y]) => p.r(x, y, 2, 2, '#c84e48')); }
  const fig = softLine(p, .8); if (bare) return fig; const c = mk(64, 64), g = c.getContext('2d'), bg = ramp(mix(o.hatC || o.top, '#6a3a6a', .45)); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = 1.35 - Math.hypot(x - 20, y - 14) / 52 + ((x + y) % 2 ? .09 : -.09); g.fillStyle = v > 1 ? mix(bg[2], bg[3], .35) : v > .62 ? bg[2] : bg[1]; g.fillRect(x, y, 1, 1); } g.drawImage(fig, 0, 0); return c;
}
const FACE = {}, faceOf = (k, m = '', s = 0, t = 0, b = 0) => FACE[[k, m, +s, +t, b]] = FACE[[k, m, +s, +t, b]] || bust(k, m, s, t, b);
