// 출제와 학습 기록이 실제로 바르게 움직이는지 검사한다. 하나라도 실패하면 배포하지 않는다
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src = f => readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8');
const storage = () => { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)) }; };
const plain = x => JSON.parse(JSON.stringify(x));
const G = vm.runInNewContext(['cards.js', 'practice.js', 'games.js', 'variants.js'].map(src).join('\n') + '\n;({SUBJECTS,OXV,RV,PROOF,UNSURE,variant,cardId,PRACTICE,TILES,TERMS,REVIEW,reviewCards,tileMisses})');
const tab = shared => vm.runInNewContext(src('learning.js') + '\n;Learn', { localStorage: shared, sessionStorage: storage() });
let n = 0; const test = (name, f) => { f(); n++; console.log('통과: ' + name); };

// 가장 자주 나오는 앞말과 뒷말을 고르는 방법으로 답이 하나로 좁혀지는지 본다
const guess = (opts, sep) => {
  const cut = o => o.split(sep), count = i => { const c = {}; opts.forEach(o => { const w = cut(o)[i]; c[w] = (c[w] || 0) + 1; }); return c; };
  const a = count(0), b = count(1), score = opts.map(o => a[cut(o)[0]] + b[cut(o)[1]]), max = Math.max(...score);
  return opts.filter((_, i) => score[i] === max);
};
test('용어 카드 보기만 보고는 답을 좁힐 수 없다', () => {
  for (let r = 0; r < 50; r++) for (const c of G.reviewCards().filter(c => c.g.id === 'gt')) {
    const opts = [c.it[1], ...c.it[2]]; assert.equal(guess(opts, ', ').length, opts.length, c.it[0]);
  }
});
test('실전 연습의 짝 보기도 답 하나로 좁혀지지 않는다', () => {
  let pairs = 0;
  for (const [, q, ans, wrong] of G.PRACTICE) for (const sep of [/ - /, /[와과] /, /, /]) {
    const opts = [ans, ...wrong]; if (!opts.every(o => o.split(sep).length === 2)) continue;
    const g = guess(opts, sep); pairs++; assert.ok(!(g.length === 1 && g[0] === ans), q);
  }
  assert.ok(pairs >= 2, '짝 보기를 찾지 못함');
});
const pick = (...l) => l.map(x => { const k = G.TILES.findIndex(t => t[2].includes(x)); assert.ok(k >= 0, x); return { k, x }; });
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const id = x => { const t = pick(x)[0]; return G.REVIEW.tile(G.TILES[t.k], x); };
test('타일을 고른 순서가 달라도 놓친 개념은 같다', () => {
  const [A, B] = G.TILES.filter(t => t[2].length >= 3), a = A[2], b = B[2];
  const same = (tiles, want) => perms(pick(...tiles)).forEach(p => assert.deepEqual(plain(G.tileMisses(p, G.TILES)), want.map(id).sort()));
  same([a[0], a[1], b[0], b[1]], [a[0], a[1], b[0], b[1]]); // 2대 2: 어느 쪽인지 모르므로 모두
  same([a[0], a[1], b[0]], [b[0]]);                         // 2대 1: 섞인 한 장만
});
test('게임에서 놓친 개념은 모두 복습 문제가 있고 바로 복습할 수 있다', () => {
  const ids = new Set(G.reviewCards().map(c => c.id)), L = tab(storage());
  const all = [...G.TERMS.map(G.REVIEW.term), ...G.TILES.flatMap(t => t[2].map(x => G.REVIEW.tile(t, x))), ...G.TILES.filter(t => t[3]).map(G.REVIEW.run)];
  for (const i of all) { assert.ok(ids.has(i), i); L.grade(i, false); assert.ok(L.due(L.read().c[i]), i); }
});
test('여러 탭에서 저장해도 서로의 기록이 남는다', () => {
  const s = storage(), a = tab(s), b = tab(s); a.read(); b.read();
  b.grade('game', false); a.grade('card', true); b.confuse('x'); a.again('card2');
  assert.deepEqual(Object.keys(tab(s).read().c).sort(), ['card', 'card2', 'game']); assert.equal(tab(s).read().x.x, 1);
  a.wipe(); b.grade('new', true); assert.deepEqual(Object.keys(tab(s).read().c), ['new']);
});
test('복습 간격은 1, 3, 7, 14일이고 틀리면 처음으로 돌아간다', () => {
  const L = tab(storage()), D = 864e5; let r, now = Date.UTC(2026, 0, 5, 3);
  for (const gap of [1, 3, 7, 14, 14]) { r = L.next(r, true, now); assert.equal(r[1] - L.day(now), gap); assert.equal(L.next(r, true, now), r); now += gap * D; }
  assert.deepEqual(plain(L.next(r, false, now).slice(0, 2)), [0, L.day(now)]);
});
test('지금 복습하기는 방금 놓친 카드를 먼저 낸다', () => {
  const L = tab(storage()), old = Array.from({ length: 20 }, (_, i) => 'old' + i);
  assert.ok(L.queue(['new'], old, 7).includes('new')); assert.equal(L.queue(['new'], old, 7).length, 7);
  assert.equal(L.queue(Array.from({ length: 9 }, (_, i) => 'n' + i), old, 7).filter(x => x[0] === 'n').length, 9);
});
// 원래 카드를 화면과 같은 모양으로 펼친다
const cards = G.SUBJECTS.flatMap(s => s.g.flatMap(g => (g.m === 'match' ? Array.from({ length: Math.ceil(g.p.length / 4) }, (_, k) => g.p.slice(k * 4, k * 4 + 4)) : g.i).map(it => ({ s: s.id, g, m: g.m, k: g.m, it }))));
const quizzes = G.PRACTICE.map(([s, q, a, w, y]) => ({ s, g: { id: 'pr', m: 'quiz' }, k: 'quiz', it: [q, a, w, y] }));
// 바뀐 계산 문제의 답을 문제에 적힌 숫자만으로 따로 계산한다
const solve = q => {
  const n = (q.match(/\d+(\.\d+)?/g) || []).map(Number), t = x => String(+x.toFixed(2)), has = x => q.includes(x);
  if (has('ND 점수')) return (n[0] / n[1] * 100).toFixed(1);
  if (has('AD 점수')) return (n[0] / n[1] * 150).toFixed(1);
  if (has('%SS')) return t(n[1] / n[0] * 100) + '%';
  if (has('SW/M')) return t(n[1] / n[0]);
  if (has('주기가')) return Math.round(1 / n[0]) + 'Hz';
  if (has('비음치')) return t(n[0] / (n[0] + n[1]) * 100) + '%';
  if (has('MLUw)와')) return `${t(n[1] / n[0])}, ${t(n[2] / n[1])}`;
  if (has('TTR')) return t(n[1] / n[0]);
  if (has('MLUw')) return t(n[1] / n[0]);
  if (has('목표 자음')) { assert.equal(n[1] + n[2] + n[3] + n[4], n[0], q); const a = t(n[1] / n[0] * 100) + '%', b = t((n[1] + n[2]) / n[0] * 100) + '%'; return has('PCC)와') ? `${a}, ${b}` : has('PCC-R') ? b : a; }
  if (has('PWP')) return t(n[0] / n[1]);
  if (has('PWC')) return t(n[1] / n[0]);
  if (has('정확히 말했을 때')) return { 나비: '6', 사탕: '8', 모자: '6', 기린: '8', 김밥: '10', 포도: '6', 우산: '6', 신발: '10' }[q.match(/‘(.+?)’/)[1]];
  throw Error('풀이를 모르는 문제: ' + q);
};
test('형식을 바꾼 문제도 정답이 하나이고 원래 카드와 맞는다', () => {
  let made = 0, calc = 0;
  for (const c of [...cards, ...quizzes]) for (let r = 0; r < 200; r++) {
    const v = plain(G.variant(c)); if (!v) break; made++;
    const it = v.it, at = JSON.stringify(it);
    if (v.k === 'quiz' || v.k === 'num') { const o = [it[1], ...it[2]]; assert.equal(new Set(o).size, o.length, at); assert.ok(o.length >= 3, at); }
    if (c.k === 'num' || c.k === 'quiz') { calc++; assert.equal(it[1], solve(it[0]), at); assert.equal(it[2].length, c.k === 'num' ? 3 : 4, at); }
    if (c.k === 'ox') assert.equal(it[1] + c.it[1], 1, at);
    if (c.k === 'order') { const l = c.it[1], from = it[0].match(/‘([^‘]+)’ 다음은/)[1]; assert.equal(l[l.indexOf(from) + 1], it[1], at); }
    if (c.k === 'pick') for (const w of it[2]) assert.notEqual(c.g.i.find(x => x[0] === w)[1], c.it[1], at);
    if (c.k === 'case') assert.equal(it[1], c.it[1].join(' · '));
  }
  assert.ok(made > 20000 && calc > 2000); console.log(`  바꾼 문제 ${made}개, 계산 ${calc}개 확인`);
});
test('반대 문장, 근거, 미확인 표시가 모두 실제 카드에 붙는다', () => {
  const ox = cards.filter(c => c.k === 'ox').map(c => c.it[0]), first = new Set(cards.map(c => c.it[0])), groups = new Set(cards.map(c => c.g.id));
  assert.deepEqual(Object.keys(G.OXV).sort(), [...ox].sort());
  for (const k of [...Object.keys(G.PROOF), ...Object.keys(G.RV)]) assert.ok(first.has(k) || groups.has(k), k);
  for (const k of G.UNSURE) assert.ok(first.has(k), k);
  for (const c of cards.filter(c => c.k === 'num')) if (/\d.*\d/.test(c.it[0]) && !G.variant(c)) console.log('  숫자를 바꾸지 않는 카드: ' + c.it[0]);
});
console.log(`동작 검사 ${n}개 통과`);
