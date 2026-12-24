// 전투: 맵 위에서 바로 벌어지는 시간 게이지 턴제
'use strict';
const FPOS = { 1: [[50, 4]], 2: [[42, -16], [58, 20]], 3: [[38, -26], [62, 0], [42, 26]] }, HPOS = { 1: [[-48, 2]], 2: [[-40, -15], [-58, 18]], 3: [[-36, -25], [-60, 1], [-42, 28]] };
let pick = null; // {list, res} 대상 고르는 중
const el = (h, c) => { const e = document.createElement(h); if (c) e.className = c; return e; };
const alive = u => u.hp > 0;
const foes = () => B.foes.filter(alive), allies = () => B.ally.filter(alive), realFoes = () => foes().filter(u => u.type !== 'bell');

async function battle(o) {
  B = { cx: o.cx, cy: o.cy, o, foes: [], ally: [], count: null }; for (const a of G.acts) a.anim = 0;
  const setup = () => {
    B.foes = o.foes.map((a, i) => { const f = FOES[a.type || a.k]; a.al = 1; a.ko = 0; a.shield = 0; a.pose = a.rest = ''; a.sq = 0; return { a, type: a.type || a.k, name: f.name + (o.foes.filter(q => q.k === a.k).length > 1 ? ' ' + 'ABC'[o.foes.slice(0, i).filter(q => q.k === a.k).length] : ''), hp: f.hp, mhp: f.hp, f, atk: f.atk, mag: f.atk, def: f.def, spd: f.spd, g: Math.random() * 35, turn: 0 }; });
    B.ally = G.party.map(k => { const s = G.st[k], a = G.acts.find(q => q.k === k); a.ko = 0; a.pose = a.rest = ''; return { a, k, hero: 1, name: HEROES[k].name, s, get hp() { return s.hp; }, set hp(v) { s.hp = v; }, get mhp() { return s.mhp; }, get atk() { return s.matk; }, get mag() { return s.mmag; }, get def() { return s.mdef; }, get spd() { return s.mspd; }, g: 35 + Math.random() * 40 }; }); B.count = o.count ?? null; B.phase = 1; B.taunt = null;
  };
  const bag = { ...G.items }; setup(); ui('battle'); drawParty(); $('cmd').innerHTML = ''; hint(''); Snd.music(o.boss ? 'boss' : 'battle');
  const HP = HPOS[B.ally.length], FP = o.pos || FPOS[o.foes.length], mv = [];
  B.ally.forEach((u, i) => { const [x, y] = HP[i]; u.hx = o.cx + x; u.hy = o.cy + y; mv.push(walk(u.a, u.hx / T, u.hy / T, 420).then(() => u.a.dir = 'right')); });
  B.foes.forEach((u, i) => { const [x, y] = u.type === 'bell' ? [u.a.x - o.cx, u.a.y - o.cy] : FP[i]; u.hx = o.cx + x; u.hy = o.cy + y; if (u.type !== 'bell') mv.push(walk(u.a, u.hx / T, u.hy / T, 420).then(() => u.a.dir = 'left')); });
  await Promise.all(mv); if (o.start) await o.start(B);
  while (true) {
    if (!realFoes().length) break;
    if (!allies().length) { await lose(o, setup, bag); continue; }
    if (o.check && await o.check(B)) continue;
    const rd = allies().filter(u => u.g >= 100), r = rd.find(u => !u.wait);
    if (r) { await heroTurn(r); continue; }
    if (rd.length && rd.length === allies().length) { rd.forEach(u => u.wait = 0); continue; }
    const e = foes().find(u => u.g >= 100); if (e) { await foeTurn(e); continue; }
    await wait(1); const k = .0042 * Math.min(60, B.dt || 16); for (const u of [...allies(), ...foes()]) u.g = Math.min(100, u.g + u.spd * k); drawParty();
  }
  await win(o);
}
function hint(s) { $('hint').textContent = s; $('hint').hidden = !s; }
function drawParty() {
  const p = $('party'); if (p.children.length !== B.ally.length) { p.innerHTML = B.ally.map(() => '<div class="card"><b></b><i class="bar hp"><b></b></i><span></span><i class="bar mp"><b></b></i><span></span><i class="bar tm"><b></b></i></div>').join(''); }
  B.ally.forEach((u, i) => { const c = p.children[i].children, set = (e, v) => { if (e.textContent !== v) e.textContent = v; }; p.children[i].classList.toggle('now', B.now === u); p.children[i].classList.toggle('ko', !alive(u)); p.children[i].classList.toggle('full', u.g >= 100); set(c[0], u.name + (u.seal ? ' (봉인)' : u.guard ? ' (방어)' : '')); c[1].firstChild.style.width = Math.max(0, u.hp / u.mhp * 100) + '%'; set(c[2], `체력 ${Math.max(0, Math.ceil(u.hp))}`); c[3].firstChild.style.width = u.s.mp / u.s.mmp * 100 + '%'; set(c[4], `마력 ${Math.floor(u.s.mp)}`); c[5].firstChild.style.width = u.g + '%'; });
}
function choose(list, back) { // list: [{t, d, off}] → 번호, 뒤로 = -1
  return new Promise(res => { const c = $('cmd'); c.innerHTML = ''; c.scrollTop = 0; const done = i => { pick = null; Snd.play(i < 0 ? 'tick' : 'ok'); c.innerHTML = ''; res(i); }; list.forEach((o, i) => { const b = el('button', o.c); b.textContent = o.t; if (o.d) { const s = el('small'); s.textContent = o.d; b.append(s); } b.disabled = !!o.off; b.onclick = () => done(i); c.append(b); }); if (back) { const b = el('button', 'back'); b.textContent = '뒤로'; b.onclick = () => done(-1); c.append(b); } pick = { done, list }; if (land && matchMedia('(hover:hover)').matches) c.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); });
}
async function target(t, u) {
  if (t === 'self') return [u]; if (t === 'all') return foes(); const L = t === 'foe' ? foes() : t === 'ko' ? B.ally.filter(q => !alive(q)) : allies(); if (!L.length) return null;
  hint(t === 'foe' ? '대상을 고르세요. 화면의 적을 눌러도 됩니다' : '누구에게 쓸까요?'); B.aim = L; const i = await choose(L.map(q => ({ t: q.name, d: t === 'foe' ? (q.type === 'bell' ? '때리면 숫자가 줄어든다' : `체력 ${Math.ceil(q.hp / q.mhp * 100)}%`) : `체력 ${Math.max(0, Math.ceil(q.hp))}` })), 1); B.aim = null; hint(''); return i < 0 ? null : [L[i]];
}
function tapFoe(e) { if (!pick || !B?.aim) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / SC + G.cam.x, y = (e.clientY - r.top) / SC + G.cam.y; let b = -1, d = 44; B.aim.forEach((u, i) => { const q = Math.hypot(u.a.x - x, u.a.y - midY(u.a) - y); if (q < d) { d = q; b = i; } }); if (b >= 0) pick.done(b); }
async function heroTurn(u) {
  B.now = u; u.guard = 0; u.a.rest = u.a.pose = ''; if (B.taunt === u) B.taunt = null; drawParty(); let act;
  while (!act) {
    const duals = DUALS.filter(d => d.who.includes(u.k) && d.who.every(k => B.ally.some(q => q.k === k))), dOK = d => { const w = d.who.map(k => B.ally.find(q => q.k === k)); return !w.every(alive) ? '쓰러진 동료가 있다' : !w.every(q => q.g >= 100) ? '동료의 게이지가 차야 한다' : !w.every(q => q.s.mp >= d.mp) ? '마력이 모자라다' : ''; }, any = duals.some(d => !dOK(d));
    if (duals.length && any && !F.tDual) { F.tDual = 1; toast('두 사람의 게이지가 찼다! 합체기를 쓸 수 있다'); }
    const m = await choose([{ t: '공격' }, { t: '기술' }, { t: '합체기', c: any ? 'hot' : '', off: !duals.length }, { t: '아이템', off: !Object.values(G.items).some(n => n > 0) }, { t: '방어', d: '피해 절반' }, { t: '기다리기', d: '동료를 기다린다' }]);
    if (m === 0) { const t = await target('foe', u); if (t) act = () => strike(u, t, { pow: 1, stat: 'atk' }); }
    if (m === 1) { const L = HEROES[u.k].skills.map(i => [i, SKILLS[i]]); const i = await choose(L.map(([id, s]) => ({ t: `${s.name} (${s.mp})`, d: u.seal?.id === id ? '잊어버렸다…' : s.desc, off: s.mp > u.s.mp || u.seal?.id === id })), 1); if (i >= 0) { const [id, s] = L[i], t = await target(s.tgt, u); if (t) act = () => { u.s.mp -= s.mp; return cast(u, id, s, t); }; } }
    if (m === 2) { const i = await choose(duals.map(d => ({ t: `${d.name} (각 ${d.mp})`, d: dOK(d) || d.desc, off: !!dOK(d), c: 'hot' })), 1); if (i >= 0) { const d = duals[i], t = await target(d.tgt, u); if (t) act = () => dual(d, t); } }
    if (m === 3) { const L = Object.keys(ITEMS).filter(k => G.items[k] > 0); const i = await choose(L.map(k => ({ t: `${ITEMS[k].name} ×${G.items[k]}`, d: ITEMS[k].desc, off: ITEMS[k].tgt === 'ko' && B.ally.every(alive) })), 1); if (i >= 0) { const t = await target(ITEMS[L[i]].tgt, u); if (t) act = () => useItem(u, L[i], t[0]); } }
    if (m === 4) act = async () => { u.guard = 1; u.a.rest = u.a.pose = 'guard'; ringFx(u.a.x, u.a.y - 16, '#a8ecff', 26, 350, 1); pop(u.a, '방어', '#a8ecff'); Snd.play('clang'); await wait(250); };
    if (m === 5) { u.wait = 1; B.now = null; drawParty(); return; }
  }
  B.now = null; await act(); u.g = 0; for (const q of B.ally) q.wait = 0; if (u.seal && --u.seal.n <= 0) { u.seal = null; pop(u.a, '기억났다!', '#ffe08a'); } drawParty(); await wait(180);
}
// ───── 피해 계산 ─────
function hurt(t, amt, o = {}) {
  if (!alive(t)) return; const a = t.a;
  if (t.type === 'bell') { const n = o.heavy ? 3 : 2; B.count = Math.max(0, B.count - n); a.hit = 220; Snd.bell(190, .25, 1.2); pop(a, `-${n}`, '#a8ecff'); a.swing = .001; tween(a, { swing: .25 }, 110).then(() => tween(a, { swing: -.18 }, 160)).then(() => tween(a, { swing: 0 }, 160)); drawCount(); return; }
  if (t.shield) { if (o.el) { t.shield = a.shield = 0; t.g = 0; t.stun = 1; pop(a, '자세 붕괴!', '#ffe08a'); Snd.play('clang'); G.shake = 6; burst(a.x, a.y - 14, 18, ['#a8ecff', '#fff']); } else { amt *= .12; pop({ ...a, y: a.y - 11 }, '막혔다', '#a8ecff'); Snd.play('clang'); if (!F.tShield) { F.tShield = 1; toast('방패가 물리 공격을 막는다. 마법으로 자세를 무너뜨리자', 3600); } } }
  else if (t.stun) amt *= 1.5; if (o.el && t.f?.weak === o.el) { amt *= 1.35; pop({ ...a, y: a.y - 11 }, '약점!', '#ff9a5a'); } if (t.guard) amt *= .5;
  const crit = !o.noCrit && Math.random() < .08; amt = Math.max(1, Math.round((amt * (crit ? 1.5 : 1)) - t.def * .55 * (o.el ? .5 : 1) * (t.guard ? .5 : 1))); t.hp -= amt; a.hit = 260; if (!t.guard && !t.shield) pose(a, 'hurt', 380); if (!a.form && !SPR[a.k].act) { a.sq = .14; tween(a, { sq: 0 }, 220); } if (a.form) { a.nod = 4; tween(a, { nod: 0 }, 300); } G.shake = Math.max(G.shake, crit || o.heavy ? 6 : 3); pop(a, amt, t.hero ? '#ff8a7a' : crit ? '#ffe08a' : '#fff'); Snd.play('hit');
  if (t.hp <= 0) { t.hp = 0; t.g = 0; Snd.play('die'); if (t.hero) { a.ko = 1; if (B.taunt === t) B.taunt = null; t.guard = 0; } else if (!B.o.keep) { burst(a.x, a.y - 12, 26, ['#5a3c8a', '#8a6ac0', '#2a1a44'], { up: 30 }); tween(a, { al: 0 }, 450); } } drawParty();
}
const rnd = () => .92 + Math.random() * .16, dmg = (u, p, stat = 'atk') => u[stat] * p * 1.35 * rnd();
const slash = (a, big, c = '#c8ecff', fl = 0) => { crescent(a.x, a.y - midY(a), big ? 36 : 25, [c, mix(c, '#5a48c0', .45)], { flip: fl }); burst(a.x, a.y - midY(a), big ? 16 : 8, ['#fff', c], { v: 110, d: 260 }); };
const pose = (a, p, ms) => { a.pose = p; if (ms) { const k = a.pk = (a.pk || 0) + 1; wait(ms).then(() => { if (a.pk === k && a.pose === p) a.pose = a.rest || ''; }); } };
async function lunge(u, t, fn, s = 1) {
  const a = u.a, d = (u.hero ? -1 : 1) * (t?.a.form ? 40 : 26), y = t ? t.a.y + 1 : u.hy; a.rest = ''; a.pose = ''; a.anim = 1; const tr = SPR[a.k].act && u.hero; if (tr) ghost(a, 260); await tween(a, t ? { x: t.a.x + d, y } : { x: B.cx - 6, y: B.cy }, 230); a.anim = 0; pose(a, 'wind'); if (!SPR[a.k].act) await tween(a, { sq: .18 }, 110); else await wait(150);
  Snd.play('swing'); pose(a, 'slash'); tween(a, { x: a.x + (u.hero ? 6 : -10), sq: 0 }, 70); await wait(60); await fn(); await wait(300); a.pose = ''; a.dir = u.hero ? 'left' : 'right'; a.anim = 1; await tween(a, { x: u.hx, y: u.hy }, 250); a.anim = 0; a.dir = u.hero ? 'right' : 'left';
}
const ghost = (a, ms) => { const n = 5; for (let i = 0; i < n; i++) wait(ms * i / n).then(() => { const x = a.x, y = a.y, im = SPR[a.k][a.dir][1]; add(240, (g, k, X, Y) => { g.globalAlpha = (1 - k) * .4; g.drawImage(im, x - (im.width >> 1) - X | 0, y - im.height + 2 - Y | 0); g.globalAlpha = 1; }); }); };
const strike = (u, t, s) => lunge(u, t[0], () => { slash(t[0].a, s.heavy); hurt(t[0], dmg(u, s.pow, s.stat), s); if (s.slow && alive(t[0])) t[0].g = Math.max(0, t[0].g - s.slow); });
const FIRE = ['#ffe08a', '#ff9a3a', '#e2443a'], ICE = ['#ffffff', '#a8ecff', '#5fb8dc'];
async function shot(u, t, cols, sfx) {
  const big = u.a.form, sx0 = big ? u.a.x - 62 : u.a.x + (u.hero ? 9 : -9), sy0 = u.a.y - (big ? 56 : 30); Snd.play(sfx); if (!big) { pose(u.a, 'cast', 900); magicRing(u.a, cols[1]); } const ch = setInterval(() => { for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; parts.push({ x: sx0 + Math.cos(a) * 22, y: sy0 + Math.sin(a) * 22, vx: -Math.cos(a) * 80, vy: -Math.sin(a) * 80, g: 0, t: 0, d: 260, c: cols[i], s: 2 }); } }, 30); await wait(460); clearInterval(ch);
  const p = { x: sx0, y: sy0 }, ty = t.a.y - midY(t.a); add(320, (g, k, X, Y) => { light(g, p.x - X, p.y - Y, 44, cols[1]); cols.slice().reverse().forEach((c, i) => { g.fillStyle = c; const r = 9 - i * 3; for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j) | 0; g.fillRect(p.x - X - w + Math.sin(G.t / 30 + j) | 0, p.y - Y + j | 0, w * 2, 1); } }); burst(p.x, p.y, 3, cols, { v: 26, d: 380, s: 3 }); }); await tween(p, { x: t.a.x, y: ty }, 320, k => k * k);
}
const glow = (a, c) => add(380, (g, k, X, Y) => light(g, a.x - X, a.y - Y - midY(a), 56, c, 1 - k));
async function cast(u, id, s, t) {
  pop(u.a, s.name, '#ffe08a'); await wait(200);
  if (id === 'fire' || id === 'ice') { if (id === 'fire') { await shot(u, t[0], FIRE, id); explode(t[0].a.x, t[0].a.y - midY(t[0].a), 26, FIRE); G.shake = 6; } else { pose(u.a, 'cast', 900); magicRing(u.a, '#58b8f0'); await wait(450); Snd.play('ice'); iceFx(t[0].a, t[0].a.form ? 1.8 : 1); await wait(160); } hurt(t[0], dmg(u, s.pow, 'mag'), s); if (s.slow && alive(t[0])) t[0].g = Math.max(0, t[0].g - s.slow); await wait(350); }
  else if (id === 'heal') { pose(u.a, 'cast', 900); magicRing(u.a, '#7ae8a0'); await wait(350); Snd.play('heal'); healFx(t[0].a); await wait(250); restore(t[0], Math.round(u.mag * s.pow * rnd())); await wait(500); }
  else if (id === 'taunt') { B.taunt = u; u.guard = 1; u.a.rest = 'guard'; pose(u.a, 'cast', 420); ringFx(u.a.x, u.a.y, '#ff8a7a', 70); ringFx(u.a.x, u.a.y, '#ffe08a', 40); G.shake = 4; Snd.play('clang'); burst(u.a.x, u.a.y - 16, 16, ['#ff8a7a', '#ffe08a'], { v: 50 }); await wait(400); }
  else if (id === 'spin') await lunge(u, null, async () => { crescent(u.a.x + 20, u.a.y - 16, 58, ['#c8fff0', '#38b8a8'], { a0: -3.1, sw: 6.2, d: 420 }); ringFx(u.a.x + 20, u.a.y, '#a8fff0', 80); for (const q of t) { slash(q.a); hurt(q, dmg(u, s.pow), s); await wait(90); } });
  else await strike(u, t, s);
}
const restore = (t, n) => { t.hp = Math.min(t.mhp, t.hp + n); pop(t.a, '+' + n, '#9ff0a0'); burst(t.a.x, t.a.y - 8, 16, ['#c8ffd0', '#7ae0a0', '#fff'], { v: 24, up: 30 }); drawParty(); };
async function useItem(u, k, t) { G.items[k]--; pop(u.a, ITEMS[k].name, '#ffe08a'); pose(u.a, 'cast', 500); await wait(250); Snd.play('heal'); healFx(t.a); if (k === 'potion') restore(t, 60); if (k === 'ether') { t.s.mp = Math.min(t.s.mmp, t.s.mp + 20); pop(t.a, '마력 +20', '#a8ecff'); } if (k === 'revive') { t.a.ko = 0; t.g = 0; restore(t, Math.round(t.mhp * .5)); } await wait(400); }
async function dual(d, t) {
  const [p, q] = d.who.map(k => B.ally.find(u => u.k === k)); p.s.mp -= d.mp; q.s.mp -= d.mp; p.a.rest = q.a.rest = ''; await cutIn(d.who); big(d.name); G.flash = .5; await wait(500);
  if (d.id === 'flame') {
    const h = t[0].a; pose(p.a, 'guard'); await shot(q, p, FIRE, 'fire'); explode(p.a.x + 6, p.a.y - 26, 12, FIRE); pose(p.a, 'cast'); let on = 1; const blade = () => add(1700, (g, k, X, Y) => { if (!on) return; const s = SPR.lian.act[p.a.pose || 'ready'], x = p.a.x - 19 + s.hx, y = p.a.y - 56 + s.hy, an = (s.a - 90) * Math.PI / 180; for (let i = 0; i < 9; i++) { const l = 6 + i * 4, r = 5 - i * .3 + Math.sin(G.t / 40 + i) * 1.5, fx2 = x + Math.cos(an) * l - X, fy = y + Math.sin(an) * l - Y; g.fillStyle = i % 2 ? FIRE[1] : FIRE[2]; g.fillRect(fx2 - r | 0, fy - r | 0, r * 2 | 0, r * 2 | 0); g.fillStyle = FIRE[0]; g.fillRect(fx2 - r / 2 | 0, fy - r / 2 | 0, r | 0, r | 0); if (i % 3 === 0) burst(fx2 + X, fy + Y, 1, FIRE, { v: 18, up: 20, d: 350 }); } light(g, x - X + Math.cos(an) * 18, y - Y + Math.sin(an) * 18, 48, '#ff8a30'); }); blade(); await wait(420);
    p.a.anim = 1; ghost(p.a, 200); await tween(p.a, { x: h.x - (h.form ? 44 : 30), y: h.y + 1 }, 200, k => k * k); p.a.anim = 0; pose(p.a, 'wind'); await wait(260); pose(p.a, 'slash'); Snd.play('swing'); G.flash = .9; G.shake = 12; crescent(h.x - 6, h.y - midY(h), 64, ['#ffe890', '#ff6a28'], { d: 460 }); crescent(h.x + 4, h.y - midY(h), 48, ['#fff', '#ff9a3a'], { d: 380, a0: -2 }); await wait(130); explode(h.x, h.y - midY(h), 42, FIRE); for (const s of [-34, 34]) wait(90).then(() => explode(h.x + s, h.y - 14, 18, FIRE)); Snd.play('fire'); hurt(t[0], dmg(p, d.pow * .9) + dmg(q, d.pow * .8, 'mag'), d); await wait(620); on = 0; p.a.pose = '';
  } else {
    q.a.anim = 1; await tween(q.a, { x: B.cx - 14, y: B.cy + 4 }, 250); q.a.anim = 0; pose(q.a, 'guard'); p.a.anim = 1; ghost(p.a, 220); await tween(p.a, { x: B.cx - 14, y: B.cy - 20 }, 220); p.a.anim = 0; Snd.play('clang'); ringFx(q.a.x, q.a.y - 24, '#ffe08a', 34); pose(q.a, 'cast'); pose(p.a, 'cast'); ghost(p.a, 280); await tween(p.a, { x: B.cx + 24, y: B.cy - 96 }, 300); pose(p.a, 'wind'); add(260, (g, k, X, Y) => light(g, p.a.x - X, p.a.y - Y - 20, 60, '#ffe08a', 1)); await wait(260); pose(p.a, 'slash'); ghost(p.a, 130); await tween(p.a, { x: B.cx + 44, y: B.cy + 6 }, 130, k => k * k);
    G.shake = 14; G.flash = .9; Snd.play('hit'); Snd.play('die'); const x = B.cx + 46, y = B.cy + 4; ringFx(x, y, '#fff0c0', 120, 600); ringFx(x, y, '#e8b050', 80, 500); explode(x, y - 8, 28, ['#fff4d0', '#e0b878', '#8a6a68']); add(700, (g, k, X, Y) => { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28, l = 62 * Math.min(1, k * 5) * (.6 + hash(i, 1) * .5); g.globalAlpha = 1 - k; g.fillStyle = '#1c0e2c'; for (let j = 0; j < l; j += 2) g.fillRect(x - X + Math.cos(a + Math.sin(j / 7 + i) * .12) * j | 0, y - Y + Math.sin(a + Math.sin(j / 7 + i) * .12) * j * .4 | 0, 3 - j / l * 2 | 0 || 1, 1); } g.globalAlpha = 1; }); burst(x, y, 60, ['#a89aa8', '#6c6080', '#fff0d0'], { v: 170, s: 4, up: 90, g: 420, d: 900 });
    for (const u of t) hurt(u, dmg(p, d.pow) + dmg(q, d.pow * .55), d); await wait(600); p.a.pose = q.a.pose = ''; p.a.dir = 'left'; await Promise.all([tween(p.a, { x: p.hx, y: p.hy }, 300), tween(q.a, { x: q.hx, y: q.hy }, 300)]); p.a.dir = 'right';
  }
  p.a.anim = 1; p.a.dir = p.a.x > p.hx + 2 ? 'left' : 'right'; await tween(p.a, { x: p.hx, y: p.hy }, d.id === 'flame' ? 260 : 1); p.a.anim = 0; p.a.dir = 'right'; p.g = q.g = 0; drawParty(); await wait(200);
}
function big(s) { const e = $('big'); e.textContent = s; e.hidden = false; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); setTimeout(() => e.hidden = true, 1100); }

