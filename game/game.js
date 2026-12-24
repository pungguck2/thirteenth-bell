// 엔진: 화면, 이동, 대화, 저장
'use strict';
const $ = id => document.getElementById(id), cv = $('cv'), cx = cv.getContext('2d'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAME = { lian: '리안', mina: '미나', sera: '세라', bor: '보르', morden: '모르덴', mother: '어머니', elder: '촌장', vendor: '사과 장수', guard: '문지기', girl: '꽃 든 소녀', boy: '꼬마', baker: '빵집 주인', knight: '이름 없는 기사' };
const SKEY = 'bell13-save-v1';
let F = {}; // 진행 플래그
const G = { mode: 'title', party: ['lian'], guest: null, st: {}, items: {}, time: 0, acts: [], M: null, mapId: '', cam: { x: 0, y: 0 }, hist: [], shake: 0, flash: 0, grey: 0, t: 0 };
let VW = 320, VH = 180, SC = 2, land = false, B = null;

// ───── 시간 흐름 ─────
let waits = [], tweens = [], fxs = [], parts = [], pops = [];
const wait = ms => new Promise(r => waits.push({ t: ms, r }));
const tween = (o, to, ms, ease = t => t * (2 - t)) => new Promise(r => { const from = {}; for (const k in to) from[k] = o[k]; tweens.push({ o, to, from, t: 0, ms, ease, r }); });
const kill = () => { waits = []; tweens = []; fxs = []; parts = []; pops = []; dlgRes = null; pick = null; };
function advance(dt) {
  for (const w of [...waits]) if ((w.t -= dt) <= 0) { waits.splice(waits.indexOf(w), 1); w.r(); }
  for (const w of [...tweens]) { w.t += dt; const k = Math.min(1, w.t / w.ms), e = w.ease(k); for (const p in w.to) w.o[p] = w.from[p] + (w.to[p] - w.from[p]) * e; if (k >= 1) { tweens.splice(tweens.indexOf(w), 1); w.r(); } }
  fxs = fxs.filter(f => (f.t += dt) < f.d); pops = pops.filter(p => (p.t += dt) < 1000);
  parts = parts.filter(p => { p.t += dt; const s = dt / 1000; p.x += p.vx * s; p.y += p.vy * s; p.vy += p.g * s; return p.t < p.d; });
}
const burst = (x, y, n, cols, o = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (o.v || 60) * (.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g || 0, t: 0, d: (o.d || 500) * (.5 + Math.random() * .7), c: cols[Math.random() * cols.length | 0], s: 1 + (Math.random() * (o.s || 2) | 0) }); } };
const pop = (a, s, c = '#fff') => pops.push({ x: a.x, y: a.y - (a.form ? 92 : SPR[a.k]?.h || 28) - 2, s: String(s), c, t: 0 });

// ───── 화면 크기 ─────
function resize() {
  const a = $('app'), w = a.clientWidth, h = a.clientHeight; land = w > h * 1.15; a.classList.toggle('land', land);
  const s = $('screen'), sw = s.clientWidth, sh = s.clientHeight; if (!sw || !sh) return;
  SC = Math.max(1, Math.round(Math.min(sw / 195, sh / (land && B?.o.count != null ? 240 : 175)) * 2) / 2); VW = Math.ceil(sw / SC); VH = Math.ceil(sh / SC); cv.width = VW; cv.height = VH; cv.style.width = VW * SC + 'px'; cv.style.height = VH * SC + 'px'; cx.imageSmoothingEnabled = false; LC.width = VW; LC.height = VH;
}
const LC = mk(320, 180), lg = LC.getContext('2d');
new ResizeObserver(resize).observe($('app'));

// ───── 입력 ─────
const K = {}, stick = { x: 0, y: 0, id: null };
const DIRK = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
addEventListener('keydown', e => {
  Snd.init(); const ok = ['Enter', 'Space', 'KeyZ'].includes(e.code);
  if (DIRK[e.code]) { K[DIRK[e.code]] = 1; e.preventDefault(); }
  if (dlgRes) { if (ok && !e.repeat) { e.preventDefault(); dlgTap(); } return; }
  const box = !$('over').hidden ? $('over') : !$('menu').hidden ? $('menu') : G.mode === 'battle' ? $('cmd') : G.mode === 'title' ? $('title') : null;
  if (box) {
    const bs = [...box.querySelectorAll('button:not(:disabled)')], i = bs.indexOf(document.activeElement), col = box.id === 'cmd' ? 2 : 1, d = { u: -col, d: col, l: -1, r: 1 }[DIRK[e.code]];
    if (d && bs.length) { bs[i < 0 ? 0 : Math.max(0, Math.min(bs.length - 1, i + d))].focus(); Snd.play('tick'); }
    if (ok) { e.preventDefault(); if (!e.repeat) (i < 0 ? bs[0] : bs[i])?.click(); }
    if (e.code === 'Escape' || e.code === 'KeyX') (box.querySelector('.back') || (box.id === 'menu' && $('mClose')))?.click();
  } else if (ok && !e.repeat) { e.preventDefault(); action(); } else if (e.code === 'Escape' || e.code === 'KeyX') openMenu();
});
addEventListener('keyup', e => { if (DIRK[e.code]) K[DIRK[e.code]] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; endStick(); });
const padEl = $('pad'), nub = $('nub'), base = $('base');
let sx = 0, sy = 0;
const endStick = () => { stick.id = null; stick.x = stick.y = 0; nub.style.transform = base.style.transform = ''; };
padEl.addEventListener('pointerdown', e => { if (dlgRes) return; Snd.init(); e.preventDefault(); padEl.setPointerCapture(e.pointerId); stick.id = e.pointerId; const r = base.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2; if (Math.hypot(e.clientX - mx, e.clientY - my) < r.width * .62) { sx = mx; sy = my; } else { sx = e.clientX; sy = e.clientY; base.style.transform = `translate(${sx - mx}px,${sy - my}px)`; } moveStick(e); });
const moveStick = e => { if (e.pointerId !== stick.id) return; let x = e.clientX - sx, y = e.clientY - sy, d = Math.hypot(x, y), m = 40; if (d > m) { x *= m / d; y *= m / d; } nub.style.transform = `translate(${x}px,${y}px)`; if (d < 9) stick.x = stick.y = 0; else { stick.x = x / Math.hypot(x, y); stick.y = y / Math.hypot(x, y); } };
padEl.addEventListener('pointermove', moveStick); padEl.addEventListener('pointerup', endStick); padEl.addEventListener('pointercancel', endStick);
$('aBtn').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Snd.init(); if (dlgRes) dlgTap(); else action(); });
$('app').addEventListener('pointerdown', e => { Snd.init(); if (dlgRes && !e.target.closest('button')) { e.preventDefault(); dlgTap(); } else if (e.target === cv && G.mode === 'battle') tapFoe(e); else if (e.target === cv && G.mode === 'field' && !busy) action(); });
$('app').addEventListener('contextmenu', e => e.preventDefault());

