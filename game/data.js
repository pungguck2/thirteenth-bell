// 게임 데이터: 능력치, 기술, 적, 지도. 밸런스 조정은 이 파일에서 한다.
'use strict';
const HEROES = {
  lian: { name: '리안', hp: 72, mp: 14, atk: 15, mag: 6, def: 6, spd: 9.5, skills: ['spin', 'focus'], grow: { hp: 11, mp: 2, atk: 3, mag: 1, def: 1.5, spd: .3 } },
  sera: { name: '세라', hp: 56, mp: 28, atk: 9, mag: 16, def: 4, spd: 8.5, skills: ['fire', 'ice', 'heal'], grow: { hp: 8, mp: 5, atk: 1, mag: 3, def: 1, spd: .3 } },
  bor: { name: '보르', hp: 120, mp: 16, atk: 18, mag: 5, def: 11, spd: 7, skills: ['taunt', 'bash'], grow: { hp: 14, mp: 2, atk: 2.5, mag: .5, def: 2, spd: .2 } },
};
const SKILLS = {
  spin: { name: '회전 베기', mp: 4, tgt: 'all', stat: 'atk', pow: .95, desc: '적 전체를 벤다' },
  focus: { name: '혼신의 일격', mp: 4, tgt: 'foe', stat: 'atk', pow: 1.9, heavy: 1, desc: '한 명에게 강한 공격' },
  fire: { name: '화염구', mp: 4, tgt: 'foe', stat: 'mag', el: 'fire', pow: 1.55, desc: '불 마법. 자세를 무너뜨린다' },
  ice: { name: '얼음 창', mp: 5, tgt: 'foe', stat: 'mag', el: 'ice', pow: 1.3, slow: 45, desc: '적의 시간 게이지를 깎는다' },
  heal: { name: '치유의 빛', mp: 4, tgt: 'ally', stat: 'mag', pow: 2.3, desc: '아군 한 명 회복' },
  taunt: { name: '도발', mp: 2, tgt: 'self', desc: '공격을 자신에게 끌고 방어한다' },
  bash: { name: '방패 치기', mp: 3, tgt: 'foe', stat: 'atk', pow: 1.25, slow: 60, heavy: 1, desc: '적의 시간 게이지를 크게 깎는다' },
};
const DUALS = [
  { id: 'flame', name: '화염 베기', who: ['lian', 'sera'], mp: 5, tgt: 'foe', el: 'fire', pow: 1.75, heavy: 1, desc: '불을 두른 검으로 크게 벤다' },
  { id: 'vault', name: '방패 도약', who: ['lian', 'bor'], mp: 5, tgt: 'all', pow: 1.2, heavy: 1, desc: '방패를 딛고 뛰어올라 전체 공격' },
];
const ITEMS = {
  potion: { name: '포션', desc: '체력 60 회복', tgt: 'ally' }, ether: { name: '마력수', desc: '마력 20 회복', tgt: 'ally' }, revive: { name: '새벽 이슬', desc: '쓰러진 동료를 일으킨다', tgt: 'ko' },
};
const FOES = {
  wolf: { name: '안개 늑대', hp: 46, atk: 14, def: 3, spd: 8.5, exp: 15, weak: 'fire' },
  shroom: { name: '홀씨 버섯', hp: 58, atk: 14, def: 4, spd: 5.5, exp: 17, weak: 'fire' },
  shadow: { name: '그림자 병사', hp: 92, atk: 23, def: 7, spd: 7, exp: 26, weak: 'fire' },
  bor: { name: '이름 없는 기사', hp: 430, atk: 24, def: 7, spd: 7.5, exp: 70, boss: 1 },
  morden: { name: '종지기 모르덴', hp: 960, atk: 28, def: 10, spd: 9, exp: 0, boss: 1 },
  bell: { name: '열세 번째 종', hp: 999, atk: 0, def: 0, spd: 0, exp: 0 },
};

