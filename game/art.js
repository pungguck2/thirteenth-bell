// 도트 그래픽: 모든 그림을 코드로 그린다. 이미지로 바꾸려면 SPR / OBJ 항목을 교체하면 된다.
'use strict';
const T = 16, OUT = '#1a1022';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hash = (x, y = 0, s = 0) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s = 0) => { const X = Math.floor(x), Y = Math.floor(y), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y); const a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lite = (c, t = .3) => mix(c, '#fff2d0', t), dark = (c, t = .3) => mix(c, '#22123a', t);

// 작은 그림판: 사각형 r, 타원 e. finish()가 명암과 외곽선을 자동으로 넣는다.
function pad(w, h) {
  const c = mk(w, h), g = c.getContext('2d');
  return {
    c, g, w, h,
    r(x, y, a, b, col) { g.fillStyle = col; g.fillRect(x, y, a, b); return this; },
    e(cx, cy, rx, ry, col) { g.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const k = 1 - ((y - cy) / (ry + .01)) ** 2; if (k <= 0) continue; const a = Math.round(rx * Math.sqrt(k)); g.fillRect(Math.round(cx - a), y, a * 2 + 1, 1); } return this; },
    clear(x, y, a, b) { g.clearRect(x, y, a, b); return this; },
    finish(shade = true, outline = OUT) {
      const im = g.getImageData(0, 0, w, h), d = im.data, src = d.slice(), A = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : src[(y * w + x) * 4 + 3];
      const o = rgb(outline);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (src[i + 3]) {
          if (shade) { const up = !A(x, y - 1) || !A(x - 1, y), dn = !A(x, y + 1) || !A(x + 1, y); const k = up && !dn ? 1.18 : dn && !up ? .74 : 1; for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, src[i + j] * k); }
        } else if (outline && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1))) { d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = 255; }
      }
      g.putImageData(im, 0, 0); return c;
    }
  };
}
const flip = c => { const f = mk(c.width, c.height), g = f.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return f; };

