// cards.js의 형식 오류를 찾는다. 하나라도 있으면 배포를 멈춘다.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const src = readFileSync(new URL('../site/cards.js', import.meta.url), 'utf8');
const { SUBJECTS, FIXES } = vm.runInNewContext(src + '\n;({SUBJECTS,FIXES})');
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
      if (g.p.length % 4 === 1) bad.push(`${s.name} / ${g.id}: 마지막 판이 1쌍뿐임`);
      g.p.forEach((p, i) => { if (p.length !== 2 || !p.every(text)) bad.push(at(i) + ': 짝 형식 오류'); });
      if (!uniq(g.p.map(p => p[0])) || !uniq(g.p.map(p => p[1]))) bad.push(`${s.name} / ${g.id}: 같은 항목이 두 번 나옴`);
      continue;
    }
    if (!['case', 'pick', 'order', 'ox', 'num'].includes(g.m)) { bad.push(`${s.name} / ${g.id}: 모르는 모드 ${g.m}`); continue; }
    n += g.i.length;
    if (g.m === 'case' && !uniq(g.i.map(c => c[0]))) bad.push(`${s.name} / ${g.id}: 정답 중복`);
    g.i.forEach((c, i) => {
      if (!text(c[0])) bad.push(at(i) + ': 첫 칸이 비어 있음');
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
if (bad.length) { console.error('\n오류 ' + bad.length + '개\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`합계 ${total}장, 오류 없음`);