// ───── 지도 제작 도구 ─────
class Map2 {
  constructor(w, h, fill, o) { Object.assign(this, { w, h, g: Array(w * h).fill(fill), sol: new Uint8Array(w * h), objs: [], boxes: [], npcs: [], zones: [], groups: [], lights: [], acts: [], amb: '#ffffff', bg: '#120a1c' }, o); }
  rect(x, y, w, h, t, s) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, t, s); return this; }
  set(x, y, t, s) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const k = y * this.w + x; if (t) this.g[k] = t; if (s !== undefined) this.sol[k] = s; }
  oval(cx, cy, rx, ry, t, s) { for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) if (((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1) this.set(i, j, t, s); return this; }
  road(pts, r, t, s) { for (let k = 1; k < pts.length; k++) { const [a, b] = pts[k - 1], [c, d] = pts[k], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let i = 0; i <= n; i++) this.oval(a + (c - a) * i / n, b + (d - b) * i / n, r, r, t, s); } return this; }
  // (x,y)는 타일 좌표이고 물체의 바닥 가운데. box: 충돌 상자 [너비, 높이]
  put(img, x, y, box, o) { const im = typeof img === 'string' ? OBJ[img] : img, X = Math.round(x * T), Y = Math.round(y * T), ob = Object.assign({ im, x: X, y: Y }, o); this.objs.push(ob); if (box) { ob.box = [X - box[0] / 2, Y - box[1], box[0], box[1]]; this.boxes.push(ob.box); } return ob; }
  light(x, y, r, c = '#ff9a4a', o) { this.lights.push(Object.assign({ x: x * T, y: y * T, r, c }, o)); return this; }
  lamp(x, y) { this.put('lamp', x, y, [6, 5]); return this.light(x, y - 1.8, 52, '#ffb060', { fl: 1 }); }
  npc(k, x, y, dir, talk, o) { const n = Object.assign({ k, x: x * T, y: y * T, dir, talk, f: 0 }, o); this.npcs.push(n); return n; }
  act(x, y, r, fn, label) { this.acts.push({ x: x * T, y: y * T, r, fn, label }); return this; }
  zone(x, y, w, h, fn) { this.zones.push({ x: x * T, y: y * T, w: w * T, h: h * T, fn }); return this; }
  chest(id, x, y, item, n) { const open = F['c_' + id]; const o = this.put(open ? 'chestO' : 'chest', x, y, [16, 9]); if (!open) { const a = { x: x * T, y: y * T, r: 24, label: '열기', fn: () => openChest(id, item, n, o, a) }; this.acts.push(a); } return this; }
  save(x, y) { this.saves = { x: x * T, y: y * T }; this.light(x, y - .5, 46, '#58b8c8', { fl: 1 }); return this.act(x, y, 22, savePoint, '기도하기'); }
  group(id, x, y, types) { if (!F['k_' + id]) this.groups.push({ id, x: x * T, y: y * T, types }); return this; }
}
function forestTrees(M, kind, keep) { for (let y = 0; y < M.h + 1; y++) for (let x = 0; x < M.w; x++) { const s = y >= M.h || M.sol[y * M.w + x]; if (s && !(keep && keep(x, y)) && (x + y) % 2 === 0) { const h = hash(x, y, 50); M.put(TREES[kind][h * TREES[kind].length | 0], x + .5 + (hash(x, y, 51) - .5) * .6, y + 1 + (hash(x, y, 52) - .5) * .5); } } }