// ───── 사람 캐릭터 (4방향 × 3프레임) ─────
function person(o) {
  const skin = o.skin || '#f0b890', W = 23, H = 34, feet = 32, cx = 11;
  const lh = o.kid ? 3 : 5, bh = o.kid ? 5 : (o.bh || 7), hair = o.hair, hD = dark(hair, .3), hL = lite(hair, .28), eye = o.eye || '#2a1838';
  const lt = feet - lh, bt = lt - bh, ht = bt - 10, top = o.top, tD = dark(top, .28), trim = o.trim || lite(top, .4), leg = o.leg || '#4a3a50', boot = o.boot || '#5a3424';
  const hat = (p, back) => {
    if (o.hat === 'witch') p.r(2, ht + 3, 19, 2, o.hatC).r(5, ht, 13, 3, o.hatC).r(6, ht + 2, 11, 1, trim).r(7, ht - 3, 9, 3, o.hatC).r(9, ht - 5, 6, 2, o.hatC).r(12, ht - 6, 4, 2, dark(o.hatC, .2));
    if (o.hat === 'helm') { p.r(5, ht, 13, 6, o.hatC).r(6, ht - 1, 11, 1, lite(o.hatC)).r(11, ht - 4, 1, 4, o.plume || '#b8323a').r(10, ht - 5, 4, 3, o.plume || '#b8323a').r(5, ht + 5, 13, 1, dark(o.hatC, .4)); }
    if (o.hat === 'hood') { p.r(5, ht - 1, 13, 4, o.hatC).r(4, ht + 1, 3, 10, o.hatC).r(16, ht + 1, 3, 10, o.hatC).r(8, ht - 2, 7, 1, lite(o.hatC, .15)); if (back) p.r(5, ht, 13, 11, o.hatC); }
    if (o.hat === 'cap') p.r(5, ht, 13, 3, o.hatC).r(4, ht + 3, 15, 1, dark(o.hatC));
    if (o.hat === 'scarf') p.r(5, ht, 13, 4, o.hatC).r(5, ht + 4, 1, 4, o.hatC).r(17, ht + 4, 1, 4, o.hatC);
  };
  const spikes = p => { if (o.style === 'spiky') { p.r(6, ht - 1, 2, 2, hair).r(10, ht - 2, 2, 3, hair).r(14, ht - 1, 2, 2, hair).r(17, ht + 1, 2, 2, hair).r(4, ht + 2, 1, 2, hair); } if (o.style === 'bun') p.e(11, ht - 1, 3, 2, hair); };
  const fr = (dir, f) => {
    const p = pad(W, H), sw = f === 1 ? 1 : f === 2 ? -1 : 0;
    if (dir === 'side') {
      if (o.cape) p.r(5 - Math.abs(sw), bt + 1, 4, bh + 3, o.cape);
      if (o.robe) p.r(7, bt + 3, 9, bh + lh - 4, top).r(6, lt + 1, 11, lh - 1, top).r(6, feet - 1, 11, 1, trim).r(8 + sw, feet, 4, 1, boot);
      else if (f) p.r(6, lt, 4, lh - 1, dark(leg)).r(13, lt, 3, lh - 1, leg).r(5, feet - 2, 4, 2, dark(boot, .2)).r(13, feet - 2, 4, 2, boot);
      else p.r(9, lt, 5, lh, leg).r(9, feet - 2, 6, 2, boot);
      p.r(8, bt, 8, bh, top).r(8, bt + bh - 2, 8, 1, trim);
      if (o.armor) p.r(7, bt, 7, 3, o.armor);
      p.r(10 + sw * 2, bt + 1, 3, 4, tD).r(10 + sw * 2, bt + 5, 3, 1, skin);
      if (o.scarf) p.r(7, bt - 1, 9, 2, o.scarf).r(4, bt + (f ? -1 : 0), 4, 2, o.scarf);
      p.r(6, ht, 11, 1, hair).r(5, ht + 1, 12, 8, hair).r(6, ht + 9, 6, 1, hD).r(8, ht + 1, 6, 1, hL);
      if (o.style === 'long') p.r(5, ht + 8, 5, 8, hair).r(5, ht + 14, 4, 2, hD);
      if (o.style === 'tail') p.r(3, ht + 4, 3, 7, hair);
      p.r(11, ht + 4, 6, 6, skin).r(17, ht + 7, 1, 1, skin).r(11, ht + 4, 3, 2, hair).r(15, ht + 6, 1, 2, eye).r(14, ht + 9, 1, 0, skin);
      if (o.beard) p.r(12, ht + 8, 6, 4, o.beard).r(13, ht + 12, 3, 2, o.beard);
      spikes(p); if (o.band) p.r(5, ht + 4, 12, 1, o.band);
    } else {
      const up = dir === 'up';
      if (o.style === 'long' && !up) p.r(4, ht + 6, 15, 9, hD);
      if (o.cape) p.r(5, bt + 1, 13, bh + 3, dark(o.cape, .15));
      if (o.robe) p.r(7, bt + 3, 9, 4, top).r(6, bt + 6, 11, bh + lh - 7, top).r(5, feet - 3, 13, 3, top).r(5, feet - 1, 13, 1, trim).r(11, bt + 4, 1, bh + lh - 6, tD);
      else { const a = f === 1 ? 1 : 0, b = f === 2 ? 1 : 0; p.r(7, lt, 4, lh - a, leg).r(12, lt, 4, lh - b, leg).r(7, feet - 2 - a, 4, 2, boot).r(12, feet - 2 - b, 4, 2, boot); }
      p.r(7, bt, 9, bh, top).r(7, bt + bh - 2, 9, 1, trim).r(11, bt + 1, 1, bh - 3, tD);
      if (o.apron && !up) p.r(8, bt + 2, 7, bh + 1, o.apron);
      p.r(5, bt + 1 + (sw > 0), 2, 4, tD).r(16, bt + 1 + (sw < 0), 2, 4, tD).r(5, bt + 5 + (sw > 0), 2, 1, skin).r(16, bt + 5 + (sw < 0), 2, 1, skin);
      if (o.armor) p.r(4, bt, 4, 3, o.armor).r(15, bt, 4, 3, o.armor).r(8, bt + 1, 7, 3, o.armor).r(9, bt + 1, 2, 1, lite(o.armor, .5));
      if (o.cape && up) p.r(6, bt, 11, bh + 4, o.cape).r(11, bt + 2, 1, bh + 1, dark(o.cape));
      if (o.scarf) p.r(7, bt - 1, 9, 2, o.scarf).r(up ? 13 : 7, bt + 1, 2, 3, dark(o.scarf, .2));
      p.r(6, ht, 11, 1, hair).r(5, ht + 1, 13, 8, hair).r(6, ht + 9, 11, 1, hair).r(8, ht + 1, 6, 1, hL).r(7, ht + 2, 3, 1, hL);
      if (up) { p.r(7, ht + 7, 9, 2, hD); if (o.style === 'long') p.r(5, ht + 8, 13, 8, hair).r(7, ht + 13, 9, 3, hD); if (o.style === 'tail') p.r(10, ht + 6, 3, 9, hD); }
      else {
        p.r(6, ht + 4, 11, 5, skin).r(7, ht + 9, 9, 1, dark(skin, .12)).r(6, ht + 4, 3, 1, hair).r(10, ht + 4, 4, 1, hair).r(15, ht + 4, 2, 1, hair).r(5, ht + 5, 1, 3, hair).r(17, ht + 5, 1, 3, hair);
        if (o.shadow) p.r(6, ht + 4, 11, 6, '#160c22');
        p.r(8, ht + 6, 1, 2, eye).r(14, ht + 6, 1, 2, eye);
        if (!o.shadow && !o.beard) p.r(7, ht + 8, 1, 1, '#e58a78').r(15, ht + 8, 1, 1, '#e58a78');
        if (o.beard) p.r(7, ht + 8, 9, 3, o.beard).r(8, ht + 11, 7, 2, o.beard).r(10, ht + 13, 3, 1, o.beard).r(10, ht + 8, 3, 1, dark(o.beard, .3));
        if (o.style === 'tail') p.r(17, ht + 5, 2, 6, hair);
      }
      spikes(p); if (o.band) p.r(5, ht + 3, 13, 1, o.band);
    }
    hat(p, dir === 'up');
    return p.finish();
  };
  const S = {}; for (const d of ['down', 'up', 'side']) S[d] = [0, 1, 2].map(f => fr(d, f));
  S.right = S.side; S.left = S.side.map(flip); S.headY = ht - (o.hat ? 5 : 2); S.h = feet - ht + 3; return S;
}
const mono = (a, b) => { const S = { h: a.height }; for (const d of ['down', 'up', 'left', 'side']) S[d] = [a, b, a]; S.right = [flip(a), flip(b), flip(a)]; S.headY = 0; return S; };