// ───── 적의 행동 ─────
async function foeTurn(u) {
  const t = B.taunt && alive(B.taunt) ? B.taunt : allies()[Math.random() * allies().length | 0]; u.g = 0; u.turn++; u.stun = 0;
  const hit = (p, o) => lunge(u, t, () => { slash(t.a, o?.heavy, '#ffb0a0', 1); hurt(t, dmg(u, p), o); });
  if (u.type === 'wolf') await hit(u.turn % 3 === 0 ? 1.25 : 1);
  else if (u.type === 'shroom') { if (u.turn % 2 === 0) { pop(u.a, '홀씨 구름', '#f6e2c0'); await wait(300); for (const q of allies()) { burst(q.a.x, q.a.y - 12, 16, ['#e8c8d0', '#c87890'], { v: 30 }); hurt(q, dmg(u, .62), { noCrit: 1 }); q.g = Math.max(0, q.g - 20); } await wait(400); } else await hit(1); }
  else if (u.type === 'shadow') { if (u.turn % 3 === 0) { pop(u.a, '그림자 창', '#b89af0'); await shot(u, t, ['#d8c0ff', '#8a5ad0', '#3a2068'], 'fire'); explode(t.a.x, t.a.y - 16, 20, ['#e8d8ff', '#8a5ad0', '#3a2068']); hurt(t, dmg(u, 1.15), { el: 'dark' }); await wait(300); } else await hit(1); }
  else if (u.type === 'bor') {
    if (u.shield) { u.shield = u.a.shield = 0; pop(u.a, '강철 돌진', '#ffe08a'); await wait(350); await hit(1.55, { heavy: 1 }); }
    else if (u.turn % 2 === 0) { u.shield = u.a.shield = 1; pop(u.a, '방패를 들었다', '#a8ecff'); Snd.play('clang'); await wait(500); }
    else await hit(1);
  } else if (u.type === 'morden') await mordenTurn(u, t, hit);
  drawParty(); await wait(200);
}
async function mordenTurn(u, t, hit) {
  if (B.count >= 13) { // 종이 다 찼다
    big('열세 번째 종소리'); Snd.bell(65, 1, 5); tween(u.a, { st: 1, arm: .9 }, 300); await wait(500); tween(u.a, { st: 0, arm: 0 }, 120); G.flash = 1; G.shake = 16; G.grey = 1; G.wave = 1.4; tween(G, { grey: 0, wave: 0 }, 1900); for (let i = 0; i < 4; i++) wait(i * 130).then(() => ringFx(B.foes[1].a.x, B.foes[1].a.y - 24, i % 2 ? '#ff6a50' : '#fff0c0', 190, 900, .8)); await wait(700); for (const q of allies()) hurt(q, q.mhp * .72 + q.def * .55, { noCrit: 1 }); B.count = 0; drawCount(); await wait(700); return;
  }
  const m = u.turn % 3;
  if (B.phase === 2 && u.turn % 4 === 0) { const L = allies().filter(q => !q.seal); if (L.length) { const q = L[Math.random() * L.length | 0], sk = HEROES[q.k].skills, id = sk[Math.random() * sk.length | 0]; q.seal = { id, n: 3 }; pop(u.a, '망각', '#d8c0ff'); u.a.orb = .1; tween(u.a, { orb: 1, arm: .55 }, 450); await wait(450); await shot(u, q, ['#f0e0ff', '#b060ff', '#4a1c80'], 'ice'); u.a.orb = 0; tween(u.a, { arm: 0 }, 300); magicRing(q.a, '#b060ff'); burst(q.a.x, q.a.y - 24, 24, ['#d8c0ff', '#8a5ad0'], { v: 30 }); await wait(400); toast(`${q.name}: "${SKILLS[id].name}"… 어떻게 하는 거였지?`); await wait(600); } }
  if (m === 1 || m === 0) { const n = B.phase === 2 ? 5 : 4; for (let i = 0; i < n && B.count < 13; i++) { await tween(u.a, { st: .5 }, 110); u.a.st = 0; B.count++; Snd.bell(110, .4, 2); G.shake = 3; const e = B.foes[1].a; ringFx(e.x, e.y - 24, '#ffd890', 60, 420, .8); G.wave = .25; tween(G, { wave: 0 }, 260); drawCount(); await wait(140); } if (B.count >= 13) toast('종이 가득 찼다! 종을 때려 숫자를 줄이거나 방어하자', 3200); if (m === 0) { tween(u.a, { arm: .8 }, 200).then(() => tween(u.a, { arm: 0 }, 400)); for (const q of allies()) { explode(q.a.x, q.a.y - 14, 15, ['#fff0c0', '#e8a840', '#7a3c50']); hurt(q, dmg(u, .62), { noCrit: 1, el: 'dark' }); } } await wait(300); }
  else { pop(u.a, '거대한 손', '#ffb0a0'); await tween(u.a, { arm: 1.1, nod: -3 }, 380); await wait(120); Snd.play('swing'); tween(u.a, { arm: -.35, nod: 3, x: u.hx - 14 }, 110); crescent(t.a.x + 8, t.a.y - 18, 46, ['#e8c8ff', '#7a3cc8'], { flip: 1, d: 360 }); crescent(t.a.x + 12, t.a.y - 14, 34, ['#fff', '#b070f0'], { flip: 1, d: 320, a0: -2.1 }); await wait(90); G.shake = 9; hurt(t, dmg(u, 1.15), { heavy: 1 }); burst(t.a.x, t.a.y - 14, 30, ['#e8c8ff', '#7a3cc8', '#fff'], { v: 130, s: 3 }); await wait(350); await tween(u.a, { arm: 0, nod: 0, x: u.hx }, 350); }
}
function drawCount() { const c = $('count'), n = B?.count; c.hidden = n == null; if (n == null) return; c.innerHTML = '<span>종소리</span>' + Array.from({ length: 13 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('') + `<b>${n}</b>`; c.classList.toggle('warn', n >= 9); }
function drawBattle(X, Y) {
  for (const u of foes()) { if (u.type === 'bell') continue; const w = u.f.boss ? 40 : 22, x = u.a.x - X - w / 2 | 0, y = u.a.y - Y + (u.a.form ? 14 : 4) | 0; cx.fillStyle = OUT; cx.fillRect(x - 1, y - 1, w + 2, 5); cx.fillStyle = '#5a2438'; cx.fillRect(x, y, w, 3); cx.fillStyle = '#f0584a'; cx.fillRect(x, y, Math.ceil(w * u.hp / u.mhp), 2); cx.fillStyle = '#f0c860'; cx.fillRect(x, y + 2, w * u.g / 100 | 0, 1); }
  const mark = (a, c) => { const x = a.x - X | 0, y = a.y - Y - (a.form ? 118 : SPR[a.k].h + 12) + Math.round(Math.sin(G.t / 160) * 2) | 0; for (let j = 0; j < 6; j++) { cx.fillStyle = OUT; cx.fillRect(x - 7 + j, y + j - 1, 14 - j * 2, 3); } for (let j = 0; j < 5; j++) { cx.fillStyle = c; cx.fillRect(x - 5 + j, y + j, 10 - j * 2, 1); } };
  if (B.aim) B.aim.forEach(u => mark(u.a, '#ff8a7a')); else if (B.now) mark(B.now.a, '#a8f0f0');
}
async function win(o) {
  drawCount.call(null); $('count').hidden = true; await wait(450); Snd.music(null); Snd.play('win'); for (const u of B.ally) { u.a.ko = 0; if (u.hp <= 0) u.hp = 1; u.seal = null; }
  const exp = B.foes.reduce((s, u) => s + u.f.exp, 0), up = []; for (const k of G.party) { const s = G.st[k]; s.exp += exp; let l = 0; while (s.exp >= need(s.lv)) { s.exp -= need(s.lv); grow(k, s); l = 1; } if (l) { s.hp = s.mhp; s.mp = s.mmp; up.push(`${HEROES[k].name} 레벨 ${s.lv}`); } }
  healAll(.2); for (const u of B.ally) { u.a.dir = 'down'; u.a.rest = ''; pose(u.a, 'win'); } drawParty(); hint(''); big('승리'); toast(`경험치 ${exp}` + (up.length ? ` · 레벨 상승! ${up.join(', ')}` : ''), 3400); if (up.length) { await wait(900); Snd.play('level'); } await wait(1300); for (const u of [...B.ally, ...B.foes]) u.a.pose = u.a.rest = ''; B = null; rebuild(); ui('field'); Snd.music(G.M.music);
}
async function lose(o, setup, bag) {
  Snd.music('lost'); await wait(900); $('over').hidden = false; const i = await new Promise(r => { $('retry').onclick = () => r(0); $('reload').onclick = () => r(1); }); $('over').hidden = true; $('count').hidden = true;
  if (i) { const s = readSave(); if (s) { kill(); await fade(1); loadSave(s); return new Promise(() => { }); } }
  G.items = { ...bag }; healAll(1); const old = B.foes.map(u => [u.hx, u.hy]), ho = B.ally.map(u => [u.hx, u.hy]); setup(); B.foes.forEach((u, j) => { [u.hx, u.hy] = old[j]; if (u.type !== 'bell') { u.a.x = u.hx; u.a.y = u.hy; } }); B.ally.forEach((u, j) => { [u.hx, u.hy] = ho[j]; u.a.x = u.hx; u.a.y = u.hy; u.a.dir = 'right'; }); drawCount(); drawParty(); Snd.music(o.boss ? 'boss' : 'battle');
}
