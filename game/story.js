// 이야기: Stage 1의 모든 사건과 대사
'use strict';
async function newGame() {
  kill(); F = {}; Object.assign(G, { party: ['lian'], guest: 'mina', st: { lian: mkHero('lian') }, items: { potion: 3 }, time: 0, grey: 0 }); busy = 1; await fade(1, 500); ui('field'); setMap('village', 15.5, 22.6, 'up');
  await talk([['', '카델 마을, 수확제의 밤.'], ['', '해마다 이날이면 북쪽 종탑에서 종이 열두 번 울린다.']]); await fade(0, 900); G.acts[1].x += 18; G.acts[0].dir = 'right'; G.acts[1].dir = 'left';
  await talk([['mina', '오빠! 대장간 일은 이제 끝난 거지? 벌써 불 피웠단 말이야!', 'joy'], ['lian', '미안, 미안. 대신 먹고 싶은 거 하나 사 줄게.', 'joy'], ['mina', '그럼 사과 사탕! 저기 빨간 천막!', 'joy']]); rebuild(); save(); busy = 0; objective(); toast(matchMedia('(hover:hover)').matches ? '방향키로 이동, Enter로 말하기' : '왼쪽 패드로 이동, 오른쪽 버튼으로 말하기', 4200);
}
async function vendorTalk() {
  if (F.gone) return talk([['vendor', '어서 와, 리안! 오늘은 혼자 왔구나.', 'joy'], ['lian', '아까… 사탕 두 개 샀잖아요.', 'sad'], ['vendor', '그랬지. 두 개 다 네가 먹은 거 아니었어?', 'wow']]);
  if (F.candy) return talk([['vendor', '맛있게 먹으렴! 막대는 버리지 말고.', 'joy']]);
  await talk([['vendor', '리안, 미나! 사과 사탕 두 개 맞지? 늘 먹던 대로.', 'joy'], ['mina', '아저씨는 나를 제일 잘 안다니까!', 'joy'], ['', '사과 사탕 두 개를 받았다.'], ['mina', '이제 모닥불로 가자. 줄 게 있어.']]); F.candy = 1; Snd.play('chest');
}
async function bonfire() {
  if (!F.candy) return say('mina', '사과 사탕 먼저! 약속했잖아.');
  const [a, m] = G.acts; await Promise.all([walk(a, 14.4, 15.4, 500), walk(m, 16.6, 15.4, 500)]); a.dir = 'right'; m.dir = 'left';
  await talk([['mina', '자, 손 내밀어 봐.', 'joy'], ['', '작은 나무 방울을 받았다. 서툴지만 정성껏 깎은 자국이 있다.'], ['mina', '종탑 밑에 떨어져 있던 나무로 만들었어. 두 개를 깎았으니까 하나씩 나눠 갖는 거야.', 'joy'], ['lian', '잘 만들었네. 평생 갖고 있을게.', 'joy'], ['mina', '진짜지? 나중에 잊었다고 하기 없기야.', 'mad']]); F.bellCharm = 1;
  Snd.music(null); a.dir = m.dir = 'up'; await wait(700); const c = $('big');
  for (let i = 1; i <= 12; i++) { Snd.bell(98, .5, 3); c.textContent = i; c.hidden = false; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); G.shake = 1; await wait(i < 4 ? 800 : i < 10 ? 420 : 750); if (i === 3) { c.hidden = true; await say('mina', '시작했다! 같이 세자. 넷, 다섯…', 'joy'); } }
  c.hidden = true; await wait(600); await talk([['mina', '열둘! 올해도 끝났다.', 'joy'], ['mina', '…어? 오빠, 지금 소리', 'wow']]); 
  c.textContent = '13'; c.hidden = false; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); Snd.bell(49, 1, 7); G.wave = 1.3; tween(G, { wave: 0 }, 2200); G.flash = 1; G.shake = 12; G.grey = 1; burst(m.x, m.y - 14, 70, ['#ffffff', '#c0c0c0', '#808080'], { v: 40, up: 30, d: 1500 }); m.al = 1; await tween(m, { al: 0 }, 1500); c.hidden = true; await wait(1100);
  G.guest = null; F.gone = 1; a.dir = 'right'; const x = a.x / T, y = a.y / T; setMap('village', x, y, 'right'); await talk([['lian', '미나?', 'wow'], ['', '모닥불 앞에는 사과 사탕 하나가 떨어져 있다.']]); await tween(G, { grey: 0 }, 1600);
  await talk([['lian', '미나! 장난치지 말고 나와!', 'mad'], ['girl', '리안 오빠, 누구를 찾는 거야?'], ['lian', '누구라니, 미나 말이야. 방금까지 여기 있었잖아.', 'wow'], ['girl', '…미나가 누군데?', 'wow']]); save();
}
async function motherTalk() {
  if (F.gate) return talk([['mother', '너무 늦지 않게 돌아오렴. 저녁은 두 사람 몫… 아니, 세 사람 몫을 해 둘까. 왜 그런 생각이 들지?']]);
  await talk([['lian', '어머니, 미나 들어왔어요?'], ['mother', '미나? 네 친구니?', 'wow'], ['lian', '…어머니 딸이잖아요. 내 동생이요!', 'sad'], ['mother', '리안, 너는 외동이잖니. 열이라도 있는 거야?'], ['', '품속에서 나무 방울이 달그락거렸다. 이것만은 그대로다.'], ['lian', '종이 열세 번 울렸어요. 종탑에 가 봐야겠어요.', 'mad'], ['mother', '…이상하구나. 말려야 하는데, 말리고 싶지가 않아. 네 아버지 검을 가져가렴.', 'sad'], ['', '아버지의 검을 받았다.']]); F.gate = 1; Snd.play('chest'); healAll(1); save();
}
async function guardTalk() { if (F.gate) return say('guard', '숲은 안개가 짙어. 푸른 수정이 보이면 쉬어 가라. 그 옆에는 괴물이 오지 않아.'); if (F.gone) return say('guard', '이 밤에 맨몸으로 숲에 가겠다고? 집에 들러서 채비라도 하고 와.'); return say('guard', '축제 날엔 성문을 닫아 둔다. 미나랑 모닥불이나 쬐러 가렴.'); }
async function northGate() { if (F.gate) return goTo('forest', 13.5, 45.4, 'up'); await guardTalk(); await walk(G.acts[0], 15.5, 4.6); rebuild(); }
async function openChest(id, item, n, o, a) { F['c_' + id] = 1; o.im = OBJ.chestO; G.M.acts = G.M.acts.filter(q => q !== a); Snd.play('chest'); if (item === 'sword') { G.st.lian.matk += 5; await say('', '수확의 검을 찾았다! 리안의 공격력이 5 올랐다.'); } else { G.items[item] = (G.items[item] || 0) + n; await say('', `${ITEMS[item].name} ${n}개를 얻었다. ${ITEMS[item].desc}.`); } save(); }
async function savePoint() { healAll(1); Snd.play('heal'); for (const a of G.acts) burst(a.x, a.y - 10, 18, ['#a8f0f0', '#fff', '#58b8c8'], { v: 26, up: 30 }); save(); toast('체력과 마력이 가득 찼다. 여기까지 저장했다', 2600); await wait(500); }