function wolf(f) {
  const p = pad(36, 27), c = '#6b6480', d = '#474060', l = '#a8a0b4';
  p.r(28, 6 + f, 3, 4, c).r(30, 3 + f, 4, 5, c).r(32, 2 + f, 2, 3, l);
  p.r(12 - f, 18, 3, 7, d).r(26 + f, 18, 3, 7, d).r(9 + f, 18, 3, 8, c).r(23 - f, 18, 4, 8, c);
  p.e(20, 14, 10, 5, c).e(13, 13, 6, 6, c).e(12, 16, 4, 3, l).e(20, 18, 6, 1, l).r(15, 8, 13, 1, l);
  p.e(9, 9, 5, 4, c).r(1, 9, 6, 4, c).r(2, 12, 5, 1, '#f4ead0').r(1, 9, 2, 1, OUT).r(8, 2, 2, 4, c).r(12, 2, 2, 4, d).r(6, 8, 2, 1, '#ff5a4a');
  return p.finish();
}
function shroom(f) {
  const p = pad(28, 28), y = f;
  p.r(9, 15, 10, 10, '#ead8b0').r(8, 20, 12, 5, '#d9c096').r(7, 24, 5, 2, '#a88860').r(16, 24, 5, 2, '#a88860');
  p.e(14, 11 + y, 12, 8, '#a83a52').clear(0, 16 + y, 9, 5).clear(19, 16 + y, 9, 5).r(3, 14 + y, 22, 2, '#6e2440');
  p.e(8, 9 + y, 2, 1, '#f6e2c0').e(16, 6 + y, 3, 1, '#f6e2c0').e(21, 11 + y, 1, 1, '#f6e2c0');
  p.r(10, 18, 2, 3, OUT).r(16, 18, 2, 3, OUT).r(12, 22, 4, 1, '#8a4a4a');
  return p.finish();
}
function bellArt(s, hang) { // s: 반지름
  const w = s * 2 + 8, h = s * 2 + 10, p = pad(w, h), c = w / 2 | 0, b = '#b88a3c';
  for (let y = 0; y < s * 2; y++) { const t = y / (s * 2), a = Math.round(s * (.42 + .22 * t + .4 * t ** 5)); p.r(c - a, y + 4, a * 2 + 1, 1, t > .86 ? '#8c5f28' : t > .28 && t < .34 ? '#e2bd62' : b); p.r(c - a + 2, y + 4, Math.max(1, a / 3 | 0), 1, '#e9c974'); p.r(c + (a * .55 | 0), y + 4, Math.max(1, a * .4 | 0), 1, '#85582a'); }
  p.r(c - 1, 1, 3, 3, '#6d4a26').e(c, s * 2 + 5, Math.max(1, s / 5 | 0), Math.max(1, s / 6 | 0), '#5b3a22');
  return p.finish(false);
}

const SPR = {
  lian: person({ hair: '#b5482e', style: 'spiky', band: '#f1e2b8', top: '#2f8a86', trim: '#e6c06a', leg: '#5a4560', scarf: '#e2543f' }),
  mina: person({ kid: true, hair: '#c4583a', style: 'tail', top: '#e8b44c', trim: '#fff0c8', leg: '#7a4a5c', robe: true }),
  sera: person({ hair: '#d9d2ea', style: 'long', hat: 'witch', hatC: '#6a3278', top: '#7d3c8a', trim: '#f0c860', robe: true, eye: '#3a5ab0' }),
  bor: person({ bh: 8, hair: '#c9c4cc', beard: '#e4e0e2', hat: 'helm', hatC: '#7c8aa4', top: '#56637e', armor: '#93a2bc', trim: '#c9a050', cape: '#9c2c3c', leg: '#4b556c', boot: '#3b4256' }),
  morden: person({ bh: 13, hair: '#2a2038', skin: '#cfc3c0', hat: 'hood', hatC: '#3a2850', top: '#2f2144', trim: '#b88a3c', robe: true, eye: '#ffb84a', cape: '#231634', beard: '#a79fae' }),
  mother: person({ hair: '#8e4030', style: 'bun', top: '#5a7098', apron: '#efe2c8', robe: true }),
  elder: person({ hair: '#d8d2cc', beard: '#e8e4dc', top: '#7a5a3a', trim: '#d0a860', robe: true }),
  vendor: person({ hair: '#4a3428', hat: 'cap', hatC: '#c04a3a', top: '#c98a3c', apron: '#f0e4cc', leg: '#4a4058' }),
  guard: person({ hair: '#5a4030', hat: 'helm', hatC: '#8a8894', plume: '#3f8f8a', top: '#4a6a74', armor: '#a0a4b0', leg: '#454058' }),
  girl: person({ hair: '#e0b45a', style: 'long', top: '#c05a72', robe: true }),
  boy: person({ kid: true, hair: '#4c3a36', top: '#5a8a50', leg: '#5a4030' }),
  baker: person({ hair: '#a86a3a', hat: 'scarf', hatC: '#e9d9b6', top: '#a04a48', apron: '#f4ead4', robe: true }),
  shadow: person({ hair: '#241636', shadow: true, eye: '#7af0ea', hat: 'helm', hatC: '#6a52a0', plume: '#a884e8', top: '#4e3a78', armor: '#7c62b4', trim: '#b090f0', leg: '#3a2a60', boot: '#1c1030', skin: '#2c1c48', cape: '#4a2f78' }),
  wolf: mono(wolf(0), wolf(1)), shroom: mono(shroom(0), shroom(1)),
  bell: mono(bellArt(20), bellArt(20)),
};
const WEP = (() => {
  const s = pad(18, 18); for (let i = 0; i < 11; i++) s.r(5 + i, 12 - i, 2, 2, i % 5 ? '#dfe8f0' : '#ffffff'); s.r(3, 11, 5, 1, '#e0b050').r(5, 11, 1, 5, '#e0b050').r(2, 14, 3, 2, '#6a4028');
  const t = pad(10, 26); t.r(4, 5, 2, 19, '#7a5030').e(4, 4, 3, 3, '#e2543f').r(3, 2, 2, 2, '#ffd9a0');
  const h = pad(15, 19); h.r(2, 1, 11, 10, '#7c8aa4').r(3, 11, 9, 3, '#7c8aa4').r(5, 14, 5, 2, '#7c8aa4').r(7, 1, 1, 15, '#d5b060').r(2, 6, 11, 1, '#d5b060');
  const m = pad(14, 34); m.r(6, 6, 2, 26, '#5a4030').r(3, 5, 8, 2, '#b88a3c').r(4, 7, 5, 5, '#d2a44c').r(3, 11, 7, 1, '#8c5f28');
  return { lian: s.finish(false), sera: t.finish(), bor: h.finish(), morden: m.finish() };
})();