const MAPS = {
  village() {
    const M = new Map2(32, 28, 'g', { pal: 'village', name: '카델 마을', music: F.gone ? 'lost' : 'village', amb: F.gone ? '#7a78b8' : '#8a7ab0' });
    M.rect(0, 0, 32, 28, 0, 1).rect(3, 3, 26, 22, 0, 0).rect(14, 0, 4, 4, 0, 0);
    M.road([[15.5, -1], [15.5, 13], [15.5, 24]], 1.6, 'p').road([[15.5, 13], [8, 10]], 1.1, 'p').road([[15.5, 13], [24, 10]], 1.1, 'p').road([[15.5, 18], [7, 21]], 1.1, 'p').road([[15.5, 18], [25, 21]], 1.1, 'p').oval(15.5, 13.5, 6.4, 4.7, 'c');
    forestTrees(M, 'fall');
    M.put('houseA', 7.5, 9.5, [78, 40]); M.put('houseB', 25, 9.5, [70, 40]); M.put('houseC', 6.5, 20.5, [84, 40]); M.put('houseD', 25.5, 20.5, [70, 40]);
    for (const [x, y] of [[7.5, 9], [25, 9], [6.5, 20], [25.5, 20]]) M.light(x - 1.7, y - .8, 34, '#ffb050').light(x + 1.7, y - .8, 34, '#ffb050');
    M.put('stallA', 11, 12.4, [44, 16]); M.put('stallB', 20.3, 12.4, [44, 16]); M.light(11, 11.5, 46).light(20.3, 11.5, 46);
    M.put('well', 21.5, 17.8, [28, 14]); M.put('hay', 10.6, 19.8, [22, 10]); M.put('hay', 4.7, 11.8, [22, 10]); M.put('barrel', 11.4, 9.2, [12, 7]); M.put('barrel', 28, 11, [12, 7]); M.put('crate', 21.6, 9.4, [14, 8]); M.put('crate', 9.8, 21.8, [14, 8]);
    [[12.7, 16.8], [18.7, 17], [9, 13], [22.6, 12.8], [13.4, 5.5], [18, 5.6], [21.4, 21.6]].forEach(([x, y]) => M.put('pumpkin', x, y, [10, 6]));
    M.lamp(13, 8).lamp(18.3, 8).lamp(12.6, 20).lamp(18.6, 20).lamp(13, 3.6).lamp(18.2, 3.6);
    M.fire = { x: 15.5 * T, y: 14 * T }; M.boxes.push([15.5 * T - 12, 14 * T - 9, 24, 10]); M.light(15.5, 13.4, 110, '#ff8a3a', { fl: 2 }); M.flags = [[13, 6.1, 18.3, 6.1], [12.6, 18.1, 18.6, 18.1], [13, 6.1, 9.6, 9.8], [18.3, 6.1, 21.8, 9.8]];
    M.act(7.5, 9.7, 20, () => F.gone ? enterHome() : say('', '집은 비어 있다. 다들 축제에 나갔다.'), '들어가기');
    const L = (a, b) => () => talk(F.gone ? b : a);
    M.npc('vendor', 11, 11.4, 'down', vendorTalk, { reach: 34 });
    M.npc('baker', 20.3, 11.4, 'down', L([['baker', '갓 구운 밤빵이야! 오늘은 공짜란다.'], ['mina', '오빠, 나 두 개 먹어도 돼?', 'joy'], ['baker', '미나는 세 개도 되지. 아침에 반죽을 도와줬잖니.', 'joy']], [['baker', '갓 구운 밤빵이야! 오늘은 공짜란다.'], ['lian', '아침에 반죽을 도운 아이, 기억나세요?', 'sad'], ['baker', '반죽은 나 혼자 했는데? …이상하네. 왜 의자를 두 개 꺼내 놨더라.']]), { reach: 34 });
    M.npc('elder', 18.8, 15.6, 'left', L([['elder', '수확제에는 종이 열두 번 울리지. 그게 카델의 법도란다.'], ['elder', '열세 번째? 허허, 그런 종은 없어. 있었다면… 우리가 기억을 하겠지.']], [['elder', '종이 열세 번 울렸다고? 열두 번이었네. 나는 똑똑히 세었어.']]));
    M.npc('girl', 12.6, 15.4, 'right', L([['girl', '미나야! 이따 모닥불 앞에서 같이 춤추자!', 'joy'], ['mina', '응! 약속!', 'joy']], [['girl', '누구랑 춤추기로 했는데… 누구였지? 손에 꽃을 두 송이나 들고 있네.', 'sad']]));
    M.npc('boy', 23.6, 16.2, 'down', L([['boy', '북쪽 숲 너머에 종탑이 있대. 종지기는 백 살도 넘었대!', 'joy']], [['boy', '술래잡기 하는데 자꾸 한 명이 모자라.', 'sad']]), { wander: 1 });
    M.npc('guard', 15.5, 3, 'down', guardTalk, F.gate ? { x: 13.9 * T, dir: 'right' } : {});
    if (!F.gone) M.act(15.5, 14.2, 34, bonfire, '모닥불');
    M.zone(13, -1, 6, F.gate ? 2 : 3.4, northGate);
    return M;
  },
  home() {
    const M = new Map2(13, 11, 'W', { wood: 1, name: '리안의 집', music: 'lost', amb: '#a08aa8', bg: '#120a1c' });
    M.rect(0, 0, 13, 11, 0, 1).rect(1, 3, 11, 7, 'k', 0).rect(6, 10, 1, 1, 'k', 0).rect(5, 6, 3, 2, 'r');
    M.put('bed', 2.2, 6, [22, 30]); M.put('stove', 9.6, 4, [32, 14]); M.put('shelf', 6.3, 3.6, [28, 8]); M.put('table', 9.2, 8, [32, 18]);
    M.light(9.6, 3.6, 66, '#ff8a3a', { fl: 2 }).light(9.2, 7, 50, '#ffb060', { fl: 1 });
    M.npc('mother', 8, 5.2, 'down', motherTalk);
    M.act(4.3, 4.6, 18, () => talk([['', '어제까지 미나의 침대가 있던 자리.'], ['', '마룻바닥에 침대 다리에 긁힌 자국만 남아 있다.']]), '살펴보기');
    M.act(6.3, 3.9, 16, () => say('', '컵이 세 개 있다. 우리 집은 이제 두 식구인데.'), '살펴보기');
    M.zone(5.5, 9.9, 2, 1.3, () => { Snd.play('door'); return goTo('village', 7.5, 10.3, 'down'); });
    return M;
  },
  forest() {
    const M = new Map2(28, 47, 'g', { pal: 'forest', name: '안개 숲', music: 'forest', amb: '#98a2cc', fog: 1 });
    const path = [[13.5, 47], [13.5, 39], [7.5, 33], [7.5, 28], [17, 24], [20, 18], [13, 12], [13.5, 5], [13.5, -1]];
    M.rect(0, 0, 28, 47, 0, 1).road(path, 2.2, 0, 0).road(path, 1.1, 'p');
    for (const [x, y] of [[13.5, 39], [7.5, 30], [17, 24], [20, 18], [13, 11]]) M.oval(x, y, 5.4, 3.4, 0, 0);
    M.road([[13.5, 39], [21, 35.5]], 1.5, 0, 0).road([[17, 24], [22.5, 28]], 1.5, 0, 0).road([[13, 11], [5.5, 14], [4.5, 18]], 1.6, 0, 0);
    M.rect(0, 0, 1, 47, 0, 1).rect(27, 0, 1, 47, 0, 1);
    forestTrees(M, 'forest');
    [[10, 40.8, 'stump'], [17.6, 38, 'rock'], [4, 29, 'rock'], [21, 22.6, 'stump'], [23.6, 17, 'rock'], [9.4, 9.8, 'stump']].forEach(([x, y, o]) => M.put(o, x, y, [14, 7]));
    for (let i = 0; i < 46; i++) { const x = 1 + hash(i, 1, 60) * 26, y = 1 + hash(i, 2, 60) * 45; if (!M.sol[(y | 0) * M.w + (x | 0)]) { M.put(i % 3 ? 'fern' : 'toad', x, y); if (i % 3 === 0) M.light(x, y - .2, 24, '#3f98a8'); } }
    M.chest('f1', 21.5, 35.6, 'potion', 2).chest('f2', 23, 28.3, 'ether', 2).chest('sword', 4.5, 18.2, 'sword', 1).save(13.5, 4.4);
    M.group('w1', 7.5, 30, ['shroom', 'wolf']).group('w2', 17, 24, ['wolf', 'wolf', 'wolf']).group('w3', 20, 18, ['shadow', 'shroom']).group('w4', 13, 11, ['shadow', 'wolf']);
    M.zone(9, 46.4, 9, 2, () => goTo('village', 15.5, 1.8, 'down')).zone(9, -1, 9, 2, () => goTo('bridge', 12.5, 19.4, 'up'));
    if (!F.sera) M.zone(6, 34, 15, 7.5, meetSera);
    return M;
  },
  bridge() {
    const M = new Map2(26, 22, 'g', { pal: 'forest', name: '무너진 다리', music: 'forest', amb: '#98a0cc', fog: 1 });
    M.rect(0, 0, 26, 22, 0, 1).rect(5, 12, 16, 7, 0, 0).rect(10, 17, 6, 5, 0, 0).rect(9, 0, 8, 5, 0, 0).road([[12.5, 22], [12.5, 0]], 1.4, 'p').rect(0, 5, 26, 7, 'w', 1);
    M.rect(11, 5, 3, 7, 'b', 0); if (!F.bor) M.rect(11, 6, 3, 4, 'w', 1);
    forestTrees(M, 'forest', (x, y) => y >= 3 && y <= 13);
    for (const [x, y] of [[10.6, 12.2], [14.4, 12.2], [10.6, 5.2], [14.4, 5.2]]) M.lamp(x, y);
    [[6, 13, 'rock'], [19.6, 17.6, 'rock'], [6.2, 18, 'stump'], [4, 9, 'rock'], [20, 8, 'rock'], [8.6, 8.6, 'rock']].forEach(([x, y, o]) => M.put(o, x, y, [14, 7]));
    if (!F.bor) { M.npc('bor', 13.6, 13.4, 'down', null, { id: 'borBoss', wep: 1 }); M.zone(9, 13, 8, 4.3, borEvent); }
    M.act(12.5, 11.6, 14, () => say('', F.bor ? '쓰러진 나무로 이은 다리. 조금 흔들리지만 건널 수 있다.' : '다리 한가운데가 무너져 있다.'), '살펴보기');
    M.zone(9, 21.4, 7, 2, () => goTo('forest', 13.5, 2, 'down')).zone(9, -1, 8, 2, () => goTo('tower', 9.5, 24.6, 'up'));
    return M;
  },
  tower() {
    const M = new Map2(19, 27, 'W', { name: '종탑', music: 'tower', amb: '#8a80b4' });
    M.rect(0, 0, 19, 27, 0, 1).rect(2, 14, 15, 12, 's', 0).rect(9, 26, 1, 1, 's', 0).rect(9, 11, 1, 3, 's', 0).rect(3, 4, 13, 7, 's', 0).rect(9, 15, 1, 11, 'r');
    if (!F.puzzle) { M.set(9, 13, 0, 1); M.gateO = M.put('gate', 9.5, 13.9, [34, 30]); }
    [[4.5, 19.6], [14.5, 19.6], [4.5, 23.5], [14.5, 23.5], [4.6, 9.6], [14.4, 9.6]].forEach(([x, y]) => M.put('pillar', x, y, [14, 8]));
    [[7, 14.8], [12, 14.8], [4.6, 20.8], [14.4, 20.8], [7, 5], [12, 5]].forEach(([x, y]) => M.lamp(x, y));
    const B = [['bellS', 3.4, 0, '작은 종'], ['bellL', 5.6, 1, '큰 종'], ['bellM', 14.6, 2, '중간 종']];
    for (const [o, x, i, n] of B) { const b = M.put(o, x, 16.2, [16, 6], { swing: 0 }); M.act(x, 16.2, 19, () => ringBell(i, b), n); }
    M.put('plaque', 11.6, 16.2, [22, 7]); M.act(11.6, 16.3, 20, () => talk([['', '돌에 새겨진 글이 있다.'], ['', '"해가 지면 가장 낮은 목소리가 먼저 울고, 달이 뜨면 가장 높은 목소리가 답한다."'], ['', '"그 사이의 목소리가 마지막에 잠든다."']]), '읽기');
    M.group('t1', 9.5, 20.5, ['shadow', 'shroom', 'shadow']).group('t2', 9.5, 8, ['shadow', 'shadow', 'shadow']);
    M.put('stairs', 9.5, 4.5, null, { y0: 1 }); M.save(5.6, 6).chest('t1', 13.6, 6, 'potion', 2).chest('t2', 3, 25, 'revive', 1).chest('t3', 16, 25, 'ether', 2);
    M.act(9.5, 4.8, 18, () => goTo('top', 11, 15.2, 'up'), '올라가기');
    M.zone(8.5, 26.3, 2, 1, () => goTo('bridge', 12.5, 2, 'down'));
    return M;
  },
  top() {
    const M = new Map2(22, 18, 'v', { name: '종탑 꼭대기', music: 'tower', amb: '#a090c0', bg: '#1c1030', sky: 1 });
    M.rect(0, 0, 22, 18, 0, 1).oval(10.5, 10, 9.6, 4.7, 's', 0).rect(10, 14, 2, 3, 's', 0).rect(9, 7, 4, 7, 'r', undefined);
    [[3.4, 8.6], [18.6, 8.6], [3.4, 13], [18.6, 13]].forEach(([x, y]) => { M.put('pillar', x, y, [14, 8]); M.light(x, y - 1, 50, '#ff9a4a', { fl: 1 }); });
    M.light(11, 7, 100, '#c87858', { fl: 1 });
    if (!F.end) { M.npc('morden', 13.6, 8.6, 'down', null, { id: 'mordenBoss' }); M.npc('bell', 10.2, 6.9, 'down', null, { id: 'bigBell' }); M.boxes.push([8.9 * T, 6.3 * T, 40, 10]); M.zone(6, 6, 10, 6.6, mordenEvent); }
    M.act(11, 16.4, 14, () => goTo('tower', 9.5, 5.4, 'down'), '내려가기');
    return M;
  },
};