// ───── 대화 ─────
let dlgRes = null, dlgFull = '', dlgN = 0, dlgWho = '';
let dlgK = '', dlgM = '', dlgF = null;
function face() { const typing = dlgN < dlgFull.length, f = faceOf(dlgK, dlgM, G.t % 3300 < 130, typing && Math.floor(G.t / 95) % 2 === 0); if (f !== dlgF) { dlgF = f; $('face').getContext('2d').drawImage(f, 0, 0); } }
function say(who, text, mood = '') { const k = who === 'knight' ? 'bor' : who; $('dlg').hidden = false; $('dlg').classList.toggle('nar', !who); $('who').textContent = NAME[who] || ''; $('who').hidden = !who; $('face').hidden = !who; dlgFull = text; dlgN = 0; dlgK = who ? k : ''; dlgM = mood; dlgF = null; if (who) face(); dlgWho = who; $('txt').textContent = ''; $('more').hidden = true; return new Promise(r => dlgRes = r); }
function dlgTap() { if (dlgN < dlgFull.length) { dlgN = dlgFull.length; $('txt').textContent = dlgFull; $('more').hidden = false; return; } const r = dlgRes; dlgRes = null; $('dlg').hidden = true; Snd.play('tick'); r(); }
let dlgT = 0; function dlgTick(dt) { if (dlgRes && dlgK) face(); if (!dlgRes || dlgN >= dlgFull.length) return; dlgT += dt; while (dlgT > 26 && dlgN < dlgFull.length) { dlgT -= 26; dlgN++; if (dlgN % 3 === 0) Snd.play('tick'); } $('txt').textContent = dlgFull.slice(0, dlgN); $('more').hidden = dlgN < dlgFull.length; }
const talk = async l => { for (const [w, t, m] of l) await say(w, t, m); };
let toastT; const toast = (s, ms = 2600) => { const e = $('toast'); e.textContent = s; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, ms); };
const fade = async (on, ms = 350, c = '#0c0614') => { const f = $('fade'); f.style.background = c; f.style.transition = `opacity ${ms}ms`; f.style.opacity = on ? 1 : 0; await wait(ms); };

// ───── 능력치와 저장 ─────
const mkHero = (k, lv = 1) => { const h = HEROES[k], s = { lv: 1, exp: 0 }; for (const a of ['hp', 'mp', 'atk', 'mag', 'def', 'spd']) s['m' + a] = h[a]; for (let i = 1; i < lv; i++) grow(k, s); s.hp = s.mhp; s.mp = s.mmp; return s; };
const grow = (k, s) => { s.lv++; for (const a in HEROES[k].grow) s['m' + a] += HEROES[k].grow[a]; };
const need = lv => 28 + lv * 26;
const healAll = (r = 1) => { for (const k of G.party) { const s = G.st[k]; s.hp = Math.min(s.mhp, Math.max(s.hp, 1) + Math.ceil(s.mhp * r)); s.mp = Math.min(s.mmp, s.mp + Math.ceil(s.mmp * r)); } };
let mem = null;
const readSave = () => { try { return JSON.parse(localStorage.getItem(SKEY)) || mem; } catch (e) { return mem; } };
function save() { const a = G.acts[0]; mem = JSON.parse(JSON.stringify({ map: G.mapId, x: a.x / T, y: a.y / T, dir: a.dir, F, party: G.party, guest: G.guest, st: G.st, items: G.items, time: G.time })); try { localStorage.setItem(SKEY, JSON.stringify(mem)); } catch (e) { } }
async function loadSave(s) { kill(); B = null; busy = 1; G.grey = G.wave = 0; F = { ...s.F }; Object.assign(G, JSON.parse(JSON.stringify({ party: s.party, guest: s.guest, st: s.st, items: s.items, time: s.time }))); ui('field'); setMap(s.map, s.x, s.y, s.dir || 'down'); await fade(0); busy = 0; }