// ───── 배경 물체 ─────
function tree(seed, pal) {
  const p = pad(52, 64), R = i => hash(i, seed, 9), c = 26;
  p.r(c - 4, 44, 9, 17, '#5b3b34').r(c - 4, 44, 3, 17, '#7a5242').r(c + 3, 46, 2, 15, '#3e2630').r(c - 7, 58, 5, 3, '#5b3b34').r(c + 4, 58, 5, 3, '#4a2e30');
  const bl = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; bl.push([c + Math.cos(a) * 13 + R(i) * 4 - 2, 27 + Math.sin(a) * 13 + R(i + 20) * 4 - 2, 9 + R(i + 40) * 3]); } bl.push([c, 25, 14]);
  bl.sort((a, b) => a[1] - b[1]);
  bl.forEach(b => p.e(b[0], b[1] + 2, b[2], b[2] * .85, pal[0]));
  bl.forEach(b => p.e(b[0] - 1, b[1] - 1, b[2] - 2, b[2] * .7, pal[1]));
  bl.forEach(b => p.e(b[0] - 3, b[1] - 4, b[2] - 5, b[2] * .36, pal[2]));
  for (let i = 0; i < 90; i++) { const x = 4 + R(i + 60) * 44 | 0, y = 5 + R(i + 160) * 42 | 0; const a = p.g.getImageData(x, y, 1, 1).data; if (a[3] && a[0] + a[1] + a[2] !== 0) p.r(x, y, 2, 1, pal[i % 3 === 0 ? 3 : i % 3]); }
  return p.finish(false);
}
const LEAF = { forest: [['#14323e', '#1f5250', '#36786a', '#5a9c78'], ['#183440', '#265a4c', '#478059', '#74a565']], fall: [['#5c2338', '#96383a', '#cf6638', '#f0a04c'], ['#5a3430', '#9c5c30', '#d39a3e', '#f2cb66'], ['#24403c', '#3c6846', '#6c9450', '#a4b85c']] };
const TREES = { forest: [1, 2, 3, 4].map((s, i) => tree(s, LEAF.forest[i % 2])), fall: [5, 6, 7].map((s, i) => tree(s, LEAF.fall[i])) };

