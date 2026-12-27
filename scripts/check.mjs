// cards.js의 형식 오류를 찾는다. 하나라도 있으면 배포를 멈춘다.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../site/cards.js', import.meta.url), 'utf8');
const { SUBJECTS, FIXES, cardId } = vm.runInNewContext(src + '\n;({SUBJECTS,FIXES,cardId})');
const ids = new Map();
const addId = (s, g, it, where) => {
  const id = cardId(s.id, g, it);
  if (ids.has(id)) bad.push(`${where}: ${ids.get(id)}와 카드 ID가 같음(첫 칸의 글을 다르게 쓸 것)`);
  ids.set(id, where);
};
const bad = [], uniq = a => new Set(a).size === a.length, fixes = new Set(FIXES.map(f => f.id));
let total = 0;
const text = x => typeof x === 'string' && x.trim() !== '';
if (!uniq(SUBJECTS.map(s => s.id))) bad.push('과목 ID 중복');
for (const s of SUBJECTS) {
  if (!uniq(s.g.map(g => g.id))) bad.push(`${s.name}: 묶음 ID 중복`);
  let n = 0;
  for (const g of s.g) {
    const at = i => `${s.name} / ${g.id} / ${i + 1}번째`;
    if (g.f && !fixes.has(g.f)) bad.push(`${s.name} / ${g.id}: 없는 수정 ID ${g.f}`);
    if (g.m === 'match') {
      n += Math.ceil(g.p.length / 4);
      if (g.p.length < 2) bad.push(`${s.name} / ${g.id}: 짝이 2쌍 이상이어야 함`);
      for (let i = 0; i < g.p.length; i += 4) addId(s, g, g.p.slice(i, i + 4), at(i));
      if (g.p.length % 4 === 1) bad.push(`${s.name} / ${g.id}: 마지막 판이 1쌍뿐임`);
      g.p.forEach((p, i) => { if (p.length !== 2 || !p.every(text)) bad.push(at(i) + ': 짝 형식 오류'); });
      if (!uniq(g.p.map(p => p[0])) || !uniq(g.p.map(p => p[1]))) bad.push(`${s.name} / ${g.id}: 같은 항목이 두 번 나옴`);
      continue;
    }
    if (!['case', 'pick', 'order', 'ox', 'num'].includes(g.m)) { bad.push(`${s.name} / ${g.id}: 모르는 모드 ${g.m}`); continue; }
    n += g.i.length;
    if (g.m === 'case' && g.i.length < 3) bad.push(`${s.name} / ${g.id}: 케이스는 정답이 3개 이상이어야 함`);
    if (g.m === 'pick' && (!Array.isArray(g.b) || g.b.length < 2 || !uniq(g.b))) { bad.push(`${s.name} / ${g.id}: 보기 칸은 중복 없는 2개 이상이어야 함`); continue; }
    if (g.m === 'case' && !uniq(g.i.map(c => c[0]))) bad.push(`${s.name} / ${g.id}: 정답 중복`);
    g.i.forEach((c, i) => {
      if (!text(c[0])) { bad.push(at(i) + ': 첫 칸이 비어 있음'); return; }
      addId(s, g, c, at(i));
      if (g.m === 'case' && (c[1]?.length !== 3 || !c[1].every(text))) bad.push(at(i) + ': 단서는 3개여야 함');
      if (g.m === 'pick' && !g.b[c[1]]) bad.push(at(i) + ': 정답 칸 번호 오류');
      if (g.m === 'order' && (c[1]?.length < 3 || !uniq(c[1]))) bad.push(at(i) + ': 단계가 부족하거나 중복');
      if (g.m === 'ox' && c[1] !== 0 && c[1] !== 1) bad.push(at(i) + ': O/X는 1 또는 0');
      if (g.m === 'num' && (c[2]?.length !== 3 || !uniq([c[1], ...c[2]]))) bad.push(at(i) + ': 보기 4개가 서로 달라야 함');
      if (!text(c[g.m === 'num' ? 3 : 2])) bad.push(at(i) + ': 해설 없음');
      const f = c[g.m === 'num' ? 4 : 3];
      if (f && !fixes.has(f)) bad.push(at(i) + `: 없는 수정 ID ${f}`);
    });
  }
  total += n; console.log(`${s.name}: ${n}장`);
}
// 실전 연습
const psrc = readFileSync(new URL('../site/practice.js', import.meta.url), 'utf8');
const { PRACTICE, SOURCES } = vm.runInNewContext(psrc + '\n;({PRACTICE,SOURCES})');
const subs = new Set(SUBJECTS.map(s => s.id)), used = {};
PRACTICE.forEach(([s, q, ans, wrong, why, src], i) => {
  const at = `실전 연습 ${i + 1}번째`;
  if (!subs.has(s)) bad.push(at + ': 과목 ID 오류');
  if (![q, ans, why].every(text)) { bad.push(at + ': 문제, 정답, 해설 중 빈 칸이 있음'); return; }
  if (wrong?.length !== 4 || !wrong.every(text) || !uniq([ans, ...wrong])) bad.push(at + ': 보기 5개가 서로 달라야 함');
  if (src !== 'calc' && !/^https:/.test(SOURCES[src]?.[1] || '')) bad.push(at + ': 출처 없음');
  addId({ id: s }, { id: 'pr', m: 'quiz' }, [q], at);
  used[s] = (used[s] || 0) + 1;
});
for (const s of subs) if ((used[s] || 0) < 2) bad.push(`실전 연습: ${s} 과목이 2문제보다 적음`);
console.log(`실전 연습: ${PRACTICE.length}문제`);
// 게임방
const { NONO, TILES, TERMS, runs, reviewCards } = vm.runInNewContext(src + readFileSync(new URL('../site/games.js', import.meta.url), 'utf8') + '\n;({NONO,TILES,TERMS,runs,reviewCards})');
reviewCards().forEach(c => {
  const at = `게임 복습 ${c.it[0]}`;
  if (ids.has(c.id)) bad.push(`${at}: 카드 ID가 ${ids.get(c.id)}와 같음`); ids.set(c.id, at);
  if (c.k === 'quiz' && (!uniq([c.it[1], ...c.it[2]]) || c.it[2].length !== (c.g.id === 'gt' ? 5 : 4))) bad.push(at + ': 보기 수가 다르거나 겹침');
});
if (!uniq(TERMS.map(t => t[0])) || TERMS.some(t => !subs.has(t[1]) || ![0, 1, 2].includes(t[2]) || !text(t[3]))) bad.push('한 장!: 용어 중복 또는 형식 오류');
for (const s of subs) for (const k of [0, 1, 2]) if (TERMS.filter(t => t[1] === s && t[2] === k).length < 3) bad.push(`한 장!: ${s} ${k}번 종류가 3장보다 적음`);
for (const [s, name, l] of TILES) if (!subs.has(s) || l.length < 3 || !uniq(l)) bad.push(`타일: ${name} 형식 오류`);
const same = TILES.flatMap(t => t[2]); if (!uniq(same)) bad.push('타일: 같은 글자의 타일이 있음 ' + same.filter((x, i) => same.indexOf(x) !== i));
// 줄 논리만으로 끝까지 풀려야 답이 하나이고 찍을 필요가 없다
const fits = (h, n) => { const o = []; const go = (i, l) => { if (i === h.length || h[0] === 0) { o.push([...l, ...Array(n - l.length).fill(0)]); return; } const need = h.slice(i).reduce((x, y) => x + y + 1, -1); for (let g = 0; l.length + (i ? 1 : 0) + g + need <= n; g++) go(i + 1, [...l, ...Array(g + (i ? 1 : 0)).fill(0), ...Array(h[i]).fill(1)]); }; go(0, []); return o; };
for (const [s, name, pic] of NONO) {
  const G = pic.map(r => [...r].map(c => +(c === '#'))), N = G.length, K = G.map(() => Array(N).fill(-1));
  if (!subs.has(s) || G.some(r => r.length !== N)) { bad.push(`노노그램 ${name}: 크기 오류`); continue; }
  const col = j => G.map(r => r[j]);
  for (let change = true; change;) { change = false; for (let i = 0; i < N * 2; i++) { const row = i < N, k = row ? i : i - N, get = j => row ? K[k][j] : K[j][k]; const f = fits(runs(row ? G[k] : col(k)), N).filter(l => l.every((v, j) => get(j) < 0 || get(j) === v)); for (let j = 0; j < N; j++) if (get(j) < 0 && f.every(l => l[j] === f[0][j])) { if (row) K[k][j] = f[0][j]; else K[j][k] = f[0][j]; change = true; } } }
  const left = K.flat().filter(v => v < 0).length; if (left) bad.push(`노노그램 ${name}: ${left}칸이 논리로 정해지지 않음`);
}
console.log(`게임방: 노노그램 ${NONO.length}, 타일 묶음 ${TILES.length}, 용어 카드 ${TERMS.length}`);
if (bad.length) { console.error('\n오류 ' + bad.length + '개\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`합계 ${total}장, 오류 없음`);