// ───── 지도 이동 ─────
let busy = 0;
const actor = (k, x, y, dir = 'down') => ({ k, x, y, dir, f: 0, w: 0 });
function setMap(id, x, y, dir) {
  const M = G.M = MAPS[id](); G.mapId = id; M.img = paintGround(M); if (M.dead) M.dead = 0; const ks = [...G.party, ...(G.guest ? [G.guest] : [])]; G.acts = ks.map(k => actor(k, x * T, y * T, dir));
  G.hist = Array.from({ length: 80 }, () => ({ x: x * T, y: y * T, dir }));
  for (const g of M.groups) { const P = FPOS[g.types.length]; g.foes = g.types.map((t, i) => Object.assign(actor(t, g.x + P[i][0] * .8 - 14, g.y + P[i][1], 'left'), { ph: i * 1.7 })); }
  Snd.music(M.music); camTo(true); objective(); 
}
async function goTo(id, x, y, dir) { busy++; await fade(1); setMap(id, x, y, dir); save(); toast(G.M.name, 1800); await fade(0); busy--; }
const enterHome = () => { Snd.play('door'); return goTo('home', 6.5, 9.4, 'up'); };
function objective() {
  const s = !F.gone ? (F.candy ? '미나와 함께 모닥불로 가자' : '사과 사탕을 사러 가자') : !F.gate ? '집으로 돌아가 어머니를 만나자' : !F.sera ? '북쪽 숲을 지나 종탑으로 가자' : !F.bor ? '안개 숲 북쪽의 다리로 가자' : !F.puzzle ? '종탑의 문을 열 방법을 찾자' : !F.end ? '종탑 꼭대기로 올라가자' : ''; $('obj').textContent = s; $('obj').hidden = !s;
}
function goal() { const v = { village: !F.gone ? (F.candy ? [15.5, 11.6] : [11, 9.6]) : !F.gate ? [7.5, 7.6] : [15.5, .8], home: !F.gate ? [8, 3] : null, tower: F.puzzle ? [9.5, 3] : [11.6, 14.4], bridge: F.bor ? [12.5, 5] : null }[G.mapId]; return v; }
function blocked(x, y, M = G.M) { for (const [a, b] of [[-5, -5], [5, -5], [-5, 0], [5, 0]]) { const X = Math.floor((x + a) / T), Y = Math.floor((y + b) / T); if (X < 0 || Y < 0 || X >= M.w || Y >= M.h || M.sol[Y * M.w + X]) return true; } for (const [a, b, w, h] of M.boxes) if (x + 5 > a && x - 5 < a + w && y > b && y - 5 < b + h) return true; for (const n of M.npcs) if (!n.ghost && Math.abs(n.x - x) < 11 && Math.abs(n.y - y) < 7) return true; return false; }
function nearAct() { const a = G.acts[0]; let best = null, bd = 1e9; const V = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[a.dir]; for (const o of [...G.M.npcs.filter(n => n.talk), ...G.M.acts]) { const dx = o.x - a.x, dy = o.y - a.y, d = Math.hypot(dx, dy) - (dx * V[0] + dy * V[1] > 0 ? 6 : 0); if (Math.hypot(dx, dy) < (o.r || o.reach || 24) && d < bd) { bd = d; best = o; } } return best; }
async function run(fn) { busy++; try { await fn(); } finally { busy--; } objective(); }
function action() { if (busy || G.mode !== 'field') return; const o = nearAct(); if (!o) return; Snd.play('ok'); run(async () => { if (o.talk) { const a = G.acts[0], d = o.dir; if (o.k !== 'bell') o.dir = Math.abs(a.x - o.x) > Math.abs(a.y - o.y) ? (a.x < o.x ? 'left' : 'right') : a.y < o.y ? 'up' : 'down'; await o.talk(o); o.dir = d; } else await o.fn(); }); }
const face2 = (a, b) => a.dir = Math.abs(a.x - b.x) > Math.abs(a.y - b.y) ? (b.x < a.x ? 'left' : 'right') : b.y < a.y ? 'up' : 'down';
async function walk(a, x, y, ms) { const X = x * T, Y = y * T, d = Math.hypot(X - a.x, Y - a.y); if (d < 1) return; face2(a, { x: X, y: Y }); a.anim = 1; await tween(a, { x: X, y: Y }, ms || d * 13, t => t); a.anim = 0; a.f = 0; }
function rebuild() { const p = G.acts.map(a => ({ x: a.x, y: a.y })).reverse(), h = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < GAP; j++) h.push({ x: p[i].x + (p[i + 1].x - p[i].x) * j / GAP, y: p[i].y + (p[i + 1].y - p[i].y) * j / GAP, dir: G.acts[0].dir }); h.push({ ...p[p.length - 1], dir: G.acts[0].dir }); while (h.length < 60) h.unshift({ ...h[0] }); G.hist = h; }
const GAP = 13;
function field(dt) {
  const a = G.acts[0]; let x = (K.r ? 1 : 0) - (K.l ? 1 : 0) + stick.x, y = (K.d ? 1 : 0) - (K.u ? 1 : 0) + stick.y; const l = Math.hypot(x, y);
  if (l > .2) {
    x /= l; y /= l; const v = 88 * dt / 1000; if (Math.abs(x) > Math.abs(y) * 1.05) a.dir = x > 0 ? 'right' : 'left'; else if (Math.abs(y) > Math.abs(x) * 1.05) a.dir = y > 0 ? 'down' : 'up';
    const ox = a.x, oy = a.y; if (!blocked(a.x + x * v, a.y)) a.x += x * v; else if (!y || Math.abs(y) < .3) { for (const s of [-1, 1]) if (!blocked(a.x + x * v, a.y + s * 5)) { if (!blocked(a.x, a.y + s * v)) a.y += s * v * .7; break; } }
    if (!blocked(a.x, a.y + y * v)) a.y += y * v; else if (!x || Math.abs(x) < .3) { for (const s of [-1, 1]) if (!blocked(a.x + s * 5, a.y + y * v)) { if (!blocked(a.x + s * v, a.y)) a.x += s * v * .7; break; } }
    const mv = Math.hypot(a.x - ox, a.y - oy); G.acts.forEach(q => q.anim = mv > .1);
    if (mv > .1) { G.mv = (G.mv || 0) + mv; const L = G.hist[G.hist.length - 1], dd = Math.hypot(a.x - L.x, a.y - L.y); if (dd >= 1.4) { G.hist.push({ x: a.x, y: a.y, dir: a.dir }); if (G.hist.length > 90) G.hist.shift(); } }
  } else G.acts.forEach(q => q.anim = 0);
  G.acts.slice(1).forEach((q, i) => { const h = G.hist[Math.max(0, G.hist.length - 1 - GAP * (i + 1))]; q.x += (h.x - q.x) * Math.min(1, dt / 60); q.y += (h.y - q.y) * Math.min(1, dt / 60); q.dir = h.dir; });
  for (const z of G.M.zones) if (a.x > z.x && a.x < z.x + z.w && a.y > z.y && a.y < z.y + z.h) { run(z.fn); return; }
  for (const g of G.M.groups) if (Math.hypot(a.x - g.x, a.y - g.y) < 42 || g.foes.some(f => Math.hypot(a.x - f.x, a.y - f.y) < 22)) { run(() => fight(g)); return; }
}
async function fight(g) { Snd.play('clang'); G.flash = 1; await battle({ cx: g.x, cy: g.y, foes: g.foes }); F['k_' + g.id] = 1; G.M.groups = G.M.groups.filter(q => q !== g); save(); }