function house(w, roofC, o = {}) {
  const H = 88, p = pad(w, H), wt = 46, rD = dark(roofC, .35), rL = lite(roofC, .22);
  p.r(5, wt, w - 10, H - wt - 1, '#e0c9a0').r(5, wt, w - 10, 7, '#a88a78').r(5, H - 9, w - 10, 8, '#8b8090');
  for (let x = 5; x < w - 6; x += 7) p.r(x, H - 9, 1, 8, '#665a72'); p.r(5, H - 5, w - 10, 1, '#665a72');
  const bm = '#6b4238'; for (const x of [5, w - 9, (w >> 1) - 12, (w >> 1) + 9]) p.r(x, wt, 4, H - wt - 1, bm); p.r(5, wt + 6, w - 10, 3, bm);
  const d = (w >> 1) - 7; p.r(d - 1, H - 25, 16, 24, '#4a2a2c').r(d + 1, H - 23, 12, 22, '#96563a').r(d + 4, H - 23, 1, 22, '#6f3c30').r(d + 8, H - 23, 1, 22, '#6f3c30').r(d + 10, H - 12, 2, 2, '#f0cc6a');
  for (const x of [13, w - 25]) p.r(x, wt + 13, 13, 12, bm).r(x + 1, wt + 14, 11, 10, o.dim ? '#4c4668' : '#ffd878').r(x + 6, wt + 14, 1, 10, bm).r(x + 1, wt + 18, 11, 1, bm).r(x - 1, wt + 25, 15, 2, '#8a5a40').r(x + 1, wt + 23, 3, 2, '#d85a5a').r(x + 6, wt + 23, 3, 2, '#e8b04a');
  for (let y = 4; y < wt + 4; y++) { const t = (y - 4) / wt, ins = Math.round((1 - t) * 11); p.r(ins, y, w - ins * 2, 1, roofC); }
  for (let y = 4; y < wt + 4; y += 6) { const ins = Math.round((1 - (y - 4) / wt) * 11); p.r(ins, y + 5, w - ins * 2, 1, rD); for (let x = ins + ((y / 6 | 0) % 2 ? 0 : 5); x < w - ins; x += 10) { p.r(x, y, 1, 5, rD); if (hash(x, y, w) > .5) p.r(x + 2, y + 1, 6, 1, rL); if (hash(x, y, w + 1) > .8) p.r(x + 1, y, 8, 5, dark(roofC, .14)); } }
  p.r(10, 3, w - 20, 3, rL).r(0, wt + 3, w, 2, rD).r(w - 28, 0, 9, 14, '#8b8090').r(w - 28, 0, 9, 2, '#b0a6b2').r(w - 22, 2, 3, 12, '#665a72');
  return p.finish(false);
}
function stall(c1, goods) {
  const p = pad(48, 46); p.r(4, 14, 3, 30, '#6b4238').r(41, 14, 3, 30, '#6b4238').r(3, 28, 42, 14, '#93603e').r(3, 28, 42, 3, '#c08a58').r(3, 35, 42, 1, '#6b4238');
  for (let i = 0; i < 6; i++) { p.r(1 + i * 8, 3, 8, 13, i % 2 ? '#f3e4c4' : c1).e(4 + i * 8, 16, 3, 2, i % 2 ? '#f3e4c4' : c1); }
  p.r(1, 3, 46, 2, '#fff2d0'); for (let i = 0; i < 9; i++) p.e(8 + i * 4, 26, 2, 2, goods[i % goods.length]); return p.finish(false);
}
const OBJ = {
  houseA: house(84, '#a8443c'), houseB: house(76, '#3f7a80'), houseC: house(92, '#8a5a8c'), houseD: house(76, '#b8783a'),
  stallA: stall('#c8443c', ['#d63a3a', '#e8a03a', '#d63a3a']), stallB: stall('#3f8f8a', ['#d8a050', '#f0d8a0', '#a86a3a']),
  lamp: pad(11, 38).r(5, 10, 2, 27, '#4a3a4c').r(3, 35, 6, 2, '#4a3a4c').r(3, 3, 6, 8, '#ffdc80').r(2, 2, 8, 2, '#4a3a4c').r(4, 0, 4, 2, '#4a3a4c').r(2, 10, 8, 1, '#4a3a4c').finish(false),
  barrel: pad(15, 18).e(7, 9, 6, 8, '#93603e').r(1, 5, 13, 1, '#5a5464').r(1, 12, 13, 1, '#5a5464').e(7, 3, 5, 1, '#c08a58').finish(),
  crate: pad(17, 18).r(1, 2, 15, 15, '#a06c44').r(1, 2, 15, 3, '#cc9860').r(1, 8, 15, 1, '#6b4238').r(1, 13, 15, 1, '#6b4238').r(3, 5, 1, 12, '#6b4238').r(13, 5, 1, 12, '#6b4238').finish(false),
  pumpkin: pad(15, 13).e(4, 8, 3, 4, '#d8702c').e(10, 8, 3, 4, '#d8702c').e(7, 8, 3, 4, '#f08c3a').r(7, 1, 2, 3, '#5a7a40').finish(),
  hay: pad(26, 20).e(13, 11, 11, 8, '#d8a848').e(13, 11, 6, 5, '#e8c468').e(13, 11, 3, 2, '#b88434').r(3, 17, 20, 2, '#a87430').finish(),
  well: pad(32, 38).r(4, 6, 3, 24, '#6b4238').r(25, 6, 3, 24, '#6b4238').r(1, 3, 30, 5, '#a8443c').r(4, 1, 24, 2, '#c86050').r(15, 8, 1, 12, '#c8b088').r(2, 22, 28, 14, '#8b8090').r(2, 22, 28, 3, '#b0a6b2').r(5, 23, 22, 2, '#2a2048').r(2, 30, 28, 1, '#665a72').r(10, 25, 1, 5, '#665a72').r(20, 31, 1, 5, '#665a72').finish(false),
  rock: pad(20, 16).e(10, 10, 8, 5, '#7c7490').e(8, 7, 5, 4, '#9a92a8').r(6, 5, 4, 1, '#c0b8c4').finish(),
  stump: pad(18, 14).r(3, 5, 12, 7, '#6b4238').r(1, 10, 4, 2, '#5b3b34').r(13, 10, 4, 2, '#5b3b34').e(9, 5, 6, 2, '#c8945c').e(9, 5, 3, 1, '#93603e').finish(false),
  fern: pad(16, 12).r(7, 4, 2, 7, '#2e6858').r(3, 3, 4, 2, '#4a8c66').r(9, 2, 5, 2, '#4a8c66').r(1, 6, 6, 2, '#3a7a60').r(9, 6, 6, 2, '#3a7a60').finish(false),
  toad: pad(12, 11).r(5, 5, 2, 5, '#ead8b0').e(5, 4, 4, 2, '#5aa8b8').r(3, 3, 2, 1, '#c0f0ec').finish(false),
  sign: pad(20, 20).r(9, 9, 2, 10, '#6b4238').r(1, 2, 18, 9, '#a87448').r(1, 2, 18, 1, '#cc9860').r(4, 5, 12, 1, '#5a3830').r(4, 8, 8, 1, '#5a3830').finish(false),
  plaque: pad(26, 24).r(2, 2, 22, 20, '#8b8090').r(2, 2, 22, 2, '#b8aebc').r(5, 7, 16, 1, '#4a4060').r(5, 11, 14, 1, '#4a4060').r(5, 15, 16, 1, '#4a4060').finish(),
  pillar: pad(20, 50).r(3, 6, 14, 40, '#81789a').r(3, 6, 3, 40, '#a89fbc').r(14, 6, 3, 40, '#5b5278').r(1, 1, 18, 6, '#9a91ae').r(1, 44, 18, 5, '#6f668a').r(6, 18, 6, 1, '#5b5278').r(8, 31, 7, 1, '#5b5278').finish(false),
  chest: pad(18, 16).r(1, 3, 16, 12, '#a0583a').r(1, 3, 16, 3, '#c87a4a').r(1, 7, 16, 1, '#4a2a2c').r(3, 3, 2, 12, '#e0b050').r(13, 3, 2, 12, '#e0b050').r(8, 7, 3, 3, '#ffe08a').finish(false),
  chestO: pad(18, 16).r(1, 1, 16, 5, '#7a4432').r(1, 6, 16, 9, '#a0583a').r(2, 6, 14, 3, '#2a1628').r(3, 9, 2, 6, '#e0b050').r(13, 9, 2, 6, '#e0b050').finish(false),
  bed: pad(24, 38).r(1, 3, 22, 34, '#7a4a38').r(3, 6, 18, 28, '#efe4cc').r(5, 7, 14, 7, '#ffffff').r(3, 16, 18, 18, '#3f8a86').r(3, 16, 18, 2, '#e6c06a').r(3, 25, 18, 1, '#2f6a6c').r(1, 1, 22, 4, '#96603e').finish(false),
  table: pad(36, 26).r(2, 4, 32, 13, '#a06c44').r(2, 4, 32, 2, '#cc9860').r(4, 17, 3, 8, '#6b4238').r(29, 17, 3, 8, '#6b4238').e(12, 9, 4, 2, '#f0e4cc').e(24, 9, 4, 2, '#f0e4cc').r(17, 5, 3, 5, '#ffdc80').finish(false),
  stove: pad(34, 44).r(2, 6, 30, 37, '#7c7490').r(2, 6, 30, 4, '#a89fb4').r(8, 22, 18, 18, '#241430').e(17, 36, 6, 4, '#e8642c').e(17, 37, 3, 3, '#ffd060').r(9, 0, 16, 7, '#6a6280').r(4, 15, 6, 1, '#5b5278').r(20, 13, 8, 1, '#5b5278').finish(false),
  shelf: pad(30, 32).r(1, 1, 28, 30, '#7a4a38').r(3, 4, 24, 7, '#3a2030').r(3, 14, 24, 7, '#3a2030').r(3, 24, 24, 5, '#96603e').r(4, 5, 3, 6, '#c8443c').r(8, 6, 3, 5, '#3f8a86').r(12, 5, 2, 6, '#e0b050').r(18, 7, 5, 4, '#e8dcc4').r(5, 16, 5, 5, '#b88a3c').r(14, 15, 3, 6, '#8a5a8c').r(20, 16, 5, 5, '#a0583a').finish(false),
  bellS: bellArt(6), bellM: bellArt(9), bellL: bellArt(13),
  gate: pad(34, 40).r(1, 1, 32, 38, '#4a3a5c').finish(false),
  stairs: (() => { const p = pad(34, 34); for (let i = 0; i < 6; i++) p.r(1, 1 + i * 5, 32, 5, mix('#3a3054', '#a89fbc', i / 6)).r(1, 1 + i * 5, 32, 1, mix('#5b5278', '#d0c8dc', i / 6)); return p.finish(false); })(),
};
{ const g = OBJ.gate.getContext('2d'); for (let x = 3; x < 32; x += 5) { g.fillStyle = '#9a91ae'; g.fillRect(x, 2, 2, 36); g.fillStyle = '#2a1c3c'; g.fillRect(x + 2, 2, 3, 36); } g.fillStyle = '#b88a3c'; g.fillRect(1, 10, 32, 2); g.fillRect(1, 28, 32, 2); }