async function meetSera() {
  const M = G.M, s = actor('sera', 11.6 * T, 38.4 * T, 'right'), w = [actor('wolf', 15.6 * T, 38 * T, 'left'), actor('wolf', 16.6 * T, 40 * T, 'left')]; w.forEach((q, i) => q.ph = i); M.npcs.push(s, ...w); G.focus = { x: 13.5 * T, y: 39 * T };
  await wait(700); await say('sera', '저리 가! 나는 맛없어! 책만 읽어서 살도 없다고!', 'wow'); await walk(G.acts[0], 12.4, 40.4); G.acts[0].dir = 'right'; await talk([['lian', '뒤로 물러나요!', 'mad'], ['sera', '물러나긴. 앞에서 막아 주면 내가 태울게. 할 수 있지?', 'mad']]);
  M.npcs = []; G.party.push('sera'); G.st.sera = mkHero('sera', G.st.lian.lv); G.acts.push(s); G.focus = null;
  await battle({ cx: 13.5 * T, cy: 39 * T, foes: w, start: () => talk([['', '게이지가 가득 찬 사람부터 행동한다. 명령을 고르는 동안에는 시간이 멈춘다.'], ['', '두 사람의 게이지가 모두 차면 합체기를 쓸 수 있다. "기다리기"로 동료를 기다려 보자.']]) });
  await talk([['sera', '살았다. 나는 세라. 종소리를 연구하는 마법사야.', 'joy'], ['lian', '종소리? 오늘 밤 종이 열세 번 울린 거, 들었어요?'], ['sera', '…너, 그걸 기억해?', 'wow'], ['sera', '열세 번째 종은 한 사람을 지워. 모습도, 이름도, 남은 사람들의 기억도. 그래서 아무도 울린 줄 모르지.'], ['lian', '제 동생이 사라졌어요. 다들 그런 아이는 없었대요.', 'sad'], ['sera', '그런데 너만 잊지 않았다… 그 방울, 종탑의 나무로 만든 거구나. 종과 같은 나무는 종소리에 지워지지 않아.', 'wow'], ['sera', '같이 가자. 다리를 건너면 종탑이야. 지워진 사람을 되찾은 기록은 아직 없지만, 기억하는 사람이 있었던 적도 없었거든.']]);
  F.sera = 1; M.zones = M.zones.filter(z => z.fn !== meetSera); toast('세라가 동료가 되었다'); Snd.play('level'); save();
}
async function borEvent() {
  const M = G.M, b = M.npcs.find(n => n.id === 'borBoss'); G.focus = { x: 12.5 * T, y: 14 * T }; await walk(G.acts[0], 11.4, 16.2, 400); G.acts[0].dir = 'up';
  await talk([['knight', '멈춰라. 이 다리는 아무도 지날 수 없다.', 'mad'], ['lian', '종탑에 가야 해요. 비켜 주세요.', 'mad'], ['knight', '나는 지키라는 명을 받았다. 누가 내렸는지는… 잊었다. 왜 지키는지도 잊었다.', 'sad'], ['sera', '리안, 조심해. 저 사람, 종소리를 너무 오래 들었어.', 'mad'], ['knight', '남은 것은 명령뿐이다. 검을 들어라!', 'mad']]);
  M.npcs = M.npcs.filter(n => n !== b); G.acts.forEach(a => a.anim = 0); b.ph = undefined; const holder = { foes: [b], x: b.x, y: b.y }; M.groups = [holder]; G.focus = null; let half = 0;
  await battle({ cx: 12.5 * T, cy: 15.3 * T, foes: [b], boss: 1, keep: 1, check: async B => { const u = B.foes[0]; if (u.turn === 0) half = 0; if (!half && u.hp < u.mhp / 2) { half = 1; u.shield = b.shield = 0; u.g = -110; u.stun = 1; await talk([['knight', '나는… 누구였지?', 'sad'], ['sera', '멈췄어! 지금이야!', 'wow']]); return true; } } });
  M.groups = []; b.shield = 0; b.al = 1; b.ko = 0; b.dir = 'left'; M.npcs.push(b); G.acts[0].dir = 'right';
  await talk([['knight', '…졌군. 이상하게 후련하다.'], ['lian', '이름이 기억 안 나요?'], ['knight', '기사였다. 딸이 있었던 것 같다. 그 아이 이름을 떠올리려 할 때마다 종이 울렸다.', 'sad'], ['', '리안은 나무 방울을 흔들었다. 달그락, 하고 작은 소리가 났다.'], ['knight', '…아. 보르. 그래, 내 이름은 보르다. 그 애가 그렇게 불렀지. "보르 아빠"라고.', 'wow'], ['bor', '너희가 종탑에 간다면 내 방패도 데려가라. 다리는 내가 놓겠다.', 'mad']]);
  M.npcs = M.npcs.filter(n => n !== b); G.party.push('bor'); G.st.bor = mkHero('bor', Math.max(2, G.st.lian.lv)); const n = actor('bor', b.x, b.y, 'up'); G.acts.push(n); F.bor = 1; Snd.play('level'); await fade(1); Snd.play('die'); await wait(600); setMap('bridge', 12.5, 14, 'up'); await fade(0); toast('보르가 동료가 되었다. 합체기 "방패 도약"을 배웠다', 3600); save();
}
let bells = [];
async function ringBell(i, o) {
  o.sw0 = 1; Snd.bell([392, 131, 233][i], .55, 3); await wait(500); if (F.puzzle) return; bells.push(i); const ok = [1, 0, 2]; if (bells.some((b, k) => b !== ok[k])) { bells = []; await wait(300); Snd.play('no'); toast('울림이 흩어졌다. 비석의 글을 다시 읽어 보자'); return; }
  if (bells.length < 3) { toast(['', '종소리가 벽 안쪽에서 맴돈다', '두 울림이 겹쳐 떨린다'][bells.length]); return; }
  bells = []; F.puzzle = 1; await wait(500); const g = G.M.gateO; G.focus = { x: 9.5 * T, y: 13.5 * T }; Snd.play('door'); G.shake = 5; await tween(g, { dy: -34 }, 1100); G.M.objs = G.M.objs.filter(q => q !== g); G.M.boxes = G.M.boxes.filter(q => q !== g.box); G.M.set(9, 13, 0, 0); G.focus = null; await say('sera', '열렸다! 낮은 종, 높은 종, 가운데 종. 자장가 순서네.', 'joy'); save();
}
async function mordenEvent() {
  const M = G.M, m = M.npcs.find(n => n.id === 'mordenBoss'), bell = M.npcs.find(n => n.id === 'bigBell'); G.focus = { x: 11.6 * T, y: 9 * T }; Snd.music(null);
  await Promise.all(G.acts.map((a, i) => walk(a, [8.6, 7.2, 8][i], [9, 10.4, 11.4][i], 600).then(() => a.dir = 'right'))); m.dir = 'left';
  await talk([['morden', '방울 소리가 들리더군. 이 탑에서 내가 울리지 않은 소리는 백 년 만이야.'], ['lian', '미나를 돌려줘.', 'mad'], ['morden', '미나. 그래, 어제의 이름이 그거였나. 나는 기억하네. 모두를 기억하지. 삼만 육천오백 명을.'], ['bor', '내 딸도 그 안에 있느냐.', 'sad'], ['morden', '…자네 딸은 웃음소리가 컸지.', 'sad'], ['morden', '돌아가게. 방울을 두고 가면 자네들은 잊을 수 있어. 잊는 편이 덜 아프다네.'], ['lian', '아파도 괜찮아. 잊었다고 하기 없기라고, 약속했으니까.', 'mad'], ['morden', '그렇다면 종이 대답할 걸세.', 'mad']]);
  M.npcs = []; const hold = { foes: [m, bell], x: m.x, y: m.y }; M.groups = [hold]; G.focus = null; bell.ph = undefined; 
  await battle({ cx: 11 * T, cy: 9.6 * T, foes: [m, bell], pos: [[54, 47], [0, 0]], boss: 1, keep: 1, count: 0, start: async () => { await giantUp(m); drawCount(); await talk([['sera', '저 종, 울릴 때마다 숫자가 쌓여! 열셋이 되기 전에 종을 때려서 줄여야 해!', 'wow']]); }, check: async B => { const u = B.foes[0]; if (B.phase === 1 && u.hp < u.mhp / 2) { B.phase = 2; Snd.bell(65, .8, 5); G.shake = 8; G.flash = .7; await talk([['morden', '백 년이야. 하루에 한 명. 자네들이 그 무게를 아는가!', 'mad'], ['morden', '잊게나. 검 쥐는 법도, 불 피우는 법도.', 'mad'], ['sera', '기술을 잊게 만들 거야. 다른 기술로 버텨!', 'mad']]); return true; } } });
  M.groups = []; M.npcs.push(m, bell); G.flash = 1; burst(m.x, m.y - 40, 90, ['#6c44a8', '#2c1850', '#c8a0ff'], { v: 140, s: 4, up: 20, d: 1100 }); m.form = 0; m.al = bell.al = 1; m.dir = 'left'; Snd.music('lost'); G.focus = { x: 11.6 * T, y: 9 * T };
  await talk([['morden', '…멈췄군. 백 년 만에, 종이 멈췄어.', 'sad'], ['lian', '미나는 어디 있어?', 'mad'], ['morden', '종 아래에. 지워진 이들은 모두 그 밑에서 자고 있네. 뚜껑을 누르는 돌처럼, 한 사람씩.', 'sad'], ['sera', '누른다니… 무엇을?', 'wow'], ['morden', '내가 왜 하루에 한 명씩 바쳤다고 생각하나. 즐거워서? 종을 멈추면, 그것이 깨어나.', 'mad']]);
  G.wave = 1; tween(G, { wave: 0 }, 1800); G.shake = 14; Snd.bell(41, .9, 6); await wait(1300); await talk([['', '탑 아래 깊은 곳에서 무언가가 숨을 들이쉬었다.'], ['bor', '저 소리는… 짐승이 아니다.', 'mad']]);
  await wait(500); Snd.bell(82, .22, 5); await wait(1500); Snd.bell(82, .22, 5); await wait(1200); await talk([['sera', '종소리? 하지만 이 종은 멈췄는데!', 'wow'], ['morden', '동쪽이군. 설마 종탑이 하나뿐인 줄 알았나.'], ['', '품속의 나무 방울이 혼자 흔들렸다. 달그락. 달그락.'], ['', '그리고 아주 멀리서, 똑같은 방울 소리가 대답했다.'], ['lian', '…미나다. 살아 있어.', 'wow']]);
  F.end = 1; const st = G.st, min = Math.max(1, Math.round(G.time / 60000)); await fade(1, 1600); $('endStat').textContent = `플레이 시간 ${min}분 · ` + G.party.map(k => `${HEROES[k].name} 레벨 ${st[k].lv}`).join(' · '); $('ending').hidden = false; G.focus = null; Snd.music('title'); setMap('top', 11, 13, 'up'); $('obj').hidden = true; save();
}

// ───── 시작 ─────
{
  const start = d => { if (d?.save && !readSave()) mem = d.save; toTitle(); resize(); requestAnimationFrame(loop); };
  window.claude?.hot?.snapshot?.(() => ({ save: readSave() }));
  if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
}
// 앱이 새 버전이 제대로 켜졌는지 확인하는 표시. 항상 마지막 스크립트의 마지막 줄에 둔다
window.appReady = 1;