// ───── 그리기 ─────
function camTo(now) {
  const M = G.M; if (!M) return; let x, y; if (B) { x = B.cx; y = B.cy - 12 + (land ? $('deck').offsetHeight / 2 / SC : 0); } else if (G.focus) { x = G.focus.x; y = G.focus.y - 12; } else { x = G.acts[0].x; y = G.acts[0].y - 14; }
  x -= VW / 2; y -= VH / 2; if (!B) { const W = M.w * T, H = M.h * T; x = W < VW ? (W - VW) / 2 : Math.max(0, Math.min(W - VW, x)); y = H < VH ? (H - VH) / 2 : Math.max(0, Math.min(H - VH, y)); } const k = now ? 1 : B || G.focus || busy ? .08 : .2; G.cam.x += (x - G.cam.x) * k; G.cam.y += (y - G.cam.y) * k;
}
function drawActor(a, X, Y) {
  if (a.hide) return; if (a.form) { drawGiant(a, X, Y); if (a.form > .5) return; }
  const S = SPR[a.k], mn = S.side[2] === S.side[0]; if (a.anim) a.w = (a.w || 0) + 1; const ph = a.anim ? [1, 0, 2, 0][Math.floor(a.w / 8) % 4] : a.ph !== undefined ? Math.floor(G.t / 420 + a.ph) % 2 : 0, breath = !a.anim && !a.ko && a.k !== 'bell' ? Math.floor(G.t / 420 + a.x) % 2 : 0;
  const L = a.dir === 'left', act = S.act && B && !a.anim && !a.ko && (a.pose === 'win' || L || a.dir === 'right') ? S.act[a.pose || 'ready'] : null, base = S[a.dir][mn || a.anim ? ph : 0], im = act ? (L && a.pose !== 'win' ? act.fl = act.fl || flip(act.im) : act.im) : base, w = im.width, h = im.height, oy = h - 2;
  const x = Math.round(a.x - X), y = Math.round(a.y - Y), al = a.al ?? 1; let rl = null;
  if (a.k !== 'bell' && !a.ko && al > .5) rl = castShadow(im, x, y, X, Y, oy);
  cx.globalAlpha = al * .4; cx.fillStyle = '#12081e'; const sw = a.k === 'bell' ? 24 : w > 40 ? 15 : 9; if (a.k !== 'bell') { cx.fillRect(x - sw, y - 2, sw * 2, 3); cx.fillRect(x - sw + 2, y - 3, sw * 2 - 4, 5); } cx.globalAlpha = al;
  if (a.ko) { cx.save(); cx.translate(x, y - 6); cx.rotate(-Math.PI / 2); cx.drawImage(im, -w / 2 | 0, -h / 2 | 0); cx.restore(); cx.globalAlpha = 1; return; }
  if (a.swing) { cx.save(); cx.translate(x, y - oy); cx.rotate(a.swing); cx.drawImage(im, -w >> 1, 0); cx.restore(); cx.globalAlpha = 1; return; }
  const armed = (B || a.wep) && ARM[a.k], wp = f => { if (!armed) return; if (act) drawWeapon(cx, a.k, a.pose, x + (act.hx - (w >> 1)) * (L && a.pose !== 'win' ? -1 : 1), y - oy + act.hy + (f ? breath : 0), act.a, L); else if (a.anim || a.wep) drawWeapon(cx, a.k, '', x + (L ? -8 : 8), y - 13, 65, L); };
  const sq = a.sq || 0; if (sq) { cx.save(); cx.translate(x, y); cx.scale(1 + sq, 1 - sq); cx.drawImage(im, -(w >> 1), -oy); cx.restore(); }
  else if (breath && !mn) { const cut = h - 17; cx.drawImage(im, 0, 0, w, cut, x - (w >> 1), y - oy + 1, w, cut); cx.drawImage(im, 0, cut, w, h - cut, x - (w >> 1), y - oy + cut, w, h - cut); } else cx.drawImage(im, x - (w >> 1), y - oy);
  if (rl && al > .9 && !sq) { cx.globalAlpha = Math.min(.85, rl.k * 1.3); cx.drawImage(rim(im)[rl.s ? 1 : 0], x - (w >> 1), y - oy + (breath && !mn ? 1 : 0)); cx.globalAlpha = 1; }
  wp(1);
  if (a.hit > 0) { a.hit -= 16; if (Math.floor(a.hit / 60) % 2 === 0) { const t = drawActor.c || (drawActor.c = mk(60, 76)), q = t.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, 60, 76); cx.drawImage(t, 0, 0, w, h, x - (w >> 1), y - oy, w, h); } }
  if (a.shield) { const k = Math.sin(G.t / 160) * .3 + .7; light(cx, x - 6, y - 18, 34, '#58b8f0', k * .6); cx.strokeStyle = '#c8f4ff'; cx.lineWidth = 2; cx.globalAlpha = k; cx.beginPath(); cx.arc(x - 2, y - 18, 25, 1.9, 4.4); cx.stroke(); cx.lineWidth = 1; cx.beginPath(); cx.arc(x - 2, y - 18, 29, 2.1, 4.2); cx.stroke(); cx.globalAlpha = 1; }
  cx.globalAlpha = 1;
}
function fire(x, y) { const g = cx; g.fillStyle = '#4a2c30'; g.fillRect(x - 12, y - 4, 24, 4); g.fillStyle = '#7a4a38'; g.fillRect(x - 10, y - 6, 20, 3); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#8b8090' : '#6f6480'; g.fillRect(x - 14 + i * 3, y - 1 + (i % 3 === 0 ? 0 : 1), 3, 3); } [['#d8442c', 10, 24], ['#f08a34', 7, 17], ['#ffd868', 4, 10]].forEach(([c, w, h], k) => { g.fillStyle = c; for (let j = 0; j < h; j++) { const q = j / h, a = Math.max(0, Math.round(w * (1 - q) ** .8 * (.85 + .25 * Math.sin(G.t / 90 + j * .6 + k)))), o = Math.round(Math.sin(G.t / 120 + j * .35 + k) * q * 3); g.fillRect(x - a + o, y - 5 - j, a * 2, 1); } }); if (Math.random() < .25) parts.push({ x: x + G.cam.x + Math.random() * 12 - 6, y: y + G.cam.y - 22, vx: Math.random() * 14 - 7, vy: -26, g: 0, t: 0, d: 1400, c: '#ffb050', s: 1 }); }
const cloud = (() => { const c = mk(256, 128), g = c.getContext('2d'); for (let y = 0; y < 128; y += 2) for (let x = 0; x < 256; x += 2) { const u = Math.min(x, 256 - x) / 26, n = noise(x / 30, y / 15, 70) * .6 + noise(x / 12, y / 8, 71) * .4, a = Math.max(0, n - .48) * Math.min(1, u) * Math.min(1, Math.min(y, 128 - y) / 20); if (a > 0) { g.fillStyle = `rgba(190,200,230,${Math.round(a * 9) / 9 * 1.1})`; g.fillRect(x, y, 2, 2); } } return c; })();
function draw() {
  if (G.mode === 'title') { paintTitle(cx, VW, VH, G.t); return; }
  const M = G.M; if (!M) return; camTo(); let X = Math.round(G.cam.x), Y = Math.round(G.cam.y); if (G.shake > 0 && !RM) { X += (Math.random() * G.shake * 2 - G.shake) | 0; Y += (Math.random() * G.shake * 2 - G.shake) | 0; }
  cx.fillStyle = M.bg; cx.fillRect(0, 0, VW, VH);
  if (M.sky) nightSky(X, Y);
  cx.drawImage(M.img, -X, -Y);
  if (M.sky) { cx.fillStyle = '#3a3052'; for (let x = 1; x < M.w - 1; x++) { let y = M.h - 1; while (y > 0 && M.g[y * M.w + x] === 'v') y--; if (y > 0) { cx.fillStyle = x % 2 ? '#3a3052' : '#443a5e'; cx.fillRect(x * T - X, (y + 1) * T - Y, T, 40); cx.fillStyle = '#6f668a'; cx.fillRect(x * T - X, (y + 1) * T - Y, T, 3); } } }
  const L = [], vis = o => o.x > X - 60 && o.x < X + VW + 60 && o.y > Y - 10 && o.y < Y + VH + 80;
  for (const o of M.objs) if (vis(o)) { if (o.y0) cx.drawImage(o.im, o.x - (o.im.width >> 1) - X, o.y - o.im.height - Y); else L.push({ y: o.y, o }); }
  for (const a of [...M.npcs, ...G.acts.filter((a, i) => !i || B || busy || Math.hypot(a.x - G.acts[0].x, a.y - G.acts[0].y) > 5).reverse(), ...M.groups.flatMap(g => g.foes)]) L.push({ y: a.y, a }); if (M.fire) L.push({ y: M.fire.y, f: 1 }); if (M.saves) L.push({ y: M.saves.y, s: 1 });
  L.sort((p, q) => p.y - q.y);
  for (const e of L) if (e.a) drawActor(e.a, X, Y); else if (e.f) fire(M.fire.x - X | 0, M.fire.y - Y | 0); else if (e.s) { const x = M.saves.x - X | 0, y = M.saves.y - Y | 0, b = Math.round(Math.sin(G.t / 500) * 2); cx.fillStyle = '#6f668a'; cx.fillRect(x - 9, y - 5, 18, 5); cx.fillStyle = '#9a91ae'; cx.fillRect(x - 7, y - 8, 14, 3); for (let j = 0; j < 14; j++) { const w = j < 7 ? j : 13 - j; cx.fillStyle = '#3f98b8'; cx.fillRect(x - w, y - 26 + j + b, w * 2, 1); cx.fillStyle = '#a8f0f0'; cx.fillRect(x - w, y - 26 + j + b, w, 1); } }
  else { const o = e.o, im = o.im, x = o.x - X, y = o.y - Y; if (im.tree || im.house) { cx.fillStyle = 'rgba(18,8,34,.32)'; const w = im.house ? im.width / 2 : 20; for (let j = 0; j < (im.house ? 7 : 11); j++) { const q = im.house ? w - 2 - j : w * Math.sin((j + 1) / 12 * 3.14) | 0; cx.fillRect(x - q + 4, y - (im.house ? 0 : 6) + j, q * 2, 1); } } else if (o.box) { cx.fillStyle = 'rgba(18,8,34,.3)'; cx.fillRect(x - (im.width >> 1) + 2, y - 2, im.width, 4); } if (o.swing) { cx.save(); cx.translate(x, y - im.height); cx.rotate(o.swing); cx.drawImage(im, -im.width >> 1, 0); cx.restore(); } else { const hid = im.tree && [...G.acts, ...(B ? B.foes.map(u => u.a) : [])].some(a => a.y < o.y && a.y > o.y - 74 && Math.abs(a.x - o.x) < 30); o.al = (o.al ?? 1) + ((hid ? (B ? .14 : .3) : 1) - (o.al ?? 1)) * .15; cx.globalAlpha = o.al; if (im.tree) { const s = Math.round(Math.sin(G.t / 1100 + o.x * .05 + o.y * .02) * .9), c = im.height - 26; cx.drawImage(im, 0, 0, im.width, c, x - (im.width >> 1) + s, y - im.height, im.width, c); cx.drawImage(im, 0, c, im.width, 26, x - (im.width >> 1), y - 26, im.width, 26); } else cx.drawImage(im, x - (im.width >> 1), y - im.height + (o.dy || 0)); cx.globalAlpha = 1; } }
  if (M.flags) M.flags.forEach(([a, b, c, d]) => { const n = 9; for (let i = 0; i <= n; i++) { const t = i / n, x = (a + (c - a) * t) * T - X | 0, y = (b + (d - b) * t) * T + Math.sin(t * 3.14) * 9 - Y | 0; cx.fillStyle = '#4a3a4c'; cx.fillRect(x - 5, y, 10, 1); cx.fillStyle = ['#e2543f', '#f0c860', '#4aa8a0', '#f3e4c4'][i % 4]; for (let j = 0; j < 5; j++) cx.fillRect(x - 2 + (j >> 1), y + 1 + j, 5 - (j >> 1) * 2, 1); } });
  // 조명
  lg.globalCompositeOperation = 'source-over'; lg.fillStyle = M.amb; lg.fillRect(0, 0, VW, VH); lg.globalCompositeOperation = 'lighter';
  for (const l of M.lights) { const x = l.x - X, y = l.y - Y, r = l.r; if (x < -r || y < -r || x > VW + r || y > VH + r) continue; const k = l.fl && !RM ? Math.sin(G.t / 130 + l.x) * l.fl | 0 : 0; lg.globalAlpha = F.gone && G.mapId === 'village' ? .5 : .75; lg.drawImage(lightSprite(r, l.c), x - r - k | 0, y - r - k | 0, r * 2 + k * 2, r * 2 + k * 2); } lg.globalAlpha = 1;
  cx.globalCompositeOperation = 'multiply'; cx.drawImage(LC, 0, 0); cx.globalCompositeOperation = 'source-over';
  if (M.fog) { cx.globalAlpha = B ? .16 : .3; const ox = (G.t / 70 + X * 1.1) % 256, oy = Y * 1.05 % 128; for (let y = -oy - 128; y < VH; y += 128) for (let x = -ox - 256; x < VW; x += 256) cx.drawImage(cloud, x | 0, y | 0); cx.globalAlpha = 1; }
  for (const f of fxs) f.draw(cx, f.t / f.d, X, Y); for (const p of parts) { cx.fillStyle = p.c; cx.fillRect(p.x - X | 0, p.y - Y | 0, p.s, p.s); }
  bloom(); wave(); atmos(X, Y);
  // 안내 표시
  if (G.mode === 'field' && !busy) { const g = goal(); if (g) { const x = g[0] * T - X | 0, y = g[1] * T - Y - 6 + Math.round(Math.sin(G.t / 220) * 2) | 0; for (let j = 0; j < 6; j++) { cx.fillStyle = OUT; cx.fillRect(x - 7 + j, y + j - 1, 14 - j * 2, 3); } for (let j = 0; j < 5; j++) { cx.fillStyle = '#ffe08a'; cx.fillRect(x - 5 + j, y + j, 10 - j * 2, 1); } } const o = nearAct(), lb = o ? o.talk ? '말하기' : o.label : ''; if ($('aBtn').dataset.l !== lb) { $('aBtn').dataset.l = lb; $('aBtn').textContent = lb || '확인'; $('aBtn').classList.toggle('on', !!lb); } if (o) { const x = G.acts[0].x - X | 0, y = G.acts[0].y - Y - 52 | 0; cx.fillStyle = OUT; cx.fillRect(x - 5, y - 1, 11, 9); cx.fillStyle = '#fff2d0'; cx.fillRect(x - 4, y, 9, 7); cx.fillStyle = '#c8443c';[-2, 0, 2].forEach(i => cx.fillRect(x + i, y + 3, 1, 2)); } }
  if (B) { drawBattle(X, Y); drawCut(); }
  cx.font = '12px Galmuri11,monospace'; cx.textAlign = 'center'; for (const p of pops) { const y = p.y - Y - Math.min(12, p.t / 18) | 0, x = p.x - X | 0; cx.fillStyle = OUT; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) cx.fillText(p.s, x + a, y + b); cx.fillStyle = p.c; cx.fillText(p.s, x, y); }
  if (G.grey > 0) { cx.globalCompositeOperation = 'saturation'; cx.globalAlpha = G.grey; cx.fillStyle = '#808080'; cx.fillRect(0, 0, VW, VH); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
  if (G.flash > 0) { cx.globalAlpha = Math.min(1, G.flash) * (RM ? .25 : .8); cx.fillStyle = '#fff2e0'; cx.fillRect(0, 0, VW, VH); cx.globalAlpha = 1; }
}
// 분위기: 물결 반짝임, 낙엽, 반딧불, 빛줄기, 가장자리 어둠
let vig = null, rays = null;
function atmos(X, Y) {
  const M = G.M, t = G.t; if (G.mapId === 'bridge') for (let i = 0; i < 46; i++) { const x = hash(i, 1, 80) * M.w * T - X | 0, y = 5.6 * T + hash(i, 2, 80) * 6 * T - Y | 0, k = Math.sin(t / 420 + i * 1.7), gx = (x + X) / T; if (k > .35 && M.g[Math.floor((y + Y) / T) * M.w + Math.floor(gx)] === 'w') { cx.fillStyle = k > .8 ? '#e0fcff' : '#7cc4d8'; cx.fillRect(x - (k * 5 | 0), y, k * 10 | 0, 1); } }
  if (M.pal && !RM) for (let i = 0; i < (M.pal === 'village' ? 16 : 14); i++) {
    if (M.pal === 'village') { const x = (hash(i, 3) * 400 + t / 55 * (1 + hash(i, 4)) + Math.sin(t / 700 + i) * 12 - X * .9) % (VW + 20), y = (hash(i, 5) * 400 + t / 38 * (.6 + hash(i, 6)) - Y * .9) % (VH + 20), f = Math.sin(t / 260 + i) > 0; cx.fillStyle = ['#e87844', '#f4c05a', '#c04a40'][i % 3]; const a = ((x + VW + 20) % (VW + 20)) - 10 | 0, b = ((y + VH + 20) % (VH + 20)) - 10 | 0; cx.fillRect(a, b, f ? 3 : 2, f ? 1 : 2); cx.fillRect(a + 1, b + 1, 2, 1); }
    else { const x = hash(i, 3) * M.w * T + Math.sin(t / 1300 + i * 2) * 22 - X | 0, y = hash(i, 5) * M.h * T + Math.cos(t / 1000 + i * 3) * 14 - Y | 0, k = Math.sin(t / 500 + i * 4); if (k > -.2) { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .35 + k * .3; cx.drawImage(lightSprite(9, '#6ad8b0'), x - 9, y - 9); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.fillStyle = '#e8ffd0'; cx.fillRect(x, y, 1, 1); } }
  }
  if (M.pal === 'forest') { if (!rays) { rays = mk(420, 260); const g = rays.getContext('2d'); for (let y = 0; y < 260; y += 2) for (let x = 0; x < 420; x += 2) { const u = x + y * .55, v = noise(u / 26, 3, 88); if (v > .58) { g.fillStyle = `rgba(170,200,255,${((v - .58) * .55 * (1 - y / 270)).toFixed(2)})`; g.fillRect(x, y, 2, 2); } } } cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = (B ? .3 : .6) + Math.sin(t / 1800) * .15; cx.drawImage(rays, 0, 0, 420, 260, 0, 0, Math.max(VW, 420), Math.max(VH, 260)); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
  if (!vig || vig.width !== VW || vig.height !== VH) { vig = mk(VW, VH); const g = vig.getContext('2d'); for (let y = 0; y < VH; y += 2) for (let x = 0; x < VW; x += 2) { const d = Math.hypot((x / VW - .5) * 1.7, (y / VH - .5) * 1.7) - .62 + ((x + y) / 2 % 2) * .03; if (d > 0) { g.fillStyle = `rgba(20,6,38,${Math.min(.5, Math.round(d * 12) / 12 * .85)})`; g.fillRect(x, y, 2, 2); } } } cx.drawImage(vig, 0, 0);
}
let last = 0;
function update(dt) {
  G.t += dt; if (G.mode !== 'title') G.time += dt; dlgTick(dt); advance(dt); G.shake = Math.max(0, G.shake - dt / 45); G.flash = Math.max(0, G.flash - dt / 260);
  if (G.mode === 'field' && !busy && $('menu').hidden) field(dt); for (const o of G.M?.objs || []) if (o.sw0) { o.sw0 = Math.max(0, o.sw0 - dt / 1400); o.swing = Math.sin(G.t / 90) * .35 * o.sw0; } if (B) B.dt = dt;
}
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(50, t - last); last = t; if (!G.hold) update(dt); draw(); }
function ui(m) { G.mode = m; $('app').dataset.mode = m; $('title').hidden = m !== 'title'; $('hud').hidden = m === 'title'; $('fieldPad').hidden = m !== 'field'; $('bat').hidden = m !== 'battle'; $('menu').hidden = true; $('over').hidden = true; resize(); }

// ───── 메뉴 ─────
const bar = (v, m, c) => `<i class="bar ${c}"><b style="width:${Math.max(0, v / m * 100)}%"></b></i>`;
let mItem = null;
function openMenu() { if (busy || G.mode !== 'field') return; mItem = null; Snd.play('ok'); $('menu').hidden = false; drawMenu(); }
function drawMenu() {
  $('mParty').innerHTML = G.party.map(k => { const s = G.st[k], h = HEROES[k]; return `<button class="mem" data-k="${k}" ${mItem ? '' : 'tabindex="-1"'}><b>${h.name}</b><span>레벨 ${s.lv}</span>${bar(s.hp, s.mhp, 'hp')}<span>체력 ${Math.ceil(s.hp)}/${Math.floor(s.mhp)}</span>${bar(s.mp, s.mmp, 'mp')}<span>마력 ${Math.floor(s.mp)}/${Math.floor(s.mmp)}</span><small>공격 ${Math.floor(s.matk)} · 마법 ${Math.floor(s.mmag)} · 방어 ${Math.floor(s.mdef)} · 다음 레벨까지 ${need(s.lv) - s.exp}</small><small>${h.skills.map(i => SKILLS[i].name).join(', ')}</small></button>`; }).join('');
  $('mItems').innerHTML = Object.keys(ITEMS).filter(i => G.items[i] > 0).map(i => `<button data-i="${i}" ${ITEMS[i].tgt === 'ko' ? 'disabled' : ''} class="${mItem === i ? 'sel' : ''}"><b>${ITEMS[i].name} ×${G.items[i]}</b><small>${ITEMS[i].desc}${ITEMS[i].tgt === 'ko' ? ' (전투 중 사용)' : ''}</small></button>`).join('') || '<p>아직 가진 물건이 없다.</p>';
  $('mKeep').textContent = [F.bellCharm && '나무 방울: 미나가 깎아 준 작은 방울', F.gate && !F.c_sword && '아버지의 검', F.c_sword && '수확의 검: 공격력 +5'].filter(Boolean).join(' / '); $('mTip').textContent = mItem ? '누구에게 쓸까요? 이름을 누르세요.' : '';
}
$('menu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) { mItem = mItem === b.dataset.i ? null : b.dataset.i; Snd.play('tick'); drawMenu(); } else if (b.dataset.k && mItem) { const s = G.st[b.dataset.k]; if (mItem === 'potion' ? s.hp >= s.mhp : s.mp >= s.mmp) { Snd.play('no'); $('mTip').textContent = '이미 가득 차 있습니다.'; return; } if (mItem === 'potion') s.hp = Math.min(s.mhp, s.hp + 60); else s.mp = Math.min(s.mmp, s.mp + 20); if (--G.items[mItem] <= 0) mItem = null; Snd.play('heal'); drawMenu(); } });
$('mClose').onclick = () => { $('menu').hidden = true; Snd.play('tick'); }; $('mTitle').onclick = () => { save(); toTitle(); };
$('menuBtn').onclick = e => { e.currentTarget.blur(); openMenu(); };
$('sndBtn').onclick = e => { Snd.init(); const on = Snd.toggle(); $('sndBtn').textContent = on ? '소리 켬' : '소리 끔'; e.currentTarget.blur(); };
function toTitle() { kill(); B = null; busy = 0; G.grey = 0; $('dlg').hidden = true; $('ending').hidden = true; $('count').hidden = true; $('fade').style.opacity = 0; ui('title'); Snd.music('title'); const s = readSave(); $('contBtn').hidden = !s; $('newBtn').textContent = s ? '처음부터' : '모험 시작'; $('sure').hidden = true; }
$('newBtn').onclick = () => { Snd.init(); if (readSave() && $('sure').hidden) { $('sure').hidden = false; $('newBtn').textContent = '네, 처음부터 시작'; return; } Snd.play('ok'); newGame(); };
$('contBtn').onclick = async () => { Snd.init(); Snd.play('ok'); const s = readSave(); kill(); await fade(1); loadSave(s); };
$('endBtn').onclick = toTitle;
// 안드로이드 앱의 뒤로 가기: 닫을 창이 있으면 닫고 true
window.appBack = () => { if (!$('menu').hidden) { $('mClose').click(); return true; } const b = $('cmd').querySelector('.back'); if (G.mode === 'battle' && b) { b.click(); return true; } return false; };