// ───── 바닥: 픽셀마다 지형을 골라 경계를 자연스럽게 ─────
const GROUND = {
  g(x, y, p) { const n = noise(x / 22, y / 22, 1) + noise(x / 7, y / 7, 2) * .35; let i = n > .85 ? 2 : n > .55 ? 1 : 0; const h = hash(x >> 1, y >> 2, 3); if (h > .95) i = Math.min(3, i + 1); if (h < .04) i = Math.max(0, i - 1); return p.grass[i]; },
  p(x, y, p) { const n = noise(x / 14, y / 9, 4), h = hash(x >> 1, y >> 1, 5); return h > .965 ? p.path[3] : h < .03 ? p.path[0] : p.path[n > .55 ? 2 : 1]; },
  w(x, y, p) { const n = Math.sin(y * .9 + noise(x / 18, y / 6, 6) * 9); return n > .9 ? p.water[2] : n > .3 ? p.water[1] : p.water[0]; },
  c(x, y) { const row = Math.floor(y / 7), X = x + (row % 2) * 5 + Math.floor(hash(row, 0, 7) * 4), k = Math.floor(X / 10), mx = ((X % 10) + 10) % 10, my = ((y % 7) + 7) % 7; if (!mx || !my) return '#544a66'; const b = hash(k, row, 8); if (my === 1 || mx === 1) return b > .5 ? '#b0a4b0' : '#a2969f'; return b > .7 ? '#988ca0' : b > .3 ? '#8c8096' : '#7f748c'; },
  s(x, y) { const X = x >> 4, Y = y >> 4, mx = x & 15, my = y & 15, b = hash(X, Y, 9); if (!mx || !my) return '#3c3352'; if (mx === 1 || my === 1) return '#7d7494'; if (b > .8 && Math.abs(mx - 8 + ((my * 5) % 7 > 3 ? 1 : -1)) < 1 && my > 3) return '#443a5c'; return (X + Y) % 2 ? (hash(x >> 1, y >> 1, 10) > .9 ? '#5b5274' : '#665d80') : (hash(x >> 1, y >> 1, 11) > .9 ? '#665d80' : '#5d5476'); },
  k(x, y) { const r = y >> 3, off = Math.floor(hash(r, 1, 12) * 40), h = hash(r, Math.floor((x + off) / 40), 13); if ((y & 7) === 7 || (x + off) % 40 === 0) return '#5b3830'; if ((y & 7) === 0) return '#c48e60'; return noise(x / 9, y * 1.3, 14) > .72 ? '#96623f' : h > .5 ? '#b07a50' : '#a67148'; },
  b(x, y) { const m = y % 6; return m === 5 ? '#3c2630' : m === 0 ? '#c49468' : hash(y / 6 | 0, 2, 15) > .5 ? '#a0704a' : '#93643f'; },
  r(x, y) { const mx = x & 15, my = y & 15; const q = Math.abs(mx - 7.5) + Math.abs(my - 7.5); return q > 4 && q < 6 ? '#c08a48' : q < 2 ? '#b8505a' : (x + y) % 4 ? '#8c2e42' : '#94364a'; },
};
const PAL = {
  village: { grass: ['#3f5c42', '#4d6e48', '#64824c', '#8a9c54'], path: ['#7e5c48', '#a07a5a', '#b48e68', '#d0ae84'], water: ['#24506e', '#2f6a86', '#7ab8c0'] },
  forest: { grass: ['#28484a', '#335a50', '#437058', '#6a9468'], path: ['#5a4a50', '#78645c', '#8a7668', '#a89480'], water: ['#1f3f60', '#2a5878', '#6aa8b8'] },
};
function paintGround(M) {
  const W = M.w * T, H = M.h * T, c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, pal = PAL[M.pal] || PAL.forest, cache = {}, col = h => cache[h] || (cache[h] = rgb(h));
  const at = (x, y) => { x = Math.max(0, Math.min(M.w - 1, x)); y = Math.max(0, Math.min(M.h - 1, y)); return M.g[y * M.w + x]; }, soft = { g: 1, p: 1, w: 1, c: 1 };
  const pick = (x, y) => { const a = at(x >> 4, y >> 4); if (!soft[a]) return a; const b = at(Math.floor((x + (noise(x / 6, y / 6, 20) - .5) * 14) / T), Math.floor((y + (noise(x / 6, y / 6, 21) - .5) * 14) / T)); return soft[b] ? b : a; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = pick(x, y); let h;
    if (t === 'v') continue;
    if (t === 'W') { // 벽: 아래가 바닥이면 앞면을 보여 준다
      const Y = y >> 4, X = x >> 4, f = Y + 1 < M.h && at(X, Y + 1) !== 'W' ? 1 : Y + 2 < M.h && at(X, Y + 2) !== 'W' ? 2 : 0;
      const brick = M.wood ? ['#8a6a5c', '#c8a888', '#b89478', '#d8bc98'] : ['#322844', '#6d6388', '#5f5579', '#8d83a4'];
      if (!f) h = M.wood ? '#2a1a28' : '#1e152c';
      else { const my = y & 7, r = y >> 3, mx = (x + (r % 2) * 8) & 15; h = !my || !mx ? brick[0] : my === 1 ? brick[3] : hash((x + (r % 2) * 8) >> 4, r, 16) > .5 ? brick[1] : brick[2]; if (f === 2 && (y & 15) < 3) h = brick[3]; if (f === 1 && (y & 15) > 13) h = brick[0]; }
    } else if (t === 'w' && pick(x, Math.max(0, y - 7)) !== 'w') h = pick(x, Math.max(0, y - 2)) !== 'w' ? '#a89078' : (hash(x >> 1, y >> 1, 17) > .6 ? '#5a4450' : '#6b5258');
    else if (t === 'w' && pick(x, Math.max(0, y - 9)) !== 'w') h = '#a8d4d0';
    else h = GROUND[t](x, y, pal);
    let q = col(h), i = (y * W + x) * 4, k = 1; if ((t === 'p' || t === 'c') && pick(x, Math.max(0, y - 2)) === 'g') k = .72; else if (t === 'g' && pick(x, Math.min(H - 1, y + 1)) === 'p') k = 1.22;
    if ((t === 's' || t === 'k') && at(x >> 4, (y >> 4) - 1) === 'W' && (y & 15) < 6) k = .72;
    d[i] = Math.min(255, q[0] * k); d[i + 1] = Math.min(255, q[1] * k); d[i + 2] = Math.min(255, q[2] * k); d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  decorate(M, g, pal, at);
  return c;
}
// 계단식 원형 빛
const lightSprite = (() => { const m = {}; return (r, c) => { const k = r + c; if (m[k]) return m[k]; const s = mk(r * 2, r * 2), g = s.getContext('2d'), q = rgb(c); for (let i = 11; i > 0; i--) { g.fillStyle = `rgba(${q},${.115})`; const R = r * i / 11; for (let y = -Math.floor(R); y < R; y += 2) { const a = Math.round(Math.sqrt(R * R - y * y) / 2) * 2; g.fillRect(r - a, r + y, a * 2, 2); } } return m[k] = s; }; })();

// 타이틀 그림: 보라빛 황혼, 달, 종탑, 마을 불빛
function paintTitle(g, W, H, t) {
  const sky = ['#241238', '#3a1a4a', '#5c2656', '#8a3858', '#bf5852', '#e88a5c'], tall = W < H, hz = H * (tall ? .62 : .74);
  const K = W + 'x' + H; if (paintTitle.k !== K) { paintTitle.k = K; const c = paintTitle.c = mk(W, H), q = c.getContext('2d'), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], sc = [...sky, '#ffc07a']; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = Math.min(5.99, y / hz * 6), n = Math.floor(v), f = Math.round((v - n) * 3 + B[(y & 3) * 4 + (x & 3)] / 16 - .5) / 3; q.fillStyle = mix(sc[n], sc[n + 1], Math.max(0, Math.min(1, f))); q.fillRect(x, y, 1, 1); } for (let i = 0; i < 9; i++) { const X = hash(i, 7) * W, Y = hz * (.35 + i * .062), L = 30 + hash(i, 8) * 60; for (let j = 0; j < 5; j++) { const l = L * (1 - Math.abs(j - 3) / 4); q.fillStyle = j < 2 ? 'rgba(255,190,140,.5)' : 'rgba(120,44,92,.42)'; q.fillRect(X - l / 2 + j * 3 | 0, Y + j | 0, l | 0, 1); } } } g.drawImage(paintTitle.c, 0, 0);
  for (let i = 0; i < 70; i++) { const x = hash(i, 1) * W | 0, y = hash(i, 2) * hz * .55 | 0; if (Math.sin(t / 600 + i * 2) > -.6) { g.fillStyle = i % 5 ? '#c8a0b8' : '#fff0d0'; g.fillRect(x, y, 1, 1); } }
  const mx = W * .74 | 0, my = H * (tall ? .33 : .24) | 0, mr = Math.min(W, H) * .15 | 0, disc = (x, y, r, c) => { g.fillStyle = c; for (let j = -r; j <= r; j++) { const a = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(x - a, y + j, a * 2 + 1, 1); } };
  disc(mx, my, mr + 4, '#7a3a60'); disc(mx, my, mr, '#f8dcb0'); disc(mx + 4, my + 3, mr * .2 | 0, '#e8bc98'); disc(mx - 7, my - 5, mr * .15 | 0, '#e8bc98'); disc(mx - 4, my + 9, mr * .12 | 0, '#e8bc98');
  const hills = (b, a, c, s) => { g.fillStyle = c; for (let x = 0; x < W; x++) { const y = b - noise(x / 38, s, s) * a - noise(x / 9, s, s + 1) * a * .12 | 0; g.fillRect(x, y, 1, H - y); } };
  hills(hz + 4, 40, '#74304e', 3); hills(hz + 14, 30, '#4e2246', 5);
  // 종탑
  const tx = W * .74 | 0, tb = hz + 16 | 0, th = H * (tall ? .33 : .52) | 0, tw = 13, D = '#1f1030', E = '#8a3c58';
  g.fillStyle = D; g.fillRect(tx - tw, tb - th, tw * 2, th + 30); g.fillStyle = E; g.fillRect(tx - tw, tb - th, 2, th + 20); g.fillStyle = D; g.fillRect(tx - tw - 4, tb - th - 3, tw * 2 + 8, 4); g.fillRect(tx - tw - 3, tb - th + 32, tw * 2 + 6, 3);
  for (let i = 0; i < 24; i++) { g.fillRect(tx - (17 - i * .7 | 0), tb - th - 3 - i, (17 - i * .7 | 0) * 2, 1); } g.fillRect(tx - 1, tb - th - 36, 2, 12);
  g.fillStyle = '#f8b860'; g.fillRect(tx - 8, tb - th + 5, 16, 25); g.fillStyle = '#ffe0a0'; g.fillRect(tx - 6, tb - th + 8, 12, 20);
  g.save(); g.translate(tx, tb - th + 5); g.rotate(Math.sin(t / 700) * .22); g.drawImage(OBJ.bellS, -10, 0); g.restore();
  g.fillStyle = '#f0a050'; [[-4, 52], [3, 72], [-4, 92]].forEach(([a, b]) => { if (b < th) g.fillRect(tx + a, tb - th + b, 2, 5); });
  hills(hz + 30, 22, '#321638', 9);
  for (let i = 0; i < 7; i++) { const x = W * (.04 + i * .092) | 0, y = hz + 17 + (i % 3) * 5 | 0; g.fillStyle = '#1f1030'; g.fillRect(x, y, 18, 16); for (let k = 0; k < 9; k++) g.fillRect(x - 2 + k, y - k, 22 - k * 2, 1); g.fillStyle = Math.sin(t / 300 + i * 9) > -.93 ? '#ffc868' : '#d88a48'; g.fillRect(x + 4, y + 5, 3, 4); g.fillRect(x + 11, y + 5, 3, 4); }
  hills(H + 2, 26, '#160a24', 13);
  const lx = W * (tall ? .3 : .5) | 0, ly = H - (tall ? 62 : 16) | 0; if (tall) { g.fillStyle = '#160a24'; g.fillRect(0, ly - 2, W, H); } [['lian', lx], ['mina', lx - 17]].forEach(([k, x]) => { const im = SPR[k].up[0]; g.drawImage(im, x - 10, ly + 2 - im.height); });
}
