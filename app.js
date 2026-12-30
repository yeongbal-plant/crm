// 영어발전소 운영 — 문의 · 학생 · 출결 · 수업일지 · 수강료 · 퇴원 · 시험 일정을 한 곳에서
import { openStore, DEL, OWNER } from './store.js?v=1230a';
import { parseItems, analyze, analysisHtml, review, reviewHtml } from './naesin.js?v=1230a';
import { monthCal, weekGrid } from './cal.js?v=1230a';
import { WD as HWD, SET0 as HW_SET0, CLS0 as HW_CLS0, LEVELS as HW_LV, classes as hwClasses, plan as hwPlan, text as hwText, tally as hwTally, close as hwClose, undo as hwUndo, ymd as hwYmd, result as hwResult, resnap as hwResnap } from './hw.js?v=1230a';
import { BOOKS0, MONTHS0, books as wpBooks, months as wpMonths, calc as wpCalc, html as wpHtml, wkLabel as wpWk, md as wpMd } from './wplan.js?v=1230a';
import { LT_G, LT_LV, ltCalc, ltPick, ltComment, ltSms, ltDraw, ltParts } from './lt.js?v=1230a';

const B = 'crm/yb';
const PLANT = 'https://yeongbal-plant.github.io/plant/';
const WK = ['일', '월', '화', '수', '목', '금', '토'];
const HW = ['', '완료', '부분', '미완'];
const ATT = ['출석', '결석', '지각', '보충'];
const ABS_WHY = ['무단', '병결', '개인일정', '인정']; // 병결 · 인정은 벌점 없음 · 「자동」은 체크 안 된 학생을 결석으로 처리한 것
const absFree = w => w === '병결' || w === '인정';
const INQ_COLS = ['새 문의', '연결 실패', '상담 예정', '레벨테스트', '고민중'];
const ROLES = { admin: '운영진', teacher: '강사', assistant: '조교' };
const EMPLOY = ['근로 (4대보험)', '프리랜서 (3.3%)', '시급 (공제 없음)'];
const RATE0 = { pension: 4.75, health: 3.595, care: 13.14, employ: 0.9, free: 3.3 };
const RATE_L = { pension: '국민연금 %', health: '건강보험 %', care: '장기요양 (건강보험료의 %)', employ: '고용보험 %', free: '프리랜서 원천징수 %' };
// 역할마다 열 수 있는 화면 — 운영진은 전부
const CAN = { teacher: ['today', 'cls', 'work', 'sch', 'tt', 'students', 'student', 'att', 'journal', 'hwk', 'lms', 'cms', 'talk', 'inq', 'lt', 'exams', 'naesin', 'kiosk', 'me'], assistant: ['today', 'cls', 'work', 'sch', 'tt', 'students', 'student', 'att', 'journal', 'hwk', 'lms', 'talk', 'kiosk', 'me'] };
const SUBR = { '힘들어서': ['숙제 양', '수업 난도', '테스트 부담'], '타학원과의 시간문제': ['수학 학원 시간', '다른 과목 학원', '학교 · 방과후'], '진로(입시 방향) 변경': ['예체능', '특목 · 자사고 준비', '유학 · 대안학교'], '이사/거리가 멀어서': ['이사', '통학 거리 · 차량'], '과외 하고 싶어서': ['1:1 원함', '가격'], '성적이 안 올라서': ['내신 하락', '모의고사 정체', '기대와 다름'], '수강료 부담': ['형제 함께 다님', '다른 학원과 비교', '집안 사정'] };
const TPL0 = {
  absent: { t: '결석 안내', v: '{이름} {날짜}', d: '[{학원}] {이름} 학생이 오늘({날짜}) 수업에 출석하지 않았습니다. 보충 일정은 따로 안내드리겠습니다.' },
  makeup: { t: '보충 안내', v: '{이름} {날짜} {메모}', d: '[{학원}] {이름} 학생 보충 수업 안내드립니다.\n{날짜} {메모}' },
  hw: { t: '반 숙제', v: '{날짜} {숙제}', d: '[{학원}] {날짜} 숙제\n{숙제}' },
  bill: { t: '수강료 안내', v: '{이름} {달} {상세}', d: '[{학원}] {이름} 학생 {달} 수강료 안내\n{상세}\n감사합니다.' },
  due: { t: '마감 전 안내', v: '{이름} {달} {금액} {마감} {상세}', d: '[{학원}] {이름} 학생 {달} 수강료 {금액}원 납부 마감은 {마감}입니다.\n{상세}\n이미 내셨다면 이 문자는 넘겨 주세요.' },
  daily: { t: '오늘 수업 안내', v: '{이름} {날짜} {내용} {링크}', d: '[{학원}] {이름} 학생 {날짜} 수업 안내드려요.\n{내용}\n{링크}' },
  unpaid: { t: '미납 다시 안내', v: '{이름} {달} {금액} {상세}', d: '[{학원}] {이름} 학생 {달} 수강료 {금액}원이 아직 확인되지 않아 다시 안내드립니다.\n{상세}\n이미 내셨다면 말씀 부탁드립니다. 감사합니다.' }
};
// 정규 TEST — 영역마다 A · B · C · 보완할 점은 등급에 맞춰 자동으로 붙음 · 영역과 통과 기준은 설정에서 바꿈
const RT_AREAS0 = ['문장 형식', '구조 직독직해', '하위 개념', '교재 어휘', '영작'];
const RT_TIP = {
  '문장 형식': { B: '구 · 절이 들어간 긴 문장까지 형식을 말하는 연습을 늘려요', C: '형식별 대표 문장을 소리 내어 형식부터 말해요 · 틀린 문장은 표시해 두고 다시 말해요' },
  '구조 직독직해': { B: '문장마다 S · V · O · C와 구 · 절 괄호를 먼저 표시하고 끊어 읽어요', C: '해석을 외우지 말고 구조 표시 → 끊어 읽기 순서로 · 막힌 문장은 세 번 다시 읽어요' },
  '하위 개념': { B: '필기한 하위 개념(동사 종류 · 관계사 종류 등)을 말로 설명해 봐요', C: '필기를 5분 읽고 빈 종이에 옮겨 써요 · 빠진 곳을 채우고 다시 말로 설명해요' },
  '교재 어휘': { B: '뜻을 가리고 2초 안에 말하는 연습을 늘려요', C: '틀린 단어만 모아 하루 두 번 · 다음 TEST 전날 한 번 더 확인해요' },
  '영작': { B: '한글 해석을 보고 구조를 떠올려 영작한 뒤 원문과 비교해요', C: '한글만 보고 다시 영작해요 · 틀린 곳을 고쳐 쓰고 왜 틀렸는지 한 줄 적어요' }
};
const RT_PASS0 = '모든 문장의 형식 말하기 (구 · 절이 들어간 문장 포함)\n구조에 맞춘 직독직해 (해석 외우기 X)\n필기한 하위 개념 모두 말로 설명하기\n교재 · Exercise 단어 암기';
const RT_PT = { A: 3, B: 2, C: 1 };
const rtAreas = () => (S.meta && Array.isArray(S.meta.rtAreas) && S.meta.rtAreas.length ? S.meta.rtAreas : RT_AREAS0);
const RT_GOOD = { '문장 형식': '긴 문장도 형식을 정확히 말해요', '구조 직독직해': '구조를 표시하며 끊어 읽는 게 자리 잡았어요', '하위 개념': '필기한 개념을 자기 말로 설명해요', '교재 어휘': '교재 어휘를 빠르게 떠올려요', '영작': '구조를 떠올려 정확하게 영작해요' };
const RT_WRONG0 = '틀린 문제는 답을 바로 보지 말고 ① 왜 틀렸는지 한 줄 ② 근거 문장 표시 ③ 다음 날 다시 풀기 순서로 봐요';
const RT_ROUTINE0 = '숙제는 수업 다음 날 안에 시작하고, 끝나면 모르는 것 세 가지를 적어 와요';
const rtGood = g => Object.entries(g || {}).filter(([, v]) => v === 'A').map(([k]) => ({ k, t: RT_GOOD[k] || '잘하고 있어요' }));
const rtFix = () => ({ wrong: String((S.meta && S.meta.rtWrong) || RT_WRONG0), routine: String((S.meta && S.meta.rtRoutine) || RT_ROUTINE0) });
const rtPass = () => String((S.meta && S.meta.rtPass) || RT_PASS0).split('\n').map(x => x.trim()).filter(Boolean);
// 종합 = 영역 평균 (A 3 · B 2 · C 1) · 2.6 이상 A · 1.8 이상 B · 그 아래 C · 종합 C면 재시험
function rtTotal(g) { const v = Object.values(g || {}).filter(x => RT_PT[x]); if (!v.length) return ''; const a = v.reduce((s, x) => s + RT_PT[x], 0) / v.length; return a >= 2.6 ? 'A' : a >= 1.8 ? 'B' : 'C'; }
const rtResult = g => { const t = rtTotal(g); return !t ? '' : t === 'C' ? '재시험' : '통과'; };
const rtTips = g => Object.entries(g || {}).filter(([k, v]) => v === 'B' || v === 'C').sort((a, b) => (a[1] === 'C' ? -1 : 1) - (b[1] === 'C' ? -1 : 1)).map(([k, v]) => ({ k, v, tip: (RT_TIP[k] || {})[v] || (v === 'C' ? '다음 수업 전에 이 부분을 다시 공부해요' : '조금 더 연습해요') }));
function rtOf(sid) { return Object.entries(S.tests).filter(([, t]) => t.rt && t.rt[sid] && Object.keys(t.rt[sid].g || {}).length).sort((a, b) => b[0].localeCompare(a[0])).map(([d, t]) => { const x = t.rt[sid]; return { d, range: x.range || '', g: x.g || {}, memo: x.memo || '', total: rtTotal(x.g), result: rtResult(x.g) }; }); }
// 반복 약점 — 최근 3번 중 2번 이상 C 받은 영역 → 구두 TEST로 다시 확인
function rtRepeat(sid) { const L = rtOf(sid).slice(0, 3), n = {}; L.forEach(x => Object.entries(x.g).forEach(([k, v]) => { if (v === 'C') n[k] = (n[k] || 0) + 1; })); return Object.entries(n).filter(([, c]) => c >= 2).map(([k, c]) => ({ k, c })); }
// 벌점 — 출결 · 숙제 · 정규 TEST에서 자동으로 쌓임 · 점수와 카드 기준은 설정에서 바꿈 · 한 달 단위로 셈
const PEN0 = { 지각: 1, 결석: 2, 숙제미완: 1, 재시험: 1, yellow: 4, red: 7 };
const pen = () => Object.assign({}, PEN0, (S.meta && S.meta.pen) || {});
function penOf(sid, from, to) {
  const P = pen(), it = [], inR = d => d >= from && d <= to && d <= today(); // 미리 적어 둔 앞날 결석은 그날이 와야 셈
  Object.entries(S.att).forEach(([d, a]) => { if (!inR(d)) return; const v = (a.marks || {})[sid]; if (v === '결석' && absFree((a.why || {})[sid])) return; if ((v === '지각' || v === '결석') && P[v]) it.push({ d, k: v, p: P[v] }); });
  Object.entries(S.journal).forEach(([d, j]) => { if (inR(d) && ((j.rows || {})[sid] || {}).hw === '미완' && P.숙제미완) it.push({ d, k: '숙제 미완', p: P.숙제미완 }); });
  Object.entries(S.tests).forEach(([d, x]) => { if (inR(d) && x.rt && x.rt[sid] && rtResult(x.rt[sid].g) === '재시험' && P.재시험) it.push({ d, k: 'TEST 재시험', p: P.재시험 }); });
  it.sort((a, b) => b.d.localeCompare(a.d));
  return { sum: it.reduce((a, x) => a + x.p, 0), it };
}
const penMonth = sid => penOf(sid, ym(today()) + '-01', today());
const penCard = n => { const P = pen(); return n >= P.red ? ['레드카드', 'red'] : n >= P.yellow ? ['옐로카드', 'amb'] : n >= P.yellow - 2 && n > 0 ? ['옐로카드 직전', 'info'] : null; };
// 학생 한 주 요약 — 학부모 화면 주간 리포트
function weekSum(s, mon) {
  const sun = shift(mon, 6), inW = d => d >= mon && d <= sun;
  const att = Object.entries(S.att).filter(([d, a]) => inW(d) && d <= today() && (a.marks || {})[s.id]).map(([d, a]) => [d, a.marks[s.id]]).sort((a, b) => a[0].localeCompare(b[0]));
  const hw = { 완료: 0, 부분: 0, 미완: 0 }, prog = [];
  Object.entries(S.journal).filter(([d]) => inW(d)).sort((a, b) => a[0].localeCompare(b[0])).forEach(([d, j]) => { const r = (j.rows || {})[s.id] || {}; if (hw[r.hw] !== undefined) hw[r.hw]++; if (r.prog || r.lec) prog.push({ d, prog: r.prog || '', lec: +r.lec || 0 }); });
  const rt = rtOf(s.id).filter(x => inW(x.d)).reverse().map(x => ({ d: x.d, range: x.range, total: x.total, result: x.result }));
  const p = penOf(s.id, mon, sun);
  // 요일 격자 — 날마다 계획(반 숙제 · 수업 요일)과 실제(출결 · 숙제 · 나간 강 · 정규 TEST · 단어)
  const grid = Array.from({ length: 7 }, (_, i) => { const d = shift(mon, i), j = S.journal[d] || {}, r = (j.rows || {})[s.id] || {}, t = S.tests[d] || {}, x = (t.rt || {})[s.id];
    const ptw = ptWeek(s.id, mon); return { d, pt: ptw && ptw.days ? ptw.days[i] : null, cls: (s.days || []).includes(wd(d)), plan: (j.hw || {})[s.teacher] || '', att: d <= today() ? ((S.att[d] || {}).marks || {})[s.id] || '' : '', hw: r.hw || '', prog: r.prog || '', lec: +r.lec || 0, rt: x && x.g ? rtTotal(x.g) + ' · ' + rtResult(x.g) : '', word: t.rows && t.rows[s.id] !== undefined ? `${t.rows[s.id]}/${+t.total || 20}` : '' }; });
  const W = { mon, sun, att, hw, prog, lec: prog.reduce((a, x) => a + x.lec, 0), rt, pen: p.sum, penIt: p.it.map(x => [x.d, x.k, x.p]), grid };
  W.brief = weekBrief(s, W); return W;
}
// 이번 주 한 장 — 잘한 점 · 다음 주 할 일 · 선생님 한마디를 기록에서 저절로 (학생 카드 · 학부모 링크 리포트 · 카톡 문구가 같은 내용)
function weekBrief(s, W) {
  const inW = d => d >= W.mon && d <= W.sun, ab = W.att.filter(x => x[1] === '결석').length, lt = W.att.filter(x => x[1] === '지각').length, hn = W.hw.완료 + W.hw.부분 + W.hw.미완;
  const mates = live().filter(x => x.teacher === s.teacher && x.id !== s.id), mLec = mates.map(x => Object.entries(S.journal).filter(([d]) => inW(d)).reduce((a, [, j]) => a + (+((j.rows || {})[x.id] || {}).lec || 0), 0)).filter(v => v > 0);
  const avgLec = mLec.length ? mLec.reduce((a, b) => a + b, 0) / mLec.length : 0, words = testsOf(s.id).filter(t => inW(t.d) && t.total), wAvg = words.length ? Math.round(words.reduce((a, t) => a + t.pct, 0) / words.length) : null;
  const rts = rtOf(s.id).filter(x => inW(x.d)), good = [], next = [], memo = [];
  if (W.att.length && !ab && !lt) good.push('결석 · 지각 없이 수업에 다 왔어요');
  if (hn && W.hw.완료 === hn) good.push(`숙제를 ${hn}번 모두 해 왔어요`);
  if (W.lec && avgLec && W.lec >= avgLec * 1.2) good.push(`진도를 반 평균(${Math.round(avgLec * 10) / 10}강)보다 많이 나갔어요 · ${W.lec}강`);
  rts.forEach(x => rtGood(x.g).forEach(t => good.push(`${t.k} · ${t.t}`)));
  if (wAvg !== null && wAvg >= 90) good.push(`단어 TEST 평균 ${wAvg}%`);
  if (ab) next.push(`결석한 ${ab}번 수업은 보충으로 채워요 · 날짜는 학원에서 안내드려요`);
  if (W.hw.미완 || W.hw.부분) next.push(rtFix().routine);
  rts.slice(0, 1).forEach(x => rtTips(x.g).slice(0, 2).forEach(t => next.push(`${t.k} · ${t.tip}`)));
  if (wAvg !== null && wAvg < 70) next.push(`단어 평균 ${wAvg}% · 틀린 단어만 모아 하루 두 번 보고 재시험`);
  const pc = penCard(W.pen); if (pc) next.push(`이번 주 벌점 ${W.pen}점 · 지각 · 숙제부터 챙겨요`);
  Object.entries(S.journal).filter(([d]) => inW(d)).sort((a, b) => a[0].localeCompare(b[0])).forEach(([d, j]) => { const m = ((j.rows || {})[s.id] || {}).say; if (m) memo.push([d, m]); });
  rts.forEach(x => { if (x.memo) memo.push([x.d, x.memo]); });
  const ptw = ptWeek(s.id, W.mon);
  if (ptw && ptw.pl) { if (ptw.pct >= 90) good.push(`플래너 계획을 ${ptw.pct}% 지켰어요`); else if (ptw.pct < 60) next.push(`플래너 계획 ${ptw.pct}% · 밀린 칸 ${ptw.overdue}개는 주말에 먼저 · 다음 주 계획은 양을 맞춰 다시 잡아요`); }
  const line = [ptw && ptw.pl ? `플래너 ${ptw.pct}%` : '', W.att.length ? `출석 ${W.att.length - ab}/${W.att.length}${lt ? ` (지각 ${lt})` : ''}` : '', hn ? `숙제 완료 ${Math.round(W.hw.완료 / hn * 100)}%` : '', W.lec ? `진도 ${W.lec}강` : '', rts.length ? `TEST ${rts.map(x => x.total).join(' · ')}` : '', wAvg !== null ? `단어 ${wAvg}%` : ''].filter(Boolean).join(' · ');
  return { line, good: good.slice(0, 4), next: next.slice(0, 4), memo: memo.slice(-3) };
}
const briefMsg = (s, W) => { const b = W.brief; return `[${ORG()}] ${s.name} 학생 ${md(W.mon)}~${md(W.sun)} 한 주 정리\n${b.line || '이번 주 기록이 아직 없어요'}` + (b.good.length ? '\n\n잘한 점\n' + b.good.map(x => '- ' + x).join('\n') : '') + (b.next.length ? '\n\n다음 주 할 일\n' + b.next.map((x, i) => `${i + 1}. ${x}`).join('\n') : '') + (b.memo.length ? '\n\n선생님 한마디\n' + b.memo.map(m => `- ${m[1]}`).join('\n') : ''); };
const briefHtml = b => `${b.line ? `<b>${esc(b.line)}</b>` : '<span class="small">이번 주 기록이 아직 없어요</span>'}<div class="brief"><div class="col" style="gap:4px"><span class="label">잘한 점</span>${b.good.length ? b.good.map(x => `<span class="bg">${esc(x)}</span>`).join('') : '<span class="small">-</span>'}</div><div class="col" style="gap:4px"><span class="label">다음 주 할 일</span>${b.next.length ? b.next.map((x, i) => `<span class="bn"><i>${i + 1}</i>${esc(x)}</span>`).join('') : '<span class="small">이대로 이어 가요</span>'}</div>${b.memo.length ? `<div class="col" style="gap:4px"><span class="label">선생님 한마디</span>${b.memo.map(m => `<span>「${esc(m[1])}」 <span class="small">${md(m[0])}</span></span>`).join('')}</div>` : ''}</div>`;
// 상담 리포트 한 장 — 학생 카드에서 기간(이번 달 · 지난달 · 방학 · 직접)을 고르면 출결 · 숙제 · 단어 · 정규 TEST · 내신 채점 · 벌점의 그 기간 값과 앞 기간 대비 변화
// 잘한 점 · 보완할 점은 기록에서 저절로(선생님이 고침 · 고친 글은 이 화면에서만 · 저장 안 함) · 인쇄는 이 카드만 · 학부모 문구 복사 (12-13)
const RPT_K = ['이번 달', '지난달', '방학', '직접'];
const monEnd = m => shift(nextYm(m) + '-01', -1);
const dDiff = (a, b) => Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5);
// 방학 — 「시험 · 방학」 표의 여름 · 겨울 칸(「7/22-8/10」 · 「2026. 12. 31-」 · 「1/8-」)과 학생 방학 완주 계획 중 이미 시작한 가장 최근 것 · 끝 날짜가 없으면 시작 + 40일 · 오늘을 넘으면 오늘까지
function vacOf(s) {
  const t = today(), y = +t.slice(0, 4), out = [], p2 = n => String(n).padStart(2, '0');
  const mk = (Y, m, d) => m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${Y}-${p2(m)}-${p2(d)}` : '';
  const add = (label, str) => {
    const [a, b = ''] = String(str || '').split(/[-~]/), A = (a.match(/\d+/g) || []).map(Number), E = (b.match(/\d+/g) || []).map(Number); if (A.length < 2) return;
    const [m, d] = A.slice(-2);
    (A.length >= 3 ? [A[0]] : [y - 1, y, y + 1]).forEach(Y => { const from = mk(Y, m, d); if (!from) return; let to = shift(from, 40); if (E.length >= 2) { const [m2, d2] = E.slice(-2); to = mk(E.length >= 3 ? E[0] : m2 < m ? Y + 1 : Y, m2, d2); } if (to && to >= from) out.push({ label, from, to }); });
  };
  const c = ((S.meta && S.meta.schoolCal) || []).find(c => c.school && String(s.school || '').startsWith(c.school));
  if (c) { add('여름방학', c.summer); add('겨울방학', c.winter); }
  if (s.wplan && isDate(s.wplan.start) && isDate(s.wplan.end) && s.wplan.start <= s.wplan.end) out.push({ label: '방학 완주 계획', from: s.wplan.start, to: s.wplan.end });
  const v = out.filter(x => x.from <= t).sort((a, b) => b.from.localeCompare(a.from))[0];
  return v ? { ...v, to: v.to > t ? t : v.to } : null;
}
const rptSt = s => { if (!S.rpt || S.rpt.sid !== s.id) S.rpt = { sid: s.id, k: '이번 달', from: '', to: '', ed: {} }; return S.rpt; };
// 기간 · 앞 기간 — 달은 앞 달 전체 · 방학 · 직접은 바로 앞 같은 날수
function rptRange(s) {
  const o = rptSt(s), t = today(), m = ym(t); let r;
  if (o.k === '지난달') { const p = prevYm(m); r = { from: p + '-01', to: monEnd(p), pf: prevYm(p) + '-01', pt: monEnd(prevYm(p)), label: ymLabel(p), pl: ymLabel(prevYm(p)) }; }
  else if (o.k === '방학') { const v = vacOf(s); if (!v) return { o, none: `${sch(s) || '학교'} 방학 날짜가 없어요 · 「시험 · 방학」 표에 넣거나 「직접」으로 고르세요` }; r = { from: v.from, to: v.to, label: v.label }; }
  else if (o.k === '직접') { if (!isDate(o.from) || !isDate(o.to) || o.from > o.to || o.from > t) return { o, none: '시작 · 끝 날짜를 고르세요 (시작이 끝보다 앞 · 오늘까지)' }; r = { from: o.from, to: o.to > t ? t : o.to, label: '고른 기간' }; }
  else r = { from: m + '-01', to: t, pf: prevYm(m) + '-01', pt: monEnd(prevYm(m)), label: ymLabel(m), pl: ymLabel(prevYm(m)) };
  if (!r.pf) { const n = dDiff(r.from, r.to) + 1; r.pt = shift(r.from, -1); r.pf = shift(r.from, -n); r.pl = '바로 앞 ' + n + '일'; }
  return { o, ...r, key: r.from + '|' + r.to };
}
// 출결 · 수업일지는 최근 45일만 구독 중이라 그보다 앞이 들어가면 그 기간만 한 번 더 읽음
function rptSrc(r) {
  if (r.pf >= shift(today(), -44)) return { att: S.att, journal: S.journal, tests: S.tests };
  const k = r.pf + '|' + r.to, c = (S.rptD || (S.rptD = {}))[k];
  if (!c) {
    S.rptD[k] = { loading: true }; const w = [['d', '>=', r.pf], ['d', '<=', r.to]];
    Promise.all(['att', 'journal', 'tests'].map(col => st.getCol(`${B}/${col}`, w).then(L => Object.fromEntries(L.map(x => [x.id, x.data])))))
      .then(([att, journal, tests]) => { S.rptD[k] = { att, journal, tests }; render(); }).catch(e => { S.rptD[k] = { err: String((e && e.message) || e) }; render(); });
    return null;
  }
  if (c.loading) return null; if (c.err) return c;
  return { att: { ...c.att, ...S.att }, journal: { ...c.journal, ...S.journal }, tests: { ...c.tests, ...S.tests } };
}
function rptStat(s, D, from, to) {
  const inR = d => d >= from && d <= to, P = pen(), att = { n: 0, ab: 0, lt: 0, mk: 0 }, hw = { 완료: 0, 부분: 0, 미완: 0 }, words = [], rts = [], nx = [], seen = new Set(); let pp = 0;
  Object.entries(D.att).forEach(([d, a]) => { const v = inR(d) && d <= today() && (a.marks || {})[s.id]; if (!v) return; if (v === '보충') return att.mk++; att.n++; if (v === '결석') { att.ab++; if (!absFree((a.why || {})[s.id])) pp += +P.결석 || 0; } if (v === '지각') { att.lt++; pp += +P.지각 || 0; } });
  Object.entries(D.journal).forEach(([d, j]) => { const h = inR(d) && ((j.rows || {})[s.id] || {}).hw; if (h && hw[h] !== undefined) { hw[h]++; if (h === '미완') pp += +P.숙제미완 || 0; } });
  Object.entries(D.tests).forEach(([d, t]) => { if (!inR(d)) return; const w = (t.rows || {})[s.id]; if (w != null && w !== '' && +t.total) words.push(+w / +t.total * 100); const x = (t.rt || {})[s.id]; if (x && Object.keys(x.g || {}).length) { const res = rtResult(x.g); rts.push({ d, g: x.g, total: rtTotal(x.g), res }); if (res === '재시험') pp += +P.재시험 || 0; } });
  nxSubs(s).forEach(x => { if (seen.has(x.eid)) return; seen.add(x.eid); const e = S.nexam[x.eid], d = nxDay(e, x); if (!d || !inR(d)) return; const a = analyze(e, x); if (a.max) nx.push({ t: e.title, d, pct: Math.round(a.got / a.max * 100), types: a.types }); });
  const avg = L => L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : null, hn = hw.완료 + hw.부분 + hw.미완, pts = rts.map(x => RT_PT[x.total]).filter(Boolean), pa = pts.length ? pts.reduce((a, b) => a + b, 0) / pts.length : 0;
  return { att, hw, hn, hwPct: hn ? Math.round(hw.완료 / hn * 100) : null, word: avg(words), wordN: words.length, rts, rtPass: rts.length ? Math.round(rts.filter(x => x.res === '통과').length / rts.length * 100) : null, rtAvg: pa ? (pa >= 2.6 ? 'A' : pa >= 1.8 ? 'B' : 'C') : '', nx, nxPct: avg(nx.map(x => x.pct)), pen: pp, any: att.n + att.mk + hn + words.length + rts.length + nx.length > 0 };
}
// 한 줄씩 — v 그 기간 값(없으면 기록 없음) · sub 풀이 · d 앞 기간 대비 [글, 좋음/나쁨/같음]
function rptRows(c, p) {
  const cmp = (a, b, u, low) => a == null ? null : b == null ? ['앞 기간 기록 없음', ''] : a === b ? ['앞 기간과 같음', ''] : [`앞 기간 ${b}${u === '%p' ? '%' : u} → ${a > b ? '▲' : '▼'}${Math.abs(a - b)}${u}`, (a > b) !== !!low ? 'up' : 'dn'];
  const pc = penCard(c.pen);
  return [
    { k: '출결', v: c.att.n ? `출석 ${c.att.n - c.att.ab}/${c.att.n}` : null, sub: `결석 ${c.att.ab} · 지각 ${c.att.lt}${c.att.mk ? ` · 보충 ${c.att.mk}` : ''}`, d: cmp(c.att.n ? c.att.ab + c.att.lt : null, p.att.n ? p.att.ab + p.att.lt : null, '번', 1), dk: '결석 · 지각' },
    { k: '숙제 완료율', v: c.hwPct == null ? null : c.hwPct + '%', sub: `완료 ${c.hw.완료} · 부분 ${c.hw.부분} · 미완 ${c.hw.미완}`, d: cmp(c.hwPct, p.hwPct, '%p') },
    { k: '단어 평균', v: c.word == null ? null : c.word + '%', sub: `${c.wordN}번 본 평균`, d: cmp(c.word, p.word, '%p') },
    { k: '정규 TEST', v: c.rts.length ? `통과 ${c.rts.filter(x => x.res === '통과').length}/${c.rts.length}` : null, sub: c.rts.length > 1 ? `종합 평균 ${c.rtAvg} · 차례로 ${c.rts.map(x => x.total).join(' ')}` : `종합 ${c.rtAvg}`, d: cmp(c.rtPass, p.rtPass, '%p'), dk: '통과율' },
    { k: '내신 · 학원 TEST', v: c.nxPct == null ? null : c.nxPct + '%', sub: c.nx.map(x => `${x.t} ${x.pct}%`).slice(0, 3).join(' · '), d: cmp(c.nxPct, p.nxPct, '%p'), dk: '점수 비율' },
    { k: '벌점', v: c.any ? `${c.pen}점${pc && pc[0] !== '옐로카드 직전' ? ' · ' + pc[0] : ''}` : null, sub: `한 달 ${pen().yellow}점 옐로카드 · ${pen().red}점 레드카드`, d: cmp(c.any ? c.pen : null, p.any ? p.pen : null, '점', 1) }
  ];
}
// 잘한 점 · 보완할 점 — 기록에서 저절로 (잘한 점 4줄 · 보완할 점 5줄까지)
function rptAuto(s, c, p) {
  const good = [], fix = [], up = (a, b) => a != null && b != null ? a - b : null;
  if (c.att.n && !c.att.ab && !c.att.lt) good.push(`결석 · 지각 없이 ${c.att.n}번 수업에 다 왔어요`);
  if (c.att.ab) fix.push(`결석 ${c.att.ab}번 · 빠진 수업은 보충으로 채워요`);
  if (c.att.lt >= 2) fix.push(`지각 ${c.att.lt}번 · 수업 10분 전 도착을 목표로 해요`);
  const dh = up(c.hwPct, p.hwPct);
  if (c.hwPct != null && c.hwPct >= 90) good.push(`숙제 완료율 ${c.hwPct}%${dh > 0 ? ` · 앞 기간보다 ${dh}%p 올랐어요` : ''}`);
  else if (dh != null && dh >= 10) good.push(`숙제 완료율이 앞 기간보다 ${dh}%p 올랐어요 (${c.hwPct}%)`);
  if (c.hwPct != null && c.hwPct < 80) fix.push(`숙제 완료율 ${c.hwPct}% · ${rtFix().routine}`);
  const dw = up(c.word, p.word);
  if (c.word != null && (c.word >= 90 || dw >= 10)) good.push(`단어 평균 ${c.word}%${dw >= 10 ? ` · 앞 기간보다 ${dw}%p 올랐어요` : ''}`);
  if (c.word != null && c.word < 70) fix.push(`단어 평균 ${c.word}% · 틀린 단어만 모아 하루 두 번 보고 재시험`);
  const nA = {}, nC = {}; c.rts.forEach(x => Object.entries(x.g).forEach(([k, v]) => { if (v === 'A') nA[k] = (nA[k] || 0) + 1; if (v === 'C') nC[k] = (nC[k] || 0) + 1; }));
  Object.entries(nA).filter(([, n]) => n * 2 >= c.rts.length).sort((a, b) => b[1] - a[1]).slice(0, 2).forEach(([k]) => good.push(`정규 TEST ${k} · ${RT_GOOD[k] || '잘하고 있어요'}`));
  Object.entries(nC).filter(([, n]) => n * 2 >= c.rts.length).sort((a, b) => b[1] - a[1]).slice(0, 2).forEach(([k, n]) => fix.push(`정규 TEST ${k} C ${n}번 · ${(RT_TIP[k] || {}).C || '다음 수업 전에 이 부분을 다시 공부해요'}`));
  const ty = {}; c.nx.forEach(x => (x.types || []).forEach(t => { const o = ty[t.k] || (ty[t.k] = { got: 0, max: 0 }); o.got += t.got; o.max += t.max; }));
  const tw = Object.entries(ty).map(([k, v]) => ({ k, r: v.max ? Math.round(v.got / v.max * 100) : 100 })).sort((a, b) => a.r - b.r);
  const dn = up(c.nxPct, p.nxPct);
  if (c.nxPct != null && (c.nxPct >= 85 || dn >= 10)) good.push(`내신 · 학원 TEST ${c.nxPct}%${dn >= 10 ? ` · 앞 기간보다 ${dn}%p 올랐어요` : ''}`);
  if (tw.length && tw[0].r < 60) fix.push(`「${tw[0].k}」 정답률 ${tw[0].r}% · 시험 전 다시 볼 문항부터 풀어요`);
  if (c.any && p.any && p.pen > 0 && c.pen < p.pen) good.push(`벌점이 앞 기간 ${p.pen}점에서 ${c.pen}점으로 줄었어요`);
  const pc = penCard(c.pen); if (pc && pc[0] !== '옐로카드 직전') fix.push(`벌점 ${c.pen}점(${pc[0]}) · 지각 · 숙제부터 챙겨요`);
  [[dh, '숙제 완료율'], [dw, '단어 평균'], [dn, '내신 · 학원 TEST']].forEach(([v, k]) => { if (v != null && v <= -10) fix.push(`${k} · 앞 기간보다 ${-v}%p 내려갔어요 · 상담 때 이유를 같이 봐요`); });
  return { good: good.slice(0, 4), fix: fix.slice(0, 5) };
}
// 지금 보이는 글 — 선생님이 고친 것이 있으면 그것 · 없으면 자동
function rptText(s, r, c, p) {
  const a = rptAuto(s, c, p), e = rptSt(s).ed[r.key] || {}, ln = v => String(v).split('\n').map(x => x.replace(/^[-·•]\s*/, '').trim()).filter(Boolean);
  return { good: e.good != null ? ln(e.good) : a.good, fix: e.fix != null ? ln(e.fix) : a.fix, memo: String(e.memo || '').trim(), edited: Object.keys(e).length > 0, auto: a };
}
const rptPer = r => `${md(r.from)} ~ ${md(r.to)}`;
function rptMsg(s, r, rows, T) {
  const L = rows.filter(x => x.v).map(x => `- ${x.k} ${x.v}${x.d && x.d[1] ? ` (${x.d[0]})` : ''}`);
  return `[${ORG()}] ${s.name} 학생 상담 리포트\n${r.label} · ${rptPer(r)}` + (L.length ? '\n\n' + L.join('\n') : '\n\n이 기간 기록이 아직 없어요') +
    (T.good.length ? '\n\n잘한 점\n' + T.good.map(x => '- ' + x).join('\n') : '') + (T.fix.length ? '\n\n보완할 점\n' + T.fix.map((x, i) => `${i + 1}. ${x}`).join('\n') : '') + (T.memo ? `\n\n선생님 한마디\n${T.memo}` : '');
}
const rptGrid = rows => `<div class="rptg">${rows.map(x => `<div><span class="label">${esc(x.k)}</span>${x.v ? `<b>${esc(x.v)}</b><span class="small">${esc(x.sub)}</span>${x.d ? `<span class="rd ${x.d[1]}">${x.dk && x.d[1] ? esc(x.dk) + ' · ' : ''}${esc(x.d[0])}</span>` : ''}` : '<b class="none">기록 없음</b>'}</div>`).join('')}</div>`;
function rptCard(s) {
  const r = rptRange(s), o = r.o;
  const top = `<div class="row between"><h2>상담 리포트 한 장 <span class="small">${r.none ? '' : `${esc(r.label)} ${rptPer(r)} · 앞 기간 ${esc(r.pl)} 대비`}</span></h2><span class="row noprint"><button class="btn sm" data-act="rptPrint"${r.none ? ' disabled' : ''}>인쇄</button><button class="btn sm" data-act="rptCopy"${r.none ? ' disabled' : ''}>학부모 문구 복사</button></span></div>
  <div class="row noprint" style="gap:8px;flex-wrap:wrap"><div class="seg" role="group" aria-label="리포트 기간">${RPT_K.map(k => `<button type="button" data-act="rptK" data-v="${k}" class="${o.k === k ? 'on' : ''}">${k}</button>`).join('')}</div>${o.k === '직접' ? `<span class="row" style="gap:6px;flex-wrap:nowrap"><input type="date" data-rpt="from" value="${esc(o.from)}" max="${today()}" aria-label="시작 날짜"><span>~</span><input type="date" data-rpt="to" value="${esc(o.to)}" max="${today()}" aria-label="끝 날짜"></span>` : ''}</div>`;
  const wrap = h => `<section class="card col" id="rpt">${top}${h}</section>`;
  S.rptView = null;
  if (r.none) return wrap(`<p class="empty">${esc(r.none)}</p>`);
  const D = rptSrc(r); if (!D) return wrap('<p class="small">지난 기록을 불러오는 중…</p>'); if (D.err) return wrap(`<p class="small" style="color:var(--red)">기록을 읽지 못했어요 · ${esc(D.err)}</p>`);
  const c = rptStat(s, D, r.from, r.to), p = rptStat(s, D, r.pf, r.pt), rows = rptRows(c, p), T = rptText(s, r, c, p);
  S.rptView = { sid: s.id, r, c, p, rows };
  return wrap(`${rptGrid(rows)}
  <div class="grid g2 noprint"><label class="f">잘한 점 <span class="small">기록에서 저절로 · 한 줄에 하나 · 고쳐도 됨</span><textarea data-rpt="good" rows="5" maxlength="600">${esc(T.good.join('\n'))}</textarea></label><label class="f">보완할 점 <span class="small">한 줄에 하나</span><textarea data-rpt="fix" rows="5" maxlength="600" placeholder="기록에서 찾은 보완할 점 없음 · 필요하면 적어요">${esc(T.fix.join('\n'))}</textarea></label></div>
  <label class="f noprint">선생님 한마디 <span class="small">비우면 안 나감</span><textarea data-rpt="memo" rows="2" maxlength="300" placeholder="상담 때 전할 말">${esc(T.memo)}</textarea></label>
  <p class="small noprint">고친 글은 이 화면에서만 쓰여요(저장 안 함) · 기간을 바꾸면 자동 문장으로 돌아가요${T.edited ? ' · <button class="btn sm ghost" data-act="rptReset">자동 문장으로 되돌리기</button>' : ''}</p>`);
}
// 인쇄용 한 장 — 이 카드만 (고친 문장 · 한마디 그대로)
function rptPrintHtml(s, v) {
  const T = rptText(s, v.r, v.c, v.p);
  return `<div class="row between"><h2>${esc(s.name)} · ${esc(sg(s))} 상담 리포트</h2><span class="small">${esc(ORG())} · ${md(today())} 뽑음</span></div>
  <p class="small">${esc(v.r.label)} ${rptPer(v.r)} · 앞 기간(${esc(v.r.pl)} ${md(v.r.pf)} ~ ${md(v.r.pt)}) 대비 · 담당 ${esc(s.teacher || '-')}</p>
  ${rptGrid(v.rows)}
  <div class="brief" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="col" style="gap:4px"><span class="label">잘한 점</span>${T.good.length ? T.good.map(x => `<span class="bg">${esc(x)}</span>`).join('') : '<span class="small">-</span>'}</div><div class="col" style="gap:4px"><span class="label">보완할 점</span>${T.fix.length ? T.fix.map((x, i) => `<span class="bn"><i>${i + 1}</i>${esc(x)}</span>`).join('') : '<span class="small">-</span>'}</div></div>
  ${T.memo ? `<div class="memo"><b>선생님 한마디</b> ${esc(T.memo)}</div>` : ''}`;
}
function rtMsg(s, x) {
  const tips = rtTips(x.g);
  return `[${ORG()}] ${s.name} 학생 ${md(x.d)} 정규 TEST 결과입니다.\n${x.range ? x.range + ' · ' : ''}종합 ${x.total} (${x.result})\n` +
    Object.entries(x.g).map(([k, v]) => `${k} ${v}`).join(' · ') +
    (rtGood(x.g).length ? '\n\n잘한 점\n' + rtGood(x.g).map(t => `- ${t.k}: ${t.t}`).join('\n') : '') +
    (tips.length ? '\n\n보완할 점\n' + tips.map(t => `- ${t.k}: ${t.tip}`).join('\n') + `\n\n틀린 문제 보는 법 · ${rtFix().wrong}\n숙제 루틴 · ${rtFix().routine}` : '') + (x.memo ? `\n\n선생님 한마디 · ${x.memo}` : '');
}
// 학원 이름 — 설정 「학원 이름」 · 문자 문구 · 레벨테스트 결과표 · 명세서 머리에 들어감 (12-05 · 2호점 · 판매용 1단계)
const ORG = () => ((S.meta && S.meta.orgName) || '영어발전소').trim();
/* 학부모 알림톡 (PRD111) · 보내기는 서버 기능 · 여기서는 켜기 · 채널 · 템플릿 · 보낸 기록만 · 열쇠(API 키)는 여기 넣지 않음 */
const NTF_KINDS = [['in', '등원', '[#{학원}] #{학생} 학생이 #{시각}에 등원해 공부를 시작했어요.'], ['out', '하원', '[#{학원}] #{학생} 학생이 #{시각}에 하원했어요. 오늘 공부 시간은 #{공부시간}이에요.'], ['late', '타학원 늦음', '[#{학원}] #{학생} 학생이 #{다녀온곳}에서 돌아올 시각(#{예정})이 지났어요. 확인 부탁드려요.'], ['absent', '미등원', '[#{학원}] #{학생} 학생이 예정 시각(#{예정})이 지났는데 아직 등원하지 않았어요.'], ['report', '주간 리포트', '[#{학원}] #{학생} 학생의 #{기간} 학습 리포트예요. #{링크}']];
function ntfSection(m) { if (!isAdmin()) return ''; const c = m.notifyCfg || {}; const k = c.kinds || {}, tp = c.tpl || {}; const L = Object.entries(S.notify || {}).map(([id, v]) => Object.assign({ id }, v)).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 30);
  const stN = st => st === 'sent' ? '보냄' : st === 'fail' ? '실패' : st === 'skip' ? '안 보냄' : '보내는 중'; const nm = id => (S.students[id] || {}).name || '—';
  const on = live().filter(x => x.notify).length;
  return `<section class="card col"><h2>학부모 알림톡</h2><p class="note">PLAN·T 윈터 자리표에서 공부 시작 · 퇴실 · 타학원 늦음 · 미등원이 생기면 서버가 카카오 알림톡으로 보내요 · 카톡이 없는 보호자는 같은 문구로 문자 · 같은 학생 같은 날 같은 종류는 한 번만 · 학생 카드에서 켠 학생만 (지금 ${on}명) · 건당 약 13원(솔라피 기준 · 부가세 별도)</p>
    <label class="f" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" data-ntf="on" ${c.on ? 'checked' : ''}> 알림톡 보내기 켜기</label>
    <div class="grid g3"><label class="f">카카오 채널 ID (솔라피 pfId)<input type="text" data-ntf="pfId" value="${esc(c.pfId || '')}" placeholder="KA01PF…"></label><label class="f">발신번호 (솔라피에 등록한 학원 번호)<input type="text" data-ntf="from" value="${esc(c.from || '')}" placeholder="0321234567"></label></div>
    <div class="scroll"><table><thead><tr><th>알림</th><th>보내기</th><th>템플릿 ID (카카오 승인 뒤)</th><th>카카오에 등록할 문구</th></tr></thead><tbody>${NTF_KINDS.map(([id, n, tx]) => `<tr><td><b>${n}</b></td><td><input type="checkbox" data-ntf="kinds.${id}" ${k[id] ? 'checked' : ''} aria-label="${n} 보내기"></td><td><input type="text" data-ntf="tpl.${id}" value="${esc(tp[id] || '')}" placeholder="KA01TP…" style="min-width:150px"></td><td class="small">${esc(tx)}</td></tr>`).join('')}</tbody></table></div>
    <h3 style="margin:6px 0 0">보낸 기록 (최근 30건)</h3>${L.length ? `<div class="scroll"><table><thead><tr><th>날짜</th><th>학생</th><th>알림</th><th>결과</th><th>이유</th></tr></thead><tbody>${L.map(x => `<tr><td>${esc(x.d || '')}</td><td>${esc(nm(x.cid))}</td><td>${esc((NTF_KINDS.find(z => z[0] === x.kind) || [, x.kind])[1])}</td><td><b>${stN(x.st)}</b>${x.to4 ? ` · ${esc(x.to4)}` : ''}</td><td class="small">${esc(x.why || '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="note">아직 보낸 알림이 없어요</p>'}</section>`; }
const tpl = (k, v = {}) => String(((S.meta && S.meta.tpl) || {})[k] || TPL0[k].d).replace(/\{([^}]+)\}/g, (m, x) => (x === '학원' ? v[x] ?? ORG() : v[x]) ?? '');
const SRC_BASE = ['친구/지인소개', '맘카페', '블로그', '인스타그램', '네이버 검색', '설명회', 'PLAN·T 무료판', '워크인', '가족 추가 등록', '퇴원후 재등록', '전단 · 현수막', '기타'];
const VIA = ['', '전화', '문자 · 카톡', '네이버 플레이스', '방문', '설명회 QR', 'PLAN·T 신청'];
const prevHw = (d, t) => { const e = Object.entries(S.journal).filter(([k, j]) => k < d && j.hw && j.hw[t]).sort((a, b) => b[0].localeCompare(a[0]))[0]; return e ? e[1].hw[t] : ''; };
const hwMsg = (d, t) => tpl('hw', { 날짜: `${md(d)}(${wd(d)})`, 숙제: t });
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 학교 이름에 초 · 중 · 고를 붙여 보임 (자료에는 「만월」처럼 줄여 저장돼 있음) — 「만월중 2학년」
const sch = x => { const n = String((x && x.school) || ''), k = String((x && x.grade) || '')[0]; return n && '초중고'.includes(k) && !/(초|중|고|학교)$/.test(n) ? n + k : n; };
const sg = x => { const g = String((x && x.grade) || ''), m = g.match(/^([초중고])(\d)$/); return !(x && x.school) ? g : m ? `${sch(x)} ${m[2]}학년` : `${sch(x)} ${g}`.trim(); };
const won = n => (Math.round(n || 0)).toLocaleString('ko-KR');
const kst = () => new Date(Date.now() + 9 * 3600e3);
const today = () => kst().toISOString().slice(0, 10);
const shift = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const wd = d => WK[new Date(d + 'T00:00:00Z').getUTCDay()];
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
const md = d => isDate(String(d || '').slice(0, 10)) ? String(d).slice(5, 10).replace('-', '/') : '';
const ym = d => d.slice(0, 7);
const nextYm = m => { const [y, mm] = m.split('-').map(Number); return mm === 12 ? `${y + 1}-01` : `${y}-${String(mm + 1).padStart(2, '0')}`; };
const ymLabel = m => +m.slice(5) + '월';
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dshort = d => d ? (d.slice(0, 4) === today().slice(0, 4) ? d.slice(5).replace('-', '.') : d.slice(2).replace(/-/g, '.')) : '';
const ago = d => d && !isNaN(Date.parse(d)) ? Math.round((Date.parse(today()) - Date.parse(d)) / 864e5) : null;
// 문서 번호 — 경로를 바꾸거나 화면 속성을 깨는 글자(/ 따옴표 < > & 빈칸)는 받지 않음
const okId = k => typeof k === 'string' && /^[^\/\s"'<>&`\\]{1,120}$/.test(k) && k !== '.' && k !== '..' && !/^__.*__$/.test(k);
const dayStr = (s, j = '') => esc((s.days || []).join(j));
const attCls = v => ATT.includes(v) ? 'st-' + v : '';
const hwCls = v => HW.includes(v) && v ? 'hw-' + v : '';

const ICO = {
  dash: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  today: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  students: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>',
  att: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="m8 12 3 3 5-6"/>',
  journal: '<path d="M4 4.5h6a2 2 0 0 1 2 2V20a2 2 0 0 0-2-2H4z"/><path d="M20 4.5h-6a2 2 0 0 0-2 2V20a2 2 0 0 1 2-2h6z"/>',
  inq: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
  lt: '<path d="M4 20h16"/><rect x="5" y="11" width="3.5" height="6" rx="1"/><rect x="10.25" y="7" width="3.5" height="10" rx="1"/><rect x="15.5" y="4" width="3.5" height="13" rx="1"/>',
  cls: '<rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M8 21h8M12 17v4M7 9.5l2.5 2.5L14 7.5"/>',
  exit: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
  pay: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
  winter: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
  exams: '<rect x="4" y="4.5" width="16" height="16" rx="2.5"/><path d="M4 9.5h16M8.5 3v3M15.5 3v3"/>',
  kiosk: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M10 18h4"/>',
  plant: '<path d="M12 21V11"/><path d="M12 11c0-4 3-7 8-7 0 5-3 7-8 7zM12 13c0-3-2.5-5.5-7-5.5 0 4 2.5 5.5 7 5.5z"/>',
  staff: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.8 3.6-5.8 7-5.8s6.2 2 7 5.8"/><path d="M15.5 13.5 12 17l-3.5-3.5"/>',
  me: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="11" r="2"/><path d="M6.5 16c.5-1.5 1.4-2.2 2.5-2.2s2 .7 2.5 2.2M14 10h4M14 13.5h3"/>',
  naesin: '<path d="M6 3.5h9l3.5 3.5V20a.5.5 0 0 1-.5.5H6a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="m8.5 12 2 2 4-4.5M8.5 17.5h7"/>',
  tt: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  sch: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3"/>',
  work: '<rect x="3.5" y="4.5" width="17" height="16" rx="2"/><path d="M8 3v3M16 3v3M7.5 11h9M7.5 15h6"/>',
  check: '<path d="M12 3.5 4.5 6.5v5.2c0 4.4 3.2 7.6 7.5 8.8 4.3-1.2 7.5-4.4 7.5-8.8V6.5z"/><path d="m8.8 12.2 2.2 2.2 4.3-4.6"/>',
  week: '<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17M8 14h3M8 17h6"/>',
  admin: '<path d="M9 5h10M9 12h10M9 19h10"/><path d="m3.5 5 1 1 2-2M3.5 12l1 1 2-2M3.5 19l1 1 2-2"/>',
  lms: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  talk: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  cms: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
const ico = k => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k] || ''}</svg>`;

// ---------- 상태 ----------
const S = {
  user: null, meta: null, students: {}, inq: {}, att: {}, journal: {}, bills: {}, stuEv: [], todos: {}, tests: {}, contents: {}, evRecent: [], testDate: today(), cmsTab: '전체', attScope: '전체',
  view: 'today', sel: null, date: today(), month: ym(today()), teacher: '전체', q: '', inqTab: '진행 중', winTab: '전체', stuTab: '재원',
  inbox: {}, lt: {}, plant: {}, sched: {}, schWho: '', schWk: today(), stuIn: [], talk: {}, room: {}, talkRead: {}, talkSel: null, staff: {}, staffPay: {}, payroll: {}, work: {}, logins: [], payslips: [], payM: ym(today()), lmsMode: '정규 TEST', workView: '표', calM: ym(today()), workPart: '전체', workWho: '전체', todosDone: {}, weekOf: today(), nexam: {}, nxEdit: null,
  ready: { meta: false, students: false, staff: false }
};
let st, unsub = [], selUnsub = null, monthUnsub = null;
const keep = docs => docs.filter(d => okId(d.id));
const live = () => Object.values(S.students).filter(s => s.status === '재원');
const teachers = () => (S.meta && S.meta.teachers) || [...new Set(live().map(s => s.teacher).filter(Boolean))];
// 할 일을 맡길 사람 — 직원 명단(퇴사 빼고) + 담당 선생님
const people = () => [...new Set([...Object.values(S.staff).filter(x => !x.left || x.left > today()).map(x => x.name), ...teachers()].filter(Boolean))];
const myNames = () => { const m = meStaff(); return new Set([m && m.name, m && m.teacherName, S.user && S.user.name].filter(Boolean)); };
const byTeacher = L => S.teacher === '전체' ? L : L.filter(s => s.teacher === S.teacher);
const sortName = (a, b) => (a.name || '').localeCompare(b.name || '', 'ko');
const isOwner = () => S.user && S.user.email === OWNER;
const mailsOf = x => [x.email, ...String(x.email2 || '').split(/[,\s]+/)].map(m => String(m || '').trim().toLowerCase()).filter(Boolean); /* 한 사람이 구글 · PLAN·T 계정 둘을 쓰면 email2 */
const meStaff = () => S.user && Object.values(S.staff).find(x => mailsOf(x).includes(S.user.email.toLowerCase()));
// 직원 명단이 비어 있으면 모두 운영진(처음 설정용) · 명단이 생기면 없는 사람은 강사
const role = () => { if (isOwner()) return 'admin'; if (!S.ready.staff) return 'teacher'; const m = meStaff(); if (m) return m.role || 'teacher'; return Object.keys(S.staff).length ? 'teacher' : 'admin'; };
const isAdmin = () => role() === 'admin';
const can = v => isAdmin() || (CAN[role()] || []).includes(v);

// ---------- 그리기 ----------
let pending = false, raf = 0;
function render() {
  const a = document.activeElement;
  // 글을 쓰는 중이면 다시 그리지 않고 칸을 벗어날 때 그림 (날짜 · 고르기 칸은 바로 그림)
  if (a && a.closest && a.closest('main') && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /^(text|search|number|tel)$/.test(a.type)))) { pending = true; return; }
  cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
}
document.addEventListener('focusout', () => { if (pending) { pending = false; setTimeout(render, 0); } });

function draw() {
  if (!S.user) return;
  if (unsub.length) startAdminData();
  nav();
  let v = VIEWS[S.view] ? S.view : 'today';
  if (!can(v) && v !== 'settings') v = 'today';
  const loading = !S.ready.meta || !S.ready.students;
  $('main').innerHTML = loading ? '<div class="card empty">불러오는 중…</div>' : (!S.meta && v !== 'settings' ? noData() : VIEWS[v]());
  if (v === 'kiosk') document.body.classList.add('kioskmode'); else document.body.classList.remove('kioskmode');
}

const NAV_DAILY = ['today', 'cls', 'students', 'att', 'journal', 'hwk', 'lms', 'work', 'talk'];
function nav() {
  const L = live(), unpaid = payPast() ? unpaidRows().length : 0, newInq = Object.values(S.inq).filter(q => q.st === '새 문의').length;
  const g = [
    [null, [['today', '오늘'], ['dash', '대시보드']]],
    ['학생', [['cls', '수업 한 화면'], ['students', '학생'], ['att', '출결'], ['journal', '수업일지 · 숙제'], ['hwk', '주간 숙제'], ['lms', 'TEST · 단어'], ['cms', '자료실'], ['talk', '톡', talkUnread()]]],
    ['상담 · 등록', [['inq', '문의 · 상담', newInq], ['lt', '레벨테스트'], ['exit', '퇴원']]],
    ['운영', [['work', '업무', workOpen().filter(x => x.due && x.due < today()).length], ['sch', '내 일정 · 시간표'], ['tt', '시간표 · 공지'], ['week', '주간 리포트'], ['check', '자료 점검', dataChecks().filter(c => c.lv === 'red').reduce((a, c) => a + c.L.length, 0) + (bkAge() === null || bkAge() > 7 ? 1 : 0)], ['admin', '행정', adminTasks().filter(t => t.urgent).reduce((a, t) => a + t.items.length, 0)], ['pay', '수강료 · 결제', unpaid], ['winter', '윈터스쿨'], ['staff', '직원 · 급여'], ['me', '내 근무 · 급여']]],
    ['학교', [['exams', '시험 · 방학'], ['naesin', '시험 채점']]],
    ['서비스', [['plant', 'PLAN·T'], ['kiosk', '출결 태블릿']]]
  ];
  if (isAdmin()) g.push([null, [['settings', '설정 · 가져오기']]]);
  g.forEach(x => x[1] = x[1].filter(([k]) => k === 'plant' || (k === 'me' ? !isAdmin() : can(k))));
  const link = ([k, t, n]) => k === 'plant' ? `<a href="${PLANT}" target="_blank" rel="noopener">${ico('plant')}<span>${t}</span><span class="ext">새 창</span></a>`
    : `<a href="#${k}" class="${S.view === k || (k === 'students' && S.view === 'student') ? 'on' : ''}">${ico(k)}<span>${t}</span>${n ? `<span class="n">${n}</span>` : ''}</a>`;
  if (isAdmin()) $('#nav').innerHTML = g.map(([h, items]) => (h ? `<div class="ng">${h}</div>` : '') + items.map(link).join('')).join('');
  else { // 선생님 · 조교 — 매일 쓰는 것만 위에 · 나머지는 「다른 메뉴」에 접어 둠 (12-05 · 메뉴 20개가 많다는 사용성 평가)
    const flat0 = g.flatMap(x => x[1]), main = flat0.filter(([k]) => NAV_DAILY.includes(k)).sort((a, b) => NAV_DAILY.indexOf(a[0]) - NAV_DAILY.indexOf(b[0])), more = flat0.filter(([k]) => !NAV_DAILY.includes(k));
    const open = document.body.classList.contains('navopen') || more.some(([k]) => S.view === k) || S.navMore;
    $('#nav').innerHTML = main.map(link).join('') + (more.length ? `<details class="nmore"${open ? ' open' : ''}><summary class="ng">다른 메뉴 ${more.length}${more.some(x => x[2]) ? ' <i class="dot"></i>' : ''}</summary><div class="nmg">${more.map(link).join('')}</div></details>` : '');
    const d = $('#nav .nmore'); if (d) d.ontoggle = () => { if (!document.body.classList.contains('navopen')) S.navMore = d.open; };
  }
  // 폰 아래 빠른 메뉴 — 자주 쓰는 4개 + 전체(나머지 메뉴를 한 장으로)
  const flat = g.flatMap(x => x[1]), tabK = ['today', 'cls', 'students', 'work'].filter(k => flat.some(x => x[0] === k)), cur = S.view === 'student' ? 'students' : S.view;
  const rest = flat.filter(x => !tabK.includes(x[0])).reduce((a, x) => a + (+x[2] || 0), 0);
  $('#tabs').innerHTML = tabK.map(k => { const x = flat.find(y => y[0] === k); return `<a href="#${k}" class="${cur === k && !document.body.classList.contains('navopen') ? 'on' : ''}">${ico(k)}<span>${x[1].replace(' · 숙제', '').replace(' 한 화면', '')}</span>${x[2] ? `<i>${x[2]}</i>` : ''}</a>`; }).join('') + `<button type="button" data-act="navOpen" class="${!tabK.includes(cur) || document.body.classList.contains('navopen') ? 'on' : ''}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>전체</span>${rest ? '<i class="dot"></i>' : ''}</button>`;
  $('#who').innerHTML = `<b>${esc(S.user.name || '')}</b><span>${esc(S.user.email)}</span><span>재원 ${L.length}명</span><button class="btn sm" data-act="logout">로그아웃</button>`;
}

const head = (title, sub, actions = '') => `<div class="ph"><div><h1>${title}</h1>${sub ? `<p class="small" style="margin-top:4px">${sub}</p>` : ''}</div><div class="row">${actions}</div></div>`;
const teacherSeg = () => `<div class="seg">${['전체', ...teachers()].map(t => `<button data-act="teacher" data-v="${esc(t)}" class="${S.teacher === t ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>`;
const scopeSeg = (nAll, nDay, dn) => `<div class="seg"><button data-act="attScope" data-v="전체" class="${S.attScope === '전체' ? 'on' : ''}">전체 ${nAll}</button><button data-act="attScope" data-v="요일" class="${S.attScope === '요일' ? 'on' : ''}">${dn}요일 수업 ${nDay}</button></div>`;
const who = s => `<span class="who"><b>${esc(s.name)}</b><span class="small">${esc(sg(s))}</span></span>`;

function noData() {
  return head('영어발전소 운영', '아직 들어온 자료가 없어요') + `<div class="card col"><p>처음 한 번, 「설정 · 가져오기」에서 영어발전소 자료 파일(JSON)을 올리면 학생 · 상담 · 수강료가 모두 들어옵니다.</p>
  ${isOwner() ? '<a class="btn dark" href="#settings" style="align-self:flex-start">설정 · 가져오기로</a>' : '<p class="small">가져오기는 원장 계정만 할 수 있어요.</p>'}</div>`;
}

// ---------- 무동작 자동 로그아웃 (설정 idleMin · 0이면 끔 · 출결 태블릿 화면은 뺌) ----------
let idleT = 0, idleLast = Date.now();
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { idleLast = Date.now(); }, { passive: true }));
/* 로그인 · PLAN·T와 같은 원장 · 선생님 계정 — 이름 누르고 비밀번호 */
let gPick = null;
async function gateStaff() {
  const L = st && st.staffList ? await st.staffList() : []; const box = $('#gStaff'); if (!box) return;
  box.hidden = !L.length; if ($('#gGLabel')) $('#gGLabel').hidden = !L.length; if (!L.length) return;
  let last = null; try { last = localStorage.getItem('crm_pick'); } catch (e) { }
  if (!L.some(x => x.e === gPick)) gPick = L.some(x => x.e === last) ? last : (L.length === 1 ? L[0].e : null);
  $('#gNames').innerHTML = L.map(x => `<button type="button" data-gn="${esc(x.e)}" class="${x.e === gPick ? 'on' : ''}">${esc(x.n)}</button>`).join('');
}
async function pwLogin() {
  const pw = $('#gPw').value; const M = $('#gateMsg');
  if (!gPick) { M.textContent = '이름을 먼저 눌러 주세요'; return; }
  if (!pw) { M.textContent = '비밀번호를 넣어 주세요'; return; }
  M.textContent = '확인 중…';
  try { await st.signInPw(gPick, pw); $('#gPw').value = ''; M.textContent = ''; }
  catch (e) { $('#gPw').value = ''; const c = (e && e.code) || '', nm = ($(`#gNames [data-gn="${CSS.escape(gPick)}"]`) || {}).textContent || '';
    M.textContent = c === 'auth/too-many-requests' ? '여러 번 틀려서 잠시 막혔어요 · 몇 분 뒤에 다시 해 주세요' : /wrong-password|invalid-credential|invalid-login|user-not-found/.test(c) ? `${nm} 계정 비밀번호가 달라요 · 본인 이름이 목록에 없으면 아래 「Google 계정으로 들어가기」` : /network/.test(c) ? '인터넷 연결이 끊겼어요 · 다시 눌러 주세요' : `들어가지 못했어요 (${c || '알 수 없는 오류'})`; }
}
let idleMsg = ''; try { if (sessionStorage.getItem('idleOut')) { sessionStorage.removeItem('idleOut'); idleMsg = '오래 손대지 않아 로그아웃했어요 · 다시 들어와 주세요'; } } catch (e) { }
setInterval(async () => {
  const mins = +((S.meta && S.meta.idleMin) || 0);
  if (!mins || !S.user || location.hash === '#kiosk' || idleT) return;
  if (Date.now() - idleLast >= mins * 60e3) { idleT = 1; try { sessionStorage.setItem('idleOut', '1'); } catch (e) { } await st.signOut(); location.reload(); }
}, 15e3);

// ---------- 결석 자동 판정 (설정 autoAbs · 켠 날 이후만) ----------
// 그날 수업이 있는 재원생(수업 요일) · 공휴일 · 휴원 일정 · 등록 전은 뺌 — 그중 출결이 비면 unmarkedOn
function classOn(d) {
  const dn = wd(d), hol = new Set((S.meta && S.meta.holidays) || []);
  if (hol.has(d) || ((S.meta && S.meta.cal) || []).some(e => e.kind === '휴원' && e.d <= d && (e.end || e.d) >= d)) return [];
  return live().filter(s => (s.days || []).includes(dn) && (!s.joined || s.joined <= d));
}
function unmarkedOn(d) { const m = (S.att[d] || {}).marks || {}; return classOn(d).filter(s => !m[s.id]); }
// 안 채운 수업 — 지난 7일(오늘 빼고) 날짜 · 선생님별로 출결이 빈 학생 + 출석 · 지각인데 숙제가 빈 학생 · 결석(자동 판정 포함) · 보충은 숙제를 안 셈 · 운영진은 전체, 그 밖은 자기 반만
function unfilled() {
  if (!S.ready.att || !S.ready.journal || !S.meta) return [];
  const my = isAdmin() ? null : myNames(), out = [];
  for (let i = 1; i <= 7; i++) {
    const d = shift(today(), -i), m = (S.att[d] || {}).marks || {}, j = (S.journal[d] || {}).rows || {}, T = {};
    for (const s of classOn(d)) {
      if (my && !my.has(s.teacher)) continue;
      const v = m[s.id], k = !v ? 'att' : (v === '출석' || v === '지각') && !(j[s.id] || {}).hw ? 'hw' : ''; if (!k) continue;
      const t = s.teacher || ''; (T[t] = T[t] || { d, t, att: 0, hw: 0 })[k]++;
    }
    out.push(...Object.values(T).sort((a, b) => a.t.localeCompare(b.t, 'ko')));
  }
  return out;
}
function unfilledCard() {
  const R = unfilled(); if (!R.length) return '';
  const L = S.ufAll ? R : R.slice(0, 6);
  return `<section class="card col" id="unfilled"><div class="row between"><h2>안 채운 수업 <span class="small">${R.length}</span></h2><span class="small">지난 7일 · 누르면 그날 수업으로</span></div>
    <div class="list">${L.map(x => `<button type="button" class="ufr" data-act="ufGo" data-v="${x.d}|${esc(x.t)}"><span><b>${md(x.d)} (${wd(x.d)})</b> ${esc(x.t || '담당 없음')}</span><span class="pills">${x.att ? `<span class="pill p-red">출결 ${x.att}</span>` : ''}${x.hw ? `<span class="pill p-amb">숙제 ${x.hw}</span>` : ''}</span></button>`).join('')}</div>
    ${R.length > 6 ? `<button class="btn sm" data-act="ufAll" style="align-self:flex-start">${S.ufAll ? '접기' : `나머지 ${R.length - 6}줄 보기`}</button>` : ''}</section>`;
}
async function absFill(d, L, why) {
  const marks = {}, ev = {}, W = {};
  for (const s of L) { ev[s.id] = await addEvent(s.id, '결석', `${md(d)} 수업 결석 (${why === '자동' ? '자동 판정' : '체크 안 됨'})`, d); marks[s.id] = '결석'; W[s.id] = why; }
  await st.merge(`${B}/att/${d}`, { d, marks, ev, why: W });
  setTimeout(() => syncShare(L.map(s => s.id)), 300);
}
let autoAbsDone = false;
function autoAbs() {
  const m = S.meta; if (autoAbsDone || !m || !m.autoAbs || !isAdmin() || !S.ready.att || !S.ready.students) return; autoAbsDone = true;
  const from = [m.autoAbsFrom || today(), shift(today(), -7)].sort().pop(), jobs = [];
  for (let d = from; d < today(); d = shift(d, 1)) { const L = unmarkedOn(d); if (L.length) jobs.push([d, L]); }
  if (!jobs.length) return;
  save(async () => { for (const [d, L] of jobs) await absFill(d, L, '자동'); }, `체크 안 된 수업 ${jobs.reduce((a, j) => a + j[1].length, 0)}건을 결석으로 처리했어요 · 출결에서 바꿀 수 있어요`);
}
// ---------- 교재 재고 · 지급 (crm/yb/books) ----------
const payDue = () => Math.max(1, Math.min(28, +((S.meta && S.meta.payDue) || 5)));
// 마감이 지났나 — 지나기 전에는 「미납」이 아니라 「낼 차례」 (12-04 · 마감 전 전원 미납으로 보이던 것)
const payPast = (m = S.month) => { const c = ym(today()); return m < c || (m === c && kst().getUTCDate() > payDue()); };
const payPill = b => b.paid ? `<span class="pill p-grn">납부 ${esc(b.method || '')} ${md(b.paidAt)}</span>` : payPast() ? '<span class="pill p-red">미납</span>' : `<span class="pill p-amb">낼 차례 · ${payDue()}일 마감</span>`;
const books = () => Object.values(S.books || {}).sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ko'));

// ---------- 계산 ----------
function sessionsIn(m, days) {
  const hol = new Set((S.meta && S.meta.holidays) || []);
  const [y, mm] = m.split('-').map(Number); let n = 0;
  for (let d = 1; d <= 31; d++) {
    const t = new Date(Date.UTC(y, mm - 1, d)); if (t.getUTCMonth() !== mm - 1) break;
    const iso = t.toISOString().slice(0, 10);
    if (days.includes(WK[t.getUTCDay()]) && !hol.has(iso)) n++;
  }
  return n;
}
function sessionsBetween(from, m, days) {
  const hol = new Set((S.meta && S.meta.holidays) || []), [y, mm] = m.split('-').map(Number); let n = 0;
  for (let d = 1; d <= 31; d++) { const t = new Date(Date.UTC(y, mm - 1, d)); if (t.getUTCMonth() !== mm - 1) break; const iso = t.toISOString().slice(0, 10); if (iso >= from && days.includes(WK[t.getUTCDay()]) && !hol.has(iso)) n++; }
  return n;
}
const baseOf = s => ((S.meta && S.meta.base) || {})[s.gcode] || 0;
const feeOf = (base, sessions, disc) => Math.max(0, Math.round((+base || 0) / 8 * Math.round(+sessions || 0)) - (+disc || 0));
function billRows(m) { const b = S.bills[m]; return (b && b.rows) || {}; }
// 교재비 (12-05) — 청구 줄 books{지급 사건 id: {n 이름, p 값, d 날짜}} · total = 수업료 + 교재비 · 지급 사건 billed = 들어간 달 또는 '뺌'
const bookSum = bk => Object.values(bk || {}).reduce((a, x) => a + (+(x && x.p) || 0), 0);
const rowTotal = (x, bk = x.books) => feeOf(x.base, x.sessions, x.disc) + bookSum(bk);
const wonKo = n => { n = Math.round(+n || 0); const man = Math.floor(n / 10000), r = n % 10000, ch = Math.floor(r / 1000), rest = r % 1000; return ([man ? man + '만' : '', ch ? ch + '천' : '', rest ? String(rest) : ''].filter(Boolean).join(' ') || '0') + ' 원'; };
// 아직 청구에 안 들어간 교재 지급 (그달까지) — 값이 있는 것만
const bookDue = (sid, m) => S.evRecent.filter(e => e.t === '교재' && e.sid === sid && +e.price > 0 && !e.billed && (e.d || '').slice(0, 7) <= m);
function unpaidRows(m = S.month) {
  const r = billRows(m); if (m > ym(today())) return [];
  return Object.entries(r).filter(([sid, x]) => !x.paid && x.total > 0 && S.students[sid] && S.students[sid].status === '재원');
}
function recentAtt(sid, days = 30) {
  const from = shift(today(), -days); const out = [];
  for (const [d, a] of Object.entries(S.att)) if (d >= from && d <= today() && a.marks && a.marks[sid]) out.push([d, a.marks[sid]]);
  return out.sort((a, b) => b[0].localeCompare(a[0]));
}
// 미리 적어 둔 앞날 결석 [날짜, 사유]
const preAbs = sid => Object.entries(S.att).filter(([d, a]) => d > today() && (a.marks || {})[sid] === '결석').map(([d, a]) => [d, (a.why || {})[sid] || '']).sort((a, b) => a[0].localeCompare(b[0]));
// ---------- PLAN·T 요약 (PLAN·T 진척 화면 「운영 도구로 보내기」가 crm/yb/plant/{학생}에 씀) ----------
const ptOf = sid => (S.plant || {})[sid] || null;
const ptWeek = (sid, mon) => { const p = ptOf(sid); return p && p.wk ? p.wk[mon] || null : null; };
const PT_TONE = { 계획대로: 'p-grn', '확정 대기': 'p-amb', 밀림: 'p-red', '기록 없음': 'p-amb', '계획 없음': '' };
const plantLink = s => PLANT + (s.plantId ? '#stu=' + encodeURIComponent(s.plantId) : '');
function goalCard(s) {
  const p = ptOf(s.id), w = p && ptWeek(s.id, monOf(today())), t = p && p.target;
  if (!s.plantId) return `<section class="card row between" style="padding:12px 16px"><span class="small">PLAN·T와 아직 안 이어졌어요 · PLAN·T 설정 › 「운영 도구와 잇기」에서 한 번 누르면 목표 · 플래너가 여기 떠요</span></section>`;
  if (!p) return `<section class="card row between" style="padding:12px 16px"><span class="small">PLAN·T와 이어졌어요 · PLAN·T 진척 화면에서 「운영 도구로 보내기」를 누르면 목표 · 이번 주 플래너가 여기 떠요</span><a class="btn sm" href="${esc(plantLink(s))}" target="_blank" rel="noopener">PLAN·T 열기</a></section>`;
  const hm = m => m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ' ' + (m % 60) + '분' : ''}` : `${m || 0}분`;
  return `<section class="card goal"><div class="gl"><span class="label">목표</span>${t ? `<b class="gu">${esc(t.univ)}</b><span>${esc(t.dept)}</span>` : '<span class="small">PLAN·T에서 목표 대학을 정하면 떠요</span>'}</div>
    <div class="gl"><span class="label">1지망 위치</span>${t && t.j ? `<b class="gj">${esc(t.j)}</b><span class="small">${t.cut ? '작년 컷 ' + esc(t.cut) : ''}${t.gap ? ' · ' + esc(t.gap) : ''}</span>` : t && t.none ? '<span class="small">컷 자료 없음 · 입학처 확인</span>' : '<span class="small">-</span>'}${p.nae ? `<span class="small">내신 평균 ${esc(p.nae)}</span>` : ''}</div>
    <div class="gl"><span class="label">이번 주 플래너</span>${w ? `<span class="row"><span class="pill ${PT_TONE[w.st] || ''}">${esc(w.st)}</span><b>${w.pct}%</b></span><span class="small">계획 ${hm(w.pl)} 중 ${hm(w.dn)}${w.overdue ? ` · 밀린 칸 ${w.overdue}` : ''}</span>` : '<span class="small">이번 주 요약을 아직 안 받았어요</span>'}</div>
    <div class="gl" style="align-items:flex-end"><a class="btn sm" href="${esc(plantLink(s))}" target="_blank" rel="noopener">PLAN·T에서 이 학생 열기</a><span class="small">${new Date(p.at + 9 * 3600e3).toISOString().slice(5, 16).replace('T', ' ').replace('-', '/')} 받음</span></div></section>`;
}
// ---------- 신호 → 조치 → 결과 ----------
// 신호마다 누가 · 언제까지 · 무엇을 할지 정해 두고, 한 번 눌러 할 일로 · 끝낼 때 결과(통화 · 상담 · 연락 안 됨)를 남겨 학생 기록과 대시보드로
const ACT = [
  [/결석/, '연락', '학부모 통화 · 결석 이유 듣고 보충 날짜 잡기', 1],
  [/숙제/, '연락', '숙제 루틴 점검 · 학부모께 문자로 공유', 2],
  [/미납/, '연락', '수강료 안내 문자 (알림 문구 그대로)', 1, 'admin'],
  [/상담/, '연락', '정기 상담 10분 · 요즘 공부와 목표 확인', 3],
  [/윈터/, '연락', '윈터 등록 확인 전화', 2],
  [/단어/, '업무', '단어 재시험 · 외우는 방법 점검', 2],
  [/구두/, '업무', '구두 TEST 다시 보기 · 막힌 개념 짚기', 2],
  [/정규 TEST/, '업무', '보충 수업 잡기 · 학부모께 결과 공유', 2],
  [/카드/, '연락', '벌점 상담 · 레드카드면 학부모 통화', 1],
  [/플래너/, '업무', '플래너 같이 보기 · 밀린 계획을 이번 주 안으로 다시 잡기', 2]
];
const ACT_RES = ['상담함', '통화함', '문자 보냄', '연락 안 됨'], ACT_RES_W = ['했음', '못 함'];
const sigK = t => String(t).replace(/\s*[\d(].*$/, '').replace(/\s*·.*$/, '').trim();
const actOf = t => { const a = ACT.find(([re]) => re.test(t)); return a ? { kind: a[1], text: a[2], days: a[3], admin: a[4] === 'admin' } : { kind: '업무', text: '확인', days: 2 }; };
const actOpen = (sid, t) => Object.values(S.todos).find(x => !x.done && x.sid === sid && x.sig === sigK(t));
function actMake(s, sig) {
  const ws = sig.map(x => x[0]).filter(t => !actOpen(s.id, t)); if (!ws.length) return Promise.resolve(0);
  const admins = Object.values(S.staff).filter(x => x.role === 'admin' && (!x.left || x.left > today())).map(x => x.name).filter(Boolean);
  return st.batch(ws.map(t => { const a = actOf(t), id = newId('t'); return { path: `${B}/todos/${id}`, data: { id, text: `${s.name} · ${a.text}`, sig: sigK(t), sigFull: t, sid: s.id, who: a.admin ? (admins[0] || s.teacher || '') : (s.teacher || ''), due: shift(today(), a.days), kind: a.kind, part: '공통', st: '할 일', done: false, at: Date.now(), d: today(), by: by(), src: '신호' } }; })).then(() => ws.length);
}
const actBtn = (s, sig) => { if (!sig.length) return ''; const open = sig.filter(x => actOpen(s.id, x[0])).length; return open === sig.length ? `<span class="small">조치 ${open}개 진행 중</span>` : `<button class="btn sm" data-act="actMake" data-v="${s.id}">할 일로 ${sig.length - open}</button>`; };
const actDone = x => x.sid && x.sig ? `<span class="row" style="gap:4px">${(x.kind === '연락' ? ACT_RES : ACT_RES_W).map(r => `<button class="btn sm${r === '연락 안 됨' || r === '못 함' ? ' ghost' : ''}" data-actres="${x.id}|${r}">${r}</button>`).join('')}</span>` : '';
// 내신 유형 누적 — 모든 제출을 합쳐 유형별 정답률 · 첫 시험 대비 · 70% 아래는 처방 대상
const rxOpen = (sid, k) => Object.values(S.todos).some(x => !x.done && x.sid === sid && x.sig === '내신 ' + k);
// 한 학생의 시험 기록 — 학생이 링크로 낸 것 + 선생님이 틀린 번호를 찍은 것 (같은 시험은 학생 제출 먼저 · 최근 순)
function nxSubs(s, ins) {
  const L0 = (ins || (S.stuInSid === s.id ? S.stuIn : [])).filter(x => x.type === 'naesin' && S.nexam[x.eid]), seen = new Set(L0.map(x => x.eid));
  return [...L0, ...Object.values(S.nexam).filter(e => !seen.has(e.id) && e.marks && e.marks[s.id]).map(e => ({ eid: e.id, ...markSub(e, e.marks[s.id]) }))].sort((a, b) => (b.at || 0) - (a.at || 0));
}
// 시험 전 다시 볼 문항 — 기간(시험 날짜 · 없으면 낸 날) 안 시험마다 마지막 제출 하나 · 학생 제출이 있으면 선생님 입력은 안 씀 · off = 뺀 시험
const nxDay = (e, x) => isDate(e.d || '') ? e.d : x.at ? new Date(x.at + 9 * 3600e3).toISOString().slice(0, 10) : '';
function nxReview(s, ins, days, off) {
  const from = days ? shift(today(), -days) : '', seen = new Set(), L = [];
  nxSubs(s, ins).forEach(x => { if (seen.has(x.eid)) return; seen.add(x.eid); const e = S.nexam[x.eid], d = nxDay(e, x); if (!d || d < from || (off || []).includes(x.eid)) return; L.push({ e: { ...e, id: x.eid }, sub: x, d }); });
  return review(L.sort((a, b) => b.d.localeCompare(a.d)), from, today());
}
const nxRvSt = s => { if (!S.nxRv || S.nxRv.sid !== s.id) S.nxRv = { sid: s.id, days: 90, off: [], by: '유형' }; return S.nxRv; };
function nxRvMsg(s, rv) {
  return `[${ORG()}] ${s.name} 학생 시험 전 다시 볼 문항\n${md(rv.from) || '처음'} ~ ${md(rv.to)} · 시험 ${rv.exams.length}개 · 틀린 문항 ${rv.n}개` + rv.groups.slice(0, 4).map(g => `\n- ${g.k} ${g.items.length}문항: ` + g.items.slice(0, 6).map(y => `${y.t} ${y.no}번`).join(', ')).join('') + (rv.fixes.length ? '\n\n시험 전 해결책\n' + rv.fixes.slice(0, 3).map(f => '- ' + f).join('\n') : '') + '\n\n학생 링크 「내신」에서 전체 목록을 볼 수 있어요';
}
function nxRx(s) {
  const L = nxSubs(s).reverse(), T = {};
  L.forEach(x => analyze(S.nexam[x.eid], x).types.forEach(t => { const o = T[t.k] = T[t.k] || { k: t.k, got: 0, max: 0, n: 0, first: null, last: null }; o.got += t.got; o.max += t.max; o.n++; if (o.first === null) o.first = t.rate; o.last = t.rate; }));
  const types = Object.values(T).map(o => ({ ...o, got: Math.round(o.got * 10) / 10, rate: o.max ? Math.round(o.got / o.max * 100) : 0 })).sort((a, b) => a.rate - b.rate);
  return { types, weak: types.filter(t => t.rate < 70).slice(0, 3) };
}
function signals(s) {
  const r = [];
  { const w = ptWeek(s.id, monOf(today())); if (w && (w.st === '밀림' || w.st === '기록 없음')) r.push([`플래너 ${w.st} · ${w.pct}%`, w.st === '밀림' ? 'red' : 'amb']); }
  const abs = recentAtt(s.id).filter(x => x[1] === '결석').length;
  if (abs >= 2) r.push(['결석 ' + abs + '회 (30일)', 'red']);
  const hw = Object.entries(S.journal).filter(([d]) => d >= shift(today(), -14)).sort((a, b) => b[0].localeCompare(a[0])).map(([, j]) => j.rows && j.rows[s.id] && j.rows[s.id].hw).filter(Boolean);
  if (hw.length >= 2 && hw[0] === '미완' && hw[1] === '미완') r.push(['숙제 2번 연속 미완', 'red']);
  if (isAdmin() && payPast(ym(today())) && unpaidRows(ym(today())).some(([sid]) => sid === s.id)) r.push(['미납 · ' + ymLabel(ym(today())), 'amb']); // 이름이 숫자로 시작하면 조치 할 일 이름이 비므로 「미납」을 앞에 (12-06 · 마감 지난 날 시험에서 찾음)
  const lc = ago(s.lastConsult); if (lc === null || lc > 30) r.push([lc === null ? '상담 기록 없음' : '상담 ' + lc + '일 없음', 'amb']);
  if (s.winter && s.winter.type === '결제대기') r.push(['윈터 결제대기', 'amb']);
  const wt = testsOf(s.id).slice(0, 2);
  if (wt.length === 2 && wt.every(t => t.pct < 60)) r.push(['단어 60% 아래 2번', 'red']);
  const ot = oralOf(s.id).slice(0, 2);
  if (ot.length === 2 && ot.every(t => t.score <= 2)) r.push(['구두 테스트 2점 아래 2번', 'red']);
  const rr = rtOf(s.id).slice(0, 2);
  if (rr.length === 2 && rr.every(t => t.result === '재시험')) r.push(['정규 TEST 재시험 2번', 'red']);
  const pc = penCard(penMonth(s.id).sum); if (pc && pc[0] !== '옐로카드 직전') r.push([`${pc[0]} · 이번 달 벌점 ${penMonth(s.id).sum}점`, pc[1] === 'red' ? 'red' : 'amb']);
  return r;
}
function testsOf(sid) {
  return Object.entries(S.tests).filter(([, t]) => t.rows && t.rows[sid] != null && t.rows[sid] !== '').sort((a, b) => b[0].localeCompare(a[0]))
    .map(([d, t]) => ({ d, score: +t.rows[sid], total: +t.total || 0, pct: t.total ? Math.round(+t.rows[sid] / +t.total * 100) : 0, title: t.title || '' }));
}
function oralOf(sid) { return Object.entries(S.tests).filter(([, t]) => t.oral && t.oral[sid] && t.oral[sid].score).sort((a, b) => b[0].localeCompare(a[0])).map(([d, t]) => ({ d, score: +t.oral[sid].score, memo: t.oral[sid].memo || '' })); }
const pillsOf = r => `<span class="pills">${r.map(([t, c]) => `<span class="pill p-${c}">${esc(t)}</span>`).join('')}</span>`;
function examDays() {
  const out = [], y = +today().slice(0, 4);
  for (const c of (S.meta && S.meta.schoolCal) || []) {
    const m = String(c.final2 || '').match(/(\d{1,2})\/(\d{1,2})/); if (!m) continue;
    const mk = yy => `${yy}-${String(m[1]).padStart(2, '0')}-${String(m[2]).padStart(2, '0')}`;
    let d = mk(y); const a0 = ago(d); if (a0 > 180) d = mk(y + 1); else if (a0 < -180) d = mk(y - 1);
    out.push({ school: c.school, label: '2학기 기말 ' + c.final2, d, dd: ago(d) === null ? null : -ago(d) });
  }
  return out.sort((a, b) => a.d.localeCompare(b.d));
}

// ---------- 문의 다음 연락일 (inq next 날짜 · nextMemo 한 줄 · called 마지막 연락) ----------
const INQ_STALL = ['새 문의', '연결 실패', '고민중'];
const inqNext = q => isDate(q.next) ? q.next : ''; // 옛 문의는 칸이 없음
// 마지막으로 손댄 날 — 문의 날짜 · 연락한 날 · 고친 날 중 늦은 것
const inqTouch = q => [q.d, q.called, q._at ? new Date(q._at + 9 * 3600e3).toISOString().slice(0, 10) : ''].filter(isDate).sort().pop() || '';
const inqSort = (a, b) => { const t = today(), x = inqNext(a), y = inqNext(b), p = x && x <= t, q = y && y <= t; return p && q ? x.localeCompare(y) : p ? -1 : q ? 1 : (b.d || '').localeCompare(a.d || ''); };
const inqNextPill = q => { const n = inqNext(q), t = today(); return !n ? '' : n < t ? `<span class="pill p-red">연락 ${md(n)} 지남</span>` : `<span class="pill ${n === t ? 'p-amb' : ''}">연락 ${n === t ? '오늘' : `${md(n)} (${wd(n)})`}</span>`; };
// 다시 연락할 문의 — 연락일이 오늘까지 온 것 먼저 · 그다음 날짜 없이 7일 넘게 멈춘 것(오래된 것부터)
function inqCalls() {
  if (!can('inq')) return [];
  const t = today(), O = Object.values(S.inq).filter(q => INQ_COLS.includes(q.st));
  const due = O.filter(q => inqNext(q) && inqNext(q) <= t).sort(inqSort);
  const stall = O.filter(q => !inqNext(q) && INQ_STALL.includes(q.st) && (ago(inqTouch(q)) ?? 99) > 7).sort((a, b) => inqTouch(a).localeCompare(inqTouch(b)));
  return [...due.map(q => ({ q, text: `${q.st} · 연락일 ${inqNext(q) === t ? '오늘' : md(q.next) + ' 지남'}${q.nextMemo ? ' · ' + q.nextMemo : ''}` })), ...stall.map(q => ({ q, text: `${q.st} · ${inqTouch(q) ? ago(inqTouch(q)) + '일째 그대로' : '날짜 모름'} · 다음 연락일 없음` }))];
}
// 연락함 → 다음 날짜로 — 메모는 전화 상담 내용에 날짜와 함께 쌓이고, 버튼 하나로 날짜까지 저장
function inqCallDlg(id) {
  const q = S.inq[id]; if (!q || !can('inq')) return;
  let busy = false;
  const put = async d => {
    if (busy) return; if (!isDate(d) || d <= today()) return toast('다음 연락일을 골라 주세요 · 내일부터 돼요');
    const cur = S.inq[id]; if (!cur) return toast('문의가 없어졌어요');
    const x = fv('icX').slice(0, 200), log = `[${md(today())} 연락] ${x}`.trim();
    busy = true;
    const done = await save(() => st.merge(`${B}/inq/${id}`, { next: d, nextMemo: x, called: today(), call: [cur.call, log].filter(Boolean).join('\n') }), `${md(d)} (${wd(d)})에 다시 연락 · 전화 상담 내용에도 남겼어요`);
    busy = false; if (done) $('#dlg').close();
  };
  dlg(`연락함 · ${esc(q.name || q.who || '')}`, `<p class="small">${esc([q.st, q.school, q.phone].filter(Boolean).join(' · '))}${q.nextMemo ? `<br>지난 메모 · ${esc(q.nextMemo)}` : ''}</p>
    <label class="f">오늘 연락 메모 <input type="text" id="icX" maxlength="200" placeholder="예: 기말 끝나고 다시 얘기하기로"></label>
    <div class="col" style="gap:6px"><span class="label">다음 연락은</span><div class="row">${[[3, '3일 뒤'], [7, '1주 뒤'], [14, '2주 뒤']].map(([n, t]) => `<button type="button" class="btn" data-nx="${n}">${t} · ${md(shift(today(), n))} (${wd(shift(today(), n))})</button>`).join('')}</div></div>
    <label class="f">날짜 직접 고르기<input type="date" id="icD" min="${shift(today(), 1)}" value=""></label>`,
    `<button type="button" class="btn ghost" data-nx="open">문의 열기</button><span class="sp"></span><button class="btn dark" type="submit">고른 날짜로 저장</button>`,
    b => { if (b.dataset.nx === 'open') return inqDlg(id); if (+b.dataset.nx) put(shift(today(), +b.dataset.nx)); }, () => put(fv('icD')));
}
// ---------- 행정 할 일 (자동으로 모임) ----------
function adminTasks() {
  if (!S.meta) return [];
  const L = live(), m = ym(today()), soon = shift(today(), 3);
  const receipt = Object.keys(S.bills).sort().flatMap(bm => Object.entries(billRows(bm)).filter(([sid, x]) => x.paid && /계좌|현금/.test(x.method || '') && !x.receiptAt && S.students[sid]).map(([sid, x]) => ({ sid, text: `${ymLabel(bm)} ${won(x.total)}원 · ${x.method} ${md(x.paidAt)}`, act: `<button class="btn sm" data-receipt="${sid}|${bm}">처리함</button>` })));
  const dd = kst().getUTCDate(), due = payDue(), nt = (S.meta.payNotice ?? 3);
  const pre = dd <= due && dd >= due - nt ? unpaidRows(m).map(([sid, x]) => ({ sid, text: `${ymLabel(m)} ${won(x.total)}원 · 마감 ${due}일${dd === due ? ' 오늘' : ` D-${due - dd}`}`, act: `<button class="btn sm" data-copy="${esc(billText(S.students[sid], m, 'due'))}">마감 안내 문구</button>` })) : [];
  const unpaid = dd > due ? unpaidRows(m).map(([sid, x]) => ({ sid, text: `${ymLabel(m)} ${won(x.total)}원 미납`, act: `<button class="btn sm" data-copy="${esc(billText(S.students[sid], m, 'unpaid'))}">다시 안내 문구</button>` })) : [];
  const calls = L.filter(s => s.nextCall && s.nextCall <= soon).sort((a, b) => a.nextCall.localeCompare(b.nextCall)).map(s => ({ sid: s.id, text: `연락 예정 ${md(s.nextCall)}${s.nextCall < today() ? ' · 지남' : ''}`, act: `<a class="btn sm" href="#student/${s.id}">카드</a>` }));
  const mk = S.evRecent.filter(e => (e.t === '보충' || e.t === '보충 예정') && e.d >= today() && e.d <= shift(today(), 7) && S.students[e.sid]).sort((a, b) => a.d.localeCompare(b.d)).map(e => ({ sid: e.sid, text: `${md(e.d)} (${wd(e.d)}) 보충 · ${e.x}`, act: e.t === '보충 예정' ? `<button class="btn sm" data-copy="${esc(tpl('makeup', { 이름: S.students[e.sid].name, 날짜: `${md(e.d)}(${wd(e.d)})`, 메모: e.memo || '' }))}">안내 문구</button>` : '' }));
  const winter = L.filter(s => s.winter && s.winter.type === '결제대기').map(s => ({ sid: s.id, text: '윈터스쿨 결제대기', act: `<a class="btn sm" href="#winter">윈터</a>` }));
  const review = L.filter(s => !s.review && s.joined && ago(s.joined) >= 90).map(s => ({ sid: s.id, text: `재원 ${Math.round(ago(s.joined) / 30)}개월 · 네이버 후기 아직`, act: `<button class="btn sm" data-review="${s.id}">받음</button>` }));
  const todo = Object.values(S.todos).filter(t => !t.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')).map(t => ({ sid: t.sid || '', text: `${t.text}${t.who ? ' · ' + t.who : ''}${t.due ? ' · ' + md(t.due) + (t.due < today() ? ' 지남' : '') : ''}`, act: actDone(t) || `<button class="btn sm" data-todo="${t.id}">끝냄</button>`, todo: true }));
  return [
    { k: '직접 적은 할 일', items: todo, note: '업무 화면에서 적은 것', urgent: true, keep: true },
    { k: '현금영수증 처리', items: receipt, note: '계좌 · 현금으로 낸 학생', urgent: true },
    { k: '수강료 마감 전 안내', items: pre, note: `마감 ${due}일 · ${nt}일 전부터 (설정)` },
    { k: '수강료 미납', items: unpaid, note: `마감 ${due}일 다음 날부터`, urgent: true },
    { k: '교재 재고 부족', items: books().filter(b => (+b.stock || 0) <= (+b.min || 0)).map(b => ({ text: `${b.name} · 남은 ${+b.stock || 0}권 (기준 ${+b.min || 0})`, act: `<button class="btn sm" data-act="bookEdit" data-v="${esc(b.id)}">입고</button>` })), note: '아래 교재 재고' },
    { k: '학부모 연락 (3일 안)', items: calls, note: '학생 카드의 다음 연락일', urgent: true },
    { k: '문의 다시 연락', items: inqCalls().map(({ q, text }) => ({ inq: q.id, name: q.name || q.who || '이름 없음', text, act: `<button class="btn sm" data-act="inqCall" data-v="${q.id}">연락함</button>` })), note: '다음 연락일 · 날짜 없이 7일 넘게 멈춘 문의', urgent: true },
    { k: '보충 수업 (7일 안)', items: mk, note: '출결에서 잡은 보충', urgent: true },
    { k: '윈터스쿨 결제대기', items: winter, note: '' },
    { k: '네이버 후기 요청', items: review, note: '재원 3개월 넘은 학생 중 아직 안 쓴 학생' }
  ];
}

// ---------- 화면 ----------
const VIEWS = {};

VIEWS.admin = () => {
  const all = adminTasks(), T = all.filter(t => t.keep || t.items.length), n = all.filter(t => t.urgent).reduce((a, t) => a + t.items.length, 0), quiet = all.filter(t => !t.keep && !t.items.length).map(t => t.k);
  return head('행정', `급한 할 일 ${n}건 · 수강료 · 출결 · 상담 기록에서 자동으로 모임${quiet.length ? ' · 없음: ' + quiet.join(' · ') : ''}`) + `
  <section class="card row between" style="padding:12px 16px"><span>할 일 · 금주 업무 · 출력 신청은 <b>업무</b> 화면에서 적고 맡겨요</span><a class="btn dark sm" href="#work">업무로</a></section>
  <div class="grid g2">${T.map(t => `<section class="card col"><div class="row between"><h2>${t.k} <span class="small">${t.items.length}</span></h2>${t.note ? `<span class="small">${t.note}</span>` : ''}</div>
    ${t.items.length ? `<div class="list">${t.items.slice(0, 30).map(i => `<div><span>${i.sid && S.students[i.sid] ? `<a class="who" href="#student/${i.sid}"><b>${esc(S.students[i.sid].name)}</b><span class="small">${esc(i.text)}</span></a>` : i.inq ? `<button type="button" class="who lk" data-inq="${i.inq}"><b>${esc(i.name)}</b><span class="small">${esc(i.text)}</span></button>` : `<b>${esc(i.text)}</b>`}</span>${i.act}</div>`).join('')}</div>` : '<p class="empty">없어요</p>'}</section>`).join('')}</div>  ${bookSec()}`;
};

function bookSec() {
  const L = books(), give = S.evRecent.filter(e => e.t === '교재').sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 8);
  return `<section class="card col"><div class="row between"><h2>교재 재고 · 지급 <span class="small">${L.length}종</span></h2><button class="btn sm dark" data-act="bookNew">교재 더하기</button></div>
    ${L.length ? `<div class="scroll"><table class="stack"><thead><tr><th>교재</th><th class="r">남은 권수</th><th class="r">알림 기준</th><th class="r">값</th><th></th></tr></thead><tbody>${L.map(b => `<tr><td data-l="교재"><b>${esc(b.name)}</b>${b.level ? ` <span class="small">${esc(b.level)}</span>` : ''}</td><td data-l="남은 권수" class="r"><b style="${(+b.stock || 0) <= (+b.min || 0) ? 'color:var(--red)' : ''}">${+b.stock || 0}</b></td><td data-l="알림 기준" class="r">${+b.min || 0}</td><td data-l="값" class="r">${b.price ? won(b.price) + '원' : '-'}</td><td><span class="row" style="gap:4px;justify-content:flex-end"><button class="btn sm" data-act="bookGive" data-v="${esc(b.id)}">학생 지급</button><button class="btn sm ghost" data-act="bookEdit" data-v="${esc(b.id)}">입고 · 고치기</button></span></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">교재를 더하면 지급할 때마다 권수가 줄고, 기준 아래로 내려가면 행정 할 일에 떠요</p>'}
    ${give.length ? `<p class="small"><b>최근 지급</b> ${give.map(e => `${md(e.d)} ${esc((S.students[e.sid] || {}).name || '')} ${esc(e.x.replace(/^교재 지급 · /, ''))}`).join(' · ')}</p>` : ''}</section>`;
}
function bookDlg(id) {
  const b = (S.books || {})[id] || { stock: 0, min: 3 };
  dlg(id ? '교재 입고 · 고치기' : '교재 더하기', `<div class="col" style="gap:10px"><label class="f">교재 이름<input type="text" id="bkN" maxlength="40" required value="${esc(b.name || '')}" placeholder="예: 리딩 레벨 2"></label>
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">과정 · 학년<input type="text" id="bkL" maxlength="20" value="${esc(b.level || '')}"></label><label class="f">값 (원)<input type="number" id="bkP" min="0" step="500" value="${esc(b.price || '')}"></label><label class="f">알림 기준 (권)<input type="number" id="bkM" min="0" max="999" value="${esc(b.min ?? 3)}"></label></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">지금 남은 권수<input type="number" id="bkS" min="0" max="9999" value="${esc(+b.stock || 0)}"></label><label class="f">이번에 들어온 권수 (더하기)<input type="number" id="bkIn" min="0" max="9999" value=""></label></div></div>`,
    `${id ? '<button type="button" class="btn ghost" data-x="del">교재 지우기</button>' : ''}<button class="btn dark" type="submit">저장</button>`,
    x => { if (x.dataset.x === 'del') { $('#dlg').close(); save(() => st.del(`${B}/books/${id}`), '지웠어요'); } },
    () => { const name = fv('bkN'); if (!name) return; const n = v => Math.max(0, Math.min(9999, Math.round(+v || 0))), bid = id || newId('b'), inc = n(fv('bkIn'));
      const log = [...(b.log || []), ...(inc ? [{ d: today(), n: inc, k: '입고', by: by() }] : [])].slice(-60);
      $('#dlg').close(); save(() => st.set(`${B}/books/${bid}`, { id: bid, name: name.slice(0, 40), level: fv('bkL').slice(0, 20), price: n(fv('bkP')), min: n(fv('bkM')), stock: n(fv('bkS')) + inc, log, at: b.at || Date.now() }), inc ? `${inc}권 입고했어요` : '저장했어요'); });
}
function giveDlg(id) {
  const b = (S.books || {})[id]; if (!b) return;
  const L = live().sort(sortName);
  dlg(`${esc(b.name)} 지급`, `<div class="col" style="gap:10px"><p class="small">남은 ${+b.stock || 0}권 · 고른 학생 수만큼 줄고 학생 기록에 「교재 지급」이 남아요${b.price ? ` · 값 ${won(b.price)}원은 그달 수강료에 「교재비」로 더해져요 (이미 낸 달이면 다음 청구로)` : ''}</p>
    <div class="clsl">${L.map(s => `<label><input type="checkbox" name="gv" value="${s.id}">${esc(s.name)} <span class="small">${esc(sg(s))}</span></label>`).join('')}</div><p class="msg" id="gvMsg" hidden></p></div>`,
    '<button class="btn dark" type="submit">지급</button>', null,
    () => { const ids = [...document.querySelectorAll('[name=gv]:checked')].map(x => x.value).filter(v => S.students[v]); if (!ids.length) return;
      if (ids.length > (+b.stock || 0)) { $('#gvMsg').textContent = `남은 권수(${+b.stock || 0})보다 많아요 · 입고부터 적어 주세요`; $('#gvMsg').hidden = false; return; }
      $('#dlg').close(); save(async () => { const cur = await st.getDoc(`${B}/books/${id}`), left = (+((cur || b).stock) || 0) - ids.length; if (left < 0) throw new Error('재고가 모자라요'); const price = Math.max(0, Math.round(+((cur || b).price) || 0)), m = ym(today()); let f = null; if (price) try { f = await st.getDoc(`${B}/bills/${m}`); } catch (e) { }
        for (const sid of ids) { const eid = await addEvent(sid, '교재', `교재 지급 · ${b.name}${price ? ` · ${won(price)}원` : ''}`, today(), price ? { price, bk: b.name } : {}); const x = f && f.rows && f.rows[sid];
          if (x && !x.paid) { const it = { n: b.name, p: price, d: today() }; await st.merge(`${B}/bills/${m}`, { rows: { [sid]: { books: { [eid]: it }, total: rowTotal(x, { ...(x.books || {}), [eid]: it }) } } }); await st.merge(`${B}/events/${eid}`, { billed: m }); x.books = { ...(x.books || {}), [eid]: it }; } }
        await st.merge(`${B}/books/${id}`, { stock: left, log: [...((cur || b).log || []), { d: today(), n: -ids.length, k: '지급', by: by() }].slice(-60) }); }, `${ids.length}명 지급 · 남은 ${(+b.stock || 0) - ids.length}권`); });
}

VIEWS.lms = () => {
  const d = S.testDate, t = S.tests[d] || {}, rows = t.rows || {}, L = byTeacher(live()).sort(sortName);
  const dates = Object.keys(S.tests).sort().reverse().slice(0, 4);
  const modeSeg = `<div class="seg">${['정규 TEST', '단어', '구두 테스트'].map(x => `<button data-act="lmsMode" data-v="${x}" class="${S.lmsMode === x ? 'on' : ''}">${x}</button>`).join('')}</div>`;
  if (S.lmsMode === '정규 TEST') {
    const rt = t.rt || {}, A = rtAreas(), dn = wd(d), isDay = s => (s.days || []).includes(dn);
    const R = (S.attScope === '전체' ? L : L.filter(s => isDay(s) || rt[s.id])).sort((a, b) => (isDay(b) - isDay(a)) || sortName(a, b));
    const done = R.filter(s => rt[s.id] && rtTotal(rt[s.id].g)).length;
    return head('정규 TEST', `영역마다 A · B · C만 고르면 종합 · 통과 여부 · 보완할 점이 자동으로 붙어 학생 카드와 학부모 화면에 올라감 · ${done} / ${R.length} 기록`, `<input type="date" id="testDate" value="${d}">`) + `
    <div class="row">${modeSeg}${teacherSeg()}${scopeSeg(L.length, L.filter(isDay).length, dn)}</div>
    <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack rt"><thead><tr><th>학생</th><th style="width:16%">과정 · 범위</th>${A.map(a => `<th class="c">${esc(a)}</th>`).join('')}<th class="c">종합</th><th style="width:22%">선생님 한마디</th></tr></thead><tbody>
    ${R.map(s => { const x = rt[s.id] || {}, g = x.g || {}, tt = rtTotal(g), last = rtOf(s.id).find(y => y.d < d); return `<tr><td data-l="학생"><a class="who" href="#student/${s.id}"><b>${esc(s.name)}</b><span class="small">${esc(sg(s))} · ${esc(s.teacher)}${last ? ` · 지난 ${md(last.d)} ${last.total}${last.result === '재시험' ? ' 재시험' : ''}` : ''}</span></a></td>
      <td data-l="과정 · 범위"><input type="text" data-rt="${s.id}|range" value="${esc(x.range || '')}" placeholder="${esc((s.syntax || '') + (s.progress ? ' ' + s.progress : ''))}">${(() => { const q = reqs().find(r => r.sid === s.id && r.kind === 'TEST 범위' && r.d === d); return q ? `<span class="small" style="display:block">학생이 적은 범위 · ${esc(q.text)} ${x.range === q.text.slice(0, 60) ? '' : `<button class="btn sm ghost" data-act="rtUse" data-v="${q.id}">넣기</button>`}</span>` : ''; })()}</td>
      ${A.map(a => `<td data-l="${esc(a)}" class="c"><select class="grd g-${g[a] || ''}" data-rt="${s.id}|g|${esc(a)}"><option value="">-</option>${['A', 'B', 'C'].map(v => `<option ${g[a] === v ? 'selected' : ''}>${v}</option>`).join('')}</select></td>`).join('')}
      <td data-l="종합" class="c">${tt ? `<span class="pill ${tt === 'C' ? 'p-red' : tt === 'A' ? 'p-grn' : 'p-amb'}">${tt} · ${rtResult(g)}</span>` : '<span class="small">-</span>'}</td>
      <td data-l="한마디"><input type="text" data-rt="${s.id}|memo" value="${esc(x.memo || '')}" placeholder="한 줄 (학부모에게 감)"><input type="text" data-rt="${s.id}|relay" value="${esc(x.relay || '')}" placeholder="조교 전달 (안에서만)" style="margin-top:4px"></td></tr>`; }).join('') || `<tr><td colspan="${A.length + 4}" class="empty">${dn}요일 수업 학생이 없어요 · 「전체」를 누르면 모두 보여요</td></tr>`}
    </tbody></table></div></section>
    <p class="note">종합 = 영역 평균(A 3 · B 2 · C 1점) · 2.6 이상 A · 1.8 이상 B · 그 아래 C · 종합 C면 재시험 · 최근 3번 중 2번 C인 영역은 학생 카드에 「구두 TEST로 다시 확인」으로 뜸</p>`;
  }
  if (S.lmsMode === '구두 테스트') {
    const oral = t.oral || {}, od = Object.keys(S.tests).filter(x => x !== d && S.tests[x].oral).sort().reverse().slice(0, 2);
    return head('구두 테스트', '처음 보는 글 읽고 말하기 · 근거 대기 · 1~5점과 한 줄 평 · 칸을 벗어나면 저장', `<input type="date" id="testDate" value="${d}">`) + `
    <div class="row">${modeSeg}${teacherSeg()}</div>
    <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>${md(d)} 점수</th><th style="width:40%">한 줄 평</th>${od.map(x => `<th class="r">${md(x)}</th>`).join('')}</tr></thead><tbody>
    ${L.map(s => { const o = oral[s.id] || {}; return `<tr><td data-l="학생"><a class="who" href="#student/${s.id}"><b>${esc(s.name)}</b><span class="small">${esc(sg(s))} · ${esc(s.teacher)}</span></a></td><td data-l="점수"><select data-oral="${s.id}|score"><option value="">-</option>${[1, 2, 3, 4, 5].map(n => `<option ${+o.score === n ? 'selected' : ''}>${n}</option>`).join('')}</select></td><td data-l="한 줄 평"><input type="text" data-oral="${s.id}|memo" value="${esc(o.memo || '')}" placeholder="예: 근거는 잘 찾음 · 요약이 약함"></td>${od.map(x => { const v = (S.tests[x].oral || {})[s.id]; return `<td data-l="${md(x)}" class="r" style="${v && v.score <= 2 ? 'color:var(--red);font-weight:700' : ''}">${v && v.score ? esc(v.score) : '-'}</td>`; }).join('')}</tr>`; }).join('')}
    </tbody></table></div></section>`;
  }
  return head('단어 · 진도', '단어 시험 점수와 신택스 · 단어 교재 진도를 한 표에서 · 칸을 벗어나면 저장', `<input type="date" id="testDate" value="${d}">`) + `
  <div class="row">${modeSeg}${teacherSeg()}<span class="sp"></span><label class="f" style="flex-direction:row;align-items:center;gap:8px">시험 이름<input type="text" data-tmeta="title" value="${esc(t.title || '')}" placeholder="예: TEST DAY 단어" style="width:180px"></label><label class="f" style="flex-direction:row;align-items:center;gap:8px">만점<input type="number" data-tmeta="total" value="${esc(t.total || 20)}" style="width:70px"></label></div>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>단어 교재</th><th>${md(d)} 점수</th>${dates.filter(x => x !== d).slice(0, 3).map(x => `<th class="r">${md(x)}</th>`).join('')}<th>신택스</th><th style="width:22%">진도 (강 · 쪽)</th></tr></thead><tbody>
  ${L.map(s => { const past = dates.filter(x => x !== d).slice(0, 3).map(x => { const tt = S.tests[x], v = tt.rows && tt.rows[s.id]; const p = v != null && v !== '' && tt.total ? Math.round(v / tt.total * 100) : null; return `<td data-l="${md(x)}" class="r" style="${p !== null && p < 60 ? 'color:var(--red);font-weight:700' : ''}">${v != null && v !== '' ? esc(v) : '-'}</td>`; }).join('');
    return `<tr><td data-l="학생"><a class="who" href="#student/${s.id}"><b>${esc(s.name)}</b><span class="small">${esc(sg(s))} · ${esc(s.teacher)}</span></a></td><td data-l="단어">${esc(s.vocab || '-')}</td>
    <td data-l="점수"><input type="number" min="0" style="width:72px" data-score="${s.id}" value="${esc(rows[s.id] ?? '')}"></td>${past}
    <td data-l="신택스"><select data-stu="${s.id}|syntax"><option value="">-</option>${optList((S.meta && S.meta.syntax) || [], s.syntax)}</select></td><td data-l="진도"><input type="text" data-stu="${s.id}|progress" value="${esc(s.progress || '')}"></td></tr>`; }).join('')}
  </tbody></table></div></section>`;
};

// ---------- 주간 리포트 (원장) ----------
const monOf = d => { const w = new Date(d + 'T00:00:00Z').getUTCDay(); return shift(d, w === 0 ? -6 : 1 - w); };
function weekStat(mon, end) {
  const sun = end || shift(mon, 6), inW = d => !!d && d >= mon && d <= sun, all = Object.values(S.students), inq = Object.values(S.inq);
  const joined = all.filter(s => inW(s.joined)).length, left = all.filter(s => s.status === '퇴원' && s.exit && inW(s.exit.d)).length;
  const wInq = inq.filter(q => inW(q.d)), reg = wInq.filter(q => q.st === '등록').length;
  let absent = 0, late = 0, hwMiss = 0; const abs = {};
  Object.entries(S.att).forEach(([d, a]) => { if (!inW(d) || d > today()) return; Object.entries(a.marks || {}).forEach(([sid, v]) => { if (v === '결석') { absent++; abs[sid] = (abs[sid] || 0) + 1; } if (v === '지각') late++; }); });
  Object.entries(S.journal).forEach(([d, j]) => { if (!inW(d)) return; Object.values(j.rows || {}).forEach(r => { if (r.hw === '미완') hwMiss++; }); });
  const rt = []; Object.entries(S.tests).forEach(([d, x]) => { if (!inW(d)) return; Object.entries(x.rt || {}).forEach(([sid, r]) => { const res = rtResult(r.g); if (res) rt.push({ d, sid, res }); }); });
  const todos = [...Object.values(S.todos), ...Object.values(S.todosDone)].filter((x, i, A) => A.findIndex(y => y.id === x.id) === i)
    .filter(x => inW(x.d) || inW(x.due) || inW(x.doneAt) || (!x.done && x.due && x.due <= sun));
  const byWho = {}; todos.forEach(x => { const k = x.who || '담당 없음', o = byWho[k] || (byWho[k] = { c: 0, done: 0, late: 0 }); o.c++; if (x.done) o.done++; else if (x.due && x.due < today()) o.late++; });
  return { mon, sun, joined, left, net: joined - left, inq: wInq.length, reg, conv: wInq.length ? Math.round(reg / wInq.length * 100) : null, absent, late, hwMiss, rt, retest: rt.filter(x => x.res === '재시험'), abs, byWho, todos };
}
// 진도 — 수업일지 「나간 강」으로 한 주에 1명이 평균 몇 강 나갔는지 · 기록한 학생만 셈
// 진도 — 수업일지 「나간 강」(한 주 1명 평균) + 단어 시험 평균(%) · 카드마다 5주 꺾은선 · 누르면 학생 명단
const spark = (vals, goal, max, color, labels, unit = '') => {
  const W = 230, H = 62, L = 14, R = 18, T = 16, Bm = labels ? 16 : 6, n = vals.length, x = i => L + i * (W - L - R) / (n - 1), y = v => T + (1 - Math.min(v, max) / max) * (H - T - Bm);
  const pts = vals.map((v, i) => v === null ? null : [x(i), y(v)]), line = pts.filter(Boolean).map(p => p.join(',')).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="spark" role="img" aria-label="최근 ${n}주 변화">${goal ? `<line x1="${L}" x2="${W - R}" y1="${y(goal)}" y2="${y(goal)}" class="sg"/>` : ''}${line ? `<polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${pts.map((p, i) => p ? `<circle cx="${p[0]}" cy="${p[1]}" r="${i === n - 1 ? 3.5 : 2.5}" fill="${i === n - 1 ? color : 'var(--card)'}" stroke="${color}" stroke-width="1.5"/><text x="${p[0]}" y="${p[1] - 6}" text-anchor="middle">${vals[i]}${unit}</text>` : '').join('')}${labels ? labels.map((t, i) => `<text x="${x(i)}" y="${H - 3}" text-anchor="middle" class="sx">${t}</text>`).join('') : ''}</svg>`;
};
function progDash() {
  const goal = +((S.meta && S.meta.lecGoal) ?? 3) || 3, wgoal = 80, mons = [4, 3, 2, 1, 0].map(i => shift(monOf(today()), -7 * i));
  const by = S.progTab || '학년', key = s => by === '학년' ? gradeKey(s) : by === '과정' ? (s.syntax || '과정 없음') : (s.teacher || '담당 없음');
  const groups = {}; live().forEach(s => { const k = key(s); (groups[k] = groups[k] || []).push(s); });
  const lecOf = (sid, mon) => { const sun = shift(mon, 6); let t = null; Object.entries(S.journal).forEach(([d, j]) => { if (d < mon || d > sun) return; const r = (j.rows || {})[sid]; if (r && r.lec !== undefined && r.lec !== '') t = (t || 0) + (+r.lec || 0); }); return t; };
  const wordOf = (sid, mon) => { const sun = shift(mon, 6), v = []; Object.entries(S.tests).forEach(([d, x]) => { if (d < mon || d > sun || !x.rows || x.rows[sid] === undefined) return; v.push(x.rows[sid] / (+x.total || 20) * 100); }); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
  const avg = (L, mon, f) => { const v = L.map(s => f(s.id, mon)).filter(x => x !== null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : null; };
  const order = by === '학년' ? GORDER.concat(['중등', '고등', '기타']) : null;
  const ks = Object.keys(groups).sort((a, b) => order ? order.indexOf(a) - order.indexOf(b) : groups[b].length - groups[a].length);
  const tone = (v, g, step) => v === null ? 'none' : v >= g ? 'ok' : v >= g - step ? 'mid' : 'low';
  const any = ks.some(k => mons.some(m => avg(groups[k], m, lecOf) !== null || avg(groups[k], m, wordOf) !== null));
  const open = S.progOpen && groups[S.progOpen] ? S.progOpen : '';
  const card = k => { const L = groups[k], lv = mons.map(m => avg(L, m, lecOf)), wv = mons.map(m => avg(L, m, wordOf)).map(v => v === null ? null : Math.round(v)), l = lv[4], w = wv[4];
    return `<button type="button" class="pcard${open === k ? ' on' : ''}" data-act="progOpen" data-v="${esc(k)}"><span class="ph2"><b>${esc(k)}</b><span class="small">${L.length}명</span></span>
      <span class="pv"><span class="pk t-${tone(l, goal, 1)}"><i>이번 주 진도</i><b>${l === null ? '-' : l}<small>강</small></b></span><span class="pk t-${tone(w, wgoal, 10)}"><i>이번 주 단어</i><b>${w === null ? '-' : w}<small>%</small></b></span></span>
      ${lv.some(v => v !== null) || wv.some(v => v !== null) ? `<span class="pl small">진도 (강)</span>${spark(lv, goal, Math.max(goal + 1, ...lv.filter(v => v !== null)), 'var(--ink)')}<span class="pl small">단어 (%)</span>${spark(wv, wgoal, 100, 'var(--info)', mons.map(md))}` : '<span class="small">이 기간 기록 없음</span>'}</button>`; };
  const list = open ? (() => { const L = groups[open].slice().sort(sortName); return `<div class="card col" style="background:var(--soft);border-color:transparent"><div class="row between"><b>${esc(open)} · 이번 주 학생별</b><button class="btn sm ghost" data-act="progOpen" data-v="">닫기</button></div><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>담당</th><th>과정</th><th class="r">이번 주 진도</th><th class="r">지난주</th><th class="r">단어</th></tr></thead><tbody>${L.map(s => { const a = lecOf(s.id, mons[4]), b = lecOf(s.id, mons[3]), w = wordOf(s.id, mons[4]); return `<tr><td data-l="학생"><a href="#student/${s.id}"><b>${esc(s.name)}</b></a></td><td data-l="담당">${esc(s.teacher || '')}</td><td data-l="과정">${esc(s.syntax || '-')}</td><td data-l="이번 주 진도" class="r"><span class="pill ${a === null ? '' : a >= goal ? 'p-grn' : a >= goal - 1 ? 'p-amb' : 'p-red'}">${a === null ? '기록 없음' : a + '강'}</span></td><td data-l="지난주" class="r num">${b === null ? '-' : b + '강'}</td><td data-l="단어" class="r num">${w === null ? '-' : w + '%'}</td></tr>`; }).join('')}</tbody></table></div></div>`; })() : '';
  return `<section class="card col"><div class="row between"><h2>진도 대시보드</h2><div class="seg">${['학년', '과정', '선생님'].map(x => `<button data-act="progTab" data-v="${x}" class="${by === x ? 'on' : ''}">${x}별</button>`).join('')}</div></div>
  <p class="small">한 주에 1명이 평균 몇 강 나갔는지(수업일지 「나간 강」) · 단어 시험 평균 · 최근 5주 · 점선 = 기준(진도 ${goal}강 · 단어 ${wgoal}%) · 초록 기준 이상 · 노랑 조금 부족 · 빨강 부족 · 카드를 누르면 학생 명단</p>
  ${any ? `<div class="pgrid">${ks.map(card).join('')}</div>${list}` : '<p class="empty">아직 「나간 강」 기록이 없어요 · 수업일지에서 학생마다 숫자로 적으면 여기 모여요</p>'}</section>`;
}
const prevYm = m => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo - 2, 1)).toISOString().slice(0, 7); };
VIEWS.week = () => {
  const MM = S.repMode === '월간', mm = ym(S.weekOf), mon = MM ? `${mm}-01` : monOf(S.weekOf), W = MM ? weekStat(mon, monthEnd(mm)) : weekStat(mon), P = MM ? weekStat(`${prevYm(mm)}-01`, monthEnd(prevYm(mm))) : weekStat(shift(mon, -7));
  const asst = MM && isAdmin() ? Object.entries(S.staff).filter(([, x]) => x.role === 'assistant' && !x.left).map(([id, x]) => ({ name: x.name, g: payCalc(id, mm).gross, h: payCalc(id, mm).hours })) : [];
  const dv = (a, b, inv) => { const n = a - b; return n ? `<span class="small" style="color:${(n > 0) !== !!inv ? 'var(--grn)' : 'var(--red)'}">${n > 0 ? '▲' : '▼'}${Math.abs(n)}</span>` : '<span class="small">±0</span>'; };
  const k = (l, v, p, inv, s) => `<span class="kpi"><span class="k">${l}</span><span class="v">${v}${p !== null ? ' ' + dv(v, p, inv) : ''}</span>${s ? `<span class="s">${s}</span>` : ''}</span>`;
  const who = Object.entries(W.byWho).map(([name, o]) => ({ name, ...o, r: o.c ? Math.round(o.done / o.c * 100) : 0 })).sort((a, b) => a.r - b.r);
  const absMany = Object.entries(W.abs).filter(([, c]) => c >= 2).map(([sid]) => S.students[sid]).filter(Boolean);
  const re2 = live().filter(s => { const r = rtOf(s.id).slice(0, 2); return r.length === 2 && r.every(x => x.result === '재시험'); });
  const cards0 = live().map(s => ({ s, n: penMonth(s.id).sum })).map(x => ({ ...x, c: penCard(x.n) })).filter(x => x.c).sort((a, b) => b.n - a.n), cards = cards0.filter(x => x.c[1] !== 'info'), near = cards0.filter(x => x.c[1] === 'info');
  const pts = [
    `원생 순증감 <b>${W.net > 0 ? '+' : ''}${W.net}</b> — 신규 ${W.joined} · 퇴원 ${W.left} (지난주 ${P.net > 0 ? '+' : ''}${P.net})`,
    `문의 ${W.inq}건 · 등록 ${W.reg}건${W.conv !== null ? ' · 전환 ' + W.conv + '%' : ''}`,
    who.filter(x => x.c && x.r < 50).length ? `업무 완료율 낮은 사람 — ${who.filter(x => x.c && x.r < 50).map(x => `${esc(x.name)} ${x.r}% (${x.done}/${x.c}${x.late ? ' · 기한 지남 ' + x.late : ''})`).join(' · ')}` : `업무 완료율 50% 아래인 사람 없음`,
    W.todos.filter(x => !x.done && x.due && x.due < today()).length ? `기한 지난 할 일 ${W.todos.filter(x => !x.done && x.due && x.due < today()).length}건 — ${[...new Set(W.todos.filter(x => !x.done && x.due && x.due < today()).map(x => x.who || '담당 없음'))].map(esc).join(' · ')}` : '',
    W.retest.length ? `정규 TEST 재시험 ${W.retest.length}건${re2.length ? ' · 2번 연속 ' + re2.map(s => esc(s.name)).join(' · ') : ''}` : `정규 TEST 재시험 없음 (기록 ${W.rt.length}건)`,
    absMany.length ? `이번 주 2번 이상 결석 — ${absMany.map(s => esc(s.name)).join(' · ')}` : '',
    W.hwMiss ? `숙제 미완 ${W.hwMiss}건` : '',
    cards.length ? `벌점 카드 (이번 달) — ${cards.map(x => `${esc(x.s.name)} ${x.n}점 ${x.c[0]}`).join(' · ')}` : `옐로카드 · 레드카드 학생 없음`,
    near.length ? `옐로 직전 (이번 달) — ${near.map(x => `${esc(x.s.name)} ${x.n}점`).join(' · ')} · 미리 상담` : '',
    asst.length ? `조교 인건비 ${ymLabel(mm)} — ${won(asst.reduce((a, x) => a + x.g, 0))}원 (${asst.map(x => `${esc(x.name)} ${Math.round(x.h * 10) / 10}시간`).join(' · ')})` : ''
  ].filter(Boolean);
  return head(MM ? '월간 리포트' : '주간 리포트', MM ? `${ymLabel(mm)} · 출결 · 수업일지 · 정규 TEST · 문의 · 할 일${isAdmin() ? ' · 조교 인건비' : ''} · ▲▼는 지난달 대비` : `${md(W.mon)} (월) ~ ${md(W.sun)} (일) · 출결 · 수업일지 · 정규 TEST · 문의 · 할 일에서 자동으로 모임 · ▲▼는 지난주 대비`, `<div class="seg">${['주간', '월간'].map(x => `<button data-act="repMode" data-v="${x}" class="${(S.repMode || '주간') === x ? 'on' : ''}">${x}</button>`).join('')}</div>${MM ? `<button class="btn sm" data-act="repMonth" data-v="-1">‹ 지난달</button><button class="btn sm" data-act="weekMove" data-v="0">이번 달</button><button class="btn sm" data-act="repMonth" data-v="1">다음 달 ›</button>` : `<button class="btn sm" data-act="weekMove" data-v="-7">‹ 지난주</button><button class="btn sm" data-act="weekMove" data-v="0">이번 주</button><button class="btn sm" data-act="weekMove" data-v="7">다음 주 ›</button>`}`) + `
  <div class="kpis">${k('재원생', live().length, null, false, '지금')}${k('신규 등록', W.joined, P.joined)}${k('퇴원', W.left, P.left, true)}${k('문의', W.inq, P.inq, false, W.conv !== null ? '등록 전환 ' + W.conv + '%' : '')}${k('결석 · 지각', W.absent + W.late, P.absent + P.late, true, `결석 ${W.absent} · 지각 ${W.late}`)}${k('TEST 재시험', W.retest.length, P.retest.length, true, `기록 ${W.rt.length}건`)}</div>
  <section class="card col"><h2>원장님 체크 포인트</h2><ul class="pts">${pts.map(p => `<li>${p}</li>`).join('')}</ul></section>
  ${progDash()}
  ${tchSec(W)}
  <section class="card col"><div class="row between"><h2>할 일 · 사람별</h2><a class="btn sm" href="#admin">할 일 맡기기</a></div>
  ${who.length ? `<div class="scroll"><table><thead><tr><th>담당</th><th class="r">맡은 일</th><th class="r">끝냄</th><th class="r">기한 지남</th><th>완료율</th></tr></thead><tbody>${who.map(x => `<tr><td>${esc(x.name)}</td><td class="r num">${x.c}</td><td class="r num">${x.done}</td><td class="r num" style="color:${x.late ? 'var(--red)' : 'inherit'}">${x.late || '-'}</td><td><div class="row" style="gap:8px;flex-wrap:nowrap"><div class="bar" style="width:120px;height:10px"><i style="width:${x.r}%"></i></div><b>${x.r}%</b></div></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">이번 주에 맡긴 할 일이 없어요 · 「행정」에서 담당을 골라 적으면 여기 모여요</p>'}</section>`;
};

// 선생님별 — 재원 · 결석 · 숙제 미완 · 재시험 · 벌점 카드 · 업무 완료 (기간 = 주간이면 그 주, 월간이면 그 달)
function tchSec(W) {
  const T = teachers(); if (!T.length) return '';
  const inW = d => d >= W.mon && d <= W.sun, R = T.map(t => {
    const L = live().filter(s => s.teacher === t), ids = new Set(L.map(s => s.id)); let ab = 0, hw = 0;
    Object.entries(S.att).forEach(([d, a]) => { if (inW(d) && d <= today()) Object.entries(a.marks || {}).forEach(([sid, v]) => { if (v === '결석' && ids.has(sid)) ab++; }); });
    Object.entries(S.journal).forEach(([d, j]) => { if (inW(d)) Object.entries(j.rows || {}).forEach(([sid, r]) => { if (r.hw === '미완' && ids.has(sid)) hw++; }); });
    const rt = W.retest.filter(x => ids.has(x.sid)).length, cards = L.filter(s => { const c = penCard(penMonth(s.id).sum); return c && c[1] !== 'info'; }).length;
    const wk = W.byWho[t] || { c: 0, done: 0 };
    return { t, n: L.length, ab, hw, rt, cards, wr: wk.c ? Math.round(wk.done / wk.c * 100) : null };
  });
  const mx = Math.max(1, ...R.map(r => r.ab + r.hw + r.rt));
  return `<section class="card col"><h2>선생님별 <span class="small">결석 · 숙제 미완 · 재시험이 많을수록 막대가 길어요</span></h2><div class="scroll"><table class="stack"><thead><tr><th>선생님</th><th class="r">재원</th><th class="r">결석</th><th class="r">숙제 미완</th><th class="r">재시험</th><th class="r">옐로 · 레드</th><th class="r">업무 완료</th><th style="width:22%"></th></tr></thead><tbody>${R.map(r => `<tr><td data-l="선생님"><b>${esc(r.t)}</b></td><td data-l="재원" class="r num">${r.n}</td><td data-l="결석" class="r num">${r.ab}</td><td data-l="숙제 미완" class="r num">${r.hw}</td><td data-l="재시험" class="r num">${r.rt}</td><td data-l="옐로 · 레드" class="r num" style="${r.cards ? 'color:var(--red)' : ''}">${r.cards}</td><td data-l="업무 완료" class="r num">${r.wr === null ? '-' : r.wr + '%'}</td><td data-l="신호"><div class="bar" style="height:8px"><i style="width:${Math.round((r.ab + r.hw + r.rt) / mx * 100)}%"></i></div></td></tr>`).join('')}</tbody></table></div></section>`;
}

VIEWS.cms = () => {
  const C = Object.values(S.contents).sort((a, b) => (b.at || 0) - (a.at || 0)), kinds = ['전체', '교재', '영상', '프린트', '링크'];
  const show = C.filter(c => S.cmsTab === '전체' || c.kind === S.cmsTab);
  const targets = ['재원 전체', ...teachers().map(t => t + ' 반'), ...((S.meta && S.meta.syntax) || []).map(x => '신택스 ' + x), ...Object.keys((S.meta && S.meta.base) || {})];
  return head('자료실', '교재 · 영상 · 프린트를 링크로 모아 두고 반 · 단계별로 보내기 · 파일은 구글드라이브 · 유튜브에 두고 링크만', `<button class="btn dark" data-act="newContent">자료 올리기</button>`) + `
  <div class="seg">${kinds.map(k => `<button data-act="cmsTab" data-v="${k}" class="${S.cmsTab === k ? 'on' : ''}">${k} ${k === '전체' ? C.length : C.filter(c => c.kind === k).length}</button>`).join('')}</div>
  ${show.length ? `<section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>자료</th><th>종류</th><th>받는 학생</th><th class="r">인원</th><th></th></tr></thead><tbody>${show.map(c => { const n = targetOf(c.to).length; return `<tr><td data-l="자료"><b>${esc(c.title)}</b>${c.course ? ` <span class="pill">${esc(c.course)} ${c.no || ''}강</span>` : ''}${c.quiz && S.nexam[c.quiz] ? ' <span class="pill p-info">확인 문제</span>' : ''}${c.note ? `<span class="small" style="display:block">${esc(c.note)}</span>` : ''}<a class="small" href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener" style="display:block;overflow-wrap:anywhere">${esc(c.url)}</a></td><td data-l="종류"><span class="pill">${esc(c.kind)}</span></td><td data-l="받는 학생">${esc(c.to)}</td><td data-l="인원" class="r">${n}명</td><td><span class="row" style="gap:4px;justify-content:flex-end"><button class="btn sm" data-send-content="${c.id}">안내 문구</button><button class="btn sm ghost" data-del-content="${c.id}">지움</button></span></td></tr>`; }).join('')}</tbody></table></div></section>` : '<div class="card empty">아직 올린 자료가 없어요 · 오른쪽 위 「자료 올리기」</div>'}
  <datalist id="targets">${targets.map(t => `<option value="${esc(t)}">`).join('')}</datalist>`;
};
// 강좌 — 영상에 강좌 이름 · 몇 강 · 확인 문제(학원 TEST)를 붙여 학생별 진도 (12-06)
const courses = () => [...new Set(Object.values(S.contents).map(c => c.course).filter(Boolean))].sort();
function courseOf(s) {
  const mine = Object.values(S.contents).filter(c => c.course && c.kind === '영상' && targetOf(c.to).some(x => x.id === s.id)), W = S.stuIn.filter(x => x.type === 'watch'), Q = nxSubs(s), out = {};
  mine.forEach(c => { const w = W.filter(x => x.cid === c.id), done = w.some(x => x.ended || (x.dur && x.sec >= x.dur * 0.9)), mx = w.reduce((a, x) => Math.max(a, x.dur ? x.sec / x.dur : 0), 0);
    const q = c.quiz && Q.find(x => x.eid === c.quiz), qa = q && S.nexam[c.quiz] ? analyze(S.nexam[c.quiz], q) : null;
    (out[c.course] = out[c.course] || []).push({ c, done, pct: Math.min(100, Math.round(mx * 100)), q: qa ? Math.round(qa.got / qa.max * 100) : null, hasQ: !!(c.quiz && S.nexam[c.quiz]) }); });
  return Object.entries(out).map(([k, L]) => { L.sort((a, b) => (a.c.no || 0) - (b.c.no || 0)); const qs = L.filter(x => x.q !== null); return { k, L, done: L.filter(x => x.done).length, q: qs.length ? Math.round(qs.reduce((a, x) => a + x.q, 0) / qs.length) : null }; });
}
function targetOf(to) {
  const L = live(); if (!to || to === '재원 전체') return L;
  if (/ 반$/.test(to)) return L.filter(s => s.teacher === to.replace(/ 반$/, ''));
  if (/^신택스 /.test(to)) return L.filter(s => s.syntax === to.replace(/^신택스 /, ''));
  return L.filter(s => s.gcode === to || s.school === to || s.grade === to);
}
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '#';


const GORDER = ['초1', '초2', '초3', '초4', '초5', '초6', '초등', '중1', '중2', '중3', '고1', '고2', '고3'];
function gradeKey(s) { const g = String(s.grade || '').replace(/\s/g, ''); const m = g.match(/([초중고])(\d)/); if (m) return m[1] + m[2]; if (/초/.test(g + s.gcode)) return '초등'; if (/중/.test(g + s.gcode)) return '중등'; if (/고/.test(g + s.gcode)) return '고등'; return '기타'; }
function dashboard() {
  const L = live(), m = ym(today()), cnt = {}; L.forEach(s => { const k = gradeKey(s); cnt[k] = (cnt[k] || 0) + 1; });
  const keys = [...GORDER, '중등', '고등', '기타'].filter(k => cnt[k]), max = Math.max(1, ...Object.values(cnt));
  const lv = { 초등: L.filter(s => /^초/.test(gradeKey(s))).length, 중등: L.filter(s => /^중/.test(gradeKey(s))).length, 고등: L.filter(s => /^고/.test(gradeKey(s))).length };
  const sch = {}; L.forEach(s => { if (s.school) sch[s.school] = (sch[s.school] || 0) + 1; });
  const joined = L.filter(s => (s.joined || '').startsWith(m)).length, left = Object.values(S.students).filter(s => s.status === '퇴원' && s.exit && (s.exit.d || '').startsWith(m)).length;
  const bm = Object.keys(S.bills).sort().filter(k => k <= nextYm(m)).pop(), bv = bm ? Object.values(billRows(bm)) : [], btot = bv.reduce((a, x) => a + (x.total || 0), 0), bpaid = bv.filter(x => x.paid).reduce((a, x) => a + (x.total || 0), 0);
  return `<section class="card"><div class="dash">
    <div class="col" style="gap:8px"><span class="label">재원생</span><div><span class="big hl">${L.length}</span><span style="font-weight:700;color:var(--sub)"> 명</span></div>
      <div class="pills"><span class="pill">초등 ${lv.초등}</span><span class="pill">중등 ${lv.중등}</span><span class="pill">고등 ${lv.고등}</span></div>
      <div class="col" style="gap:0;margin-top:6px">${teachers().map(t => `<div class="mini"><span>${esc(t)}</span><b>${L.filter(s => s.teacher === t).length}명</b></div>`).join('')}
      <div class="mini"><span>${+m.slice(5)}월 신규 · 퇴원</span><b>${joined} · ${left}</b></div>${bm && isAdmin() ? `<div class="mini"><span>${ymLabel(bm)} 수강료 납부</span><b>${won(bpaid / 10000)}만 / ${won(btot / 10000)}만</b></div>` : ''}</div></div>
    <div class="col" style="gap:6px"><span class="label">학년별</span>${keys.map(k => `<div class="gbar"><span>${k}</span><div class="bar"><i style="width:${Math.round(cnt[k] / max * 100)}%"></i></div><b>${cnt[k]}</b></div>`).join('')}</div>
    <div class="col" style="gap:6px"><span class="label">학교별</span><div class="col" style="gap:0">${Object.entries(sch).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `<div class="mini"><span>${esc(k)}</span><b>${n}명</b></div>`).join('')}</div></div>
  </div></section>`;
}

// ---------- 대시보드 (막대 그래프 · SVG) ----------
function bars(data, o = {}) {
  // data: [{l: 아래 글, v: 값, t: 막대 위 글, hl: 강조}] · 한 색(잉크) + 강조 노랑
  const W = 640, H = o.h || 200, pad = 26, bw = Math.min(56, (W - 20) / Math.max(1, data.length) - 10), max = Math.max(1, ...data.map(d => d.v));
  const step = (W - 20) / Math.max(1, data.length);
  return `<svg viewBox="0 0 ${W} ${H + pad + 18}" width="100%" role="img" aria-label="${esc(o.label || '')}" style="display:block;max-height:${H + 60}px">
    <line x1="0" x2="${W}" y1="${H + 2}" y2="${H + 2}" stroke="var(--line)" />
    ${data.map((d, i) => { const h = Math.max(d.v ? 3 : 0, Math.round(d.v / max * (H - 24))), x = 10 + i * step + (step - bw) / 2, y = H + 2 - h;
      return `<g><title>${esc(d.l)} · ${esc(d.t ?? d.v)}</title><rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="4" fill="${d.hl ? 'var(--hl)' : 'var(--navy)'}"/>
      <text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${esc(d.t ?? d.v)}</text>
      <text x="${x + bw / 2}" y="${H + 20}" text-anchor="middle" font-size="12.5" fill="var(--mute)">${esc(d.l)}</text></g>`; }).join('')}
  </svg>`;
}
function hbars(obj, total) {
  const e = Object.entries(obj).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...e.map(x => x[1]));
  return e.length ? `<div class="col" style="gap:8px">${e.map(([k, n]) => `<div style="display:grid;grid-template-columns:150px minmax(0,1fr) 64px;gap:10px;align-items:center"><span class="small" style="color:var(--sub)">${esc(k)}</span><div class="bar" style="height:12px"><i style="width:${Math.round(n / max * 100)}%"></i></div><b style="text-align:right">${n}<span class="small"> ${total ? Math.round(n / total * 100) + '%' : ''}</span></b></div>`).join('')}</div>` : '<p class="empty">자료가 없어요</p>';
}
// ---------- 대시보드 — 한 장으로 내려 봄: 한눈에 → 달별 → 선생님별 → 학년 → 학교 → 재원 기간 → 상담 → 퇴원 → 수납 ----------
// 그날 재원 — 등록일 전 · 퇴원일 뒤는 뺌 (등록일 없는 가져온 학생은 예전부터 재원)
const onRoll = (s, d) => (!s.joined || s.joined <= d) && (s.status !== '퇴원' || !!(s.exit && s.exit.d && s.exit.d > d));
// 한 묶음의 한 달 — 퇴원율 분모는 그달 2일 재원 (전달 퇴원이 1일까지 처리되므로)
function grpStat(L, m) {
  const end = m === ym(today()) ? today() : monthEnd(m), base = L.filter(s => onRoll(s, m + '-02')).length;
  const out = L.filter(s => s.status === '퇴원' && s.exit && (s.exit.d || '').startsWith(m)).length;
  return { base, now: L.filter(s => onRoll(s, end)).length, join: L.filter(s => (s.joined || '').startsWith(m)).length, out, rate: base ? out / base * 100 : 0 };
}
// 최근 30일 수업 관리 — 출석(결석 아닌 것) · 숙제 완료 · 정규 TEST 재시험
function careStat(ids) {
  const set = new Set(ids), from = shift(today(), -30), c = { a: 0, an: 0, h: 0, hn: 0, r: 0, rn: 0 };
  Object.entries(S.att).forEach(([d, x]) => { if (d < from || d > today()) return; Object.entries(x.marks || {}).forEach(([sid, v]) => { if (set.has(sid)) { c.an++; if (v !== '결석') c.a++; } }); });
  Object.entries(S.journal).forEach(([d, j]) => { if (d < from) return; Object.entries(j.rows || {}).forEach(([sid, x]) => { if (set.has(sid) && x.hw) { c.hn++; if (x.hw === '완료') c.h++; } }); });
  Object.entries(S.tests).forEach(([d, t]) => { if (d < from) return; Object.entries(t.rt || {}).forEach(([sid, x]) => { const r = set.has(sid) && rtResult(x.g); if (r) { c.rn++; if (r === '재시험') c.r++; } }); });
  return { att: c.an ? c.a / c.an * 100 : null, hw: c.hn ? c.h / c.hn * 100 : null, re: c.rn ? c.r / c.rn * 100 : null };
}
// 상태 — 위험: 이번 달 퇴원율 10% 이상 · 3개월 전보다 15% 넘게 줄어듦 / 주의: 이번 달 퇴원 · 신호 학생 20% 이상 / 성장: 3개월 전보다 늘어남
const TIER_NOTE = '위험 = 이번 달 퇴원율 10% 이상 또는 3개월 전보다 재원 15% 넘게 줄어듦 · 주의 = 이번 달 퇴원 있음 또는 위험 신호(결석 · 숙제 · TEST · 벌점) 학생 20% 이상 · 상담 · 미납 신호는 상태에 넣지 않음 · 성장 = 3개월 전보다 늘어남 · 나머지 안정';
function tierOf(st, p3, sig) { const ch = p3 ? (st.now - p3) / p3 : 0; return st.rate >= 10 || ch <= -0.15 ? ['위험', 'p-red'] : st.out > 0 || (st.now && sig / st.now >= 0.2) ? ['주의', 'p-amb'] : ch > 0 ? ['성장', 'p-grn'] : ['안정', '']; }
const pctT = v => v == null ? '-' : Math.round(v) + '%';
const dlt = (a, b) => { const d = a - b; return !d ? '<span class="small">0</span>' : `<span class="small" style="color:${d > 0 ? 'var(--grn)' : 'var(--red)'};font-weight:700">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</span>`; };
const sigKey = t => String(t).replace(/\s*[\d(].*$/, '').replace(/\s*·.*$/, '').trim();
// 묶음 한 줄 — 누르면 그 자리에서 펼쳐짐 (학년 구성 · 신호 많은 학생 · 최근 퇴원)
function grpRows(groups, cur, m3) {
  const head = '<div class="drow dh"><span>이름</span><span>상태</span><span class="r">재원</span><span class="r">지난달</span><span class="r">3개월 전</span><span class="r">신규</span><span class="r">퇴원</span><span class="r">퇴원율</span><span class="r">출석</span><span class="r">숙제 완료</span><span class="r">재시험</span><span class="r">위험 신호</span></div>';
  return `<div class="scroll"><div class="dtab">${head}${groups.map(([name, L]) => {
    const live0 = L.filter(s => s.status === '재원'), st = grpStat(L, cur), pm = L.filter(s => onRoll(s, monthEnd(prevYm(cur)))).length, p3 = L.filter(s => onRoll(s, monthEnd(m3))).length;
    const sgl = live0.map(s => [s, signals(s).filter(x => x[1] === 'red')]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length), cs = careStat(live0.map(s => s.id)), tr = tierOf(st, p3, sgl.length);
    const gk = {}; live0.forEach(s => { const k = gradeKey(s); gk[k] = (gk[k] || 0) + 1; });
    const outs = L.filter(s => s.status === '퇴원' && s.exit && s.exit.d).sort((a, b) => b.exit.d.localeCompare(a.exit.d)).slice(0, 3);
    return `<details class="dd"><summary class="drow"><b>${esc(name)}</b><span><span class="pill ${tr[1]}">${tr[0]}</span></span><b class="r num" data-l="재원">${st.now}</b><span class="r" data-l="지난달">${dlt(st.now, pm)}</span><span class="r" data-l="3개월 전">${dlt(st.now, p3)}</span><span class="r num" data-l="신규">${st.join || '-'}</span><span class="r num" style="${st.out ? 'color:var(--red)' : ''}" data-l="퇴원">${st.out || '-'}</span><span class="r num" data-l="퇴원율">${st.base ? st.rate.toFixed(1) + '%' : '-'}</span><span class="r num" data-l="출석">${pctT(cs.att)}</span><span class="r num" data-l="숙제 완료">${pctT(cs.hw)}</span><span class="r num" data-l="재시험">${pctT(cs.re)}</span><span class="r num" style="${sgl.length ? 'color:var(--red)' : ''}" data-l="위험 신호">${sgl.length || '-'}</span></summary>
      <div class="dpanel"><div class="col" style="gap:6px"><span class="label">학년 구성</span><div class="pills">${[...GORDER, '중등', '고등', '기타'].filter(k => gk[k]).map(k => `<span class="pill">${k} ${gk[k]}</span>`).join('') || '<span class="small">없음</span>'}</div></div>
      <div class="col" style="gap:6px"><span class="label">위험 신호 학생</span>${sgl.length ? `<div class="list">${sgl.slice(0, 5).map(([s, r]) => `<div class="click" data-open="${s.id}"><span><b>${esc(s.name)}</b> <span class="small">${esc(sg(s))}</span></span><span class="pills">${r.slice(0, 2).map(x => `<span class="pill ${x[1] === 'red' ? 'p-red' : 'p-amb'}">${esc(x[0])}</span>`).join('')}</span></div>`).join('')}</div>` : '<span class="small">없음</span>'}</div>
      <div class="col" style="gap:6px"><span class="label">최근 퇴원</span>${outs.length ? `<div class="list">${outs.map(s => `<div class="click" data-open="${s.id}"><span><b>${esc(s.name)}</b> <span class="small">${esc(md(s.exit.d))} · ${esc(s.exit.category || '')}</span></span><span class="small">${esc(s.exit.stay || '')}</span></div>`).join('')}</div>` : '<span class="small">없음</span>'}</div></div></details>`;
  }).join('')}</div></div>`;
}
// 도입 전후 — 쓰기 시작한 날(설정 goLive) 앞 3달과 그 뒤를 같은 식으로 비교 (12-05 · 「기능 목록보다 숫자 한 줄」)
// 지난 자료로 다시 계산되는 것만 비교 · 도입 뒤에만 쌓이는 것(숙제 · 조치)은 「도입 뒤」 칸만
const GOLIVE0 = '2026-11-29';
function baStat(from, to, all, inq) {
  const days = Math.max(1, (Date.parse(to) - Date.parse(from)) / 864e5 + 1), inR = d => !!d && d >= from && d <= to, per = n => n / days * 30;
  const base = (all.filter(s => onRoll(s, from)).length + all.filter(s => onRoll(s, to)).length) / 2, out = all.filter(s => s.status === '퇴원' && s.exit && inR(s.exit.d)).length;
  const q = inq.filter(x => inR(x.d)), paid = [];
  Object.keys(S.bills).forEach(m => Object.values(billRows(m)).forEach(x => { if (x.paid && (x.paidAt || '').startsWith(m) && inR(x.paidAt)) paid.push(+x.paidAt.slice(8)); }));
  return { days: Math.round(days), out: base ? per(out) / base * 100 : null, join: per(all.filter(s => inR(s.joined)).length), q: q.length, conv: q.length ? q.filter(x => x.st === '등록').length / q.length * 100 : null,
    payDay: paid.length ? paid.reduce((a, x) => a + x, 0) / paid.length : null, onTime: paid.length ? paid.filter(d => d <= payDue()).length / paid.length * 100 : null };
}
function beforeAfter(cardH) {
  const go = (S.meta && S.meta.goLive) || GOLIVE0, now = today();
  if (now < go) return '';
  const all = Object.values(S.students), inq = Object.values(S.inq), A = baStat(shift(go, -91), shift(go, -1), all, inq), Bq = baStat(go, now, all, inq), care = careStat(live().map(s => s.id));
  const td = Object.values(S.todos || {}).filter(t => t.src === '신호' && (t.d || '') >= go), acted = td.filter(t => t.done).length;
  const f = (v, u, dg = 1) => v == null ? '<span class="small">기록 없음</span>' : `${(+v).toFixed(dg)}${u}`;
  const ch = (a, b, better, u, dg = 1) => a == null || b == null ? '<span class="small">-</span>' : (() => { const d = b - a; if (Math.abs(d) < 0.05) return '<span class="small">같음</span>'; const good = better === 'down' ? d < 0 : d > 0; return `<b style="color:${good ? 'var(--grn)' : 'var(--red)'}">${d > 0 ? '▲' : '▼'}${Math.abs(d).toFixed(dg)}${u}</b>`; })();
  const rows = [
    ['퇴원율 (30일)', A.out, Bq.out, 'down', '%', 1, '30일에 재원의 몇 % 퇴원 · 기간 길이가 달라도 같은 잣대'],
    ['신규 등록 (30일)', A.join, Bq.join, 'up', '명', 1, '등록일 기준 · 30일로 맞춤'],
    ['문의 → 등록', A.conv, Bq.conv, 'up', '%', 0, `문의 ${A.q}건 · ${Bq.q}건 중 등록`],
    ...(isAdmin() ? [['수강료 낸 날', A.payDay, Bq.payDay, 'down', '일', 1, '청구한 달 안에 낸 것 · 평균 며칠'], ['마감 안에 낸 비율', A.onTime, Bq.onTime, 'up', '%', 0, `매달 ${payDue()}일까지`]] : [])];
  return `<section class="card col">${cardH('dbefore', '도입 전후', `쓰기 시작한 날 ${md(go)} · 도입 전 = 그 앞 91일 · 도입 뒤 = ${md(go)}~오늘 ${Bq.days}일`)}
    <div class="scroll"><table class="ba"><thead><tr><th>지표</th><th class="r">도입 전</th><th class="r">도입 뒤</th><th class="r">변화</th><th>기준</th></tr></thead><tbody>
    ${rows.map(([l, a, b, bt, u, dg, why]) => `<tr><td><b>${l}</b></td><td class="r num">${f(a, u, dg)}</td><td class="r num">${f(b, u, dg)}</td><td class="r">${Bq.days < 30 ? '<span class="small">30일 뒤부터</span>' : ch(a, b, bt, u, dg)}</td><td class="small">${esc(why)}</td></tr>`).join('')}
    <tr class="sub"><td colspan="5" class="small">도입 뒤에만 쌓이는 것 — 숙제 완료 ${pctT(care.hw)} · 출석 ${pctT(care.att)} (최근 30일) · 신호 조치 ${td.length ? `${acted}/${td.length}건 (${Math.round(acted / td.length * 100)}%)` : '아직 없음'}</td></tr>
    </tbody></table></div>
    <p class="small">${Bq.days < 30 ? `도입 뒤 ${Bq.days}일 · 짧은 기간 숫자는 우연이 커서 변화는 30일이 지나야 보여 줘요 · ` : Bq.days < 90 ? `도입 뒤 ${Bq.days}일이라 숫자가 아직 흔들려요 · 90일이 지나면 믿을 만해져요 · ` : ''}쓰기 시작한 날은 설정에서 바꿔요</p></section>`;
}
const LEN_B = [['3개월 안', 92], ['3~6개월', 183], ['6개월~1년', 366], ['1년 넘게', Infinity]];
const lenOf = (from, to) => { if (!isDate(from)) return '모름'; const n = (Date.parse(to) - Date.parse(from)) / 864e5; return (LEN_B.find(([, x]) => n < x) || ['모름'])[0]; };
VIEWS.dash = () => {
  const cur = ym(today()), pm = prevYm(cur), m3 = prevYm(prevYm(prevYm(cur))), all = Object.values(S.students), inq = Object.values(S.inq), L = live();
  const months = Object.keys(S.bills).sort(), cnt = months.map(m => ({ m, n: Object.keys(billRows(m)).length, amt: Object.values(billRows(m)).reduce((a, x) => a + (x.total || 0), 0) }));
  const peak = cnt.reduce((a, x) => (x.n > (a ? a.n : -1) ? x : a), null);
  const mset = [...new Set([...months, ...inq.map(q => (q.d || '').slice(0, 7)).filter(Boolean), cur])].sort().filter(m => m <= cur).slice(-8);
  const T = grpStat(all, cur), Tp = all.filter(s => onRoll(s, monthEnd(pm))).length, care = careStat(L.map(s => s.id)), sigL = L.filter(s => signals(s).some(x => x[1] === 'red'));
  const unpaid = unpaidRows(cur), unAmt = unpaid.reduce((a, [, x]) => a + (x.total || 0), 0);
  const reg = inq.filter(q => q.st === '등록').length, consulted = inq.filter(q => q.consulted === 'O' || ['등록', '미등록', '고민중', '레벨테스트'].includes(q.st)).length;
  const ltInq = inq.filter(q => q.test || q.st === '레벨테스트' || Object.values(S.lt || {}).some(x => x.inq === q.id) || (q.st === '등록' && q.consulted === 'O' && q.syntax)).length;
  const k = (l, v, s, warn) => `<span class="kpi"><span class="k">${l}</span><span class="v"${warn ? ' style="color:var(--red)"' : ''}>${v}</span><span class="s">${s}</span></span>`;
  const tGroups = [...teachers().map(t => [t, all.filter(s => s.teacher === t)]), ['담당 없음', all.filter(s => !teachers().includes(s.teacher))]].filter(([, x]) => x.some(s => s.status === '재원' || onRoll(s, monthEnd(m3))));
  const gGroups = [...GORDER, '중등', '고등', '기타'].map(g => [g, all.filter(s => gradeKey(s) === g)]).filter(([, x]) => x.some(s => s.status === '재원'));
  const watch = L.filter(s => ['중3', '고2'].includes(gradeKey(s))), watchSig = watch.map(s => [s, signals(s).sort((a, b) => (a[1] === 'red' ? -1 : 1) - (b[1] === 'red' ? -1 : 1))]).filter(x => x[1].length).sort((a, b) => b[1].filter(x => x[1] === 'red').length - a[1].filter(x => x[1] === 'red').length || b[1].length - a[1].length);
  const schM = {}; L.forEach(s => { const n = sch(s); if (n) (schM[n] = schM[n] || []).push(s); });
  const lenNow = {}, lenOut = {}; L.forEach(s => { const b = lenOf(s.joined, today()); lenNow[b] = (lenNow[b] || 0) + 1; });
  const outs = all.filter(s => s.status === '퇴원' && s.exit); outs.forEach(s => { const b = lenOf(s.joined, s.exit.d); lenOut[b] = (lenOut[b] || 0) + 1; });
  const exitCat = {}; outs.forEach(s => { const c = s.exit.category || '기타'; exitCat[c] = (exitCat[c] || 0) + 1; });
  const withSig = outs.filter(s => (s.exit.signals || []).length), sigCnt = {}; withSig.forEach(s => [...new Set(s.exit.signals.map(sigKey))].forEach(x => { sigCnt[x] = (sigCnt[x] || 0) + 1; }));
  const src = {}; inq.forEach(q => (q.src || '기타').split(',').forEach(x => { x = x.trim() || '기타'; const o = src[x] = src[x] || { n: 0, r: 0 }; o.n++; if (q.st === '등록') o.r++; }));
  const fun = [['문의', inq.length], ['상담', consulted], ['레벨테스트', ltInq], ['등록', reg]];
  const nav = [['dsum', '한눈에'], ['dbefore', '도입 전후'], ['dtrend', '달별'], ['dact', '조치'], ['dtch', '선생님별'], ['dgrade', '학년'], ['dsch', '학교'], ['dlen', '재원 기간'], ['dinq', '상담'], ['dexit', '퇴원'], ...(isAdmin() ? [['dpay', '수납']] : [])];
  const cardH = (id, t, s) => `<div class="row between" id="${id}"><h2>${t}</h2><span class="small">${s}</span></div>`;
  return head('대시보드', `${ymLabel(cur)} ${+today().slice(8)}일 기준 · 학생 · 출결 · 수업일지 · TEST · 상담 · 수강료 기록에서 자동 계산`) + `
  <nav class="dnav">${nav.map(([id, t]) => `<button class="chip" data-act="dGo" data-v="${id}">${t}</button>`).join('')}</nav>
  <section class="card col">${cardH('dsum', '한눈에', `${ymLabel(cur)} · 퇴원율은 ${+cur.slice(5)}월 2일 재원 ${T.base}명 기준 · 수업 관리는 최근 30일`)}
  <div class="kpis k8">
    ${k('재원', `<span class="hl">${T.now}</span><small>명</small> ${dlt(T.now, Tp)}`, `지난달 말 ${Tp}명`)}
    ${k(`${ymLabel(cur)} 신규`, `${T.join}<small>명</small>`, `순증 ${T.join - T.out >= 0 ? '+' : ''}${T.join - T.out}`)}
    ${k(`${ymLabel(cur)} 퇴원`, `${T.out}<small>명</small>`, `퇴원율 ${T.rate.toFixed(1)}%`, T.rate >= 5)}
    ${k('출석률', pctT(care.att), '최근 30일 · 결석 아닌 비율')}
    ${k('숙제 완료', pctT(care.hw), '최근 30일 · 체크한 것 중')}
    ${k('정규 TEST 재시험', pctT(care.re), '최근 30일', care.re >= 30)}
    ${k('위험 신호 학생', `${sigL.length}<small>명</small>`, `결석 · 숙제 · TEST · 벌점 · 재원의 ${L.length ? Math.round(sigL.length / L.length * 100) : 0}%`, L.length && sigL.length / L.length >= 0.2)}
    ${isAdmin() ? (payPast(cur) ? k(`${ymLabel(cur)} 미납`, `${unpaid.length}<small>명</small>`, `${won(unAmt / 10000)}만원`, unpaid.length > 0) : k(`${ymLabel(cur)} 남은 수강료`, `${unpaid.length}<small>명</small>`, `${won(unAmt / 10000)}만원 · ${payDue()}일 마감`)) : k('상담 → 등록', `${inq.length ? Math.round(reg / inq.length * 100) : 0}<small>%</small>`, `문의 ${inq.length} · 등록 ${reg}`)}
  </div></section>
  ${beforeAfter(cardH)}
  ${dashboard()}
  <section class="card col">${cardH('dtrend', '달별 흐름', '재원 = 그달 말 · 퇴원율 = 그달 2일 재원 기준 · 청구 = 수강료 표')}
    <div class="grid g2"><div>${bars(cnt.map(x => ({ l: ymLabel(x.m), v: x.n, hl: peak && x.m === peak.m })), { label: '달별 재원생' })}<p class="small">달별 수강료 청구 학생 · 노랑 = 최고 ${peak ? peak.n + '명 (' + ymLabel(peak.m) + ')' : ''}</p></div>
    <div class="scroll"><table><thead><tr><th>달</th>${mset.map(m => `<th class="r">${ymLabel(m)}</th>`).join('')}</tr></thead><tbody>
    ${[['문의', m => inq.filter(q => (q.d || '').startsWith(m)).length], ['신규', m => grpStat(all, m).join], ['퇴원', m => grpStat(all, m).out, 1], ['퇴원율', m => { const g = grpStat(all, m); return g.base ? g.rate.toFixed(1) + '%' : '-'; }], ['순증', m => { const g = grpStat(all, m); const d = g.join - g.out; return d > 0 ? '+' + d : d; }], ['재원 (그달 말)', m => grpStat(all, m).now], ['재원 (청구)', m => { const c = cnt.find(x => x.m === m); return c ? c.n : '-'; }]].map(([l, f, red]) => `<tr><td>${l}</td>${mset.map(m => { const v = f(m); return `<td class="r num"${red && v ? ' style="color:var(--red)"' : ''}>${v || v === 0 ? v : '-'}</td>`; }).join('')}</tr>`).join('')}
    </tbody></table></div></div></section>
  ${(() => { const A = [...Object.values(S.todos), ...Object.values(S.todosDone)].filter((x, i, Z) => x.src === '신호' && Z.findIndex(y => y.id === x.id) === i && (x.d || '') >= shift(today(), -21));
    const open = A.filter(x => !x.done), done = A.filter(x => x.done), late = open.filter(x => x.due && x.due < today()), res = {}; done.forEach(x => { res[x.res || '끝냄'] = (res[x.res || '끝냄'] || 0) + 1; });
    const days = done.filter(x => isDate(x.doneAt) && isDate(x.d)).map(x => (Date.parse(x.doneAt) - Date.parse(x.d)) / 864e5), avg = days.length ? (days.reduce((a, b) => a + b, 0) / days.length).toFixed(1) : '-';
    const red = L.filter(s => signals(s).some(x => x[1] === 'red')), noAct = red.filter(s => !signals(s).some(x => actOpen(s.id, x[0])) && !A.some(x => x.sid === s.id));
    const per = {}; A.forEach(x => { const w = x.who || '미정', o = per[w] = per[w] || { o: 0, d: 0, l: 0 }; if (x.done) o.d++; else { o.o++; if (x.due && x.due < today()) o.l++; } });
    return `<section class="card col">${cardH('dact', '신호 → 조치 → 결과', '최근 3주 · 「할 일로」를 누른 신호만 셈')}
    <div class="kpis k5">${k('만든 조치', `${A.length}<small>건</small>`, '신호에서 할 일로')}${k('끝냄', `${done.length}<small>건</small>`, `평균 ${avg}일 걸림`)}${k('진행 중', `${open.length}<small>건</small>`, `기한 지남 ${late.length}건`, late.length > 0)}${k('조치 없는 위험 학생', `${noAct.length}<small>명</small>`, `위험 신호 ${red.length}명 중`, noAct.length > 0)}${k('연락 안 됨', `${res['연락 안 됨'] || 0}<small>건</small>`, '다시 연락 필요')}</div>
    <div class="grid g2"><div class="col" style="gap:6px"><span class="label">결과</span>${done.length ? hbars(res, done.length) : '<span class="small">아직 끝낸 조치가 없어요</span>'}</div>
    <div class="col" style="gap:6px"><span class="label">담당별</span>${Object.keys(per).length ? `<div class="list">${Object.entries(per).map(([w, o]) => `<div><span><b>${esc(w)}</b></span><span class="small">진행 ${o.o} · 끝냄 ${o.d}${o.l ? ` · <b style="color:var(--red)">기한 지남 ${o.l}</b>` : ''}</span></div>`).join('')}</div>` : '<span class="small">없음</span>'}</div></div>
    ${noAct.length ? `<div class="col" style="gap:6px"><span class="label">조치 없는 위험 학생</span><div class="list">${noAct.slice(0, 8).map(s => `<div><span><b>${esc(s.name)}</b> <span class="small">${esc(sg(s))} · ${esc(s.teacher || '')}</span></span><span class="row">${pillsOf(signals(s).filter(x => x[1] === 'red').slice(0, 2))}${actBtn(s, signals(s))}</span></div>`).join('')}</div></div>` : ''}</section>`; })()}
  <section class="card col">${cardH('dtch', '선생님별', '줄을 누르면 학년 구성 · 위험 신호 학생 · 최근 퇴원')}${grpRows(tGroups, cur, m3)}<p class="note">${TIER_NOTE}</p></section>
  <section class="card col">${cardH('dgrade', '학년별', '지금 학년 기준 · 3개월 전도 지금 학년으로 셈')}${grpRows(gGroups, cur, m3)}
    <div class="card col" style="background:var(--ambbg);border-color:transparent;padding:14px 16px"><div class="row between"><b>겨울 진급 앞둔 학년 · 중3 ${watch.filter(s => gradeKey(s) === '중3').length}명 · 고2 ${watch.filter(s => gradeKey(s) === '고2').length}명</b><span class="small">진급 직전 1~2월에 그만두는 일이 가장 많은 때 · 신호 있는 학생부터 12월 안에 상담</span></div>
    ${watchSig.length ? `<div class="list">${watchSig.map(([s, r]) => `<div class="click" data-open="${s.id}"><span><b>${esc(s.name)}</b> <span class="small">${esc(sg(s))} · ${esc(s.teacher || '')}</span></span><span class="pills">${r.slice(0, 3).map(x => `<span class="pill ${x[1] === 'red' ? 'p-red' : 'p-amb'}">${esc(x[0])}</span>`).join('')}</span></div>`).join('')}</div>` : '<span class="small">지금 신호 있는 학생 없음</span>'}</div></section>
  <section class="card col">${cardH('dsch', '학교별', `재원 ${L.length}명 · ${Object.keys(schM).length}개 학교`)}<div class="scroll"><table><thead><tr><th>학교</th><th class="r">재원</th><th>학년</th><th>담당</th><th class="r">위험 신호</th></tr></thead><tbody>${Object.entries(schM).sort((a, b) => b[1].length - a[1].length).slice(0, S.dschAll ? 99 : 10).map(([n, xs]) => { const g = {}, t = {}; xs.forEach(s => { g[gradeKey(s)] = (g[gradeKey(s)] || 0) + 1; if (s.teacher) t[s.teacher] = (t[s.teacher] || 0) + 1; }); const sgn = xs.filter(s => signals(s).some(x => x[1] === 'red')).length; return `<tr><td><b>${esc(n)}</b></td><td class="r num">${xs.length}</td><td class="small">${Object.entries(g).map(([a, b]) => a + ' ' + b).join(' · ')}</td><td class="small">${Object.entries(t).map(([a, b]) => esc(a) + ' ' + b).join(' · ')}</td><td class="r num"${sgn ? ' style="color:var(--red)"' : ''}>${sgn || '-'}</td></tr>`; }).join('')}</tbody></table></div>${Object.keys(schM).length > 10 && !S.dschAll ? '<button class="btn sm ghost" data-act="dschAll">학교 전부 보기</button>' : ''}</section>
  <section class="card col">${cardH('dlen', '재원 기간', '등록일 기준 · 등록일 없는 학생은 「모름」')}<div class="grid g2"><div class="col" style="gap:6px"><span class="label">지금 재원 ${L.length}명</span>${hbars(lenNow, L.length)}</div><div class="col" style="gap:6px"><span class="label">퇴원 ${outs.length}명이 다닌 기간</span>${hbars(lenOut, outs.length)}</div></div></section>
  <section class="card col">${cardH('dinq', '상담', `문의 ${inq.length}건 전체 · % = 문의 대비 · 레벨테스트 = 결과가 적힌 문의 (12월 전 가져온 문의엔 결과 칸이 비어 있는 게 많음)`)}
    <div class="funnel">${fun.map(([l, n], i) => `<div class="fn"><span class="small">${l}</span><div class="bar"><i style="width:${fun[0][1] ? Math.round(n / fun[0][1] * 100) : 0}%"></i></div><b class="num">${n}</b><span class="small">${i && fun[0][1] ? Math.round(n / fun[0][1] * 100) + '%' : ''}</span></div>`).join('')}</div>
    <div class="scroll"><table><thead><tr><th>들어온 경로</th><th class="r">문의</th><th class="r">등록</th><th class="r">등록률</th></tr></thead><tbody>${Object.entries(src).sort((a, b) => b[1].n - a[1].n).map(([n, o]) => `<tr><td>${esc(n)}</td><td class="r num">${o.n}</td><td class="r num">${o.r || '-'}</td><td class="r num">${o.n ? Math.round(o.r / o.n * 100) + '%' : '-'}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="card col">${cardH('dexit', '퇴원', `퇴원 ${outs.length}명`)}<div class="grid g2"><div class="col" style="gap:6px"><span class="label">사유</span>${hbars(exitCat, outs.length)}</div>
    <div class="col" style="gap:6px"><span class="label">나가기 전에 떴던 신호 <span class="small">퇴원 처리 때 자동 기록 · ${withSig.length}/${outs.filter(s => s.exit.signals).length}명</span></span>${Object.keys(sigCnt).length ? hbars(sigCnt, withSig.length) : '<span class="small">기록 없음 · 이 도구로 퇴원 처리한 학생부터 쌓여요</span>'}</div></div></section>
  ${isAdmin() ? `<section class="card col">${cardH('dpay', '수납', '수강료 표 기준')}<div class="grid g2"><div>${bars(cnt.map(x => ({ l: ymLabel(x.m), v: x.amt, t: won(x.amt / 10000), hl: x.m === cur })), { label: '달별 수강료' })}<p class="small">달별 청구 합계 · 만원</p></div>
    <div class="col" style="gap:6px"><span class="label">지금 재원 요금 구분</span>${hbars(L.reduce((o, s) => (o[s.gcode || '미정'] = (o[s.gcode || '미정'] || 0) + 1, o), {}), L.length)}</div></div>
    <p class="note">6 ~ 11월은 시트의 달별 수강료 탭을 그대로 가져온 것이라 납부 여부는 「납부」로 들어가 있어요 · 12월부터는 이 도구에서 납부 표시한 대로</p></section>` : ''}`;
};

// 처음 설정 — 빠지면 화면 곳곳이 비는 것 다섯 가지 · 다 하면 사라짐 (운영진만 · 12-05)
function setupCard() {
  if (!isAdmin() || !S.meta) return '';
  const L = live(), noDay = L.filter(s => !(s.days || []).length).length, link = L.filter(s => s.shareTok).length, bk = bkAge();
  const T = [
    [classes().length > 0, '반 시간표 만들기', '오늘 화면에 반 · 출결 수 · 출근이 떠요', 'tt', '시간표로'],
    [!noDay, noDay ? `수업 요일 없는 학생 ${noDay}명` : '학생 수업 요일', '수업 한 화면 · 수강료 횟수가 요일로 계산돼요', 'check', '자료 점검으로'],
    [!!S.meta.ltTel, '학원 전화 번호', '레벨테스트 결과표 · 문자 끝에 들어가요', 'settings', '설정으로'],
    [L.length > 0 && link >= L.length * 0.8, `학부모 링크 ${link}/${L.length}명`, '학부모가 숙제 · 출결 · 리포트를 봐요 · 학생 카드 「링크 만들기」', 'students', '학생으로'],
    [bk !== null && bk <= 7, bk === null ? '백업 한 번 받기' : `백업 ${bk}일 전`, '설정 › 백업 · 일주일마다', 'settings', '설정으로']
  ], left = T.filter(t => !t[0]);
  if (!left.length) return '';
  return `<section class="card col setup"><div class="row between"><h2>처음 설정 <span class="small">${T.length - left.length}/${T.length} 끝 · 다 하면 이 칸은 사라져요</span></h2></div>
    <div class="list">${T.map(([ok, t, why, h, b]) => `<div class="${ok ? 'done' : ''}"><span><b>${ok ? '✓ ' : ''}${esc(t)}</b> <span class="small">${esc(why)}</span></span>${ok ? '' : `<a class="btn sm" href="#${h}">${b}</a>`}</div>`).join('')}</div></section>`;
}
// 하루 순서 — 역할마다 하루에 쓰는 것 다섯 가지만 · 누르면 그 화면 · 접어 두면 이 기기에서 기억 (12-06 · 「기능은 많은데 뭘 눌러야 할지」)
const ROUTINE_KEY = 'crm_routine_off';
const routineOff = () => { try { return localStorage.getItem(ROUTINE_KEY) === '1'; } catch (e) { return false; } };
function routineCard(todays, flagged, inqOpen, unpaid) {
  const me = myNames(), myTodo = Object.values(S.todos).filter(x => !x.done && x.who && me.has(x.who)).length, mine = byTeacher(todays), mk = (S.att[today()] || {}).marks || {};
  const R = isAdmin() ? [
    ['today', '먼저 볼 학생', `${flagged.length}명 · 「할 일로」 누르면 담당 선생님께`, 'fs'],
    ['inq', '문의 · 상담', `진행 중 ${inqOpen.length}건`],
    ['cls', '수업 확인', `오늘 ${todays.length}명 · 출결 ${todays.filter(s => mk[s.id]).length}`],
    ['dash', '대시보드', '주 1회 · 도입 전후 · 선생님별'],
    ['pay', '수강료', payPast() ? `미납 ${unpaid.length}명` : `${payDue()}일 마감 · 남은 ${unpaid.length}명`]
  ] : role() === 'assistant' ? [
    ['kiosk', '출결 태블릿', '등원 · 하원 번호'],
    ['cls', '수업 한 화면', `오늘 ${mine.length}명 · 출결 ${mine.filter(s => mk[s.id]).length}`],
    ['lms', '단어 · TEST 점수', '점수 넣기'],
    ['work', '업무', `나에게 온 일 ${myTodo}개`]
  ] : [
    ['cls', '수업 한 화면', `오늘 ${mine.length}명 · 출결 ${mine.filter(s => mk[s.id]).length}`],
    ['cls', '학부모 문구', '수업 표 아래 · 복사 → 카톡', 'dm'],
    ['today', '나에게 온 할 일', `${myTodo}개`, 'mine'],
    ['lms', '정규 TEST', '영역 A · B · C · 한마디'],
    ['students', '학생 카드', '이름 찾기 「/」']
  ];
  if (routineOff()) return `<div class="row" style="justify-content:flex-end;margin-top:-6px"><button class="btn sm ghost" data-act="routine" data-v="on">하루 순서 보기</button></div>`;
  return `<section class="card routine"><div class="row between"><h2>하루 순서 <span class="small">${isAdmin() ? '원장' : role() === 'assistant' ? '조교' : '선생님'} · 이것만 하면 돼요</span></h2><button class="btn sm ghost" data-act="routine" data-v="off">접기</button></div>
    <ol>${R.map(([v, t, d, a]) => `<li><a href="#${v}"${a ? ` data-rt="${a}"` : ''}><b>${t}</b><span class="small">${esc(d)}</span></a></li>`).join('')}</ol></section>`;
}
VIEWS.today = () => {
  const L = live(), dayName = wd(today()), todays = L.filter(s => (s.days || []).includes(dayName));
  const att = S.att[today()] || {}, checked = todays.filter(s => att.marks && att.marks[s.id]).length;
  const flagged = L.map(s => [s, signals(s)]).filter(x => x[1].filter(y => !/^미납/.test(y[0])).length >= 2).sort((a, b) => b[1].length - a[1].length); // 미납은 수강료 칸에서 따로 · 마감 지나면 거의 전원이 걸려 목록이 무의미해지던 것 (12-06)
  const unpaid = unpaidRows(), ex = examDays().filter(e => e.dd !== null && e.dd >= 0 && e.dd <= 21);
  const inqOpen = Object.values(S.inq).filter(q => INQ_COLS.includes(q.st)).sort(inqSort);
  const due = Object.values(S.students).filter(s => s.status === '재원' && s.nextCall && s.nextCall <= today());
  return head(`${+today().slice(5, 7)}월 ${+today().slice(8)}일 ${dayName}요일`, `오늘 수업 ${todays.length}명 · 먼저 볼 학생 ${flagged.length}명`, `<a class="btn" href="#att">출결 체크</a>${can('inq') ? '<button class="btn dark" data-act="newInq">새 문의</button>' : ''}`) + `
  ${routineCard(todays, flagged, inqOpen, unpaid)}
  ${todayStrip(todays, flagged, inqOpen, unpaid)}
  ${setupCard()}
  <div class="split">
    <div class="col">
      ${(() => { const me = myNames(), L2 = Object.values(S.todos).filter(x => !x.done && x.who && me.has(x.who)).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')); return L2.length ? `<section class="card col"><h2>나에게 온 할 일 <span class="small">${L2.length}</span></h2><div class="list">${L2.map(x => `<div><span><b>${esc(x.text)}</b> <span class="small">${x.due ? md(x.due) + (x.due < today() ? ' · 지남' : '') : ''}${x.by ? ' · ' + esc(x.by) : ''}</span></span>${actDone(x) || `<button class="btn sm" data-todo="${x.id}">끝냄</button>`}</div>`).join('')}</div></section>` : ''; })()}
      ${unfilledCard()}
      ${due.length ? `<section class="card col"><h2>오늘 연락할 학부모</h2><div class="list">${due.map(s => `<div><span>${who(s)}</span><button class="btn sm" data-open="${s.id}">카드 열기</button></div>`).join('')}</div></section>` : ''}
      <section class="card col"><div class="row between"><h2>먼저 볼 학생</h2><span class="row"><span class="small">신호마다 담당 · 기한 · 할 일이 정해져 있어요</span>${flagged.some(([s, r]) => r.some(x => !actOpen(s.id, x[0]))) ? '<button class="btn sm dark" data-act="actAll">전부 할 일로</button>' : ''}</span></div>
      ${flagged.length ? `<div class="scroll"><table class="stack fs"><thead><tr><th>학생</th><th>담당</th><th>걸린 신호</th><th>조치</th></tr></thead><tbody>${flagged.slice(0, 15).map(([s, r]) => `<tr class="click" data-open="${s.id}"><td data-l="학생">${who(s)}</td><td data-l="담당">${esc(s.teacher)}</td><td data-l="신호">${pillsOf(r)}</td><td data-l="조치">${actBtn(s, r)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">신호 두 개 이상 걸린 학생이 없어요</p>'}
    </section>
      ${noteBoard()}
      ${weekWork()}
    </div>
    <div class="col">
      ${myTodayCard()}
      ${todayBoard()}
      <section class="card col"><h2>다가오는 시험</h2>${ex.length ? `<div class="list">${ex.map(e => `<div><span>${esc(e.school)} · ${esc(e.label)}</span><b style="color:${e.dd <= 7 ? 'var(--red)' : 'inherit'}">D-${e.dd}</b></div>`).join('')}</div>` : '<p class="empty">3주 안에 시험이 없어요</p>'}${can('exams') ? '<a class="btn sm" href="#exams" style="align-self:flex-start">학교별 범위 보기</a>' : ''}</section>
      ${!can('inq') ? '' : `<section class="card col"><h2>진행 중 문의</h2>${inqOpen.length ? `<div class="list">${inqOpen.slice(0, 6).map(q => `<div><span><b>${esc(q.name || q.who)}</b> <span class="small">${esc(q.school || '')} · ${esc(q.src || '')}</span></span><span class="pills">${inqNextPill(q)}<span class="pill">${esc(q.st)}</span></span></div>`).join('')}</div>` : '<p class="empty">진행 중인 문의가 없어요</p>'}</section>`}
    </div>
  </div>
  ${isAdmin() ? '' : dashboard()}`;
};

VIEWS.students = () => {
  const all = Object.values(S.students), q = S.q.trim();
  let L = all.filter(s => S.stuTab === '전체' || s.status === S.stuTab);
  L = byTeacher(L).filter(s => !q || (s.name + s.school + s.grade + (s.parentPhone || '')).includes(q)).sort(sortName);
  const bm = billRows(S.month);
  return head('학생', `재원 ${live().length}명 · 퇴원 ${all.length - live().length}명 · 줄을 누르면 학생 카드`, `<button class="btn dark" data-act="newStu">새 학생</button>`) + `
  <div class="row between"><div class="row">${teacherSeg()}<div class="seg">${['재원', '퇴원', '전체'].map(t => `<button data-act="stuTab" data-v="${t}" class="${S.stuTab === t ? 'on' : ''}">${t}</button>`).join('')}</div></div>
  <input type="search" id="q" placeholder="이름 · 학교 · 번호" value="${esc(S.q)}" style="min-width:220px"></div>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>담당 · 요일</th><th>요금</th><th>신택스 · 단어</th>${isAdmin() ? `<th class="r">${ymLabel(S.month)} 수강료</th>` : ''}<th>윈터</th></tr></thead><tbody>
  ${L.map(s => { const b = bm[s.id]; return `<tr class="click" data-open="${s.id}"><td data-l="학생">${who(s)}${s.status !== '재원' ? ' <span class="pill p-red">퇴원</span>' : ''}</td><td data-l="담당">${esc(s.teacher || '-')} · ${dayStr(s) || '요일 미정'}</td><td data-l="요금">${esc(s.gcode || '-')}${s.famDisc ? ' <span class="pill p-info">가족</span>' : ''}</td><td data-l="신택스">${[s.syntax, s.vocab].filter(Boolean).map(esc).join(' · ') || '<span class="small">-</span>'}</td>${isAdmin() ? '' : '<!--'}<td data-l="수강료" class="r num">${isAdmin() && b ? won(b.total) + (b.paid ? ' <span class="pill p-grn">납부</span>' : '') : '-'}</td>${isAdmin() ? '' : '-->'}<td data-l="윈터">${s.winter && s.winter.type ? `<span class="pill ${/하프|풀/.test(s.winter.type) ? 'p-grn' : s.winter.type === '결제대기' ? 'p-amb' : ''}">${esc(s.winter.type)}</span>` : '-'}</td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">맞는 학생이 없어요</td></tr>'}
  </tbody></table></div></section>`;
};

VIEWS.student = () => {
  const s = S.students[S.sel]; if (!s) return VIEWS.students();
  const b = billRows(S.month)[s.id], sig = s.status === '재원' ? signals(s) : [];
  const att = recentAtt(s.id), preA = preAbs(s.id), inq = s.inq && S.inq[s.inq], prof = s.profile || {};
  const clsHw = (d, j) => j.hw && j.hw[s.teacher] && (s.days || []).includes(wd(d)) ? j.hw[s.teacher] : '';
  const jr = Object.entries(S.journal).filter(([d, j]) => { const x = (j.rows || {})[s.id]; return (x && (x.hw || x.prog || x.memo)) || clsHw(d, j); }).sort((a, b2) => b2[0].localeCompare(a[0])).slice(0, 8);
  const lastEdit = s._at ? `마지막 수정 ${esc(s._by || '')} · ${new Date(s._at + 9 * 3600e3).toISOString().slice(5, 16).replace('T', ' ')}` : '';
  const ev = [...S.stuEv].sort((a, b2) => (b2.d || '').localeCompare(a.d || '') || (b2.at || 0) - (a.at || 0));
  return `<a class="btn sm ghost" href="#students" style="margin-bottom:6px;align-self:flex-start">← 학생 목록</a>` + head(`${esc(s.name)} <span style="font-size:15px;font-weight:600;color:var(--sub)">${esc(sg(s))}</span>`,
    `${esc(s.teacher || '담당 없음')} · ${dayStr(s, '·') || '요일 없음'} · ${esc(s.gcode || '')} ${s.famDisc ? '· 가족 할인' : ''} · 출결번호 ${esc(s.no || '-')}${lastEdit ? ' · ' + lastEdit : ''}`,
    `${s.plantId ? `<a class="btn" href="${esc(plantLink(s))}" target="_blank" rel="noopener">PLAN·T에서 보기</a>` : ''}<button class="btn" data-act="editStu" data-v="${s.id}">정보 고치기</button>${s.status === '재원' ? `<button class="btn danger" data-act="exitStu" data-v="${s.id}">퇴원 처리</button>` : `<button class="btn" data-act="reStu" data-v="${s.id}">재등록</button>`}`) + `
  ${sig.length || Object.values(S.todos).some(x => !x.done && x.sid === s.id && x.sig) ? `<div class="card col" style="padding:12px 16px;gap:8px"><div class="row between">${pillsOf(sig)}${actBtn(s, sig)}</div>${Object.values(S.todos).filter(x => !x.done && x.sid === s.id && x.sig).map(x => `<div class="row between"><span class="small"><b>${esc(x.sig)}</b> → ${esc(x.text.replace(s.name + ' · ', ''))} · ${esc(x.who || '담당 미정')} · ${md(x.due)}까지</span>${actDone(x)}</div>`).join('')}</div>` : ''}
  ${s.status === '퇴원' && s.exit ? `<div class="card col" style="background:var(--redbg);border-color:transparent"><b>퇴원 ${esc(s.exit.d || s.exit.month || '')} · ${esc(s.exit.category || '')}</b><p class="x" style="white-space:pre-wrap">${esc(s.exit.reason || '')}</p>${s.exit.fix ? `<p class="small">개선할 점 · ${esc(s.exit.fix)}</p>` : ''}</div>` : ''}
      ${s.status === '재원' ? goalCard(s) : ''}
      ${(() => { const off = S.planOff || 0, mon = shift(monOf(today()), -7 * off), W = weekSum(s, mon); return `<section class="card col"><div class="row between"><h2>주간 학습 플래너 <span class="small">${md(W.mon)} ~ ${md(W.sun)} · 계획(반 숙제) 대 실제</span></h2><span class="row" style="gap:4px"><button class="btn sm ghost" data-act="planOff" data-v="1">‹ 지난주</button>${off ? '<button class="btn sm ghost" data-act="planOff" data-v="0">이번 주</button>' : ''}</span></div>${weekGrid(W.grid, esc, today())}<p class="small">회색 칸 = 그날 반 숙제 · 초록 완료 · 노랑 부분 · 지각 · 빨강 미완 · 결석 · 재시험</p><div class="weekone"><div class="row between"><h2>이번 주 한 장 <span class="small">기록에서 저절로 · 학부모 링크 리포트에도 같은 내용</span></h2><button class="btn sm" data-copy="${esc(briefMsg(s, W))}">카톡 문구 복사</button></div>${briefHtml(W.brief)}</div></section>`; })()}
      ${rptCard(s)}
  <div class="split">
    <div class="col">
    <section class="card col"><div class="row between"><h2>기록 한 줄</h2><span class="small">문의 · 등록 · 상담 · 결석 · 결제 · 퇴원</span></div>
      <form id="evForm" class="col" style="gap:8px"><div class="row"><select id="evT"><option>상담</option><option>학부모 연락</option><option>메모</option></select><input type="date" id="evD" value="${today()}"><label class="ck"><span class="small">다음 연락</span><input type="date" id="evNext" value="${s.nextCall || ''}"></label></div>
      <textarea id="evX" placeholder="이야기한 것 · 학부모님이 알려 주신 것" required></textarea><button class="btn dark" style="align-self:flex-end">남기기</button></form>
      ${ev.length ? `<ul class="tl">${(S.evAll === s.id ? ev : ev.slice(0, 12)).map(e => `<li><span class="d">${esc(dshort(e.d))}</span><span class="x"><span class="pill ${{ 퇴원: 'p-red', 결석: 'p-red', 등록: 'p-grn', 결제: 'p-grn', 상담: 'p-info', '학부모 연락': 'p-info' }[e.t] || ''}">${esc(e.t)}</span> ${esc(e.x)}${e.by ? ` <span class="small">· ${esc(e.by)}</span>` : ''}</span></li>`).join('')}</ul>${ev.length > 12 && S.evAll !== s.id ? `<button class="btn sm ghost" data-act="evAll" data-v="${s.id}">기록 ${ev.length - 12}개 더 보기</button>` : ''}` : '<p class="empty">기록이 없어요</p>'}
      ${!att.length && !jr.length ? '<p class="small" style="margin-top:4px">최근 30일 출결 · 2주 수업일지 기록은 아직 없어요</p>' : ''}
    </section>
      ${att.length || preA.length ? `<section class="card col"><h2>최근 출결 · 30일</h2><div class="pills">${att.map(([d, v]) => `<span class="pill ${v === '결석' ? 'p-red' : v === '지각' ? 'p-amb' : v === '보충' ? 'p-info' : ''}">${md(d)} ${esc(v)}</span>`).join('')}</div>${preA.length ? `<div class="pills" id="preAbs"><span class="small">미리 알린 결석</span>${preA.map(([d, w]) => `<span class="pill">${md(d)} (${wd(d)})${w ? ' ' + esc(w) : ''}</span>`).join('')}</div>` : ''}</section>` : ''}
      ${jr.length ? `<section class="card col"><h2>최근 수업일지</h2><div class="list">${jr.map(([d, j]) => { const x = (j.rows || {})[s.id] || {}, ch = clsHw(d, j); return `<div style="display:block"><div class="row between"><b>${md(d)} (${wd(d)})</b>${x.hw ? `<span class="pill ${hwCls(x.hw)}">${esc(x.hw)}</span>` : ''}</div>${ch ? `<p class="small" style="white-space:pre-wrap">숙제 · ${esc(ch)}</p>` : ''}${x.prog ? `<p class="small">진도 · ${esc(x.prog)}</p>` : ''}${x.memo ? `<p class="small">${esc(x.memo)}</p>` : ''}</div>`; }).join('')}</div></section>` : ''}
      <section class="card col"><h2>학생 정보</h2><div class="list">
        <div><span>신택스</span><b>${esc(s.syntax || '-')}${s.progress ? ' · ' + esc(s.progress) : ''}</b></div><div><span>단어</span><b>${esc(s.vocab || '-')}</b></div>
        <div><span>단어 시험</span><b>${testsOf(s.id).slice(0, 4).map(t => `<span style="color:${t.pct < 60 ? 'var(--red)' : 'inherit'}">${md(t.d)} ${t.score}/${t.total}</span>`).join(' · ') || '-'}</b></div>
        <div><span>단어 앱 코드</span><b>${esc(s.ecode || '-')}${s.ephone ? ' <span class="small">' + esc(s.ephone) + '</span>' : ''}</b></div>
        <div><span>윈터스쿨</span><b>${esc((s.winter && s.winter.type) || '-')}${s.winter && s.winter.reason ? ' · ' + esc(s.winter.reason) : ''}</b></div>
        <div><span>네이버 후기</span><b>${s.review ? '작성함' : '아직'}</b></div>
        ${Object.entries(prof).map(([k, v]) => `<div style="display:block"><span class="small">${esc(k)}</span><p style="white-space:pre-wrap">${esc(v)}</p></div>`).join('')}
      </div></section>
      ${inq ? `<section class="card col"><h2>처음 상담 (${esc(inq.d || '')})</h2><div class="list">${[['구분', inq.who], ['상담', inq.by], ['레벨테스트', inq.test], ['이전 학원', inq.prevAcademy], ['목표', inq.goal]].filter(x => x[1]).map(([k, v]) => `<div><span>${k}</span><b style="text-align:right;white-space:pre-wrap">${esc(v)}</b></div>`).join('')}</div>${inq.call ? `<p class="small" style="white-space:pre-wrap">${esc(inq.call)}</p>` : ''}${inq.face ? `<p class="small" style="white-space:pre-wrap">${esc(inq.face)}</p>` : ''}</section>` : ''}
    </div>
    <div class="col">
      ${(() => { const L = ltOf(s.id); if (!L.length && !can('lt')) return ''; const cfg = ltCfg(); return `<section class="card col"><div class="row between"><h2>레벨테스트 <span class="small">${L.length}번</span></h2>${can('lt') ? `<button class="btn sm" data-act="ltStu" data-v="${s.id}">${L.length ? '재시험 입력' : '입력'}</button>` : ''}</div>${L.length ? `<div class="list">${L.slice(0, 4).map((x, i) => { const c = ltCalc(x, cfg), nx = L[i + 1], pc = nx && nx.lv === x.lv ? ltCalc(nx, cfg) : null; return `<div class="click" data-act="${can('lt') ? 'ltOpen' : ''}" data-v="${esc(x.id)}"><span><b>${md(x.d)}</b> <span class="small">${LT_LV[x.lv] ? LT_LV[x.lv].t : ''} · 강점 ${c.strong.map(y => y.n).join(',') || '-'} · 보완 ${c.weak.map(y => y.n).join(',') || '-'}</span></span><span class="row"><b>${c.pct == null ? '-' : Math.round(c.pct) + '%'}</b>${pc && pc.pct != null && c.pct != null ? `<span class="small" style="color:${c.pct >= pc.pct ? 'var(--grn)' : 'var(--red)'}">${c.pct >= pc.pct ? '▲' : '▼'}${Math.abs(Math.round(c.pct - pc.pct))}</span>` : ''}</span></div>`; }).join('')}</div>` : '<p class="small">아직 기록이 없어요</p>'}</section>`; })()}
      <section class="card col"><h2>연락</h2><div class="list"><div><span>보호자</span><span class="row"><b>${esc(s.parentPhone || '-')}</b>${s.parentPhone ? `<button class="btn sm" data-copy="${esc(s.parentPhone)}">복사</button>` : ''}</span></div><div><span>학부모 알림톡</span><label class="row" style="gap:6px"><input type="checkbox" data-ntfs="${esc(s.id)}" ${s.notify ? 'checked' : ''} ${isAdmin() ? '' : 'disabled'}><b>${s.notify ? '받음' : '안 받음'}</b><span class="small">보호자 동의를 받은 뒤 켜요</span></label></div>${s.src ? `<div><span>들어온 경로</span><b>${esc(s.src)}</b></div>` : ''}${s.joined ? `<div><span>등록일</span><b>${esc(s.joined)}</b></div>` : ''}</div></section>
      ${isAdmin() ? '' : '<!--'}<section class="card col"><h2>${ymLabel(S.month)} 수강료</h2>${b ? `<div class="list"><div><span>${esc(b.sessions)}회 × ${won(b.base / 8)}${b.disc ? ' − ' + won(b.disc) : ''}${bookSum(b.books) ? ' + 교재비 ' + won(bookSum(b.books)) : ''}</span><b>${won(b.total)}원</b></div><div><span>상태</span>${payPill(b)}</div>${b.note ? `<div><span class="small">${esc(b.note)}</span></div>` : ''}</div><button class="btn sm" data-copy-bill="${s.id}" style="align-self:flex-start">수강료 안내 문구 복사</button>` : '<p class="empty">이번 달 청구가 없어요</p>'}</section>${isAdmin() ? '' : '-->'}
      ${(() => {
        const R = rtOf(s.id).slice(0, 4), rep = rtRepeat(s.id); if (!R.length) return '';
        const L0 = R[0], tips = rtTips(L0.g);
        return `<section class="card col"><div class="row between"><h2>정규 TEST 피드백</h2><button class="btn sm" data-copy="${esc(rtMsg(s, L0))}">학부모 문구 복사</button></div>
        <div class="list">${R.map(x => `<div><span><b>${md(x.d)}</b> <span class="small">${esc(x.range)}</span></span><span class="pill ${x.total === 'C' ? 'p-red' : x.total === 'A' ? 'p-grn' : 'p-amb'}">${x.total} · ${x.result}</span></div>`).join('')}</div>
        <div class="col" style="gap:6px"><span class="label">${md(L0.d)} 영역별 피드백 · ${esc(L0.range || '')}</span><div class="rtl">${Object.entries(L0.g).map(([k, v]) => { const t = v === 'A' ? (RT_GOOD[k] || '잘하고 있어요') : (tips.find(y => y.k === k) || {}).tip; return `<div><b class="gr g-${esc(v)}">${esc(v)}</b><span><b>${esc(k)}</b>${t ? ' — ' + esc(t) : ''}</span></div>`; }).join('')}</div></div>
        ${L0.memo ? `<div class="memo"><b>선생님 한마디</b> ${esc(L0.memo)}</div>` : ''}
        ${tips.length ? `<div class="fix"><p><b>틀린 문제 보는 법</b> ${esc(rtFix().wrong)}</p><p><b>숙제 루틴</b> ${esc(rtFix().routine)}</p></div>` : ''}
        ${rep.length ? `<div class="card" style="background:var(--redbg);border-color:transparent;padding:10px 12px"><b>구두 TEST로 다시 확인</b><p class="small">최근 3번 중 2번 이상 C · ${rep.map(x => `${esc(x.k)} (${x.c}번)`).join(' · ')}</p></div>` : ''}
        <div class="col" style="gap:2px"><span class="label">다음 TEST 통과 기준</span>${rtPass().map(p => `<p class="small">· ${esc(p)}</p>`).join('')}</div></section>`;
      })()}
      ${(() => { const C = courseOf(s); return C.length ? `<section class="card col"><h2>강좌 진도 <span class="small">영상 끝까지(90%) 본 강 · 확인 문제 점수</span></h2>${C.map(x => `<div class="col" style="gap:6px"><div class="row between"><b>${esc(x.k)}</b><span class="small">${x.done}/${x.L.length}강${x.q !== null ? ` · 확인 문제 평균 ${x.q}%` : ''}</span></div><div class="bar" style="height:8px"><i style="width:${Math.round(x.done / x.L.length * 100)}%"></i></div><div class="pills">${x.L.map(y => `<span class="pill ${y.done ? 'p-grn' : y.pct ? 'p-amb' : ''}" title="${esc(y.c.title)}">${y.c.no || '-'}강 ${y.done ? '봄' : y.pct ? y.pct + '%' : '안 봄'}${y.hasQ ? ` · ${y.q === null ? '문제 전' : y.q + '점'}` : ''}</span>`).join('')}</div></div>`).join('')}</section>` : ''; })()}
      ${(() => {
        const ins = S.stuIn, prof = ins.filter(x => x.type === 'profile').sort((a, b) => b.at - a.at)[0], ph = ins.map((x, i) => [x, i]).filter(([x]) => x.type === 'photo').sort((a, b) => b[0].at - a[0].at), wt = ins.filter(x => x.type === 'watch').sort((a, b) => b.at - a.at);
        const gm = GTYPES(), weak = String(s.weak || '').split(/[,·\s]+/).filter(Boolean), rec = weak.map(w => (gm.find(([k]) => k === w) || [])[1]).filter(Boolean);
        return `<section class="card col"><div class="row between"><h2>학생 · 학부모 링크</h2>${s.shareTok ? `<span class="row"><button class="btn sm" data-copy="${esc(shareUrl(s.shareTok))}">링크 복사</button><a class="btn sm" href="${esc(shareUrl(s.shareTok))}" target="_blank" rel="noopener">학부모 화면 보기</a><button class="btn sm ghost" data-act="shareSync" data-v="${s.id}">새로 고침</button><button class="btn sm ghost" data-act="shareCut" data-v="${s.id}">링크 끊기</button><a class="btn sm" href="#talk" data-act="talkSel" data-v="s:${s.id}">톡${talkUnread(s.shareTok) ? ' ' + talkUnread(s.shareTok) : ''}</a></span>` : `<button class="btn sm dark" data-act="shareMake" data-v="${s.id}">링크 만들기</button>`}</div>
          <p class="small">숙제 · 출결 · 점수 · 시험 범위 · 영상을 보고, 학생 정보 · 사진을 보내는 화면 · 로그인 없음</p>
          ${prof ? `<div class="list"><div style="display:block"><div class="row between"><b>학생이 보낸 정보 <span class="small">${md(new Date(prof.at + 9 * 3600e3).toISOString())} · ${esc(prof.who || '')}</span></b><button class="btn sm" data-act="profApply" data-v="${s.id}">학생 정보에 넣기</button></div><p class="small">${[['전 학원', prof.prev], ['기간', prof.prevLen], ['영어', prof.eng], ['다른 과목', prof.other], ['교재', prof.books], ['목표', prof.goal], ['MBTI', prof.mbti], ['하고 싶은 말', prof.note]].filter(x => x[1]).map(([k, v]) => `${k} ${esc(v)}`).join(' · ')}</p></div></div>` : ''}
          ${ph.length ? `<div class="thumbs" style="display:flex;gap:8px;flex-wrap:wrap">${ph.slice(0, 12).map(([x, i]) => /^data:image\/jpeg;base64,/.test(x.img || '') ? `<button class="btn ghost" style="padding:0;border:0" data-act="photo" data-v="${i}" title="${esc(x.kind)} ${md(x.d)}"><img src="${x.img}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--line)"></button>` : '').join('')}</div>` : ''}
          ${wt.length ? `<div class="list">${wt.slice(0, 5).map(w => `<div><span>${esc(w.title)} <span class="small">${md(new Date(w.at + 9 * 3600e3).toISOString())}${w.skips ? ' · 건너뜀 ' + w.skips + '번' : ''}${w.maxRate > 1 ? ' · 최고 ' + w.maxRate + '배속' : ''}</span></span><b>${Math.round(w.sec / 60)}분${w.dur ? ' / ' + Math.round(w.dur / 60) + '분' : ''}</b></div>`).join('')}</div>` : ''}
          <label class="f">기출GO 약한 유형 <span class="small">쉼표로 · 설정의 연결표로 신택스 강 추천</span><input type="text" data-stu="${s.id}|weak" value="${esc(s.weak || '')}" placeholder="예: 5형식, 관계사"></label>
          ${rec.length ? `<p><b>추천</b> ${rec.map(esc).join(' · ')}</p>` : weak.length && !gm.length ? '<p class="small">설정 → 기출GO 연결표를 채우면 추천이 떠요</p>' : ''}</section>`;
      })()}
      ${hwCard(s)}
      ${wpCard(s)}
      ${(() => {
        const L = nxSubs(s); if (!L.length) return '';
        const x = L[0], e = S.nexam[x.eid];
        return `<section class="card col"><div class="row between"><h2>${nxAcad(e) ? 'TEST 분석' : '내신 분석'} · ${esc(e.title)}${x.teacher ? ' <span class="small">선생님 입력</span>' : ''}</h2><button class="btn sm" data-copy="${esc(nxMsg(s, e, x))}">학부모 문구 복사</button></div>
        ${analysisHtml(e, x, s.name, (S.meta && S.meta.winterPlan) || '', esc)}
        ${s.wplan ? `<div class="card" style="padding:12px">${wpHtml(s.wplan, WPB(), esc, wpOpt(s, s.wplan))}</div>` : ''}
        ${L.length > 1 ? `<div class="list">${L.slice(1, 4).map(y => { const a = analyze(S.nexam[y.eid], y); return `<div><span>${esc(S.nexam[y.eid].title)} <span class="small">${md(S.nexam[y.eid].d)}</span></span><b>${a.got} / ${a.max}</b></div>`; }).join('')}</div>` : ''}
        ${(() => { const R = nxRx(s); return `<div class="weekone"><div class="row between"><h2>유형 누적 · 처방 <span class="small">시험 ${L.length}번 · 정답률 낮은 유형부터</span></h2>${R.weak.length ? (R.weak.every(t => rxOpen(s.id, t.k)) ? '<span class="small">처방 진행 중</span>' : `<button class="btn sm dark" data-act="nxRx" data-v="${s.id}">처방 할 일로 ${R.weak.filter(t => !rxOpen(s.id, t.k)).length}</button>`) : ''}</div>
          <div class="list">${R.types.slice(0, 6).map(t => `<div><span><b>${esc(t.k)}</b> <span class="small">${t.n}번 시험 · 누적 ${t.got}/${t.max}점</span></span><span class="row"><b style="color:${t.rate < 70 ? 'var(--red)' : 'inherit'}">${t.rate}%</b>${t.first !== null && t.n > 1 ? `<span class="small" style="color:${t.last >= t.first ? 'var(--grn)' : 'var(--red)'}">${t.last >= t.first ? '▲' : '▼'}${Math.abs(t.last - t.first)} 첫 시험 대비</span>` : ''}</span></div>`).join('')}</div></div>`; })()}</section>`;
      })()}
      ${(() => {
        const L = nxSubs(s); if (!L.length) return '';
        const o = nxRvSt(s), all = nxReview(s, null, o.days, []), rv = nxReview(s, null, o.days, o.off);
        return `<section class="card col" id="nxrv"><div class="row between"><h2>시험 전 다시 볼 문항 <span class="small">내신 · 학원 TEST 틀린 문항 모음</span></h2><span class="row noprint"><button class="btn sm" data-act="nxRvPrint"${rv.n ? '' : ' disabled'}>인쇄</button><button class="btn sm" data-copy="${esc(nxRvMsg(s, rv))}"${rv.n ? '' : ' disabled'}>학부모 문구 복사</button></span></div>
        <div class="print-only"><b>${esc(s.name)} · ${esc(sg(s))}</b> <span class="small">${esc(ORG())} · ${md(today())} 뽑음</span></div>
        <div class="row noprint" style="gap:8px;flex-wrap:wrap"><div class="seg" role="group" aria-label="기간">${[[30, '30일'], [90, '90일'], [180, '180일'], [0, '전체']].map(([v, t]) => `<button type="button" data-act="nxRvDays" data-v="${v}" class="${o.days === v ? 'on' : ''}">${t}</button>`).join('')}</div><div class="seg" role="group" aria-label="보기">${['유형', '시험'].map(v => `<button type="button" data-act="nxRvBy" data-v="${v}" class="${o.by === v ? 'on' : ''}">${v}별</button>`).join('')}</div></div>
        ${all.exams.length > 1 ? `<div class="pills noprint">${all.exams.map(x => { const on = !o.off.includes(x.eid); return `<button type="button" class="pill ${on ? 'p-info' : ''}" data-act="nxRvEx" data-v="${esc(x.eid)}" aria-pressed="${on}">${on ? '✓ ' : ''}${esc(x.t)} ${md(x.d)} · ${x.n}</button>`; }).join('')}</div>` : ''}
        ${reviewHtml(rv, esc, o.by)}
        <p class="small noprint">같은 시험은 학생이 낸 답이 먼저 · 없으면 선생님이 찍은 틀린 번호 · 학부모 링크 「내신」에는 최근 90일 전체가 나가요</p></section>`;
      })()}
      ${(() => { const pm = penMonth(s.id), pc = penCard(pm.sum); return pm.it.length ? `<section class="card col"><div class="row between"><h2>벌점 · ${ymLabel(ym(today()))}</h2><span class="row">${pc ? `<span class="pill p-${pc[1]}">${pc[0]}</span>` : ''}<b>${pm.sum}점</b></span></div><div class="pills">${pm.it.slice(0, 12).map(x => `<span class="pill">${md(x.d)} ${esc(x.k)} ${x.p}</span>`).join('')}</div><p class="small">출결 · 숙제 · 정규 TEST에서 자동으로 쌓임 · 한 달 ${pen().yellow}점 옐로카드 · ${pen().red}점 레드카드</p></section>` : ''; })()}
      ${(() => { const o = oralOf(s.id).slice(0, 3); return o.length ? `<section class="card col"><h2>구두 테스트</h2><div class="list">${o.map(x => `<div><span>${md(x.d)} <span class="small">${esc(x.memo || '')}</span></span><b>${esc(x.score)} / 5</b></div>`).join('')}</div></section>` : ''; })()}
    </div>
  </div>`;
};

VIEWS.att = () => {
  const d = S.date, dn = wd(d), a = S.att[d] || {}, m = a.marks || {};
  const mkp = new Set(S.evRecent.filter(e => e.t === '보충 예정' && e.d === d).map(e => e.sid));
  const all = byTeacher(live()), isDay = s => (s.days || []).includes(dn) || mkp.has(s.id), todays = all.filter(isDay);
  const L = (S.attScope === '전체' ? all : all.filter(s => isDay(s) || m[s.id])).sort((a, b) => (isDay(b) - isDay(a)) || sortName(a, b)), done = L.filter(s => m[s.id]).length;
  const absent = L.filter(s => m[s.id] === '결석');
  return head(`출결 · ${md(d)} (${dn})`, `누를 때마다 출석 → 결석 → 지각 → 보충 → 비움 · ${done} / ${L.length} 체크 · ${dn}요일 수업 학생이 맨 앞`, `<input type="date" id="attDate" value="${d}">`) + `
  <div class="row">${teacherSeg()}${scopeSeg(all.length, todays.length, dn)}<span class="sp"></span>${todays.length ? `<button class="btn" data-act="allPresent">${dn}요일 수업 학생 모두 출석</button>` : ''}</div>
  ${L.length ? `<div class="att">${L.map(s => `<button data-att="${s.id}"><span class="who"><b>${esc(s.name)}</b><span class="small">${esc(sg(s))}${S.teacher === '전체' ? ' · ' + esc(s.teacher) : ''} · ${dayStr(s) || '요일 미정'}${mkp.has(s.id) ? ' · <b>보충 예정</b>' : ''}${(a.pre || {})[s.id] ? ' · <b>미리 알림</b>' : ''}</span></span><span class="s ${attCls(m[s.id])}">${esc(m[s.id] || '체크')}</span></button>`).join('')}</div>` : `<div class="card empty">${dn}요일 수업 학생이 없어요 · 「전체」를 누르면 모두 보여요</div>`}
  ${d < today() && unmarkedOn(d).length ? `<section class="card row between" style="padding:12px 16px"><span>${dn}요일 수업인데 체크 안 된 학생 <b>${unmarkedOn(d).length}명</b> · ${unmarkedOn(d).map(s => esc(s.name)).slice(0, 6).join(' · ')}${unmarkedOn(d).length > 6 ? ' …' : ''}</span><button class="btn" data-act="absFill" data-v="${d}">결석으로 처리</button></section>` : ''}
  ${absent.length ? `<section class="card col"><h2>결석 ${absent.length}명 — 사유 · 보충 · 안내</h2><p class="small">병결 · 인정 결석은 벌점이 붙지 않아요</p><div class="list">${absent.map(s => `<div><span>${who(s)}</span><span class="row"><select data-why="${s.id}"><option value="">사유</option>${optList([...ABS_WHY, ...((a.why || {})[s.id] === '자동' ? ['자동'] : [])], (a.why || {})[s.id] || '')}</select><button class="btn sm" data-copy="${esc(tpl('absent', { 이름: s.name, 날짜: md(d) }))}">결석 안내 복사</button><button class="btn sm" data-act="makeup" data-v="${s.id}">보충 잡기</button></span></div>`).join('')}</div></section>` : ''}`;
};

// 반 숙제 칸 — 수업일지 · 수업 한 화면이 같이 씀 (한 번 쓰면 그날 그 선생님 수업 학생 모두에게)
function hwCards(d, tl, cnt) {
  const hwT = (S.journal[d] && S.journal[d].hw) || {};
  return tl.length ? `<div class="grid g2">${tl.map(t => { const v = hwT[t] || ''; return `<section class="card col"><div class="row between"><h2>${esc(t)} 반 숙제 <span class="small">${cnt(t)}명</span></h2><span class="row">${!v && prevHw(d, t) ? `<button class="btn sm" data-act="hwPrev" data-v="${esc(t)}">지난 수업 숙제 불러오기</button>` : ''}${v ? `<button class="btn sm" data-copy="${esc(hwMsg(d, v))}">카톡 문구 복사</button>` : ''}</span></div><textarea data-jhw="${esc(t)}" rows="3" placeholder="예: 신택스 3강 복습 · 단어 Day 12 · 워크북 20~23쪽">${esc(v)}</textarea></section>`; }).join('')}</div>` : '';
}
// 오늘 수업 학부모 문구 — 출결을 누른 학생만 · 한 명씩 복사해 카톡으로 (알림톡 붙이기 전 다리 · 12-05)
function dailyMsg(s, d, mk, r) {
  if (mk === '결석') return tpl('absent', { 이름: s.name, 날짜: md(d) });
  const next = ((S.journal[d] && S.journal[d].hw) || {})[s.teacher] || '';
  const ln = [`출결 ${mk}${r.hw ? ` · 숙제 ${r.hw}` : ''}${r.lec ? ` · 진도 ${r.lec}강` : ''}`, r.say ? `선생님 한마디 — ${r.say}` : '', next ? `다음 숙제 — ${next}` : ''].filter(Boolean).join('\n');
  return tpl('daily', { 이름: s.name, 날짜: `${md(d)}(${wd(d)})`, 내용: ln, 링크: s.shareTok ? `자세히 보기 ${shareUrl(s.shareTok)}` : '' }).replace(/\n+$/, '');
}
function dailyMsgs(d, L, m, j) {
  const R = L.filter(s => m[s.id]);
  return `<details class="card col dmsg"${S.dmOpen ? ' open' : ''}><summary class="row between"><h2>학부모 문구 <span class="small">출결 누른 ${R.length}/${L.length}명 · 눌러서 복사 → 카톡</span></h2><span class="small">펼치기</span></summary>
    ${R.length ? `<div class="list">${R.map(s => { const t = dailyMsg(s, d, m[s.id], j[s.id] || {}); return `<div><span class="col" style="gap:2px;min-width:0"><b>${esc(s.name)}</b><span class="small dmt">${esc(t.split('\n').slice(1).join(' · '))}</span></span><button class="btn sm" data-copy="${esc(t)}">복사</button></div>`; }).join('')}</div>` : '<p class="small">출결을 누르면 여기 학생마다 문구가 생겨요</p>'}
    <p class="small">문구 모양은 설정 › 문자 문구 「오늘 수업 안내」에서 바꿔요 · 학부모 링크가 있으면 끝에 링크가 붙어요</p></details>`;
}
// ---------- 수업 한 화면 — 오늘 수업 학생을 한 줄씩: 출결 · 숙제 · 나간 강 · 한마디 (출결 · 수업일지와 같은 자료 · 누르면 바로 저장 · 학부모 링크에도) ----------
VIEWS.cls = () => {
  const d = S.date, dn = wd(d), m = (S.att[d] || {}).marks || {}, j = (S.journal[d] && S.journal[d].rows) || {};
  const all = byTeacher(live()), isDay = s => (s.days || []).includes(dn), L = all.filter(s => isDay(s) || m[s.id] || j[s.id]).sort((a, b) => (a.teacher || '').localeCompare(b.teacher || '') || sortName(a, b));
  const tl = [...new Set(L.map(s => s.teacher).filter(Boolean))], full = L.filter(s => m[s.id] && (m[s.id] === '결석' || (j[s.id] || {}).hw)).length;
  return head(`수업 · ${md(d)} (${dn})`, `${L.length}명 · 다 채운 학생 ${full}명 · 누를 때마다 저장돼요 · 학부모 링크에도 바로`, `<input type="date" id="attDate" value="${d}">`) + `
  <div class="row">${teacherSeg()}<span class="sp"></span>${L.length ? '<button class="btn" data-act="allPresent">남은 학생 모두 출석</button><button class="btn" data-act="allHwDone">숙제 모두 완료</button>' : ''}</div>
  ${L.length ? `<div class="bar" style="height:10px"><i style="width:${Math.round(full / L.length * 100)}%;background:var(--grn)"></i></div>` : ''}
  ${hwCards(d, tl, t => L.filter(s => s.teacher === t).length)}
  ${L.length ? `<section class="card" style="padding:4px 16px"><div class="clsr dh"><span>학생</span><span>출결</span><span>숙제</span><span>나간 강</span><span>한마디 (학부모 링크에 보임)</span></div>${L.map(s => { const r = j[s.id] || {}, sig = signals(s).filter(x => x[1] === 'red'); return `<div class="clsr${m[s.id] && (m[s.id] === '결석' || r.hw) ? ' ok' : ''}"><span><a href="#student/${s.id}"><b>${esc(s.name)}</b></a> <span class="small">${esc(sg(s))}</span>${sig.length ? ` <span class="pill p-red">${esc(sig[0][0])}</span>` : ''}</span>
      <button class="attb ${attCls(m[s.id])}" data-att="${s.id}">${esc(m[s.id] || '출결')}</button><button class="hwb ${hwCls(r.hw)}" data-hw="${s.id}">${esc(r.hw || '숙제')}</button>
      <input type="number" min="0" max="20" step="0.5" data-j="${s.id}|lec" value="${esc(r.lec ?? '')}" aria-label="나간 강" placeholder="강"><input type="text" data-j="${s.id}|say" value="${esc(r.say || '')}" placeholder="예: 3형식 끊어 읽기 좋아짐"></div>`; }).join('')}</section>${dailyMsgs(d, L, m, j)}` : `<section class="card"><p class="empty">${dn}요일 수업 학생이 없어요 · 학생 카드에서 수업 요일을 넣으면 여기 떠요</p></section>`}`;
};
VIEWS.journal = () => {
  const d = S.date, dn = wd(d), j = (S.journal[d] && S.journal[d].rows) || {};
  const all = byTeacher(live()), isDay = s => (s.days || []).includes(dn);
  const L = (S.attScope === '전체' ? all : all.filter(s => isDay(s) || j[s.id])).sort((a, b) => (isDay(b) - isDay(a)) || sortName(a, b));
  const hwT = (S.journal[d] && S.journal[d].hw) || {}, tl = [...new Set(all.filter(isDay).map(s => s.teacher).filter(Boolean))];
  return head(`수업일지 · 숙제 · ${md(d)} (${dn})`, `반 숙제는 한 번만 쓰면 그날 수업 학생 모두에게 들어감 · 학생 칸은 완료 → 부분 → 미완`, `<input type="date" id="attDate" value="${d}">`) + `
  <div class="row">${teacherSeg()}${scopeSeg(all.length, all.filter(isDay).length, dn)}</div>
  ${hwCards(d, tl, t => all.filter(s => isDay(s) && s.teacher === t).length)}
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack jr"><thead><tr><th>학생</th><th>숙제</th><th style="width:28%">진도</th><th>나간 강</th><th style="width:32%">메모</th></tr></thead><tbody>
  ${L.map(s => { const r = j[s.id] || {}; return `<tr><td data-l="학생">${who(s)}${isDay(s) ? ' <span class="pill p-info">오늘 수업</span>' : ''}</td><td data-l="숙제"><button class="hwb ${hwCls(r.hw)}" data-hw="${s.id}">${esc(r.hw || '숙제 체크')}</button></td><td data-l="진도"><input type="text" data-j="${s.id}|prog" value="${esc(r.prog || '')}" placeholder="${esc(s.syntax ? '신택스 ' + s.syntax : '')}"></td><td data-l="나간 강"><input type="number" min="0" max="20" step="0.5" style="width:72px" data-j="${s.id}|lec" value="${esc(r.lec ?? '')}"></td><td data-l="메모"><input type="text" data-j="${s.id}|memo" value="${esc(r.memo || '')}" placeholder="한 줄 메모"></td></tr>`; }).join('') || `<tr><td colspan="5" class="empty">${dn}요일 수업 학생이 없어요</td></tr>`}
  </tbody></table></div></section>`;
};

VIEWS.inq = () => {
  const all = Object.values(S.inq).sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  const consulted = all.filter(q => q.consulted === 'O' || ['등록', '미등록', '고민중'].includes(q.st)).length, reg = all.filter(q => q.st === '등록').length;
  const src = {}; all.forEach(q => (q.src || '기타').split(',').forEach(x => { x = x.trim() || '기타'; src[x] = (src[x] || 0) + 1; }));
  const via = {}; all.forEach(q => { if (q.via) via[q.via] = (via[q.via] || 0) + 1; }); const nVia = Object.values(via).reduce((a, b) => a + b, 0);
  const tabs = ['진행 중', '등록', '미등록'];
  const list = S.inqTab === '진행 중' ? null : all.filter(q => q.st === S.inqTab);
  const ib = Object.entries(S.inbox).filter(([, x]) => x.type !== 'req').sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  const inboxCard = `<section class="card col"><div class="row between"><h2>온라인 신청 <span class="small">${ib.length}건 · 홈페이지 · 설명회 QR</span></h2><span class="row"><button class="btn sm" data-copy="${esc(consultUrl(false))}">신청 링크 복사</button><button class="btn sm" data-copy="${esc(consultUrl(true))}">QR용 링크 복사</button></span></div>${ib.length ? `<div class="list">${ib.map(([id, x]) => `<div><span><b>${esc(x.name)}</b> <span class="small">${esc(x.school || '')} · ${esc(x.who || '')} ${esc(x.phone || '')} · ${esc(x.src || '')} · ${esc(x.via || '')}${x.want ? ' · 희망 ' + esc(x.want) : ''}${x.note ? ' · ' + esc(x.note) : ''}</span></span><span class="row"><button class="btn sm dark" data-act="inboxTake" data-v="${esc(id)}">문의로 옮기기</button><button class="btn sm ghost" data-act="inboxDel" data-v="${esc(id)}">지움</button></span></div>`).join('')}</div>` : '<p class="small">새 신청이 없어요 · 링크를 블로그 · 인스타 · 설명회 QR에 걸어 두면 여기로 들어와요</p>'}</section>`;
  return head('문의 · 상담', `전체 ${all.length}건 · 상담 ${consulted}건 · 등록 ${reg}건 (${all.length ? Math.round(reg / all.length * 100) : 0}%)`, `<button class="btn dark" data-act="newInq">새 문의</button>`) + `
  ${inboxCard}
  <section class="card col"><h2>들어온 경로</h2><div class="col" style="gap:8px">${Object.entries(src).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `<div style="display:grid;grid-template-columns:120px minmax(0,1fr) 40px;gap:10px;align-items:center"><span class="small">${esc(k)}</span><div class="bar"><i style="width:${Math.round(n / all.length * 100)}%"></i></div><b style="text-align:right">${n}</b></div>`).join('')}</div>${nVia ? `<h2 style="margin-top:6px">연락 방법 <span class="small">${nVia}건</span></h2>${hbars(via, nVia)}` : ''}</section>
  <div class="seg">${tabs.map(t => `<button data-act="inqTab" data-v="${t}" class="${S.inqTab === t ? 'on' : ''}">${t} ${t === '진행 중' ? all.filter(q => INQ_COLS.includes(q.st)).length : all.filter(q => q.st === t).length}</button>`).join('')}</div>
  ${list ? `<section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>날짜</th><th>이름</th><th>경로</th><th>상담</th><th>신택스 · 단어</th></tr></thead><tbody>${list.map(q => `<tr class="click" data-inq="${q.id}"><td data-l="날짜">${esc(q.d)}</td><td data-l="이름"><b>${esc(q.name)}</b> <span class="small">${esc(q.school || '')}</span></td><td data-l="경로">${esc(q.src || '-')}</td><td data-l="상담">${esc(q.by || '-')}</td><td data-l="신택스">${esc(q.syntax || '-')} · ${esc(q.vocab || '-')}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">없어요</td></tr>'}</tbody></table></div></section>`
    : `<div class="scroll"><div class="kan">${INQ_COLS.map(c => { const xs = all.filter(q => q.st === c).sort(inqSort); return `<div class="colm"><h3>${c} <span class="small">${xs.length}</span></h3>${xs.map(q => `<button class="it" data-inq="${q.id}"><b>${esc(q.name || q.who)}</b><span class="small">${esc(q.d)} · ${esc(q.school || '')} · ${esc(q.src || '')}</span>${q.when ? `<span class="small">상담 ${esc(q.when)}</span>` : ''}${inqNext(q) ? `<span class="row" style="gap:6px">${inqNextPill(q)}${q.nextMemo ? `<span class="small">${esc(q.nextMemo)}</span>` : ''}</span>` : ''}</button>`).join('') || '<span class="small" style="padding:4px">없음</span>'}</div>`; }).join('')}</div></div>`}`;
};

// ---------- 레벨테스트 ----------
// 기록 = crm/yb/lt/{id} · 문의(inq) 또는 학생(sid)에 묶임 · 문의에서 등록되면 학생 카드에서도 보임
const ltCfg = () => { const m = S.meta || {}, sp = v => String(v || '').split(/[,，]/).map(x => x.trim()).filter(Boolean).slice(0, 8); return { org: ORG(), tel: m.ltTel || '', blog: m.ltBlog || '', plan: m.ltPlan || '', syntax: m.syntax || [], vocab: m.vocab || [], parts: { mid: sp(m.ltPartsMid), high: sp(m.ltPartsHigh) } }; };
const ltAll = () => Object.values(S.lt || {}).sort((a, b) => (b.d || '').localeCompare(a.d || '') || (b.at || 0) - (a.at || 0));
const ltWho = x => x.sid || (x.inq && S.inq[x.inq] && S.inq[x.inq].sid) || (x.inq ? 'q:' + x.inq : 'n:' + (x.name || ''));
const ltOf = sid => { const s = S.students[sid]; return ltAll().filter(x => x.sid === sid || (s && s.inq && x.inq === s.inq)); };
const ltPrevOf = x => ltAll().find(y => y.id !== x.id && ltWho(y) === ltWho(x) && y.lv === x.lv && ((y.d || '') < (x.d || '') || ((y.d || '') === (x.d || '') && (y.at || 0) < (x.at || Infinity))));
const ltGrade = t => { const m = String(t || '').match(/([초중고])\s?(\d)/); return m && LT_G.includes(m[1] + m[2]) ? m[1] + m[2] : ''; };
// 화면에 쓰는 실제 값 — 시작 단계를 비워 두면 자동 추천 · 의견을 손대지 않았으면 자동 문장
function ltEff(r) { const cfg = ltCfg(), pk = ltPick(r, cfg), x = Object.assign({}, r, { syn: r.syn || pk.syn, voc: r.voc || pk.voc }); x.memo = r.memoEdit ? (r.memo || '') : ltComment(x, cfg); return x; }
function ltNew(from = {}) {
  const prev = from.sid ? ltOf(from.sid)[0] : from.inq ? ltAll().find(x => x.inq === from.inq) : null;
  const lv = from.lv || (prev ? prev.lv : String(from.grade || '').startsWith('고') ? 'high' : 'mid');
  const last = ltAll().find(x => x.lv === lv);
  S.ltDraft = Object.assign({ id: '', d: today(), name: '', school: '', grade: '', syn: '', voc: '', memo: '', memoEdit: false, inq: '', sid: '' }, from, { lv, sc: {} });
  // 만점은 같은 시험지의 지난 기록을 따름
  if (last) Object.entries(last.sc || {}).forEach(([k, v]) => { S.ltDraft.sc[k] = ['', (v || [])[1] || 100]; });
  go('lt');
}
const ltBand = c => !c.rel ? '' : c.diff >= 5 ? 'p-grn' : c.diff >= -5 ? '' : 'p-red';
function ltPrevHtml(r) {
  const x = ltEff(r), c = ltCalc(x, ltCfg()); if (c.pct == null) return '<p class="empty">점수를 넣으면 결과가 바로 보여요</p>';
  const pv = ltPrevOf(r), pc = pv ? ltCalc(pv, ltCfg()) : null, dl = v => v == null ? '' : `<span class="small" style="color:${v >= 0 ? 'var(--grn)' : 'var(--red)'}">${v >= 0 ? '▲' : '▼'}${Math.abs(Math.round(v))}</span>`;
  const tick = c.exp == null ? '' : `<em style="left:${c.exp}%"></em>`;
  return `<div class="ltsum"><div><span class="small">종합</span><b>${Math.round(c.pct)}<small>%</small></b>${pc && pc.pct != null ? `<span class="small">지난번 ${Math.round(pc.pct)}% ${dl(c.pct - pc.pct)}</span>` : ''}</div>
    <div class="col" style="gap:4px">${c.rel ? `<span class="pill ${ltBand(c)}">${c.rel[1]}</span><span class="small">${esc(x.grade)} 기대치 ${c.exp}% · ${c.diff >= 0 ? '+' : ''}${Math.round(c.diff)}%p</span>` : '<span class="small">학년을 고르면 학년 기대치와 비교해요</span>'}</div></div>
    <div class="ltb big"><i style="width:${c.pct}%"></i>${tick}</div>
    <div class="ltrows">${c.rows.map(rw => { const s = c.strong.includes(rw), w = c.weak.includes(rw), pr = pc && pc.rows.find(y => y.n === rw.n); return `<div class="ltr"><b>${esc(rw.n)}</b>${s ? '<span class="pill p-grn">강점</span>' : w ? '<span class="pill p-red">보완</span>' : '<span></span>'}<div class="ltb ${s ? 'ok' : w ? 'bad' : ''}"><i style="width:${rw.p ?? 0}%"></i>${tick}</div><span class="small">${rw.sc == null ? '-' : `${rw.sc}/${rw.max}`} ${pr && pr.p != null && rw.p != null ? dl(rw.p - pr.p) : ''}</span></div>`; }).join('')}</div>
    <p class="small">노란 눈금 = 학년 기대치${pv ? ` · ▲▼ = ${md(pv.d)} 지난 시험과 차이(%p)` : ''}</p>
    ${x.syn || x.voc ? `<div class="row"><span class="small">시작 단계</span>${x.syn ? `<span class="pill">신택스 ${esc(x.syn)}</span>` : ''}${x.voc ? `<span class="pill">단어 ${esc(x.voc)}</span>` : ''}${!r.syn || !r.voc ? '<span class="small">자동 추천</span>' : ''}</div>` : ''}`;
}
function ltRefresh() {
  const r = S.ltDraft; if (!r) return;
  const p = $('#ltPrev'); if (p) p.innerHTML = ltPrevHtml(r);
  const m = $('#ltMemo'); if (m && !r.memoEdit && document.activeElement !== m) m.value = ltEff(r).memo;
  const pk = ltPick(r, ltCfg());
  [['ltSyn', pk.syn], ['ltVoc', pk.voc]].forEach(([id, v]) => { const o = document.querySelector(`#${id} option[value=""]`); if (o) o.textContent = v ? `자동 · ${v}` : '자동'; });
}
VIEWS.lt = () => {
  const all = ltAll(), r = S.ltDraft, cfg = ltCfg(), m0 = ym(today());
  const list = `<section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>날짜</th><th>이름</th><th>시험지</th><th>종합</th><th>강점 · 보완</th><th>연결</th></tr></thead><tbody>${all.slice(0, S.ltAllOn ? 999 : 30).map(x => { const c = ltCalc(x, cfg), pv = ltPrevOf(x), pc = pv && ltCalc(pv, cfg), q = x.inq && S.inq[x.inq], sid = ltWho(x); const stu = S.students[sid];
    return `<tr class="click" data-act="ltOpen" data-v="${esc(x.id)}"><td data-l="날짜">${esc(md(x.d))}</td><td data-l="이름"><b>${esc(x.name)}</b> <span class="small">${esc(x.school || '')} ${esc(x.grade || '')}</span></td><td data-l="시험지">${LT_LV[x.lv] ? LT_LV[x.lv].t : ''}</td><td data-l="종합"><b>${c.pct == null ? '-' : Math.round(c.pct) + '%'}</b> ${c.rel ? `<span class="pill ${ltBand(c)}">${c.rel[1].replace('학년 대비 ', '')}</span>` : ''}${pc && pc.pct != null && c.pct != null ? ` <span class="small">재시험 ${c.pct >= pc.pct ? '+' : ''}${Math.round(c.pct - pc.pct)}</span>` : ''}</td><td data-l="강점 · 보완"><span class="small">${c.strong.map(y => y.n).join(', ') || '-'} · ${c.weak.map(y => y.n).join(', ') || '-'}</span></td><td data-l="연결"><span class="small">${stu ? '학생 ' + esc(stu.status || '') : q ? '문의 ' + esc(q.st || '') : '-'}</span></td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">아직 기록이 없어요 · 「새 레벨테스트」로 시작해요</td></tr>'}</tbody></table></div>${all.length > 30 && !S.ltAllOn ? '<button class="btn sm ghost" data-act="ltAllOn">전부 보기</button>' : ''}</section>`;
  const sub = `전체 ${all.length}건 · 이번 달 ${all.filter(x => (x.d || '').startsWith(m0)).length}건`;
  if (!r) return head('레벨테스트', sub, '<button class="btn dark" data-act="ltNew">새 레벨테스트</button>') + list;
  const parts = ltParts(r.lv, cfg), sc = r.sc || {}, x = ltEff(r);
  const inqs = Object.values(S.inq).filter(q => INQ_COLS.includes(q.st) || q.id === r.inq).sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  const stu = r.sid && S.students[r.sid];
  return head(r.id ? `레벨테스트 · ${esc(r.name)}` : '새 레벨테스트', sub, '<button class="btn" data-act="ltClose">목록으로</button>') + `
  <div class="split">
    <section class="card col"><h2>입력</h2>
      <div class="seg">${Object.entries(LT_LV).map(([k, v]) => `<button data-act="ltLv" data-v="${k}" class="${r.lv === k ? 'on' : ''}">${v.t} 시험지 <span class="small">${v.range}</span></button>`).join('')}</div>
      <div class="grid g2"><label class="f">이름<input type="text" data-lt="name" value="${esc(r.name)}" required></label><label class="f">날짜<input type="date" data-lt="d" value="${esc(r.d)}"></label>
      <label class="f">학교<input type="text" data-lt="school" value="${esc(r.school)}" placeholder="예: 만월중"></label><label class="f">학년<select data-lt="grade"><option value="">-</option>${optList(LT_G, r.grade)}</select></label></div>
      <div class="col" style="gap:6px"><span class="label">영역별 점수 <span class="small">맞은 수 / 만점 · 만점은 다음에도 기억</span></span>${parts.map(n => { const [a, b] = sc[n] || []; return `<div class="ltin"><b>${esc(n)}</b><input type="number" inputmode="decimal" min="0" step="any" data-lt="sc|${esc(n)}|0" value="${esc(a ?? '')}" placeholder="점수" aria-label="${esc(n)} 점수"><span>/</span><input type="number" inputmode="decimal" min="1" step="any" data-lt="sc|${esc(n)}|1" value="${esc(b || 100)}" aria-label="${esc(n)} 만점"></div>`; }).join('')}</div>
      <div class="grid g2"><label class="f">신택스 시작<select id="ltSyn" data-lt="syn"><option value="">자동</option>${optList((cfg.syntax || []), r.syn)}</select></label><label class="f">단어 시작<select id="ltVoc" data-lt="voc"><option value="">자동</option>${optList((cfg.vocab || []), r.voc)}</select></label></div>
      ${stu ? `<p class="small">학생 카드에 남아요 · <a href="#student/${esc(stu.id)}">${esc(stu.name)}</a></p>` : `<label class="f">문의와 연결 <span class="small">저장하면 문의 단계가 「레벨테스트」로 · 결과 한 줄이 들어감</span><select data-lt="inq"><option value="">연결 안 함</option>${inqs.map(q => `<option value="${esc(q.id)}" ${q.id === r.inq ? 'selected' : ''}>${esc(q.name || '')} · ${esc(q.school || '')} · ${esc(q.st || '')}</option>`).join('')}</select></label>`}
      <label class="f"><span class="row between">선생님 의견 <span class="row">${r.memoEdit ? '<button type="button" class="btn sm ghost" data-act="ltAuto">자동 문장으로</button>' : '<span class="small">자동 문장 · 고치면 그대로 남음</span>'}</span></span><textarea id="ltMemo" data-lt="memo" rows="7">${esc(x.memo)}</textarea></label>
      <div class="row"><button class="btn dark" data-act="ltSave">${r.id ? '저장' : '저장하기'}</button>${r.id && isAdmin() ? `<button class="btn ghost" data-act="ltDel" data-v="${esc(r.id)}">지우기</button>` : ''}</div>
    </section>
    <div class="col">
      <section class="card col"><h2>결과</h2><div id="ltPrev" class="col" style="gap:10px">${ltPrevHtml(r)}</div></section>
      <section class="card col"><h2>보내기</h2><p class="small">학부모님께 결과표 이미지와 문자를 함께 보내요 · 학원 전화 · 블로그는 설정에서</p>
        <div class="row"><button class="btn" data-act="ltView">결과표 보기</button><button class="btn" data-act="ltPng">이미지 저장</button><button class="btn" data-act="ltCopyImg">이미지 복사</button><button class="btn dark" data-act="ltSms">문자 복사</button></div></section>
    </div>
  </div>` + list;
};
async function ltSave() {
  const r = S.ltDraft; if (!r) return;
  const x = ltEff(r), cfg = ltCfg(), c = ltCalc(x, cfg);
  if (!String(r.name || '').trim()) return toast('이름을 적어 주세요');
  if (c.pct == null) return toast('점수를 하나 이상 넣어 주세요');
  if (c.rows.some(rw => rw.sc != null && +((r.sc || {})[rw.n] || [])[0] > rw.max)) return toast('만점보다 큰 점수가 있어요');
  const id = r.id || newId('l'), sc = {};
  c.rows.forEach(rw => { sc[rw.n] = [rw.sc, rw.max]; });
  const doc = { d: isDate(r.d) ? r.d : today(), lv: c.lv, name: String(r.name).trim().slice(0, 40), school: String(r.school || '').trim().slice(0, 40), grade: r.grade || '', sc, pct: Math.round(c.pct), syn: x.syn || '', voc: x.voc || '', memo: r.memoEdit ? String(r.memo || '').slice(0, 1500) : '', inq: r.inq || '', sid: r.sid || '', by: by(), at: r.at || Date.now() };
  const line = `${md(doc.d)} ${LT_LV[c.lv].t} ${doc.pct}%${c.rel ? ' ' + c.rel[1] : ''}${c.strong.length ? ' · 강점 ' + c.strong.map(y => y.n).join(',') : ''}${c.weak.length ? ' · 보완 ' + c.weak.map(y => y.n).join(',') : ''}`;
  const ok = await save(async () => {
    await st.set(`${B}/lt/${id}`, doc);
    const q = doc.inq && S.inq[doc.inq];
    if (q) await st.merge(`${B}/inq/${q.id}`, Object.assign({ test: line, consulted: 'O' }, ['새 문의', '연결 실패', '상담 예정'].includes(q.st) ? { st: '레벨테스트' } : {}, !q.syntax && x.syn ? { syntax: x.syn } : {}, !q.vocab && x.voc ? { vocab: x.voc } : {}));
    if (doc.sid && !r.id) await addEvent(doc.sid, '상담', '레벨테스트 ' + line);
  }, '저장했어요');
  if (ok) Object.assign(r, { id, at: doc.at });
  render();
}
async function ltCanvas() { const r = S.ltDraft; if (!r) return null; const c = ltCalc(ltEff(r), ltCfg()); if (c.pct == null) { toast('점수를 먼저 넣어 주세요'); return null; } return ltDraw(document.createElement('canvas'), ltEff(r), ltCfg()); }
const ltBlob = cv => new Promise(res => cv.toBlob(res, 'image/png'));

VIEWS.exit = () => {
  const X = Object.values(S.students).filter(s => s.status === '퇴원').sort((a, b) => ((b.exit && b.exit.d) || '').localeCompare((a.exit && a.exit.d) || ''));
  const cat = {}; X.forEach(s => { const c = (s.exit && s.exit.category) || '기타'; cat[c] = (cat[c] || 0) + 1; });
  return head('퇴원', `퇴원 ${X.length}명 · 학생 카드의 「퇴원 처리」에서 사유를 고르면 여기 쌓임`) + `
  <section class="card col"><h2>퇴원 사유</h2><div class="col" style="gap:8px">${Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div style="display:grid;grid-template-columns:170px minmax(0,1fr) 40px;gap:10px;align-items:center"><span class="small">${esc(k)}</span><div class="bar"><i style="width:${Math.round(n / X.length * 100)}%"></i></div><b style="text-align:right">${n}</b></div>`).join('') || '<p class="empty">퇴원 기록이 없어요</p>'}</div></section>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>퇴원</th><th>담당 · 커리큘럼</th><th>재원</th><th>사유</th><th>개선할 점</th></tr></thead><tbody>
  ${X.map(s => { const e = s.exit || {}; return `<tr class="click" data-open="${s.id}"><td data-l="학생">${who(s)}</td><td data-l="퇴원">${esc(e.d || e.month || '')}<br><span class="pill p-red">${esc(e.category || '')}</span>${e.sub ? ` <span class="pill">${esc(e.sub)}</span>` : ''}${(e.signals || []).length ? `<br><span class="small">신호 · ${esc(e.signals.join(' · '))}</span>` : ''}</td><td data-l="담당">${esc(s.teacher || '')} · ${esc(s.syntax || '-')}</td><td data-l="재원">${esc(e.stay || '-')}</td><td data-l="사유" style="max-width:320px;white-space:pre-wrap">${esc(e.reason || '')}</td><td data-l="개선" style="max-width:240px;white-space:pre-wrap">${esc(e.fix || '')}</td></tr>`; }).join('')}
  </tbody></table></div></section>`;
};

VIEWS.pay = () => {
  const m = S.month, rows = billRows(m), L = byTeacher(Object.values(S.students).filter(s => rows[s.id] || (s.status === '재원' && S.bills[m]))).sort(sortName);
  const vals = Object.entries(rows).filter(([sid]) => S.students[sid]), tot = vals.reduce((a, [, x]) => a + (x.total || 0), 0), paid = vals.filter(([, x]) => x.paid);
  const ks = Object.keys(S.bills), last = [...ks, ym(today())].sort().pop();
  const months = [...new Set([...ks, m, nextYm(last)])].sort().slice(-4);
  return head(`${ymLabel(m)} 수강료`, `월 8회 기준 요금 ÷ 8 × 수업 횟수 − 가족 할인 + 교재비 · 횟수 · 메모는 칸에서 바로 고침`, `${months.map(x => `<button class="btn ${x === m ? 'dark' : ''}" data-act="month" data-v="${esc(x)}">${ymLabel(x)}</button>`).join('')}`) + `
  ${S.bills[m] ? `<div class="kpis">
    <span class="kpi"><span class="k">청구</span><span class="v">${vals.length}<small>명</small></span><span class="s">${won(tot)}원</span></span>
    <span class="kpi"><span class="k">납부</span><span class="v"><span class="hl">${paid.length}</span><small>명</small></span><span class="s">${won(paid.reduce((a, [, x]) => a + x.total, 0))}원</span></span>
    <span class="kpi ${vals.length - paid.length && payPast(m) ? 'bad' : ''}"><span class="k">${payPast(m) ? '미납' : `남은 · ${payDue()}일 마감`}</span><span class="v">${vals.length - paid.length}<small>명</small></span><span class="s">${won(tot - paid.reduce((a, [, x]) => a + x.total, 0))}원</span></span>
    <span class="kpi"><span class="k">수업 횟수</span><span class="v" style="font-size:17px">${(() => { const c = [...new Set(live().map(s => (s.days || []).join('·')).filter(Boolean))].sort(); return (c.length ? c : ['월·수', '화·목']).slice(0, 4).map(k => esc(k) + ' ' + sessionsIn(m, k.split('·'))).join(' · '); })()}</span><span class="s">공휴일 ${((S.meta.holidays || []).filter(h => h.startsWith(m))).length}일 뺌</span></span>
    <span class="kpi"><span class="k">요금 (8회)</span><span class="v" style="font-size:14px;white-space:normal">${Object.entries(S.meta.base || {}).map(([k, v]) => esc(k) + ' ' + won(v / 1000) + '천').join(' · ')}</span></span>
  </div>
  <div class="row">${teacherSeg()}<span class="sp"></span><button class="btn" data-act="copyUnpaid">미납 명단 복사</button><button class="btn" data-act="syncBill">재원생 빠진 줄 채우기</button></div>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>담당 · 요일</th><th class="r">횟수</th><th class="r">기준</th><th class="r">할인</th><th class="r">수강료</th><th>납부</th><th>현금영수증</th><th style="width:20%">메모</th><th></th></tr></thead><tbody>
  ${L.map(s => { const x = rows[s.id]; if (!x) return `<tr><td data-l="학생">${who(s)}</td><td colspan="8" class="small">청구 없음 · 「재원생 빠진 줄 채우기」</td></tr>`; return `<tr><td data-l="학생"><a href="#student/${s.id}" class="who"><b>${esc(s.name)}</b><span class="small">${esc(sg(s))}${s.status !== '재원' ? ' · 퇴원' : ''}</span></a></td><td data-l="담당">${esc(s.teacher)} · ${dayStr(s) || '요일 미정'}</td>
    <td data-l="횟수" class="r"><input type="number" min="0" max="31" style="width:64px" data-bill="${s.id}|sessions" value="${esc(x.sessions)}"></td><td data-l="기준" class="r">${won(x.base)}</td><td data-l="할인" class="r">${x.disc ? won(x.disc) : '-'}</td><td data-l="수강료" class="r num">${Object.keys(x.books || {}).length ? `<span class="bkw"><span>${won(x.total)}</span><span class="bkl">${Object.entries(x.books).map(([eid, b]) => `<span class="small">교재비 ${esc(b.n)} ${won(b.p)}${x.paid ? '' : ` <button class="btn sm ghost" data-bkx="${s.id}|${esc(eid)}" title="이 교재비 빼기" aria-label="${esc(b.n)} 교재비 빼기">빼기</button>`}</span>`).join('')}</span></span>` : won(x.total)}</td>
    <td data-l="납부">${x.paid ? `<button class="pill p-grn" style="border:0;cursor:pointer" data-unpay="${s.id}" title="누르면 미납으로 되돌림">${esc(x.method || '')} ${md(x.paidAt)}</button>` : `<button class="btn sm" data-paydlg="${s.id}">납부 표시</button>`}</td>
    <td data-l="현금영수증">${x.paid && /계좌|현금/.test(x.method || '') ? (x.receiptAt ? `<span class="pill p-grn">${md(x.receiptAt)}</span>` : `<button class="btn sm" data-receipt="${s.id}|${m}">처리함</button>`) : '<span class="small">-</span>'}</td>
    <td data-l="메모"><input type="text" data-bill="${s.id}|note" value="${esc(x.note || '')}"></td><td><button class="btn sm ghost" data-copy-bill="${s.id}">문구</button></td></tr>`; }).join('')}
  </tbody></table></div></section>
  <section class="card col"><div class="row between"><h2>달별 수강료</h2><span class="small">청구 · 납부 · 환불</span></div><div class="scroll"><table><thead><tr><th>달</th><th class="r">청구</th><th class="r">납부</th><th class="r">미납</th><th class="r">환불</th></tr></thead><tbody>${Object.keys(S.bills).sort().reverse().map(k => { const v = Object.values(billRows(k)), t = v.reduce((a, x) => a + (x.total || 0), 0), p = v.filter(x => x.paid).reduce((a, x) => a + (x.total || 0), 0), rf = v.reduce((a, x) => a + (x.refund || 0), 0); return `<tr><td><b>${ymLabel(k)}</b> <span class="small">${esc(k.slice(0, 4))}</span></td><td class="r num">${won(t)}</td><td class="r num">${won(p)}</td><td class="r num" style="color:${t - p ? 'var(--red)' : 'inherit'}">${won(t - p)}</td><td class="r num">${rf ? won(rf) : '-'}</td></tr>`; }).join('')}</tbody></table></div></section>` : `<section class="card col"><p>${ymLabel(m)} 청구가 아직 없어요. 재원생 ${live().length}명의 요일 · 요금 구분으로 횟수와 금액을 계산해 만듭니다.</p><button class="btn dark" data-act="makeBill" style="align-self:flex-start">${ymLabel(m)} 청구 만들기</button></section>`}`;
};

VIEWS.winter = () => {
  const L = live(), types = ['안함', '고민중', '하프윈터', '풀윈터', '결제대기'], w = (S.meta && S.meta.winter) || {};
  const cnt = t => L.filter(s => ((s.winter && s.winter.type) || '미정') === t).length;
  const show = byTeacher(L).filter(s => S.winTab === '전체' || ((s.winter && s.winter.type) || '미정') === S.winTab).sort(sortName);
  const sum = L.reduce((a, s) => a + ((s.winter && /하프|풀/.test(s.winter.type)) ? (s.winter.amount || w[s.winter.type] || 0) : 0), 0);
  return head('윈터스쿨', `하프 ${won(w['하프윈터'] || 0)}원 · 풀 ${won(w['풀윈터'] || 0)}원 · 신청 합계 ${won(sum)}원`) + `
  <div class="kpis">${['하프윈터', '풀윈터', '결제대기', '고민중', '안함'].map(t => `<button class="kpi ${S.winTab === t ? 'on' : ''}" data-act="winTab" data-v="${t}"><span class="k">${t}</span><span class="v">${cnt(t)}<small>명</small></span></button>`).join('')}</div>
  <div class="row">${teacherSeg()}<div class="seg">${['전체', ...types, '미정'].map(t => `<button data-act="winTab" data-v="${t}" class="${S.winTab === t ? 'on' : ''}">${t}</button>`).join('')}</div></div>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>담당</th><th>신청</th><th class="r">금액</th><th style="width:40%">고민 · 안 하는 이유</th></tr></thead><tbody>
  ${show.map(s => { const x = s.winter || {}; return `<tr><td data-l="학생"><a href="#student/${s.id}" class="who"><b>${esc(s.name)}</b><span class="small">${esc(sg(s))}</span></a></td><td data-l="담당">${esc(s.teacher)}</td><td data-l="신청"><select data-win="${s.id}|type"><option value="">미정</option>${types.map(t => `<option ${x.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></td><td data-l="금액" class="r num">${/하프|풀/.test(x.type || '') ? won(x.amount || w[x.type]) : '-'}</td><td data-l="이유"><input type="text" data-win="${s.id}|reason" value="${esc(x.reason || '')}"></td></tr>`; }).join('') || '<tr><td colspan="5" class="empty">없어요</td></tr>'}
  </tbody></table></div></section>`;
};

VIEWS.exams = () => {
  const E = (S.meta && S.meta.exams) || [], cal = examDays(), sc = (S.meta && S.meta.schoolCal) || [];
  const L = live(), cnt = (sch, g) => L.filter(s => (s.school || '').startsWith(sch.replace(/중|고|초$/, '')) && (s.grade || '').endsWith(g)).length;
  return head('시험 · 방학', '학교별 영어 시험 범위 · 교과서 · 기말 일정 · 방학 · 칸을 벗어나면 저장') + `
  <section class="card col"><h2>2학기 기말 · 방학</h2><div class="scroll"><table><thead><tr><th>학교</th><th>기말</th><th>D-day</th><th>겨울방학</th><th>재원</th></tr></thead><tbody>
  ${sc.filter(c => c.school !== '고등').map(c => { const e = cal.find(x => x.school === c.school); return `<tr><td><b>${esc(c.school)}</b></td><td>${esc(c.final2 || '-')}</td><td>${e && e.dd !== null ? (e.dd >= 0 ? `<b style="color:${e.dd <= 7 ? 'var(--red)' : 'inherit'}">D-${e.dd}</b>` : '<span class="small">끝남</span>') : '-'}</td><td>${esc(c.winter || '-')}</td><td>${L.filter(s => (s.school || '').startsWith(c.school)).length}명</td></tr>`; }).join('')}
  </tbody></table></div></section>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학교 · 학년</th><th>재원</th><th>교과서</th><th style="width:24%">범위</th><th style="width:24%">부교재 · 모의고사</th><th>시험 기간</th></tr></thead><tbody>
  ${E.map((e, i) => `<tr><td data-l="학교"><b>${esc(e.school)}</b> ${esc(e.grade)}${e.level === '고등' ? '학년' : ''}<br><span class="small">${esc(e.teachers || '')}</span></td><td data-l="재원">${cnt(e.school, e.grade)}명</td><td data-l="교과서">${esc(e.book || '-')}</td><td data-l="범위"><input type="text" data-exam="${i}|range" value="${esc(e.range || '')}"></td><td data-l="부교재"><input type="text" data-exam="${i}|extra" value="${esc(e.extra || '')}"></td><td data-l="기간"><input type="text" data-exam="${i}|period" value="${esc(e.period || '')}" style="width:110px"></td></tr>`).join('')}
  </tbody></table></div></section>`;
};

// ---------- 학부모 · 학생 요청 (링크 → crm/yb/inbox type req) — 일정 변경 · 전화 요청 · 오늘 TEST 범위 ----------
const REQ_KIND = ['일정 변경', '전화 요청', 'TEST 범위'];
function reqs() {
  const byTok = {}; Object.values(S.students).forEach(s => { if (s.shareTok) byTok[s.shareTok] = s.id; });
  return Object.entries(S.inbox).filter(([, x]) => x.type === 'req' && REQ_KIND.includes(x.kind) && byTok[x.tok]).map(([id, x]) => ({ id, ...x, sid: byTok[x.tok] })).sort((a, b) => (b.at || 0) - (a.at || 0));
}
// 「일정 변경」 요청 → 그날 결석 + 사유 · 요청은 처리됨 · 날짜는 바꿀 날일 수도 있어 사람이 꼭 확인
// att/{날짜}.pre = 미리 적은 결석 — 그날 태블릿으로 등원하면 출석으로 바뀜(punch) · 선생님이 출결을 직접 누르면 지워짐
const ABS_REQ = ['병결', '개인일정', '인정'];
function absReqDlg(id) {
  const r = reqs().find(x => x.id === id), s = r && S.students[r.sid]; if (!s) return toast('이미 처리된 요청이에요');
  if (!S.ready.att) return toast('출결을 불러오는 중이에요 · 잠시 뒤 다시 눌러 주세요');
  const isCls = d => classOn(d).some(x => x.id === s.id), noDays = !(s.days || []).length, lo = shift(today(), -44), hi = shift(today(), 180), inR = d => isDate(d) && d >= lo && d <= hi;
  const sent = new Date((r.at || 0) + 9 * 3600e3).toISOString().slice(0, 10), next = []; for (let i = 0; i <= 28 && next.length < 4; i++) { const d = shift(today(), i); if (isCls(d)) next.push(d); }
  let why = '', over = '', busy = false;
  const lab = d => `${md(d)} (${wd(d)})`;
  const draw = () => { const d = fv('arD'), ok = inR(d), cls = ok && isCls(d), cur = ok && ((S.att[d] || {}).marks || {})[s.id];
    $('#arH').innerHTML = !ok ? `<span class="pill p-amb">빠지는 날을 골라 주세요</span>${isDate(r.d) && !d ? ` 요청에 적힌 ${lab(r.d)}은 수업 있는 날이 아니라 바꿀 날일 수 있어요` : d ? ' 지난 44일 ~ 앞으로 180일만 돼요' : ''}`
      : `<span class="pill ${cls ? 'p-grn' : 'p-amb'}">${noDays ? '수업 요일이 비어 있는 학생' : cls ? '수업 있는 날' : '수업 있는 날이 아니에요'}</span>${!cls && !noDays ? ' 바꿀 날을 고른 건 아닌지 봐 주세요' : d === r.d && d === sent ? ' 요청을 보낸 날과 같은 날짜예요 · 글에 적힌 날과 맞는지 봐 주세요' : ''}`;
    $('#arW').hidden = !cur; if (cur) { const t = ((S.att[d] || {}).inAt || {})[s.id]; $('#arW').textContent = `그날 출결이 이미 「${cur}」이에요${t ? ` (등원 ${new Date(t + 9 * 3600e3).toISOString().slice(11, 16)})` : ''} · 저장하면 결석으로 덮어써요`; }
    $('#arGo').textContent = ok ? `${lab(d)} ${cur && over === d ? '덮어쓰고 결석으로' : '결석으로 적기'}` : '결석으로 적기';
    document.querySelectorAll('#dlg [data-ad]').forEach(b => b.classList.toggle('on', b.dataset.ad === d)); document.querySelectorAll('#dlg [data-aw]').forEach(b => b.classList.toggle('on', b.dataset.aw === why)); };
  const go2 = async mk => {
    const d = fv('arD'); if (busy) return; if (!inR(d)) return toast('빠지는 날을 골라 주세요'); if (!why) return toast('사유를 골라 주세요');
    if (!reqs().some(x => x.id === id)) { $('#dlg').close(); return toast('다른 선생님이 이미 처리한 요청이에요'); }
    const a0 = S.att[d] || {}, cur = (a0.marks || {})[s.id]; if (cur && over !== d) { over = d; draw(); return toast(`그날 출결이 이미 「${cur}」이에요 · 덮어쓰려면 한 번 더 눌러 주세요`, 3500); }
    busy = true; const ev = newId('e'), old = (a0.ev || {})[s.id], at = Date.now(), me = (meStaff() || {}).name || by();
    const ok = await save(() => st.batch([
      { path: `${B}/events/${ev}`, data: { sid: s.id, t: '결석', x: `${md(d)} 수업 결석 (학부모 알림 · ${why})`, d, by: by(), at } },
      { path: `${B}/att/${d}`, data: { d, marks: { [s.id]: '결석' }, ev: { [s.id]: ev }, why: { [s.id]: why }, ...(d >= today() && !(a0.inAt || {})[s.id] ? { pre: { [s.id]: true } } : {}) }, merge: true },
      { path: `${B}/events/${newId('e')}`, data: { sid: s.id, t: '요청', x: `${r.kind}${r.d ? ' · ' + md(r.d) + (r.time ? ' ' + r.time : '') : ''} · ${String(r.text || '').slice(0, 220)}${r.who ? ' (' + r.who + ')' : ''} → ${md(d)} 결석(${why})으로 적음 ${me}`, d: today(), by: by(), at } },
      ...(old ? [{ path: `${B}/events/${old}`, del: true }] : []), { path: `${B}/inbox/${id}`, del: true }]), `${s.name} · ${lab(d)} 결석으로 적었어요`);
    busy = false; if (!ok) return; $('#dlg').close(); setTimeout(() => syncShare([s.id, ...sibsOf(s).map(x => x.id)]), 300); if (mk) makeupDlg(s.id, d); };
  dlg(`결석으로 적기 · ${esc(s.name)}`, `<div style="white-space:pre-wrap;word-break:break-word"><b>${isDate(r.d) ? lab(r.d) + (r.time ? ' ' + esc(r.time) : '') : '날짜 없음'}</b> ${esc(r.text || '')}${r.who ? ` (${esc(r.who)})` : ''}</div>
    <label class="f">빠지는 날<input type="date" id="arD" min="${lo}" max="${hi}" value="${isDate(r.d) && inR(r.d) && (noDays || isCls(r.d)) ? r.d : ''}"></label>${next.length ? `<div class="col" style="gap:6px"><span class="label">다가오는 수업</span><div class="chips">${next.map(d => `<button type="button" data-ad="${d}">${lab(d)}</button>`).join('')}</div></div>` : ''}<p class="small" id="arH"></p>
    <div class="col" style="gap:6px"><span class="label">사유 <span class="small" style="font-weight:400">병결 · 인정은 벌점 없음</span></span><div class="chips">${ABS_REQ.map(w => `<button type="button" data-aw="${w}">${w}</button>`).join('')}</div></div>
    <p class="small" id="arW" style="color:var(--red);font-weight:700" hidden></p>`,
    '<button type="button" class="btn" data-x="mk">적고 보충 잡기</button><button class="btn dark" type="submit" id="arGo">결석으로 적기</button>',
    b => { if (b.dataset.ad) { $('#arD').value = b.dataset.ad; over = ''; return draw(); } if (b.dataset.aw) { why = b.dataset.aw; return draw(); } if (b.dataset.x === 'mk') return go2(true); }, () => go2(false));
  $('#dlg').onchange = e => { if (e.target.id === 'arD') { over = ''; draw(); } }; draw();
}
function makeupDlg(sid, from) {
  const s = S.students[sid], d0 = shift(from, 2) > today() ? shift(from, 2) : shift(today(), 1);
  return dlg(`보충 잡기 · ${esc(s.name)}`, `<p class="small">${md(from)} (${wd(from)}) 결석 보충</p><label class="f">보충 날짜<input type="date" id="mD" value="${d0}"></label><label class="f">메모<input type="text" id="mX" placeholder="예: 녹화본 보고 오기 · 금요일 4시"></label>`, '<button class="btn dark" type="submit">저장</button>', null, async () => {
    if (!isDate(fv('mD'))) return toast('보충 날짜를 골라 주세요');
    const id = newId('e'), d2 = fv('mD');
    if (await save(() => st.set(`${B}/events/${id}`, { sid: s.id, t: '보충 예정', x: `${md(d2)} 보충${fv('mX') ? ' · ' + fv('mX') : ''}`, memo: fv('mX'), from, d: d2, by: by(), at: Date.now() }), '저장했어요')) $('#dlg').close();
  });
}
// 클리닉 — 오늘 보충 예정 + 오늘 수업인데 지난 정규 TEST가 재시험인 학생
function clinic(my) {
  const dn = wd(today()), mine = s => !my || my.has(s.teacher);
  const mk = S.evRecent.filter(e => e.t === '보충 예정' && e.d === today() && S.students[e.sid] && mine(S.students[e.sid])).map(e => ({ sid: e.sid, t: '보충' }));
  const re = live().filter(s => mine(s) && (s.days || []).includes(dn) && !mk.some(m => m.sid === s.id)).filter(s => { const r = rtOf(s.id).find(x => x.d < today()); return r && r.result === '재시험'; }).map(s => ({ sid: s.id, t: '재시험' }));
  return [...mk, ...re];
}
// 오늘 한눈에 — 지표 8칸 (누르면 그 화면)
function todayStrip(todays, flagged, inqOpen, unpaid) {
  const a = S.att[today()] || {}, m = a.marks || {}, ins = Object.keys(a.inAt || {}).length, m0 = ym(today()) + '-01';
  const all = Object.values(S.students), nw = all.filter(s => s.joined && s.joined >= m0).length, out = all.filter(s => s.status === '퇴원' && s.exit && s.exit.d >= m0).length;
  const late = todays.filter(s => m[s.id] === '지각').length, ab = todays.filter(s => m[s.id] === '결석').length, cl = clinic(isAdmin() ? null : myNames()).length;
  const wl = workOpen().filter(x => x.due && x.due < today()).length, wq = workOpen().filter(x => wkSt(x) === '확인 대기').length, cs = classes().filter(c => (c.days || []).includes(wd(today()))).length;
  const k = (href, l, v, u, sub, bad) => `<${href ? `a href="#${href}"` : 'span'} class="kpi${bad ? ' bad' : ''}"><span class="k">${l}</span><span class="v">${v}<small>${u}</small></span>${sub ? `<span class="s">${sub}</span>` : ''}</${href ? 'a' : 'span'}>`;
  return `<div class="kpis k8 tdy">${[
    k('students', '재원', live().length, '명', `이번 달 신규 ${nw} · 퇴원 ${out}`),
    k(cs ? 'tt' : '', '오늘 수업', todays.length, '명', cs ? `반 ${cs}개` : `${wd(today())}요일`),
    k('att', '등원', ins, `/ ${todays.length}`, '출결 태블릿 기준'),
    k('att', '지각 · 결석', late + ab, '명', `지각 ${late} · 결석 ${ab}`, ab > 0),
    k('', '클리닉', cl, '명', '보충 · 재시험'),
    k('work', '업무 기한 지남', wl, '건', `확인 대기 ${wq}`, wl > 0),
    can('inq') ? k('inq', '진행 중 문의', inqOpen.length, '건', `새 문의 ${inqOpen.filter(q => q.st === '새 문의').length}`) : k('', '먼저 볼 학생', flagged.length, '명', '신호 2개 이상', flagged.length > 0),
    can('pay') && isAdmin() ? (payPast() ? k('pay', `${ymLabel(S.month)} 미납`, unpaid.length, '명', won(unpaid.reduce((a, [, x]) => a + x.total, 0)) + '원', unpaid.length > 0) : k('pay', `${ymLabel(S.month)} 수납`, Object.values(billRows(S.month)).filter(x => x.paid).length, `/ ${Object.values(billRows(S.month)).filter(x => x.paid).length + unpaid.length}`, `${payDue()}일 마감 · 남은 ${won(unpaid.reduce((a, [, x]) => a + x.total, 0))}원`)) : k('', '먼저 볼 학생', flagged.length, '명', '신호 2개 이상', flagged.length > 0)
  ].join('')}</div>`;
}
// 금주 업무 — 이번 주(월~일) 기한이거나 지난 것 · 담당별
function weekWork() {
  const sun = shift(monOf(today()), 6), L = workOpen().filter(x => !x.due || x.due <= sun).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')).slice(0, 12);
  if (!L.length) return '';
  return `<section class="card col"><div class="row between"><h2>금주 업무 <span class="small">${L.length}건</span></h2><a class="small" href="#work">업무 화면 →</a></div><div class="scroll"><table class="stack"><thead><tr><th>담당</th><th>종류</th><th>업무</th><th>준비사항</th><th>데드라인</th><th>진행</th></tr></thead><tbody>${L.map(x => `<tr><td data-l="담당">${esc(x.who || '미정')}</td><td data-l="종류"><span class="pill">${esc(x.kind || '업무')}</span></td><td data-l="업무"><b>${esc(x.text)}</b></td><td data-l="준비사항" class="small">${esc(x.prep || '')}</td><td data-l="데드라인" style="${x.due && x.due < today() ? 'color:var(--red);font-weight:700' : ''}">${x.due ? md(x.due) + ' (' + wd(x.due) + ')' : '-'}</td><td data-l="진행"><span class="pill ${wkSt(x) === '확인 대기' ? 'p-amb' : wkSt(x) === '하는 중' ? 'p-grn' : ''}">${esc(wkSt(x))}</span></td></tr>`).join('')}</tbody></table></div></section>`;
}
function noteBoard() {
  const R = reqs().filter(r => r.kind !== 'TEST 범위' || r.d === today()), my = isAdmin() ? null : myNames();
  const Q = R.filter(r => !my || my.has((S.students[r.sid] || {}).teacher));
  const relay = Object.entries((S.tests[today()] || {}).rt || {}).filter(([sid, x]) => x.relay && S.students[sid]).map(([sid, x]) => ({ sid, t: x.relay }));
  const cl = clinic(my);
  if (!Q.length && !relay.length && !cl.length) return '';
  return `<section class="card col"><div class="row between"><h2>특이사항 <span class="small">학부모 요청 ${Q.length}${cl.length ? ' · 클리닉 ' + cl.length : ''}${relay.length ? ' · 조교 전달 ' + relay.length : ''}</span></h2><span class="small">처리하면 학생 기록으로 넘어가요</span></div>
    ${Q.length ? `<div class="list">${Q.map(r => { const s = S.students[r.sid]; return `<div style="flex-wrap:wrap"><span style="flex:1 1 220px;min-width:0"><span class="pill ${r.kind === '전화 요청' ? 'p-amb' : r.kind === '일정 변경' ? 'p-red' : ''}">${esc(r.kind)}</span> <a href="#student/${r.sid}"><b>${esc(s.name)}</b></a> <span class="small">${esc(s.teacher || '')}${r.who ? ' · ' + esc(r.who) : ''} · ${md(new Date((r.at || 0) + 9 * 3600e3).toISOString())}</span><span style="display:block">${r.d ? `<b>${md(r.d)} (${wd(r.d)})${r.time ? ' ' + esc(r.time) : ''}</b> ` : ''}${esc(r.text || '')}</span></span><span class="row" style="gap:4px;margin-left:auto">${r.kind === '전화 요청' && s.parentPhone ? `<button class="btn sm" data-copy="${esc(s.parentPhone)}">번호</button>` : ''}${r.kind === '일정 변경' ? `<button class="btn sm" data-act="absReq" data-v="${r.id}">결석으로 적기</button>` : ''}<button class="btn sm dark" data-act="reqDone" data-v="${r.id}">처리함</button></span></div>`; }).join('')}</div>` : ''}
    ${cl.length ? `<p class="small"><b>클리닉 ${cl.length}명</b> ${cl.map(x => `<a href="#student/${x.sid}">${esc(S.students[x.sid].name)}</a> ${x.t}`).join(' · ')}</p>` : ''}
    ${relay.length ? `<p class="small"><b>조교 전달 (오늘 TEST)</b> ${relay.map(x => `${esc(S.students[x.sid].name)} — ${esc(x.t)}`).join(' · ')}</p>` : ''}</section>`;
}

// ---------- 시간표 · 공지 · 학원 일정 (crm/yb 기본값 classes · notices · cal) ----------
// 반 = 이름 · 요일 · 시작 · 끝 · 선생님 · 강의실 · 학생 · 금일 시간표는 오늘 화면, 공지 · 일정 · 내 반 시간은 학부모 링크에도
const DAYS6 = ['월', '화', '수', '목', '금', '토'], CAL_KIND = ['휴원', '시험', '행사', '설명회', '보강', '기타'], NT_TO = ['전체', '학부모', '직원'];
const isHM = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '');
const classes = () => ((S.meta && S.meta.classes) || []).slice().sort((a, b) => (a.start || '').localeCompare(b.start || '') || (a.name || '').localeCompare(b.name || '', 'ko'));
const clsOf = sid => classes().filter(c => (c.sids || []).includes(sid));
const liveNotices = to => ((S.meta && S.meta.notices) || []).filter(n => (!to || n.to === '전체' || n.to === to) && (!n.until || n.until >= today())).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (b.at || 0) - (a.at || 0));
function calItems(from, to, pubOnly) {
  const A = [...((S.meta && S.meta.cal) || []).filter(e => !pubOnly || e.pub).map(e => ({ ...e, own: true })),
    ...examDays().map(e => ({ d: e.d, title: `${e.school} 기말`, kind: '시험' })),
    ...((S.meta && S.meta.holidays) || []).filter(isDate).map(d => ({ d, title: '공휴일 · 휴원', kind: '휴원' }))];
  return A.filter(e => (e.end || e.d) >= from && e.d <= to).sort((a, b) => a.d.localeCompare(b.d));
}
const calPill = k => k === '휴원' ? 'p-red' : k === '시험' ? 'p-amb' : k === '설명회' || k === '행사' ? 'p-grn' : '';
const ttCard = (c, edit) => `<div class="ttc"><b>${esc(c.start)}~${esc(c.end)}</b><span>${esc(c.name)}</span><span class="small">${esc(c.teacher || '')}${c.room ? ' · ' + esc(c.room) : ''} · ${(c.sids || []).filter(id => S.students[id] && S.students[id].status === '재원').length}명</span>${edit ? `<button class="btn sm ghost" data-act="clsEdit" data-v="${esc(c.id)}">고치기</button>` : ''}</div>`;
function todayBoard() {
  const dn = wd(today()), C = classes().filter(c => (c.days || []).includes(dn)), m = (S.att[today()] || {}).marks || {}, w = S.work[today()] || {};
  const st = Object.entries(S.staff).filter(([, x]) => x.active !== false && x.name).map(([id, x]) => ({ name: x.name, i: (w.in || {})[id], o: (w.out || {})[id] })), hm = t => new Date(t + 9 * 3600e3).toISOString().slice(11, 16);
  const N = liveNotices('직원').slice(0, 3), E = calItems(today(), shift(today(), 7)).filter(e => e.own || e.kind === '휴원'); // 기말은 「다가오는 시험」 칸에 이미 있음
  if (!C.length && !N.length && !E.length && !classes().length) return `<section class="card col"><div class="row between"><h2>금일 시간표</h2><a class="small" href="#tt">시간표 · 공지 →</a></div><p class="empty">아직 반이 없어요 · 「시간표 · 공지」에서 반을 만들면 오늘 수업 반 · 출결 수 · 출근이 여기 떠요</p></section>`;
  return `<div class="col" style="gap:16px">
    <section class="card col"><div class="row between"><h2>금일 시간표</h2><a class="small" href="#tt">주간 시간표 →</a></div>${C.length ? `<div class="list">${C.map(c => { const L = (c.sids || []).filter(id => S.students[id] && S.students[id].status === '재원'), ok = L.filter(id => m[id]).length; return `<div><span><b>${esc(c.start)}~${esc(c.end)}</b> ${esc(c.name)} <span class="small">${esc(c.teacher || '')}${c.room ? ' · ' + esc(c.room) : ''}</span></span><span class="pill ${ok >= L.length && L.length ? 'p-grn' : ''}">출결 ${ok}/${L.length}</span></div>`; }).join('')}</div>` : `<p class="empty">${classes().length ? '오늘 수업하는 반이 없어요' : '시간표 화면에서 반을 만들면 여기 떠요'}</p>`}
      ${st.length ? `<p class="small"><b>출근</b> ${st.map(x => x.i ? `${esc(x.name)} ${hm(x.i)}${x.o ? '~' + hm(x.o) : ''}` : `<span style="color:var(--mute)">${esc(x.name)} 아직</span>`).join(' · ')}</p>` : ''}</section>
    <section class="card col"><div class="row between"><h2>공지 · 이번 주 일정</h2><a class="small" href="#tt">전체 →</a></div>
      ${N.map(n => `<p class="small">${n.pin ? '<span class="pill p-amb">고정</span> ' : ''}${esc(n.text)}</p>`).join('')}
      ${E.length ? `<div class="list">${E.map(e => `<div><span>${md(e.d)}${e.end && e.end !== e.d ? '~' + md(e.end) : ''} (${wd(e.d)}) ${esc(e.title)}</span><span class="pill ${calPill(e.kind)}">${esc(e.kind || '')}</span></div>`).join('')}</div>` : '<p class="empty">7일 안에 일정이 없어요</p>'}</section></div>`;
}
VIEWS.tt = () => {
  const C = classes(), A = isAdmin(), m = S.calM, [y, mo] = m.split('-').map(Number), last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const items = calItems(`${m}-01`, `${m}-${String(last).padStart(2, '0')}`);
  const N = ((S.meta && S.meta.notices) || []).slice().sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (b.at || 0) - (a.at || 0));
  const noCls = live().filter(s => !C.some(c => (c.sids || []).includes(s.id)));
  return head('시간표 · 공지', '반 시간표 · 학원 공지 · 학원 일정 · 학부모 링크에는 학부모 공지 · 공개 일정 · 그 학생 반 시간만 나가요', A ? '<button class="btn" data-act="ntNew">공지</button><button class="btn" data-act="calNew">일정</button><button class="btn dark" data-act="clsNew">반 만들기</button>' : '') + `
  <section class="card col"><div class="row between"><h2>주간 시간표 <span class="small">${C.length}개 반</span></h2>${A && noCls.length && C.length ? `<span class="small">반 없는 재원생 ${noCls.length}명</span>` : ''}</div>
    ${C.length ? `<div class="scroll"><div class="ttg">${DAYS6.map(d => `<div class="col" style="gap:6px"><b class="ttd${d === wd(today()) ? ' on' : ''}">${d}</b>${C.filter(c => (c.days || []).includes(d)).map(c => ttCard(c, A)).join('') || '<span class="small" style="color:var(--mute)">-</span>'}</div>`).join('')}</div></div>` : `<p class="empty">아직 반이 없어요${A ? ' · 「반 만들기」에서 이름 · 요일 · 시간 · 선생님 · 학생을 고르면 오늘 화면 금일 시간표 · 학부모 링크에 같이 떠요' : ''}</p>`}</section>
  <div class="split">
    <section class="card col"><h2>공지</h2>${N.length ? `<div class="list">${N.map(n => `<div style="display:block"><div class="row between"><span>${n.pin ? '<span class="pill p-amb">고정</span> ' : ''}<span class="pill">${esc(n.to || '전체')}</span>${n.until ? ` <span class="small">${md(n.until)}까지${n.until < today() ? ' · 끝남' : ''}</span>` : ''}</span>${A ? `<span class="row" style="gap:4px"><button class="btn sm ghost" data-act="ntEdit" data-v="${esc(n.id)}">고치기</button></span>` : ''}</div><p style="white-space:pre-wrap;margin:4px 0 0">${esc(n.text)}</p></div>`).join('')}</div>` : '<p class="empty">공지가 없어요</p>'}</section>
    <section class="card col"><div class="row between"><h2>학원 일정</h2><span class="row" style="gap:4px"><button class="btn sm ghost" data-act="calMove" data-v="-1">‹</button><b>${y}년 ${mo}월</b><button class="btn sm ghost" data-act="calMove" data-v="1">›</button></span></div>
      ${monthCal(items, m, today(), esc)}
      ${items.length ? `<div class="list">${items.map(e => `<div><span>${md(e.d)}${e.end && e.end !== e.d ? '~' + md(e.end) : ''} (${wd(e.d)}) ${esc(e.title)} ${e.own ? (e.pub ? '<span class="small">학부모 공개</span>' : '<span class="small">내부</span>') : '<span class="small">자동</span>'}</span><span class="row" style="gap:4px"><span class="pill ${calPill(e.kind)}">${esc(e.kind || '')}</span>${A && e.own ? `<button class="btn sm ghost" data-act="calEdit" data-v="${esc(e.id)}">고치기</button>` : ''}</span></div>`).join('')}</div>` : ''}
      <p class="small">기말 · 공휴일은 「시험 · 방학」 · 설정에서 자동으로 들어와요</p></section>
  </div>`;
};
// ---------- 내 일정 · 원장 시간표 (crm/yb/sched) ----------
// 매주 일정(rep w · days) · 날짜 일정(rep d · d) · 반 시간표(담당) · 문의 상담 예약(상담 담당 · 「12/3 18:00」)이 한 주 칸에 같이 뜸
const SCH_KIND = ['수업', '테스트', '회의', '상담', '미팅', '보충', '기타'];
const schPeople = () => [...new Set([...Object.values(S.staff).filter(x => x.active !== false && (!x.left || x.left > today())).map(x => x.teacherName || x.name), ...teachers(), ...(isAdmin() && S.user && S.user.name ? [S.user.name] : [])].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko')); // 대표(원장 계정)는 직원 명단에 없어도 자기 칸
const schMine = who => myNames().has(who);
const schCanEdit = who => isAdmin() || schMine(who);
const toMin = hm => { const m = /^(\d{1,2}):(\d{2})$/.exec(hm || ''); return m ? +m[1] * 60 + +m[2] : null; };
const toHM = n => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
// 문의 「상담 일시」 칸 → 날짜 · 시각 (예: 12/3 18:00 · 1월 5일 오후 3시 · 2027-01-05 15:30) · 못 읽으면 null
function whenOf(txt, base) {
  const t = String(txt || ''); let y = +(String(base || today()).slice(0, 4)), mo, da, h, mi = 0;
  let m = /(\d{4})[-./](\d{1,2})[-./](\d{1,2})/.exec(t);
  if (m) { y = +m[1]; mo = +m[2]; da = +m[3]; } else { m = /(\d{1,2})\s*[/.월]\s*(\d{1,2})\s*일?/.exec(t); if (!m) return null; mo = +m[1]; da = +m[2]; }
  const r = t.slice(m.index + m[0].length), k = /(\d{1,2})\s*(?::\s*(\d{2})|시\s*(?:(\d{1,2})\s*분|반)?)/.exec(r);
  if (!k) return null; h = +k[1]; mi = k[2] ? +k[2] : k[3] ? +k[3] : /시\s*반/.test(k[0]) ? 30 : 0;
  if (/오후|저녁|밤/.test(r.slice(0, k.index + 1)) && h < 12) h += 12; else if (!/오전/.test(r) && h >= 1 && h <= 9) h += 12; // 학원 시간 — 「3시」는 오후
  if (!mo || mo > 12 || !da || da > 31 || h > 23 || mi > 59) return null;
  const d = `${y}-${String(mo).padStart(2, '0')}-${String(da).padStart(2, '0')}`; if (!isDate(d)) return null;
  return { d: d < shift(String(base || today()).slice(0, 10), -60) ? `${y + 1}${d.slice(4)}` : d, s: toHM(h * 60 + mi) };
}
// 한 사람 · 하루 일정 (시간순 · 겹침 표시)
function schDay(who, d) {
  const dn = wd(d), L = [];
  classes().filter(c => c.teacher === who && (c.days || []).includes(dn)).forEach(c => L.push({ auto: '반', kind: '수업', title: c.name, s: c.start, e: c.end, who, ref: c.id }));
  Object.values(S.sched || {}).filter(x => x.who === who && (x.rep === 'w' ? (x.days || []).includes(dn) && (!x.from || x.from <= d) && (!x.until || x.until >= d) : x.d === d)).forEach(x => L.push(Object.assign({}, x)));
  Object.values(S.inq).filter(q => q.by === who && q.when && !['등록', '미등록'].includes(q.st)).forEach(q => { const w = whenOf(q.when, q.d); if (w && w.d === d) L.push({ auto: '문의', kind: '상담', title: `${q.name || q.who || ''} 상담`, s: w.s, e: toHM(toMin(w.s) + 60), who, ref: q.id }); });
  L.forEach(x => { if (x.hide && !schMine(x.who) && x.by !== by()) { x.title = '일정 있음'; x.kind = ''; x.memo = ''; x.masked = true; } });
  L.sort((a, b) => (a.s || '').localeCompare(b.s || ''));
  L.forEach((a, i) => L.forEach((b, j) => { if (i !== j && toMin(a.s) < toMin(b.e) && toMin(b.s) < toMin(a.e)) a.clash = true; }));
  return L;
}
const schPill = k => k === '미팅' ? 'p-amb' : k === '상담' ? 'p-grn' : '';
const schCard = (x, showWho) => `<button type="button" class="schc${x.clash ? ' clash' : ''}${x.masked ? ' mask' : ''}" data-act="schOpen" data-v="${esc(x.id || '')}" data-auto="${esc(x.auto || '')}" data-ref="${esc(x.ref || '')}"><b>${esc(x.s)}~${esc(x.e)}</b><span>${esc(x.title || '')}</span><span class="small">${x.kind ? `<span class="pill ${schPill(x.kind)}">${esc(x.kind)}</span> ` : ''}${[showWho ? esc(x.who) : '', x.auto ? (x.auto === '반' ? '반 시간표' : '문의 상담') : x.rep === 'w' ? '매주' : '', x.hide && !x.masked ? '나만' : '', x.clash ? '<b class="bad">겹침</b>' : ''].filter(Boolean).join(' · ')}</span></button>`;
function myTodayCard() {
  const me = [...myNames()].filter(n => schPeople().includes(n)), L = me.flatMap(n => schDay(n, today())).sort((a, b) => (a.s || '').localeCompare(b.s || ''));
  if (!me.length) return '';
  return `<section class="card col"><div class="row between"><h2>내 오늘 일정 <span class="small">${L.length}개</span></h2><a class="small" href="#sch">한 주 보기 →</a></div>${L.length ? `<div class="list">${L.map(x => `<div><span><b>${esc(x.s)}~${esc(x.e)}</b> ${esc(x.title || '')}</span><span>${x.kind ? `<span class="pill ${schPill(x.kind)}">${esc(x.kind)}</span>` : ''}${x.clash ? ' <span class="pill p-red">겹침</span>' : ''}</span></div>`).join('')}</div>` : '<p class="empty">오늘 일정이 없어요</p>'}</section>`;
}
VIEWS.sch = () => {
  const P = schPeople(), meN = [...myNames()].find(n => P.includes(n)) || '';
  if (!S.schWho || (S.schWho !== '모두' && !P.includes(S.schWho))) S.schWho = meN || '모두';
  const mon = monOf(S.schWk || today()), ds = DAYS7.map((_, i) => shift(mon, i)), all = S.schWho === '모두', who = all ? P : [S.schWho];
  const cols = ds.map(d => ({ d, L: who.flatMap(w => schDay(w, d)).sort((a, b) => (a.s || '').localeCompare(b.s || '')) }));
  const n = cols.reduce((a, c) => a + c.L.length, 0), clash = cols.reduce((a, c) => a + c.L.filter(x => x.clash).length, 0);
  return head('내 일정 · 시간표', `원장님별 한 주 · 반 시간표 · 문의 상담 예약은 자동으로 들어와요${clash ? ` · <b class="bad">겹침 ${clash}건</b>` : ''}`, `<button class="btn dark" data-act="schNew">일정 더하기</button>`) + `
  <section class="card col">
    <div class="row between" style="flex-wrap:wrap;gap:8px"><div class="seg">${[...P, '모두'].map(x => `<button data-act="schWho" data-v="${esc(x)}" class="${S.schWho === x ? 'on' : ''}">${esc(x === '모두' ? '모두 겹쳐 보기' : x)}${x === meN ? ' (나)' : ''}</button>`).join('')}</div>
      <span class="row" style="gap:4px"><button class="btn sm ghost" data-act="schWk" data-v="-7">‹ 지난주</button><button class="btn sm ghost" data-act="schWk" data-v="0">이번 주</button><button class="btn sm ghost" data-act="schWk" data-v="7">다음 주 ›</button></span></div>
    <p class="small"><b>${md(mon)} ~ ${md(ds[6])}</b> · 일정 ${n}개${all ? ' · 같은 시간에 비어 있는 칸이 상담 · 미팅 잡기 좋은 시간' : ''}</p>
    ${P.length ? `<div class="scroll"><div class="schg">${cols.map(c => `<div class="col" style="gap:6px"><b class="ttd${c.d === today() ? ' on' : ''}">${wd(c.d)} <span class="small">${md(c.d)}</span></b>${c.L.map(x => schCard(x, all)).join('') || '<span class="small" style="color:var(--mute)">-</span>'}</div>`).join('')}</div></div>` : '<p class="empty">직원 · 선생님이 아직 없어요 · 「직원 · 급여」나 「설정」에서 선생님을 더하면 여기서 사람별 일정을 쓸 수 있어요</p>'}
    <p class="small">「나만」으로 저장한 일정은 다른 사람 화면에 「일정 있음」으로만 보여요 (직원 계정이면 자료 자체는 열 수 있으니 비밀번호 · 개인 사정은 적지 마세요)</p>
  </section>`;
};
function schDlg(id, pre = {}) {
  const P = schPeople(), x = Object.assign({ kind: '미팅', rep: 'd', d: today(), s: '14:00', e: '15:00', days: [], who: [...myNames()].find(n => P.includes(n)) || P[0] || '' }, id ? S.sched[id] : pre);
  if (id && !schCanEdit(x.who)) return toast('이 일정은 그 사람과 원장만 고칠 수 있어요');
  const whoL = isAdmin() ? P : P.filter(schMine);
  dlg(id ? '일정 고치기' : '일정 더하기', `<div class="col" style="gap:10px">
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">누구<select id="scWho">${optList(whoL.length ? whoL : [x.who], x.who)}</select></label><label class="f">종류<select id="scKind">${optList(SCH_KIND, x.kind)}</select></label></div>
    <label class="f">내용<input type="text" id="scTitle" maxlength="40" required value="${esc(x.title || '')}" placeholder="예: 대표 미팅 · 김OO 학부모 상담 · 구두 테스트"></label>
    <div class="seg"><button type="button" data-x="rep" data-v="d" class="${x.rep !== 'w' ? 'on' : ''}">날짜 하루</button><button type="button" data-x="rep" data-v="w" class="${x.rep === 'w' ? 'on' : ''}">매주</button></div>
    <input type="hidden" id="scRep" value="${x.rep === 'w' ? 'w' : 'd'}">
    <label class="f" id="scDBox" ${x.rep === 'w' ? 'hidden' : ''}>날짜<input type="date" id="scD" value="${esc(x.d || today())}"></label>
    <div class="f" id="scWBox" ${x.rep === 'w' ? '' : 'hidden'}>요일 <div class="days">${DAYS7.map(d => `<label><input type="checkbox" name="scdd" value="${d}" ${(x.days || []).includes(d) ? 'checked' : ''}>${d}</label>`).join('')}</div></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">시작<input type="time" id="scS" value="${esc(x.s || '')}" required></label><label class="f">끝<input type="time" id="scE" value="${esc(x.e || '')}" required></label></div>
    <label class="row" style="gap:8px;justify-content:flex-start;font-size:14px"><input type="checkbox" id="scHide" ${x.hide ? 'checked' : ''}> 나만 보기 <span class="small">다른 사람 화면엔 「일정 있음」만</span></label>
    <label class="f">메모<input type="text" id="scMemo" maxlength="80" value="${esc(x.memo || '')}"></label>
    <p class="msg" id="scMsg" hidden></p></div>`,
    `${id ? '<button type="button" class="btn ghost" data-x="del">지우기</button>' : ''}<button class="btn dark" type="submit">저장</button>`,
    b => { if (b.dataset.x === 'rep') { $('#scRep').value = b.dataset.v; b.parentElement.querySelectorAll('button').forEach(z => z.classList.toggle('on', z === b)); $('#scDBox').hidden = b.dataset.v === 'w'; $('#scWBox').hidden = b.dataset.v !== 'w'; }
      if (b.dataset.x === 'del') { $('#dlg').close(); save(() => st.del(`${B}/sched/${id}`), '지웠어요'); } },
    () => { const who = fv('scWho'), rep = fv('scRep') === 'w' ? 'w' : 'd', s = fv('scS'), e = fv('scE'), d = fv('scD'), days = [...document.querySelectorAll('[name=scdd]:checked')].map(z => z.value).filter(z => DAYS7.includes(z)), title = fv('scTitle'), msg = $('#scMsg');
      const bad = !title ? '내용을 적어 주세요' : !schCanEdit(who) ? '내 일정만 쓸 수 있어요' : !isHM(s) || !isHM(e) ? '시간을 다시 봐 주세요' : s >= e ? '끝 시간이 시작보다 늦어야 해요' : rep === 'w' && !days.length ? '요일을 하나 이상 골라 주세요' : rep === 'd' && !isDate(d) ? '날짜를 골라 주세요' : '';
      if (bad) { msg.textContent = bad; msg.hidden = false; return; }
      const nid = id || newId('h'), o = { who, kind: SCH_KIND.includes(fv('scKind')) ? fv('scKind') : '기타', title: title.slice(0, 40), rep, s, e, hide: $('#scHide').checked, memo: fv('scMemo').slice(0, 80), by: (id && S.sched[id].by) || by(), at: Date.now() };
      if (rep === 'w') { o.days = days; o.d = DEL; } else { o.d = d; o.days = DEL; }
      $('#dlg').close(); save(() => id ? st.merge(`${B}/sched/${nid}`, o) : st.set(`${B}/sched/${nid}`, Object.fromEntries(Object.entries(o).filter(([, v]) => v !== DEL))), '저장했어요'); });
}
function clsDlg(id) {
  const c = classes().find(x => x.id === id) || { days: [], start: '16:00', end: '18:00', teacher: teachers()[0] || '', sids: [] };
  const L = live().sort((a, b) => (a.teacher === c.teacher ? 0 : 1) - (b.teacher === c.teacher ? 0 : 1) || sortName(a, b));
  dlg(id ? '반 고치기' : '반 만들기', `<div class="col" style="gap:10px"><label class="f">반 이름<input type="text" id="clName" maxlength="30" required value="${esc(c.name || '')}" placeholder="예: 중2 리딩 A"></label>
    <div class="f">요일 ${daysPick(c.days || [])}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">시작<input type="time" id="clStart" value="${esc(c.start || '')}" required></label><label class="f">끝<input type="time" id="clEnd" value="${esc(c.end || '')}" required></label><label class="f">선생님<select id="clT">${optList(teachers(), c.teacher || '')}</select></label><label class="f">강의실<input type="text" id="clRoom" maxlength="20" value="${esc(c.room || '')}"></label></div>
    <div class="f"><div class="row between"><span>학생 <span class="small" id="clN">${(c.sids || []).length}명</span></span><button type="button" class="btn sm ghost" data-x="fill">같은 선생님 · 요일 학생 고르기</button></div><div class="clsl">${L.map(s => `<label><input type="checkbox" name="cls" value="${s.id}" ${(c.sids || []).includes(s.id) ? 'checked' : ''}>${esc(s.name)} <span class="small">${esc(s.teacher || '')} · ${esc((s.days || []).join(''))}</span></label>`).join('')}</div></div>
    <p class="msg" id="clMsg" hidden></p></div>`,
    `${id ? '<button type="button" class="btn ghost" data-x="del">반 지우기</button>' : ''}<button class="btn dark" type="submit">저장</button>`,
    b => { if (b.dataset.x === 'fill') { const dd = [...document.querySelectorAll('[name=dd]:checked')].map(x => x.value), t = fv('clT'); document.querySelectorAll('[name=cls]').forEach(x => { const s = S.students[x.value]; if (s && s.teacher === t && dd.length && dd.every(d => (s.days || []).includes(d))) x.checked = true; }); $('#clN').textContent = document.querySelectorAll('[name=cls]:checked').length + '명'; }
      if (b.dataset.x === 'del') { const all = classes().filter(x => x.id !== id); $('#dlg').close(); save(() => st.merge(B, { classes: all }), '반을 지웠어요').then(ok => ok && syncShare(live().map(s => s.id))); } },
    () => { const name = fv('clName'), dd = [...document.querySelectorAll('[name=dd]:checked')].map(x => x.value).filter(d => DAYS6.includes(d)), a = fv('clStart'), e = fv('clEnd'), msg = $('#clMsg');
      const bad = !name ? '반 이름을 적어 주세요' : !dd.length ? '요일을 하나 이상 골라 주세요' : !isHM(a) || !isHM(e) ? '시간을 다시 봐 주세요' : a >= e ? '끝 시간이 시작보다 늦어야 해요' : '';
      if (bad) { msg.textContent = bad; msg.hidden = false; return; }
      const x = { id: id || newId('c'), name: name.slice(0, 30), days: dd, start: a, end: e, teacher: fv('clT'), room: fv('clRoom').slice(0, 20), sids: [...document.querySelectorAll('[name=cls]:checked')].map(x => x.value).filter(v => S.students[v]) };
      const all = [...classes().filter(y => y.id !== x.id), x]; $('#dlg').close(); save(() => st.merge(B, { classes: all }), '저장했어요').then(ok => ok && syncShare(live().map(s => s.id))); });
  document.querySelector('.clsl').onchange = () => { $('#clN').textContent = document.querySelectorAll('[name=cls]:checked').length + '명'; };
}
function ntDlg(id) {
  const all = (S.meta && S.meta.notices) || [], n = all.find(x => x.id === id) || { to: '전체' };
  dlg(id ? '공지 고치기' : '공지 쓰기', `<div class="col" style="gap:10px"><label class="f">내용<textarea id="ntText" rows="4" maxlength="400" required>${esc(n.text || '')}</textarea></label>
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">누구에게<select id="ntTo">${optList(NT_TO, n.to || '전체')}</select></label><label class="f">언제까지 (비우면 계속)<input type="date" id="ntUntil" value="${esc(n.until || '')}"></label><label class="f" style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="ntPin" ${n.pin ? 'checked' : ''}> 맨 위 고정</label></div>
    <p class="small">학부모 · 전체 공지는 학생 링크 맨 위에 떠요</p></div>`,
    `${id ? '<button type="button" class="btn ghost" data-x="del">지우기</button>' : ''}<button class="btn dark" type="submit">저장</button>`,
    b => { if (b.dataset.x === 'del') { $('#dlg').close(); save(() => st.merge(B, { notices: all.filter(x => x.id !== id) }), '지웠어요').then(ok => ok && syncShare(live().map(s => s.id))); } },
    () => { const text = fv('ntText'); if (!text) return; const u = fv('ntUntil'); const x = { id: id || newId('n'), text: text.slice(0, 400), to: NT_TO.includes(fv('ntTo')) ? fv('ntTo') : '전체', pin: $('#ntPin').checked, until: isDate(u) ? u : '', at: n.at || Date.now(), by: by() };
      $('#dlg').close(); save(() => st.merge(B, { notices: [...all.filter(y => y.id !== x.id), x].slice(-40) }), '저장했어요').then(ok => ok && syncShare(live().map(s => s.id))); });
}
function calDlg(id) {
  const all = (S.meta && S.meta.cal) || [], e = all.find(x => x.id === id) || { d: today(), kind: '행사', pub: true };
  dlg(id ? '일정 고치기' : '일정 더하기', `<div class="col" style="gap:10px"><label class="f">일정<input type="text" id="cvT" maxlength="40" required value="${esc(e.title || '')}" placeholder="예: 겨울방학 설명회 · 설 연휴 휴원"></label>
    <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f">날짜<input type="date" id="cvD" required value="${esc(e.d || '')}"></label><label class="f">끝나는 날 (하루면 비움)<input type="date" id="cvE" value="${esc(e.end || '')}"></label><label class="f">종류<select id="cvK">${optList(CAL_KIND, e.kind || '행사')}</select></label><label class="f" style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="cvP" ${e.pub ? 'checked' : ''}> 학부모 링크에 보임</label></div><p class="msg" id="cvMsg" hidden></p></div>`,
    `${id ? '<button type="button" class="btn ghost" data-x="del">지우기</button>' : ''}<button class="btn dark" type="submit">저장</button>`,
    b => { if (b.dataset.x === 'del') { $('#dlg').close(); save(() => st.merge(B, { cal: all.filter(x => x.id !== id) }), '지웠어요').then(ok => ok && syncShare(live().map(s => s.id))); } },
    () => { const t = fv('cvT'), d = fv('cvD'), en = fv('cvE'); if (!t || !isDate(d)) return; if (en && (!isDate(en) || en < d)) { $('#cvMsg').textContent = '끝나는 날이 시작보다 빠르면 안 돼요'; $('#cvMsg').hidden = false; return; }
      const x = { id: id || newId('v'), title: t.slice(0, 40), d, end: en && en !== d ? en : '', kind: CAL_KIND.includes(fv('cvK')) ? fv('cvK') : '기타', pub: $('#cvP').checked };
      $('#dlg').close(); save(() => st.merge(B, { cal: [...all.filter(y => y.id !== x.id && (y.end || y.d) >= shift(today(), -400)), x] }), '저장했어요').then(ok => ok && syncShare(live().map(s => s.id))); });
}

// ---------- 업무 — 할 일 · 금주 업무 · 출력 신청 · 연락을 한 화면에 (표 · 보드) ----------
// 할 일 문서 하나(todos)에 종류 · 파트 · 준비사항 · 1차 공유 · 데드라인 · 진행 · 확인을 더함 — 예전 할 일도 그대로 보임
const WK_KIND = ['업무', '출력', '연락'], WK_PART = ['공통', '초등', '중등', '고등'], WK_ST = ['할 일', '하는 중', '확인 대기'];
const workOpen = () => Object.values(S.todos).filter(x => !x.done);
const wkSt = x => x.done ? '끝남' : WK_ST.includes(x.st) ? x.st : '할 일';
function workRows() {
  const all = [...Object.values(S.todos), ...Object.values(S.todosDone)].filter((x, i, A) => A.findIndex(y => y.id === x.id) === i);
  return all.filter(x => (S.workPart === '전체' || (x.part || '공통') === S.workPart) && (S.workWho === '전체' || (S.workWho === '나' ? myNames().has(x.who) : x.who === S.workWho)))
    .sort((a, b) => (a.done - b.done) || (a.due || '9').localeCompare(b.due || '9') || (a.at || 0) - (b.at || 0));
}
VIEWS.work = () => {
  const R = workRows(), open = R.filter(x => !x.done), late = open.filter(x => x.due && x.due < today()), wait = open.filter(x => wkSt(x) === '확인 대기'), pr = open.filter(x => x.kind === '출력');
  const P = people(), seg = (k, arr, v) => `<div class="seg">${arr.map(x => `<button data-act="${k}" data-v="${esc(x)}" class="${v === x ? 'on' : ''}">${esc(x)}</button>`).join('')}</div>`;
  const cell = (x, f, inner) => `<td data-l="${f}">${inner}</td>`;
  const row = x => { const ed = !x.done; return `<tr class="${x.done ? 'muted' : ''}">
    ${cell(x, '담당', ed ? `<select data-wk="${x.id}|who"><option value="">미정</option>${optList(P, x.who || '')}</select>` : esc(x.who || '-'))}
    ${cell(x, '종류', ed ? `<select data-wk="${x.id}|kind">${optList(WK_KIND, x.kind || '업무')}</select>` : esc(x.kind || '업무'))}
    ${cell(x, '업무', `<b>${esc(x.text)}</b>${x.sid && S.students[x.sid] ? ` <a class="small" href="#student/${x.sid}">${esc(S.students[x.sid].name)}</a>` : ''}`)}
    ${cell(x, '준비사항', ed ? `<input type="text" data-wk="${x.id}|prep" maxlength="120" value="${esc(x.prep || '')}" placeholder="준비사항">` : esc(x.prep || ''))}
    ${cell(x, '1차 공유', ed ? `<input type="date" data-wk="${x.id}|share" value="${esc(x.share || '')}">` : md(x.share))}
    ${cell(x, '데드라인', ed ? `<input type="date" data-wk="${x.id}|due" value="${esc(x.due || '')}" class="${x.due && x.due < today() ? 'late' : ''}">` : md(x.due))}
    ${cell(x, '진행', x.done ? `<span class="pill p-grn">끝남 ${md(x.doneAt)}</span>` : `<select data-wk="${x.id}|st">${optList(WK_ST, wkSt(x))}</select>`)}
    ${cell(x, '확인', x.checkedBy ? `<span class="small">${esc(x.checkedBy)} 확인</span>` : isAdmin() && !x.done ? `<button class="btn sm" data-act="wkCheck" data-v="${x.id}">확인</button>` : '-')}
    <td>${x.done ? (isAdmin() ? `<button class="btn sm ghost" data-act="wkUndo" data-v="${x.id}">되살림</button>` : '') : `<span class="row" style="gap:4px">${actDone(x) || `<button class="btn sm" data-todo="${x.id}">끝냄</button>`}${isAdmin() ? `<button class="btn sm ghost" data-act="wkDel" data-v="${x.id}" title="지우기">×</button>` : ''}</span>`}</td></tr>`; };
  const parts = S.workPart === '전체' ? WK_PART : [S.workPart];
  const table = parts.map(pt => { const L = R.filter(x => (x.part || '공통') === pt); if (!L.length && S.workPart === '전체') return ''; const dn = L.filter(x => x.done).length;
    return `<section class="card col"><div class="row between"><h2>${pt} 업무 <span class="small">${dn} / ${L.length} 끝</span></h2></div>${L.length ? `<div class="scroll"><table class="stack wk"><thead><tr><th>담당</th><th>종류</th><th>업무</th><th>준비사항</th><th>1차 공유</th><th>데드라인</th><th>진행</th><th>확인</th><th></th></tr></thead><tbody>${L.map(row).join('')}</tbody></table></div>` : '<p class="empty">없어요</p>'}</section>`; }).join('') || '<section class="card"><p class="empty">업무가 없어요 · 위 칸에 적으면 여기 쌓여요</p></section>';
  const card = x => `<div class="wkc"><b>${esc(x.text)}</b><span class="small">${esc(x.who || '담당 미정')} · ${esc(x.kind || '업무')}${x.due ? ' · ' + md(x.due) + (x.due < today() ? ' 지남' : '') : ''}${x.part && x.part !== '공통' ? ' · ' + esc(x.part) : ''}</span>${x.prep ? `<span class="small">준비 · ${esc(x.prep)}</span>` : ''}
    <span class="row" style="gap:4px;margin-top:4px">${x.done ? '' : wkSt(x) === '확인 대기' ? (isAdmin() ? `<button class="btn sm" data-act="wkCheck" data-v="${x.id}">확인 · 끝냄</button>` : '<span class="small">확인 기다림</span>') : `<button class="btn sm" data-act="wkNext" data-v="${x.id}">${wkSt(x) === '할 일' ? '시작 →' : '확인 요청 →'}</button>`}</span></div>`;
  const board = `<div class="wkb">${[...WK_ST, '끝남'].map(c => { const L = R.filter(x => wkSt(x) === c && (c !== '끝남' || (x.doneAt || '') >= shift(today(), -7))); return `<section class="card col"><h2>${c} <span class="small">${L.length}</span></h2><div class="col" style="gap:8px">${L.map(card).join('') || '<p class="empty">없어요</p>'}</div></section>`; }).join('')}</div>`;
  return head('업무', '할 일 · 금주 업무 · 출력 신청 · 학부모 연락을 한곳에 · 맡긴 사람 화면 「나에게 온 할 일」에도 떠요') + `
  <div class="kpis"><span class="kpi"><span class="k">진행 중</span><span class="v">${open.length}<small>건</small></span></span><span class="kpi"><span class="k">기한 지남</span><span class="v" style="${late.length ? 'color:var(--red)' : ''}">${late.length}<small>건</small></span></span><span class="kpi"><span class="k">확인 대기</span><span class="v">${wait.length}<small>건</small></span></span><span class="kpi"><span class="k">출력 신청</span><span class="v">${pr.length}<small>건</small></span></span></div>
  <details class="card addbox" id="wkAdd" ${innerWidth > 900 || S.wkAdd ? 'open' : ''}><summary><b>＋ 업무 적기</b><span class="small">종류 · 담당 · 준비사항 · 1차 공유 · 데드라인</span></summary>  <form id="todoForm" class="col" style="gap:8px;margin-top:12px"><div class="row" style="flex-wrap:wrap;gap:6px"><select id="tdKind">${optList(WK_KIND, '업무')}</select><input type="text" id="tdText" placeholder="업무 내용 (예: 고1 기말 대비 자료 출력 · 2월 시간표 공지)" style="flex:1;min-width:220px" maxlength="200" required><select id="tdWho"><option value="">담당 미정</option>${optList(P, '')}</select></div>
    <div class="row" style="flex-wrap:wrap;gap:6px"><input type="text" id="tdPrep" placeholder="준비사항 (원본 위치 · 매수 등)" style="flex:1;min-width:180px" maxlength="120"><label class="small">1차 공유 <input type="date" id="tdShare"></label><label class="small">데드라인 <input type="date" id="tdDue"></label><select id="tdPart">${optList(WK_PART, '공통')}</select><select id="tdSid"><option value="">학생 없음</option>${live().sort(sortName).map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select><button class="btn dark">추가</button></div></form></details>
  <div class="row between" style="flex-wrap:wrap;gap:8px">${seg('workView', ['표', '보드'], S.workView)}${seg('workPart', ['전체', ...WK_PART], S.workPart)}${seg('workWho', ['전체', '나', ...P], S.workWho)}</div>
  ${S.workView === '보드' ? board : table}`;
};

// ---------- 자료 점검 (운영진) — 신호 · 수강료 · 출결이 틀어지게 만드는 빈칸 · 겹침을 한곳에 ----------
const PHONE = /^01[016789]-?\d{3,4}-?\d{4}$/;
function dataChecks() {
  if (!isAdmin() || !S.ready.students) return [];
  const L = live().sort(sortName), T = teachers(), base = (S.meta && S.meta.base) || {}, out = [];
  const dup = (key) => { const m = {}; L.forEach(s => { const k = key(s); if (k) (m[k] = m[k] || []).push(s); }); return Object.values(m).filter(a => a.length > 1).flat(); };
  const add = (k, t, why, lv, rows) => { if (rows.length) out.push({ k, t, why, lv, L: rows }); };
  add('teacher', '담당 선생님 없음 · 명단에 없는 담당', '선생님별 출결 · 수업일지 · 주간 리포트에서 빠짐', 'red', L.filter(s => !s.teacher || !T.includes(s.teacher)).map(s => [s, s.teacher ? `「${s.teacher}」` : '비어 있음']));
  add('days', '수업 요일 없음', '출결 명단에 안 뜨고 수강료 수업 횟수가 0회로 계산됨', 'red', L.filter(s => !(s.days || []).length).map(s => [s, '요일 없음']));
  add('gcode', '요금 구분 없음 · 없는 구분', '수강료가 0원으로 계산됨', 'red', L.filter(s => !s.gcode || !base[s.gcode]).map(s => [s, s.gcode ? `「${s.gcode}」 요금 없음` : '비어 있음']));
  add('no', '출결번호 없음', '출결 태블릿에서 번호로 못 찾음', 'red', L.filter(s => !s.no).map(s => [s, '번호 없음']));
  // 형제는 보호자 번호 끝 4자리가 같아 출결번호가 겹치는 게 정상(태블릿이 이름을 고르게 함) — 다른 집끼리 겹칠 때만
  const digits = v => String(v || '').replace(/\D/g, ''), byNo = {}; L.forEach(s => s.no && (byNo[s.no] = byNo[s.no] || []).push(s));
  add('nodup', '다른 집인데 출결번호가 같음', '태블릿에서 번호를 누르면 이름을 한 번 더 골라야 함 · 잘못 고르면 다른 학생이 찍힘', 'amb', Object.values(byNo).filter(a => a.length > 1 && new Set(a.map(s => digits(s.parentPhone))).size > 1).flat().map(s => [s, `${s.no} 겹침`]));
  add('phone', '보호자 휴대폰 없음 · 모양 다름', '결석 · 수강료 안내 문구를 보낼 곳이 없음', 'amb', L.filter(s => !PHONE.test(String(s.parentPhone || '').trim())).map(s => [s, s.parentPhone ? `「${s.parentPhone}」` : '비어 있음']));
  add('name', '같은 이름 재원생', '두 번 등록된 학생인지 확인', 'amb', dup(s => s.name).map(s => [s, `${s.school || ''} ${s.grade || ''}`.trim() || '학교 · 학년 없음']));
  add('grade', '학교 · 학년 빈칸', '학년별 · 학교별 통계와 시험 범위 · 내신 채점 대상에서 빠짐', 'info', L.filter(s => !s.school || !/[초중고]\s*\d/.test(String(s.grade || ''))).map(s => [s, [!s.school && '학교 없음', !/[초중고]\s*\d/.test(String(s.grade || '')) && `학년 「${s.grade || ''}」`].filter(Boolean).join(' · ')]));
  add('consult', '상담 기록 없음', '「상담 30일」 신호가 날짜 없이 계속 뜸', 'info', L.filter(s => !s.lastConsult).map(s => [s, '없음']));
  add('link', '학부모 링크 없음', '주간 리포트 · 숙제 · 내신 채점을 학부모가 못 봄', 'info', L.filter(s => !s.shareTok).map(s => [s, '없음']));
  const SF = Object.entries(S.staff).filter(([, x]) => !x.left || x.left > today());
  add('staff', '직원 — 로그인 메일 · 급여 조건 없음', '메일이 없으면 접속이 안 되고, 급여 조건이 없으면 명세서가 0원', 'amb', SF.filter(([id, x]) => !x.email || !S.staffPay[id]).map(([id, x]) => [{ id: '', name: x.name || '(이름 없음)', staff: true }, [!x.email && '메일 없음', !S.staffPay[id] && '급여 조건 없음'].filter(Boolean).join(' · ')]));
  return out;
}
VIEWS.check = () => {
  if (!isAdmin()) return head('자료 점검', '운영진 계정만 볼 수 있어요');
  const C = dataChecks(), sum = lv => C.filter(c => c.lv === lv).reduce((a, c) => a + c.L.length, 0), d = bkAge();
  const LV = { red: ['바로 고칠 것', 'p-red'], amb: ['확인할 것', 'p-amb'], info: ['참고', 'p-info'] };
  return head('자료 점검', `재원 ${live().length}명 기준 · 이름을 누르면 학생 카드가 열리고, 카드 위 「정보 고치기」에서 바로 고칠 수 있어요`) + `
  <div class="kpis"><span class="kpi"><span class="k">바로 고칠 것</span><span class="v">${sum('red')}<small>건</small></span></span><span class="kpi"><span class="k">확인할 것</span><span class="v">${sum('amb')}<small>건</small></span></span><span class="kpi"><span class="k">참고</span><span class="v">${sum('info')}<small>건</small></span></span><span class="kpi"><span class="k">마지막 백업</span><span class="v">${d === null ? '없음' : d ? d + '<small>일 전</small>' : '오늘'}</span></span></div>
  ${d === null || d > 7 ? `<section class="card row between" style="flex-wrap:wrap;gap:8px"><span><b>백업을 ${d === null ? '받은 적이 없어요' : d + '일 동안 안 받았어요'}</b> <span class="small">· 잘못 지우거나 덮어써도 되돌릴 파일이 없어요</span></span><a class="btn dark sm" href="#settings">설정 › 백업으로</a></section>` : ''}
  ${C.length ? ['red', 'amb', 'info'].flatMap(lv => C.filter(c => c.lv === lv)).map(c => { const rows = `<div class="list">${c.L.slice(0, 40).map(([s, x]) => s.staff ? `<div><span><b>${esc(s.name)}</b></span><span class="small">${esc(x)}</span></div>` : `<div class="click" data-open="${esc(s.id)}">${who(s)}<span class="small">${esc(x)}</span></div>`).join('')}${c.L.length > 40 ? `<p class="small">외 ${c.L.length - 40}명</p>` : ''}</div>`;
    return c.lv === 'info' ? `<details class="card col"><summary class="row between" style="cursor:pointer"><b>${esc(c.t)}</b><span class="pill ${LV[c.lv][1]}">${LV[c.lv][0]} ${c.L.length}</span></summary><p class="note">${esc(c.why)}</p>${rows}</details>`
      : `<section class="card col"><div class="row between"><h2>${esc(c.t)} <span class="pill ${LV[c.lv][1]}">${LV[c.lv][0]} ${c.L.length}</span></h2></div><p class="note">${esc(c.why)}</p>${rows}</section>`; }).join('')
    : '<section class="card"><p class="empty">걸린 것이 없어요 · 자료가 깨끗해요</p></section>'}`;
};

// ---------- 내신 채점 — 문항표 올림 → 학생 링크에서 답 · 틀린 이유 → 분석지 ----------
const NX_EX = '1 어휘 3 3.5 교과서 1과 원문\n2 어법 5 4 교과서 2과 변형 | 수동태 시제\n3 빈칸 2 4.5 모의고사 10월 변형\n서답1 영작 - 5 본문 3과 조건 영작';
const nxText = items => (items || []).map(it => [it.no, it.type, it.sub ? '-' : it.ans, it.pt, it.src].filter(x => x !== '' && x != null).join(' ')).join('\n');
// 시험 채점 — 내신(학교 · 학년으로 대상) · 학원 TEST(반 · 신택스 · 학년으로 대상 · 12-06)
const nxAcad = e => e.kind === '학원';
const nxTargets = e => nxAcad(e) ? targetOf(e.to) : live().filter(s => schMatch(s, e));
const nxLabel = e => nxAcad(e) ? `학원 TEST · ${e.to || ''}` : `${e.school || ''} ${e.grade || ''}`;
// 선생님이 찍은 틀린 번호 → 학생 제출과 같은 모양 (객관식은 정답 · 빈칸, 서답형은 만점 · 0점)
const markSub = (e, m) => { const ans = {}; (e.items || []).forEach(it => { const w = (m.wrong || []).includes(it.no); ans[it.no] = it.sub ? (w ? 0 : it.pt) : (w ? '' : it.ans); }); return { ans, why: {}, at: m.at, by: m.by, teacher: true }; };
function nxMsg(s, e, sub) {
  const A = analyze(e, sub), weak = A.types.filter(t => t.rate < 100).slice(0, 2);
  return `[${ORG()}] ${s.name} 학생 ${nxAcad(e) ? e.title : `${e.school} ${e.title}`} 영어 분석\n점수 ${A.got} / ${A.max} · 틀린 문항 ${A.wrong.length}개` + (weak.length ? `\n약한 영역 ${weak.map(t => `${t.k} ${t.rate}%`).join(' · ')}` : '') + (A.reasons.length ? `\n많이 고른 이유 ${A.reasons.slice(0, 2).map(r => r[0]).join(' · ')}` : '') + (A.fixes.length ? '\n\n해결책\n' + A.fixes.slice(0, 3).map(f => '- ' + f).join('\n') : '') + ((S.meta && S.meta.winterPlan) ? `\n\n겨울방학 대비\n${S.meta.winterPlan}` : '');
}
VIEWS.naesin = () => {
  const L = Object.values(S.nexam).sort((a, b) => (b.d || '').localeCompare(a.d || '')), ed = S.nxEdit ? S.nexam[S.nxEdit] : null;
  const f = S.nxDraft || (S.nxDraft = ed ? { kind: ed.kind || '내신', to: ed.to || '', school: ed.school, grade: ed.grade, title: ed.title, d: ed.d || '', note: ed.note || '', items: nxText(ed.items) } : { kind: '내신', to: '', school: '', grade: '', title: '', d: today(), note: '', items: '' });
  const P = parseItems(f.items), sch = [...new Set(((S.meta && S.meta.exams) || []).map(e => e.school).filter(Boolean))];
  const R = S.nxRes && S.nexam[S.nxRes.eid] ? S.nxRes : null;
  const acad = f.kind === '학원', tgs = ['재원 전체', ...teachers().map(t => t + ' 반'), ...((S.meta && S.meta.syntax) || []).map(x => '신택스 ' + x)];
  return head('시험 채점', '내신 · 학원 TEST 문항표를 올리고 열면, 학생이 링크에서 답과 틀린 이유를 넣거나 선생님이 틀린 번호만 찍어 분석지를 받아요') + `
  <section class="card col"><div class="row between"><h2>${ed ? '고치는 중 · ' + esc(nxLabel(ed) + ' ' + ed.title) : '새 시험'}</h2>${ed ? '<button class="btn sm ghost" data-act="nxNew">새 시험으로</button>' : ''}</div>
    <div class="seg"><button data-act="nxKind" data-v="내신" class="${acad ? '' : 'on'}">내신 시험</button><button data-act="nxKind" data-v="학원" class="${acad ? 'on' : ''}">학원 TEST</button></div>
    ${acad ? `<div class="grid g3"><label class="f">대상 <span class="small">반 · 신택스 단계 · 학년</span><input type="text" data-nx="to" list="nxTo" maxlength="30" value="${esc(f.to)}" placeholder="예: 김선생 반"><datalist id="nxTo">${tgs.map(x => `<option value="${esc(x)}">`).join('')}</datalist></label><label class="f">시험<input type="text" data-nx="title" maxlength="30" value="${esc(f.title)}" placeholder="예: 12월 1주 단원 TEST"></label><label class="f">시험 날짜<input type="date" data-nx="d" value="${esc(f.d)}"></label></div>` : `<div class="grid g4"><label class="f">학교<input type="text" data-nx="school" list="nxSch" maxlength="20" value="${esc(f.school)}" placeholder="예: 만월중"><datalist id="nxSch">${sch.map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>
    <label class="f">학년<input type="text" data-nx="grade" maxlength="4" value="${esc(f.grade)}" placeholder="예: 2"></label>
    <label class="f">시험<input type="text" data-nx="title" maxlength="30" value="${esc(f.title)}" placeholder="예: 2학기 기말"></label>
    <label class="f">시험 날짜<input type="date" data-nx="d" value="${esc(f.d)}"></label></div>`}
    <label class="f">문항표 <span class="small">한 줄에 한 문항 · 「번호 유형 정답 배점 출처 | 핵심 포인트」 · 출처에 교과서 · 모의 · 부교재 · 외부와 원문 · 변형을 쓰면 출처별 정답률이 나옴 · 서답형은 번호를 서답1처럼, 정답 칸은 -</span><textarea data-nx="items" rows="10" placeholder="${esc(NX_EX)}" style="font-family:ui-monospace,monospace">${esc(f.items)}</textarea></label>
    <p class="small" id="nxPrev">${nxPrev(P)}</p>
    <label class="f">이번 시험 총평 <span class="small">학생 분석지 맨 위에 나옴</span><textarea data-nx="note" rows="3" maxlength="600" placeholder="예: 서술형 비중이 늘었고 본문 변형 문제가 많았습니다">${esc(f.note)}</textarea></label>
    <div class="row"><button class="btn dark" data-act="nxSave">저장</button><span class="small">저장한 뒤 아래 목록에서 「열기」를 눌러야 학생 링크에 나와요</span></div></section>
  <section class="card col"><h2>시험 목록</h2>${L.length ? `<div class="scroll"><table class="stack"><thead><tr><th>학교 · 대상</th><th>시험</th><th>문항 · 총점</th><th>대상</th><th>학생 링크</th><th></th></tr></thead><tbody>
    ${L.map(e => { const T = nxTargets(e), tk = T.filter(x => x.shareTok).length, its = e.items || []; return `<tr><td data-l="대상"><span><b>${esc(nxLabel(e))}</b></span></td><td data-l="시험"><span>${esc(e.title)} <span class="small">${md(e.d)}</span></span></td><td data-l="문항">${its.length}문항 · ${Math.round(its.reduce((a, x) => a + x.pt, 0) * 10) / 10}점</td><td data-l="대상"><span>${T.length}명 <span class="small">링크 있는 ${tk}명</span></span></td><td data-l="학생 링크"><span class="row" style="gap:6px"><span class="pill ${e.open ? 'p-grn' : ''}">${e.open ? '열림' : '닫힘'}</span><button class="btn sm ${e.open ? '' : 'dark'}" data-act="nxOpen" data-v="${esc(e.id)}">${e.open ? '닫기' : '열기'}</button></span></td><td><span class="row"><button class="btn sm" data-act="nxRes" data-v="${esc(e.id)}">제출 보기</button><button class="btn sm ghost" data-act="nxEdit" data-v="${esc(e.id)}">고치기</button></span></td></tr>`; }).join('')}
  </tbody></table></div>` : '<p class="empty">아직 올린 시험이 없어요</p>'}</section>
  ${R ? nxResHtml(S.nexam[R.eid], R.rows) : ''}
  <section class="card col"><h2>겨울방학 연결 문구</h2><p class="note">모든 분석지 끝에 나옴 · 학생마다 해결책 두 가지가 붙음${isAdmin() ? '' : ' · 운영진만 바꿀 수 있음'}</p>${isAdmin() ? `<textarea data-metat="winterPlan" rows="4" maxlength="600" placeholder="예: 윈터스쿨에서 고1 3월 모의고사 대비 · 구문 집중반을 엽니다">${esc((S.meta && S.meta.winterPlan) || '')}</textarea>` : `<p style="white-space:pre-wrap">${esc((S.meta && S.meta.winterPlan) || '아직 없어요')}</p>`}</section>
  <section class="card col"><h2>완주 계획 교재 · 방학 특강</h2><p class="note">학생 카드 「방학 완주 계획」에서 고르는 목록${isAdmin() ? '' : ' · 운영진만 바꿀 수 있음'}</p>${isAdmin() ? `<label class="f">교재 <span class="small">한 줄에 「커리큘럼 또는 단어 | 이름 | 총 강 수」</span><textarea data-metat="wpBooks" rows="5" maxlength="1500">${esc((S.meta && S.meta.wpBooks) || BOOKS0)}</textarea></label>
    <label class="f">방학 특강 <span class="small">한 줄에 「달 | 기간 | 특강 이름」 · 비우면 안 나옴</span><textarea data-metat="wpMonths" rows="3" maxlength="600">${esc(S.meta && S.meta.wpMonths != null ? S.meta.wpMonths : MONTHS0)}</textarea></label>
    <label class="f">기본 목표일<input type="date" data-metat="wpEnd" value="${esc((S.meta && S.meta.wpEnd) || '')}"></label><p class="small">지금 읽힌 교재 ${WPB().length}권 · ${WPB().map(b => esc(b.n) + ' ' + b.t + '강').join(' · ')}</p>` : `<p class="small">${WPB().map(b => esc(b.n) + ' ' + b.t + '강').join(' · ')}</p>`}</section>
  <section class="card col"><h2>주간 숙제 문구 · 반</h2><p class="note">학생 카드 「주간 숙제」 문장에 들어가는 말${isAdmin() ? '' : ' · 운영진만 바꿀 수 있음'}</p>${isAdmin() ? `<div class="grid g2"><label class="f">단어 숙제<input type="text" data-metat="hwWord" value="${esc(HWS().wordPhrase)}" maxlength="80"></label><label class="f">단어 총복습<input type="text" data-metat="hwRev" value="${esc(HWS().reviewPhrase)}" maxlength="80"></label>
    <label class="f">강의 숙제<input type="text" data-metat="hwSyn" value="${esc(HWS().synPhrase)}" maxlength="80"></label><label class="f">강의 이름<input type="text" data-metat="hwSynName" value="${esc(HWS().synName)}" maxlength="20"></label>
    <label class="f">테스트 전 총복습 일수<select data-metat="hwRevDays">${[1, 2].map(n => `<option ${HWS().reviewDays === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div><div class="grid g2"><label class="f">문장 맨 위에 붙일 말<input type="text" data-metat="hwHead" value="${esc(HWS().headLine)}" maxlength="120"></label><label class="f">문장 맨 아래에 붙일 말<input type="text" data-metat="hwTail" value="${esc(HWS().tailLine)}" maxlength="120"></label></div>
    <label class="f">반 <span class="small">한 줄에 「반 이름 | 수업 요일(월수) | 기준 수업 날짜 | 그날 Day | 수업 날 숙제 | 다음 날 숙제 | 페이퍼 테스트 요일(금) | 페이퍼 문구」 · 뒤 두 칸은 비워도 됨</span><textarea data-metat="hwCls" rows="4" maxlength="2000">${esc(S.meta && S.meta.hwCls != null ? S.meta.hwCls : HW_CLS0)}</textarea></label><p class="small">지금 읽힌 반 ${HWC().length}개 · ${HWC().map(c => esc(c.name) + ' ' + c.days.map(d => HWD[d]).join('') + (c.anchorDay != null ? ` · ${c.anchorDate.slice(5)} Day${c.anchorDay}` : ' · 기준 없음') + (c.paperDays.length ? ` · 페이퍼 ${c.paperDays.map(d => HWD[d]).join('')}` : '')).join(' / ')}</p>` : ''}</section>`;
};
function nxPrev(P) {
  const n = P.items.length, sub = P.items.filter(x => x.sub).length, tot = Math.round(P.items.reduce((a, x) => a + x.pt, 0) * 10) / 10;
  return (n ? `<b>${n}문항</b> · 객관식 ${n - sub} · 서답형 ${sub} · 총점 ${tot}점` : '문항표를 붙여 넣으면 여기서 확인돼요') + (P.bad.length ? ` · <b style="color:var(--red)">${P.bad.slice(0, 5).join(', ')}번째 줄을 못 읽었어요</b>` : '') + (P.dup.length ? ` · <b style="color:var(--red)">번호가 겹침 ${P.dup.map(esc).join(', ')}</b>` : '') + (n && tot !== 100 && !(S.nxDraft && S.nxDraft.kind === '학원') ? ` · <span style="color:var(--amb)">총점이 100이 아니에요</span>` : ''); // 학원 TEST는 총점 자유
}
function nxResHtml(e, rows) {
  const its = e.items || [], A = rows.map(r => ({ ...r, a: analyze(e, r.sub) })), n = A.length;
  const itemWrong = its.map(it => ({ it, w: A.filter(r => r.a.wrong.some(w => w.no === it.no)).length })).filter(x => x.w).sort((a, b) => b.w - a.w).slice(0, 8);
  const rc = {}; A.forEach(r => r.a.reasons.forEach(([k, c]) => rc[k] = (rc[k] || 0) + c)); const top = Object.entries(rc).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `<section class="card col"><div class="row between"><h2>제출 · ${esc(nxLabel(e) + ' ' + e.title)}</h2><span class="small">대상 ${nxTargets(e).length}명 · 학생 제출 ${A.filter(r => !r.sub.teacher).length} · 선생님 입력 ${A.filter(r => r.sub.teacher).length}</span></div>
  ${n ? `<div class="scroll"><table class="stack"><thead><tr><th>학생</th><th class="c">점수</th><th class="c">틀린 문항</th><th>가장 약한 영역</th><th>많이 고른 이유</th></tr></thead><tbody>
  ${A.sort((a, b) => b.a.got - a.a.got).map(r => `<tr class="click" data-open="${esc(r.sid)}"><td data-l="학생"><span><b>${esc((S.students[r.sid] || {}).name || '')}</b>${r.sub.teacher ? ' <span class="small">선생님 입력</span>' : ''}</span></td><td data-l="점수" class="c">${r.a.got} / ${r.a.max}</td><td data-l="틀림" class="c">${r.a.wrong.length}</td><td data-l="약한 영역">${r.a.types[0] && r.a.types[0].rate < 100 ? `${esc(r.a.types[0].k)} ${r.a.types[0].rate}%` : '-'}</td><td data-l="이유">${r.a.reasons[0] ? esc(r.a.reasons[0][0]) : '-'}</td></tr>`).join('')}
  </tbody></table></div>
  <div class="grid g2"><div><b>많이 틀린 문항</b><div class="list">${itemWrong.map(x => `<div><span>${esc(x.it.no)}번 · ${esc(x.it.type)} <span class="small">${esc(x.it.src || '')}</span></span><b>${x.w}명 / ${n}</b></div>`).join('') || '<p class="empty">없음</p>'}</div></div>
  <div><b>반 전체 틀린 이유</b><div class="list">${top.map(([k, c]) => `<div><span>${esc(k)}</span><b>${c}</b></div>`).join('') || '<p class="empty">고른 이유가 없어요</p>'}</div></div></div>` : '<p class="empty">아직 제출 · 입력한 학생이 없어요</p>'}${nxMarkHtml(e, A)}</section>`;
}
// 선생님이 틀린 번호만 찍기 — 종이로 본 TEST · 링크 없는 학생 (칸을 비우면 지움 · 「없음」= 다 맞음)
function nxMarkHtml(e, A) {
  const sub = new Set(A.filter(r => !r.sub.teacher).map(r => r.sid)), T = nxTargets(e).filter(s => !sub.has(s.id)).sort(sortName);
  if (!T.length) return '';
  return `<details class="nxm"${S.nxmOpen ? ' open' : ''}><summary><b>틀린 번호 찍기</b> <span class="small">종이 시험 · 링크 없는 학생 ${T.length}명 · 번호를 띄어 쓰고 칸을 나가면 저장 · 다 맞으면 「없음」</span></summary>
    <div class="list">${T.map(s => { const m = (e.marks || {})[s.id]; return `<div><span><b>${esc(s.name)}</b> <span class="small">${esc(sg(s))}</span></span><input type="text" data-nxm="${esc(e.id)}|${esc(s.id)}" value="${m ? esc((m.wrong || []).join(' ') || '없음') : ''}" placeholder="예: 3 7 12 서답1" aria-label="${esc(s.name)} 틀린 번호"></div>`; }).join('')}</div></details>`;
}
async function nxLoad(eid) {
  const e = S.nexam[eid]; if (!e) return;
  const T = nxTargets(e).filter(x => x.shareTok), rows = [];
  await Promise.all(T.map(async s => { try { const d = (await st.getCol(`${B}/share/${s.shareTok}/in`, [['eid', '==', eid]])).map(x => x.data).filter(x => x.type === 'naesin').sort((a, b) => b.at - a.at)[0]; if (d) rows.push({ sid: s.id, sub: d }); } catch (err) { console.error(err); } }));
  const fresh = await st.getDoc(`${B}/nexam/${eid}`).catch(() => null), mk = (fresh && fresh.marks) || e.marks || {}; // 막 저장한 표시는 화면 자료보다 먼저 들어옴
  Object.entries(mk).forEach(([sid, m]) => { if (m && S.students[sid] && !rows.some(r => r.sid === sid)) rows.push({ sid, sub: markSub(e, m) }); });
  S.nxRes = { eid, rows }; render();
}

let kbuf = '', kmode = 'in', kmsg = '', kpick = [];
VIEWS.kiosk = () => `<div class="kiosk"><div class="row between"><button class="btn sm ghost" data-act="kioskExit">← 나가기</button><span class="small">${md(today())} (${wd(today())})</span></div>
  <h1>${kmode === 'staff' ? '직원 출퇴근' : '등원 · 하원'}</h1><p class="small">${kmode === 'staff' ? '출퇴근 번호 4자리 · 처음 누르면 출근, 다시 누르면 퇴근' : '보호자 휴대폰 뒷 4자리를 누르세요'}</p>
  <div class="seg km"><button class="${kmode === 'in' ? 'on' : ''}" data-km="in">등원</button><button class="${kmode === 'out' ? 'on' : ''}" data-km="out">하원</button><button class="${kmode === 'staff' ? 'on' : ''}" data-km="staff">직원</button></div>
  <div class="disp">${kbuf.padEnd(4, '·')}</div>
  ${kpick.length ? `<div class="col" style="gap:6px"><p class="small">같은 번호 학생이 ${kpick.length}명이에요 · 이름을 눌러 주세요</p>${kpick.map(s => `<button class="btn" data-kpick="${s.id}">${esc(s.name)} · ${esc(sg(s))}</button>`).join('')}</div>`
    : `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '지움', 0, '확인'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>`}
  ${kmsg}</div>`;

function bkBadge() { const d = bkAge(), b = S.meta && S.meta.lastBackup; return d === null ? '<span class="pill p-red">받은 적 없음</span>' : `<span class="pill ${d > 7 ? 'p-red' : d > 3 ? 'p-amb' : 'p-grn'}">마지막 ${d ? d + '일 전' : '오늘'} · ${esc((b.by || '').split('@')[0])} · 문서 ${b.n}개</span>`; }
VIEWS.settings = () => {
  if (!isAdmin()) return head('설정', '운영진 계정만 볼 수 있어요');
  const m = S.meta || {};
  return head('설정 · 가져오기', '요금 · 공휴일 · 선생님 · 자료 가져오기') + `
  ${isOwner() ? `<section class="card col"><h2>자료 가져오기</h2><p class="note">영어발전소 시트에서 만든 가져오기 파일(JSON)을 고르면 학생 · 기록 · 상담 · 수강료 · 시험 일정이 한 번에 들어갑니다. 이미 있는 학생 · 상담은 덮어쓰지 않고 빈 칸만 채웁니다. 백업 파일을 고르면 그 시점으로 되돌립니다. 둘 다 시작 전에 지금 자료를 백업 파일로 먼저 받습니다.</p>
  <div class="row"><label class="btn" style="position:relative">가져오기 파일 고르기 (JSON · 단어 앱 명단 CSV)<input type="file" id="importFile" accept=".json,.csv,application/json,text/csv" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none"></label><b id="importMsg">${esc(S.importMsg || '')}</b></div></section>` : ''}
  <section class="card col"><div class="row between"><h2>백업</h2>${bkBadge()}</div><p class="note">무료 요금제라 자동 백업이 없어요 · 학생 · 출결 · 수업일지 · 수강료 · 급여 · 톡까지 전부 한 파일로 받아요 · 한 주에 한 번 받아 원장 컴퓨터 · 개인 드라이브에 보관해 주세요 (학생 연락처 · 급여가 다 들어 있어 공유 폴더 · 단톡방에 올리지 않기) · 되돌릴 때는 위 「자료 가져오기」에서 그 파일을 고르면 돼요</p>
  <div class="row"><button class="btn dark" data-act="backup">전체 백업 받기</button><b id="bkMsg">${esc(S.bkMsg || '')}</b></div></section>
  ${S.meta ? `<section class="card col"><h2>기본값</h2><div class="grid g2">
    ${Object.entries(m.base || {}).map(([k, v]) => `<label class="f">${esc(k)} 월 8회 요금<input type="number" step="1000" data-meta="base.${esc(k)}" value="${esc(v)}"></label>`).join('')}
    <label class="f">가족 할인 (원)<input type="number" step="1000" data-meta="famDisc" value="${esc(m.famDisc || 0)}"></label>
    <label class="f">하프윈터 (원)<input type="number" step="10000" data-meta="winter.하프윈터" value="${esc((m.winter || {})['하프윈터'] || 0)}"></label>
    <label class="f">풀윈터 (원)<input type="number" step="10000" data-meta="winter.풀윈터" value="${esc((m.winter || {})['풀윈터'] || 0)}"></label>
    <label class="f">담당 선생님 (쉼표로)<input type="text" data-meta="teachers" value="${esc((m.teachers || []).join(', '))}"></label>
    <label class="f">결제 링크 (결제선생 · 카드 결제 주소)<input type="text" data-metat="payLink" value="${esc(m.payLink || '')}" placeholder="https://"></label>
    <label class="f">출결 태블릿 나가기 번호 (4자리 · 비우면 바로 나감)<input type="text" inputmode="numeric" maxlength="4" data-metat="kioskPin" value="${esc(m.kioskPin || '')}"></label>
    <label class="f">손대지 않으면 자동 로그아웃 (분 · 0이면 끔 · 출결 태블릿은 빼고)<input type="number" min="0" max="600" data-meta="idleMin" value="${esc(m.idleMin || 0)}"></label>
    <label class="f">학원 이름 (문자 · 결과표 · 명세서 머리)<input type="text" maxlength="30" data-metat="orgName" value="${esc(m.orgName || '영어발전소')}"></label>
    <label class="f">쓰기 시작한 날 (대시보드 「도입 전후」 기준)<input type="date" data-metat="goLive" value="${esc(m.goLive || GOLIVE0)}"></label>
    <label class="f">수강료 납부 마감 (매달 며칠)<input type="number" min="1" max="28" data-meta="payDue" value="${esc(m.payDue || 5)}"></label>
    <label class="f">마감 며칠 전부터 안내 목록에<input type="number" min="0" max="15" data-meta="payNotice" value="${esc(m.payNotice ?? 3)}"></label>
    <label class="f" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" data-meta="autoAbs" ${m.autoAbs ? 'checked' : ''}> 결석 자동 판정 <span class="small" style="font-weight:400">수업 요일 다음 날 아침에 출결이 비어 있으면 결석(자동)으로 적음 · 켠 날 이후만 · 공휴일 · 휴원 일정 · 등록 전은 뺌</span></label>
    <label class="f">계좌 안내<input type="text" data-metat="bankInfo" value="${esc(m.bankInfo || '')}" placeholder="은행 · 계좌번호 · 예금주"></label>
    <label class="f">공휴일 (YYYY-MM-DD 쉼표로)<input type="text" data-meta="holidays" value="${esc((m.holidays || []).join(', '))}"></label>
  </div></section>
  ${talkHrSection(m)}
  ${ntfSection(m)}
  <section class="card col"><h2>벌점</h2><p class="note">출결 · 숙제 · 정규 TEST에서 자동으로 쌓임 · 한 달 단위 · 0점으로 두면 세지 않음</p><div class="grid g3">
    ${[['지각', '지각'], ['결석', '결석'], ['숙제미완', '숙제 미완'], ['재시험', 'TEST 재시험'], ['yellow', '옐로카드 (한 달 합계)'], ['red', '레드카드 (한 달 합계)']].map(([k, l]) => `<label class="f">${l}<input type="number" min="0" data-meta="pen.${k}" value="${esc(pen()[k])}"></label>`).join('')}
    <label class="f">진도 기준 (한 주 1명 평균 강 수)<input type="number" min="0" data-meta="lecGoal" value="${esc((m.lecGoal ?? 3))}"></label></div></section>
  <section class="card col"><h2>정규 TEST</h2><p class="note">영역은 쉼표로 · 비우면 기본 5개 (${RT_AREAS0.join(' · ')}) · 통과 기준은 한 줄에 하나 · 학생 카드와 학부모 화면에 그대로 나옴</p><div class="grid g2">
    <label class="f">채점 영역<input type="text" data-meta="rtAreas" value="${esc((m.rtAreas || []).join(', '))}" placeholder="${esc(RT_AREAS0.join(', '))}"></label>
    <label class="f">다음 TEST 통과 기준<textarea data-metat="rtPass" rows="4" placeholder="${esc(RT_PASS0)}">${esc(m.rtPass || '')}</textarea></label>
    <label class="f">틀린 문제 보는 법 (B · C 영역 있을 때 붙음)<textarea data-metat="rtWrong" rows="2" placeholder="${esc(RT_WRONG0)}">${esc(m.rtWrong || '')}</textarea></label>
    <label class="f">숙제 루틴 보완 (B · C 영역 있을 때 붙음)<textarea data-metat="rtRoutine" rows="2" placeholder="${esc(RT_ROUTINE0)}">${esc(m.rtRoutine || '')}</textarea></label></div></section>
  <section class="card col"><h2>레벨테스트</h2><p class="note">결과 문자 · 결과표 이미지 아래에 들어감 · 영역은 쉼표로 (비우면 기본) · 지도 방향은 「영역: 문장」 한 줄씩, 보완 영역에 붙음 · 시작 단계 추천은 신택스 ${esc((m.syntax || []).join(' → ') || '-')} · 단어 ${esc((m.vocab || []).join(' → ') || '-')} 단계에서 골라요</p><div class="grid g2">
    <label class="f">학원 전화<input type="text" data-metat="ltTel" value="${esc(m.ltTel || '')}" placeholder="032-000-0000"></label>
    <label class="f">블로그 · 소개 링크<input type="text" data-metat="ltBlog" value="${esc(m.ltBlog || '')}" placeholder="https://"></label>
    <label class="f">중등 시험지 영역<input type="text" data-metat="ltPartsMid" value="${esc(m.ltPartsMid || '')}" placeholder="${esc(LT_LV.mid.parts.join(', '))}"></label>
    <label class="f">고등 시험지 영역<input type="text" data-metat="ltPartsHigh" value="${esc(m.ltPartsHigh || '')}" placeholder="${esc(LT_LV.high.parts.join(', '))}"></label>
    <label class="f">지도 방향 (영역: 문장)<textarea data-metat="ltPlan" rows="5" placeholder="구조: 신택스 수업에서 문장마다 S · V · O · C를 표시하고 끊어 읽어요">${esc(m.ltPlan || '')}</textarea></label></div></section>
  <section class="card col"><h2>기출GO 약한 유형 → 신택스 강 연결표</h2><p class="note">한 줄에 하나 · 「유형: 추천」 모양 · 예) 5형식: 신택스 7강 · 학생 카드의 약한 유형과 맞춰 추천</p><textarea data-metat="gmap" rows="6" placeholder="5형식: 신택스 7강&#10;관계사: 신택스 12강">${esc(m.gmap || '')}</textarea></section>
  <section class="card col"><h2>알림 문구</h2><p class="note">복사 버튼이 이 문구를 씁니다 · 중괄호 칸은 자동으로 채워짐 · 비우면 기본 문구</p><div class="grid g2">
    ${Object.entries(TPL0).map(([k, x]) => `<label class="f">${x.t} <span class="small">{학원} ${x.v}</span><textarea data-tpl="${k}" rows="4" placeholder="${esc(x.d)}">${esc(((m.tpl || {})[k]) || '')}</textarea></label>`).join('')}
  </div></section>` : ''}`;
};

// ---------- 답장 시간 (기본값 talkHr{days · from · to · note}) — 요일 · 시작 · 끝이 다 맞을 때만 링크에 나감 ----------
const TK_T = Array.from({ length: 35 }, (_, i) => `${String(7 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`).concat('24:00'); // 07:00 ~ 24:00
const DAYS7 = ['월', '화', '수', '목', '금', '토', '일'];
function talkHr() { const t = (S.meta && S.meta.talkHr) || {}, days = DAYS7.filter(d => (t.days || []).includes(d)); return days.length && TK_T.includes(t.from) && TK_T.includes(t.to) && t.from < t.to ? { days, from: t.from, to: t.to, note: t.note || '', tel: (S.meta || {}).ltTel || '' } : null; }
let tkQ = Promise.resolve(); // 잇달아 바꿔도 마지막 값이 남게 차례로
const talkHrSync = was => { if (JSON.stringify(talkHr()) !== was) tkQ = tkQ.then(() => syncShare(live().map(x => x.id))); };
function talkHrSection(m) {
  const t = m.talkHr || {}, on = talkHr(), any = (t.days || []).length || t.from || t.to || t.note, sel = (k, l) => `<label class="f">${l}<select data-tk="${k}"><option value="">-</option>${optList(TK_T, t[k] || '')}</select></label>`;
  return `<section class="card col" id="tkSet"><div class="row between"><h2>답장 시간 <span class="small">학부모 링크 「연락」 장</span></h2><span class="pill ${on ? 'p-grn' : any ? 'p-amb' : ''}">${on ? '링크에 보임' : !any ? '안 보임' : t.from && t.to && t.from >= t.to ? '끝 시각이 시작보다 늦어야 보여요' : '요일 · 시작 · 끝을 다 골라야 보여요'}</span></div>
    <p class="note">정한 시간 밖에는 「지금은 답장 시간이 아니에요」 안내가 떠요 · 글은 언제든 보낼 수 있어요 · 공휴일 · 공개한 휴원 일정은 답장 시간이 아닌 날로 봐요 · 다 비우면 안 보여요 · 급할 때 전화번호는 아래 「학원 전화」를 써요${m.ltTel ? '' : ' (지금 비어 있음)'}</p>
    <div class="days">${DAYS7.map(d => `<label><input type="checkbox" data-tkd="${d}" ${(t.days || []).includes(d) ? 'checked' : ''}>${d}</label>`).join('')}</div>
    <div class="grid g3">${sel('from', '시작')}${sel('to', '끝')}<label class="f">한 줄 글 (선택)<input type="text" maxlength="80" data-tk="note" value="${esc(t.note || '')}" placeholder="예: 수업 중에는 답이 조금 늦을 수 있어요"></label></div></section>`;
}
// ---------- 학생 · 학부모 링크 · 온라인 신청 ----------
const pubBase = () => location.origin + location.pathname.replace(/[^/]*$/, '') + 'form.html' + (st && st.kind === 'mem' ? '?mem=1' : '');
const shareUrl = t => pubBase() + '#s/' + t;
const consultUrl = qr => pubBase() + (qr ? (pubBase().includes('?') ? '&' : '?') + 'from=qr' : '');
const newTok = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
const schMatch = (s, e) => !!e.school && (s.school || '').startsWith(String(e.school).replace(/중|고|초$/, '')) && (s.grade || '').endsWith(String(e.grade || ''));
const nxOpen = s => Object.values(S.nexam).filter(e => e.open && (e.items || []).length && (nxAcad(e) ? nxTargets(e).some(x => x.id === s.id) : schMatch(s, e))).sort((a, b) => (b.d || '').localeCompare(a.d || '')).slice(0, 3);
// 형제 — 보호자 번호가 같은 재원생 중 링크가 있는 아이 (학부모 링크에서 아이 바꾸기)
const phoneKey = v => String(v || '').replace(/\D/g, '');
const sibsOf = s => { const k = phoneKey(s.parentPhone); return k.length >= 9 ? live().filter(x => x.id !== s.id && x.shareTok && phoneKey(x.parentPhone) === k).sort(sortName) : []; };
function buildShare(s, ins) {
  const hw = Object.entries(S.journal).filter(([d, j]) => j.hw && j.hw[s.teacher] && (s.days || []).includes(wd(d))).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 5).map(([d, j]) => ({ d, t: j.hw[s.teacher] }));
  const ex = ((S.meta && S.meta.exams) || []).filter(e => schMatch(s, e)).map(e => ({ title: `${e.school} ${e.grade || ''}`, range: [e.range, e.extra].filter(Boolean).join(' · '), d: '' }));
  const cs = Object.values(S.contents).filter(c => targetOf(c.to).some(x => x.id === s.id) && /^https?:\/\//i.test(c.url || '')).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 20).map(c => ({ id: c.id, title: c.title || '', kind: c.kind || '', url: c.url, course: c.course || '', no: c.no || null, quiz: c.quiz && S.nexam[c.quiz] && S.nexam[c.quiz].open ? (S.nexam[c.quiz].title || '') : '' }));
  const ann = { notices: liveNotices('학부모').slice(0, 5).map(n => ({ text: n.text, pin: !!n.pin, until: n.until || '' })), cal: calItems(today().slice(0, 7) + '-01', shift(today(), 60), true).filter(e => e.own || e.kind !== '시험' || String(s.school || '').startsWith(e.title.split(' ')[0])).slice(0, 24).map(e => ({ d: e.d, end: e.end || '', title: e.title, kind: e.kind || '' })), cls: clsOf(s.id).map(c => ({ name: c.name, days: c.days, start: c.start, end: c.end, room: c.room || '' })) };
  const hhm = t => t ? new Date(t + 9 * 3600e3).toISOString().slice(11, 16) : '', a0 = S.att[today()] || {};
  const tdy = x => ({ d: today(), mark: (a0.marks || {})[x.id] || '', in: hhm((a0.inAt || {})[x.id]), out: hhm((a0.outAt || {})[x.id]), cls: (x.days || []).includes(wd(today())), pre: preAbs(x.id).map(y => y[0]).slice(0, 20) }); // pre = 앞날 결석 · 그날 링크의 「오늘」 칸에만 씀
  ann.sibs = sibsOf(s).map(x => ({ name: x.name || '', tok: x.shareTok, tdy: tdy(x) })); ann.tdy = tdy(s); ann.talkHr = talkHr();
  return { ...ann, sid: s.id, name: s.name || '', school: s.school || '', grade: s.grade || '', sg: sg(s), teacher: s.teacher || '', days: s.days || [], hw, att: recentAtt(s.id).slice(0, 10).map(([d, v]) => { const a = S.att[d] || {}; return [d, v, hhm((a.inAt || {})[s.id]), hhm((a.outAt || {})[s.id])]; }), words: testsOf(s.id).slice(0, 5).map(t => ({ d: t.d, score: t.score, total: t.total, title: t.title })), oral: oralOf(s.id).slice(0, 3), rt: rtOf(s.id).slice(0, 4).map(x => ({ d: x.d, range: x.range, total: x.total, result: x.result, memo: x.memo, g: x.g, tips: rtTips(x.g), good: rtGood(x.g) })), pass: rtPass(), rtFix: rtFix(), weeks: [weekSum(s, monOf(today())), weekSum(s, shift(monOf(today()), -7))], penRule: (() => { const P = pen(); return `지각 ${P.지각} · 결석 ${P.결석} · 숙제 미완 ${P.숙제미완} · TEST 재시험 ${P.재시험}점 · 한 달 ${P.yellow}점 옐로카드 · ${P.red}점 레드카드`; })(), exams: ex, naesin: nxOpen(s).map(e => ({ id: e.id, kind: e.kind || '내신', title: e.title || '', d: e.d || '', note: e.note || '', items: e.items })), winterPlan: (S.meta && S.meta.winterPlan) || '', hwk: (() => { const r = s.hwk && hwOf(s); if (!r || !r.p) return null; const L = (s.hwk.history || []).slice(-1)[0]; return { head: r.text.split('\n').slice(0, 2).join(' · '), days: r.p.days.map(x => ({ d: `${HWD[x.d.getDay()]} ${hwMd(x.d)}`, items: x.items.map(i => [i.t, !!(s.hwk.checks || {})[i.k]]) })), done: r.t.done, total: r.t.total, last: L ? { s: L.start, e: L.end, w: L.words, wr: L.wordRes, sc: L.score, o: L.oralRes, pp: L.paper || '', dn: L.done, tt: L.total } : null }; })(), wplan: s.wplan ? { p: { start: s.wplan.start, end: s.wplan.end, items: s.wplan.items || [], brk: s.wplan.brk || [] }, books: (S.meta && S.meta.wpBooks) || '', mo: wpOpt(s, s.wplan).mo, say: s.wplan.say || '', by: s.wplan.by || '' } : null, nxRv: nxShareRv(s, ins), contents: cs, room: ((S.meta && S.meta.rooms) || {})[s.teacher] || '', updated: today() };
}
// 링크가 있는 학생의 화면 자료를 다시 씀 — 숙제 · 출결 · 점수를 저장할 때마다
// 학부모 링크 「시험 전 다시 볼 문항」 — 최근 90일 · 60문항까지 (틀린 문항이 없으면 안 넣음)
function nxShareRv(s, ins) { const rv = nxReview(s, ins || [], 90, []); if (!rv.n) return null; let left = 60; rv.groups = rv.groups.map(g => { const I = g.items.slice(0, left); left -= I.length; return { k: g.k, items: I }; }).filter(g => g.items.length); return rv; }
// 학생이 링크로 낸 내신 제출 — 지금 연 학생이면 화면 자료 · 아니면 한 번 읽음 (문항표가 하나도 없으면 안 읽음)
const nxInsOf = s => !Object.keys(S.nexam).length ? Promise.resolve([]) : S.stuInSid === s.id ? Promise.resolve(S.stuIn) : st.getCol(`${B}/share/${s.shareTok}/in`, [['type', '==', 'naesin']]).then(d => d.map(x => x.data)).catch(e => { console.error(e); return []; });
async function syncShare(ids) { const L = [...new Set(ids)].map(id => S.students[id]).filter(x => x && x.shareTok); if (!L.length) return; const I = await Promise.all(L.map(nxInsOf)); return st.batch(L.map((x, i) => ({ path: `${B}/share/${x.shareTok}`, data: buildShare(x, I[i]) }))).catch(e => console.error(e)); }
const GTYPES = () => String((S.meta && S.meta.gmap) || '').split('\n').map(l => l.split(/[:：→]/)).filter(x => x.length >= 2 && x[0].trim()).map(([k, v]) => [k.trim(), v.trim()]);
function photoDlg(i) { const x = S.stuIn[i]; if (!x || !/^data:image\/jpeg;base64,/.test(x.img || '')) return; dlg(`${esc(x.kind || '사진')} · ${md(x.d)}`, `<img src="${x.img}" alt="" style="width:100%;border-radius:8px">`, ''); }

// ---------- 톡 (반 공지방 · 1:1) ----------
// 1:1 = crm/yb/share/{링크번호}/talk · 반 공지방 = crm/yb/room/{방번호}/msgs · 학부모는 학생 링크 화면(form.html)에서 씀
const talkW = {};
function syncTalkWatch() {
  if (!st || !S.user) return;
  const want = new Set();
  live().forEach(x => { if (x.shareTok) want.add('s:' + x.shareTok); });
  Object.values((S.meta && S.meta.rooms) || {}).forEach(rt => want.add('r:' + rt));
  for (const k of Object.keys(talkW)) if (!want.has(k)) { talkW[k](); delete talkW[k]; }
  for (const k of want) if (!talkW[k]) { const t = k[0], id = k.slice(2); talkW[k] = st.watchCol(t === 's' ? `${B}/share/${id}/talk` : `${B}/room/${id}/msgs`, [], docs => { (t === 's' ? S.talk : S.room)[id] = docs.map(d => Object.assign({ id: d.id }, d.data)).sort((a, b) => (a.at || 0) - (b.at || 0)); render(); }, () => { }); }
}
const talkUnread = tok => tok ? (S.talk[tok] || []).filter(m => m.from === 'p' && m.at > (S.talkRead[tok] || 0)).length : live().reduce((a, x) => a + (x.shareTok ? talkUnread(x.shareTok) : 0), 0);
const hm = t => new Date(t + 9 * 3600e3).toISOString().slice(5, 16).replace('T', ' ').replace('-', '/');
const bubbles = (L, meFrom) => L.length ? L.map(m => `<div class="bub ${m.from === meFrom ? 'me' : ''}">${esc(m.text)}${m.img && /^data:image\/jpeg;base64,/.test(m.img) ? `<img src="${m.img}" alt="" style="max-width:100%;border-radius:8px;margin-top:6px">` : ''}<span class="small">${esc(m.by || '')} · ${hm(m.at || 0)}</span></div>`).join('') : '<p class="empty">아직 대화가 없어요</p>';
VIEWS.talk = () => {
  const rooms = (S.meta && S.meta.rooms) || {}, sel = S.talkSel || '';
  const ones = live().filter(x => x.shareTok && (S.teacher === '전체' || x.teacher === S.teacher)).map(x => ({ x, last: (S.talk[x.shareTok] || []).slice(-1)[0], n: talkUnread(x.shareTok) })).sort((a, b) => ((b.last || {}).at || 0) - ((a.last || {}).at || 0) || sortName(a.x, b.x));
  const noLink = live().filter(x => !x.shareTok).length;
  const list = `<section class="card col"><h2>반 공지방</h2><div class="list">${teachers().map(t => `<div class="click" data-act="talkSel" data-v="r:${esc(t)}" style="cursor:pointer;${sel === 'r:' + t ? 'background:var(--soft)' : ''}"><span><b>${esc(t)} 반</b> <span class="small">${rooms[t] ? ((S.room[rooms[t]] || []).length + '개 글') : '아직 없음'}</span></span></div>`).join('')}</div>
    <h2 style="margin-top:6px">1:1</h2>${ones.length ? `<div class="list">${ones.map(o => `<div class="click" data-act="talkSel" data-v="s:${o.x.id}" style="cursor:pointer;${sel === 's:' + o.x.id ? 'background:var(--soft)' : ''}"><span class="who"><b>${esc(o.x.name)}</b><span class="small">${o.last ? esc(String(o.last.text || '사진').slice(0, 24)) : '대화 없음'}</span></span>${o.n ? `<span class="pill p-red">${o.n}</span>` : ''}</div>`).join('')}</div>` : '<p class="small">학생 카드에서 「링크 만들기」를 하면 1:1 방이 생겨요</p>'}${noLink ? `<p class="small">링크 없는 학생 ${noLink}명</p>` : ''}</section>`;
  let pane = '<section class="card empty">왼쪽에서 방을 고르세요</section>';
  if (sel.startsWith('r:')) { const t = sel.slice(2), rt = rooms[t]; pane = `<section class="card col"><div class="row between"><h2>${esc(t)} 반 공지방</h2><button class="btn sm ghost" data-act="talkSel" data-v="">목록</button></div>${rt ? `<p class="small">이 반 학생 · 학부모 링크 화면에 보여요 · 반 숙제를 쓰면 자동으로 올라와요</p><div class="msgs">${bubbles(S.room[rt] || [], 's')}</div><form id="talkForm" class="row"><input type="text" id="tkText" maxlength="1000" placeholder="공지 쓰기" style="flex:1;min-width:0" required><button class="btn dark">보내기</button></form>` : `<p class="small">아직 방이 없어요</p><button class="btn dark" data-act="roomMake" data-v="${esc(t)}" style="align-self:flex-start">${esc(t)} 반 공지방 만들기</button>`}</section>`; }
  if (sel.startsWith('s:')) { const x = S.students[sel.slice(2)]; if (x && x.shareTok) pane = `<section class="card col"><div class="row between"><h2>${esc(x.name)} <span class="small">${esc(sg(x))} · 보호자 ${esc(x.parentPhone || '-')}</span></h2><span class="row"><a class="btn sm" href="#student/${x.id}">학생 카드</a><button class="btn sm ghost" data-act="talkSel" data-v="">목록</button></span></div><div class="msgs">${bubbles(S.talk[x.shareTok] || [], 's')}</div><form id="talkForm" class="row"><input type="text" id="tkText" maxlength="1000" placeholder="답장 쓰기" style="flex:1;min-width:0" required><button class="btn dark">보내기</button></form></section>`; }
  return head('톡', `반 공지방 · 1:1 · 학부모는 학생 링크 화면에서 씀 · 안 읽은 글 ${talkUnread()}개`) + `<div class="row">${teacherSeg()}</div><div class="talkg ${sel ? 'open' : ''}">${list}${pane}</div>`;
};
function talkMarkRead() { const sel = S.talkSel || ''; if (!sel.startsWith('s:')) return; const x = S.students[sel.slice(2)]; if (x && x.shareTok && talkUnread(x.shareTok)) st.set(`${B}/talkRead/${x.shareTok}`, { at: Date.now() }).catch(() => { }); }

// ---------- 직원 · 급여 ----------
const rates = () => Object.assign({}, RATE0, (S.meta && S.meta.payRates) || {});
const floor10 = n => Math.floor((n || 0) / 10) * 10;
const monthEnd = m => shift(nextYm(m) + '-01', -1);
const activeIn = (x, m) => (!x.joined || x.joined <= monthEnd(m)) && (!x.left || x.left >= m + '-01');
function workHours(id, m) {
  let h = 0, open = 0;
  Object.entries(S.work).filter(([d]) => d.startsWith(m)).forEach(([d, w]) => { const i = (w.in || {})[id], o = (w.out || {})[id]; if (i && o && o > i) h += (o - i) / 3600e3; else if (i && d < today()) open++; });
  return { h: Math.round(h * 2) / 2, open };
}
function payCalc(id, m) {
  const x = S.staff[id] || {}, y = S.staffPay[id] || {}, r = ((S.payroll[m] || {}).rows || {})[id] || {}, R = rates();
  const auto = workHours(id, m), hours = r.hours ?? auto.h;
  const base = +y.base || 0, wageAmt = Math.round((+y.wage || 0) * hours), extra = +r.extra || 0, gross = base + wageAmt + extra;
  const ded = [];
  if ((y.employ || '').startsWith('프리랜서')) { const tax = floor10(gross * R.free / 100); ded.push(['원천징수 ' + R.free + '%', tax]); }
  else if ((y.employ || '').startsWith('근로')) {
    const hp = floor10(gross * R.health / 100);
    ded.push(['국민연금', floor10(gross * R.pension / 100)], ['건강보험', hp], ['장기요양', floor10(hp * R.care / 100)], ['고용보험', floor10(gross * R.employ / 100)]);
    if (+r.itax) ded.push(['소득세', +r.itax], ['지방소득세', floor10(+r.itax * 0.1)]);
  }
  const deduct = ded.reduce((a, d) => a + d[1], 0);
  return { x, y, r, hours, autoH: auto.h, open: auto.open, base, wageAmt, extra, gross, ded, deduct, net: gross - deduct, closed: !!(S.payroll[m] || {}).closed };
}
function severance(id) {
  const x = S.staff[id] || {}, y = S.staffPay[id] || {};
  if (!(y.employ || '').startsWith('근로') || !x.joined) return null;
  const days = ago(x.joined); if (days === null || days < 0) return null; if (days < 365) return { days, amt: 0 };
  const ms = Object.keys(S.payroll).filter(k => S.payroll[k].closed && S.payroll[k].rows && S.payroll[k].rows[id] && S.payroll[k].rows[id].gross).sort().slice(-3);
  const avg = ms.length ? ms.reduce((a, k) => a + S.payroll[k].rows[id].gross, 0) / ms.length : (+y.base || 0);
  return { days, amt: floor10(avg * days / 365), avg, n: ms.length };
}
VIEWS.staff = () => {
  const L = Object.entries(S.staff).map(([id, x]) => Object.assign({ id }, x)).sort((a, b) => (!!a.left - !!b.left) || sortName(a, b));
  const m = S.payM, act = L.filter(x => activeIn(x, m)), P = act.map(x => [x, payCalc(x.id, m)]), sum = k => P.reduce((a, [, c]) => a + c[k], 0), R = rates();
  const months = [...new Set([...Object.keys(S.payroll), ym(today()), ym(shift(ym(today()) + '-01', -1))])].sort().reverse().slice(0, 6);
  const sev = L.filter(x => !x.left).map(x => [x, severance(x.id)]).filter(([, v]) => v);
  return head('직원 · 급여', `직원 ${L.filter(x => !x.left).length}명 · 근무 시간은 출결 태블릿 「직원」에서 찍은 출퇴근으로 자동 계산`, `<button class="btn dark" data-act="staffDlg" data-v="">직원 추가</button>`) + `
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>이름</th><th>역할 · 직급</th><th>계정</th><th>출퇴근 번호</th><th>고용</th><th class="r">기본급 · 시급</th><th>입사 · 퇴사</th></tr></thead><tbody>
  ${L.map(x => { const y = S.staffPay[x.id] || {}; return `<tr class="click" data-act="staffDlg" data-v="${esc(x.id)}"><td data-l="이름"><b>${esc(x.name)}</b>${x.teacherName ? ` <span class="small">${esc(x.teacherName)} 반</span>` : ''}</td><td data-l="역할"><span class="pill ${x.role === 'admin' ? 'p-info' : ''}">${ROLES[x.role] || '강사'}</span> ${esc(x.title || '')}</td><td data-l="계정" class="small">${esc(x.email || '-')}</td><td data-l="번호">${esc(x.code || '-')}</td><td data-l="고용">${esc((y.employ || '-').split(' ')[0])}</td><td data-l="급여" class="r num">${y.base ? won(y.base) + '원' : ''}${y.base && y.wage ? ' · ' : ''}${y.wage ? '시급 ' + won(y.wage) : ''}</td><td data-l="입사">${esc(dshort(x.joined))}${x.left ? ` <span class="pill p-red">퇴사 ${esc(dshort(x.left))}</span>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">직원을 추가해 주세요 · 운영진 · 강사 · 조교의 Google 계정을 넣으면 역할대로 메뉴가 열려요</td></tr>'}
  </tbody></table></div></section>
  <section class="card col"><div class="row between"><h2>${ymLabel(m)} 급여 ${P.length && P[0][1].closed ? '<span class="pill p-grn">확정</span>' : ''}</h2><div class="seg">${months.map(k => `<button data-act="payM" data-v="${k}" class="${k === m ? 'on' : ''}">${k.slice(2, 4)}.${k.slice(5)}</button>`).join('')}</div></div>
  <div class="scroll"><table class="stack"><thead><tr><th>이름</th><th>근무 시간</th><th class="r">기본급</th><th class="r">시급분</th><th>기타 수당</th><th>소득세 <span class="small">근로만</span></th><th class="r">지급</th><th class="r">공제</th><th class="r">실지급</th><th></th></tr></thead><tbody>
  ${P.map(([x, c]) => `<tr><td data-l="이름"><b>${esc(x.name)}</b> <span class="small">${esc((c.y.employ || '').split(' ')[0])}</span></td><td data-l="근무 시간"><input type="number" step="0.5" min="0" style="width:84px" data-pay="${esc(x.id)}|hours" value="${c.r.hours ?? ''}" placeholder="${c.autoH}">${c.open ? ` <span class="small" style="color:var(--amb)">퇴근 안 찍음 ${c.open}일</span>` : ''}</td><td data-l="기본급" class="r num">${won(c.base)}</td><td data-l="시급분" class="r num">${won(c.wageAmt)}</td><td data-l="기타 수당"><input type="number" step="1000" min="0" style="width:110px" data-pay="${esc(x.id)}|extra" value="${c.r.extra ?? ''}"></td><td data-l="소득세">${(c.y.employ || '').startsWith('근로') ? `<input type="number" step="10" min="0" style="width:96px" data-pay="${esc(x.id)}|itax" value="${c.r.itax ?? ''}" placeholder="간이세액표">` : '-'}</td><td data-l="지급" class="r num">${won(c.gross)}</td><td data-l="공제" class="r num">${won(c.deduct)}</td><td data-l="실지급" class="r num"><b>${won(c.net)}</b></td><td><button class="btn sm" data-act="payslip" data-v="${esc(x.id)}">명세서</button></td></tr>`).join('') || `<tr><td colspan="10" class="empty">${ymLabel(m)}에 근무한 직원이 없어요</td></tr>`}
  </tbody><tfoot><tr><td colspan="6"><b>합계</b></td><td class="r num">${won(sum('gross'))}</td><td class="r num">${won(sum('deduct'))}</td><td class="r num"><b>${won(sum('net'))}</b></td><td></td></tr></tfoot></table></div>
  <div class="row"><button class="btn dark" data-act="payClose">${ymLabel(m)} 급여 확정 · 명세서 보내기</button><span class="small">확정하면 그달 숫자가 고정되고, 각 직원 「내 근무 · 급여」에 명세서가 보여요 · 다시 누르면 새 숫자로 바뀜</span></div></section>
  ${sev.length ? `<section class="card col"><h2>퇴직금 쌓인 금액 <span class="small">근로 · 어림값</span></h2><div class="list">${sev.map(([x, v]) => `<div><span>${esc(x.name)} <span class="small">근속 ${Math.floor(v.days / 365)}년 ${Math.floor(v.days % 365 / 30)}개월${v.amt ? ` · 평균 월급 ${won(v.avg)}원(${v.n ? '확정 ' + v.n + '달' : '기본급'})` : ''}</span></span><b>${v.amt ? won(v.amt) + '원' : '1년 안 됨'}</b></div>`).join('')}</div><p class="small">퇴직 직전 3개월 평균 임금 × 근속 일수 ÷ 365로 어림 · 실제 지급 때는 상여 · 연차수당을 넣어 다시 계산</p></section>` : ''}
  <section class="card col"><h2>4대보험 · 원천징수 요율 <span class="small">근로자 몫 · 해마다 1월에 확인</span></h2><div class="grid g2">${Object.entries(RATE_L).map(([k, t]) => `<label class="f">${t}<input type="number" step="0.001" data-rate="${k}" value="${R[k]}"></label>`).join('')}</div><p class="small">2026년 기본값 — 국민연금 4.75 · 건강보험 3.595 · 장기요양 건강보험료의 13.14 · 고용보험 0.9 · 소득세는 국세청 간이세액표 금액을 칸에 넣음</p></section>
  <section class="card col"><h2>최근 접속</h2>${S.logins.length ? `<div class="list">${S.logins.slice(0, 15).map(l => `<div><span>${esc(l.name || l.email)} <span class="small">${esc(l.email)}</span></span><span class="small">${new Date(l.at + 9 * 3600e3).toISOString().slice(5, 16).replace('T', ' ')}</span></div>`).join('')}</div>` : '<p class="empty">30일 안 접속 기록이 없어요</p>'}</section>`;
};
VIEWS.me = () => {
  const x = meStaff(), m = ym(today());
  if (!x) return head('내 근무 · 급여', '직원 명단에 아직 없어요 · 운영진에게 말해 주세요');
  const w = workHours(x.id, m), slips = S.payslips.slice().sort((a, b) => b.m.localeCompare(a.m));
  return head('내 근무 · 급여', `${esc(x.name)} · ${ROLES[x.role] || '강사'} · 출퇴근 번호 ${esc(x.code || '-')}`) + `
  <div class="kpis"><span class="kpi"><span class="k">${ymLabel(m)} 근무</span><span class="v">${w.h}<small>시간</small></span><span class="s">${w.open ? '퇴근 안 찍은 날 ' + w.open + '일' : '출결 태블릿 「직원」에서 찍은 시간'}</span></span></div>
  <section class="card col"><h2>급여 명세서</h2>${slips.length ? `<div class="list">${slips.map(p => `<div style="display:block"><div class="row between"><b>${ymLabel(p.m)} <span class="small">${esc(p.m.slice(0, 4))}</span></b><b>${won(p.net)}원</b></div><p class="small">지급 ${won(p.gross)} · 공제 ${won(p.deduct)}${p.hours ? ' · 근무 ' + p.hours + '시간' : ''}</p><p class="small" style="white-space:pre-wrap">${esc(p.lines || '')}</p></div>`).join('')}</div>` : '<p class="empty">확정된 명세서가 아직 없어요</p>'}</section>`;
};
function payText(id, m) {
  const c = payCalc(id, m), x = c.x;
  return [`[${ORG()}] ${x.name} ${m.slice(0, 4)}년 ${ymLabel(m)} 급여 명세`, `근무 ${c.hours}시간`, `기본급 ${won(c.base)}원`, c.wageAmt ? `시급분 ${won(c.y.wage)}원 × ${c.hours}시간 = ${won(c.wageAmt)}원` : '', c.extra ? `기타 수당 ${won(c.extra)}원` : '', `지급 합계 ${won(c.gross)}원`, ...c.ded.map(([k, v]) => `− ${k} ${won(v)}원`), `실지급 ${won(c.net)}원`].filter(Boolean).join('\n');
}
function payslipDlg(id) { const t = payText(id, S.payM); dlg('급여 명세서', `<pre class="note" style="white-space:pre-wrap;font:inherit">${esc(t)}</pre>`, `<button type="button" class="btn" data-copy="${esc(t)}">문구 복사</button>`); }
async function payClose() {
  const m = S.payM, act = Object.keys(S.staff).filter(id => activeIn(S.staff[id], m));
  if (!act.length) return toast('그달 근무한 직원이 없어요');
  await save(async () => {
    const rows = {}, ops = [];
    for (const id of act) { const c = payCalc(id, m); rows[id] = { hours: c.hours, gross: c.gross, deduct: c.deduct, net: c.net }; if (c.x.email) ops.push({ path: `${B}/payslips/${m}_${id}`, data: { m, sid: id, email: c.x.email.toLowerCase(), name: c.x.name, hours: c.hours, gross: c.gross, deduct: c.deduct, net: c.net, lines: payText(id, m), at: Date.now() } }); }
    await st.merge(`${B}/payroll/${m}`, { m, closed: true, closedAt: Date.now(), closedBy: by(), rows });
    if (ops.length) await st.batch(ops);
  }, `${ymLabel(m)} 급여를 확정했어요`);
}
/* 방학 완주 계획 — 학생 카드 · 분석지 · 학부모 링크가 같은 한 장 (wplan.js) · students/{id}.wplan */
const WPB = () => wpBooks(S.meta && S.meta.wpBooks), WPM = () => wpMonths(S.meta && S.meta.wpMonths);
const wpOpt = (s, w) => ({ mo: (w.mo || []).map(i => WPM()[i]).filter(Boolean), say: w.say || '', by: w.by || '', title: `${s.name} · 방학 완주 계획` });
function wpCard(s) {
  const w = s.wplan, can = role() !== 'assistant';
  if (!w) return can ? `<section class="card col"><div class="row between"><h2>방학 완주 계획</h2><button class="btn sm" data-act="wplan" data-v="${s.id}">계획 짜기</button></div><p class="small">시작일 · 목표일 · 교재 범위만 고르면 주당 강 수 · 교재별 마감 주차가 나와요 · 분석지 · 학부모 링크에 같이 나감</p></section>` : '';
  return `<section class="card col"><div class="row between"><h2>방학 완주 계획</h2><span class="row">${can ? `<button class="btn sm" data-act="wplan" data-v="${s.id}">고치기</button>` : ''}<button class="btn sm" data-copy="${esc(wpMsg(s))}">학부모 문구 복사</button></span></div>${wpHtml(w, WPB(), esc, wpOpt(s, w))}</section>`;
}
function wpMsg(s) {
  const w = s.wplan, C = w && wpCalc(w, WPB()); if (!C || !C.ok) return '';
  const T = [`[${ORG()}] ${s.name} 학생 방학 완주 계획`, `${wpMd(C.start)} ~ ${wpMd(C.end)} · ${C.weeks}주`];
  [['cur', '커리큘럼'], ['voc', '단어']].forEach(([k, nm]) => { const t = C.tracks[k]; if (!t) return; T.push('', `▶ ${nm} · 1주에 ${t.per}강 · 총 ${t.total}강`); t.rows.forEach(r => T.push(`· ${r.b} ${r.from}~${r.to}강${r.rep > 1 ? ` × ${r.rep}회독` : ''} → ${r.ew}주차 ${wpWk(r.date)} (${wpMd(r.date)}) 마감`)); });
  if (w.say) T.push('', w.say);
  return T.join('\n');
}
/* 주간 숙제 (hw.js) — students/{id}.hwk · 문구 · 반은 설정 「주간 숙제 문구 · 반」 */
const HWS = () => { const m = S.meta || {}; return { reviewDays: m.hwRevDays != null && m.hwRevDays !== '' ? +m.hwRevDays : HW_SET0.reviewDays, headLine: m.hwHead || '', tailLine: m.hwTail || '', wordPhrase: m.hwWord || HW_SET0.wordPhrase, reviewPhrase: m.hwRev || HW_SET0.reviewPhrase, synPhrase: m.hwSyn || HW_SET0.synPhrase, synName: m.hwSynName || HW_SET0.synName }; };
const HWC = () => hwClasses(S.meta && S.meta.hwCls != null ? S.meta.hwCls : HW_CLS0);
const hwOf = s => { const h = s.hwk; if (!h) return null; const r = hwText(s.name, h, HWS(), HWC()); return { ...r, t: hwTally(h, r.p) }; };
const hwPatch = (o, n) => { if (!n || typeof n !== 'object' || Array.isArray(n) || !o || typeof o !== 'object' || Array.isArray(o)) return n; const r = {}; for (const k of Object.keys(o)) if (!(k in n)) r[k] = DEL; for (const [k, v] of Object.entries(n)) r[k] = hwPatch(o[k], v); return r; }; // 빠진 칸은 지움 · 칸만 합치기 저장이라 비운 체크가 남지 않게
async function hwSave(sid, h, msg) { const o = (S.students[sid] || {}).hwk, ok = await save(() => st.merge(`${B}/students/${sid}`, { hwk: h === DEL ? DEL : hwPatch(o, h) }), msg); if (ok) setTimeout(() => syncShare([sid]), 300); return ok; }
const hwPin = (s, h) => { if (!h.weekStart) { const p = hwPlan(h, HWS(), HWC()); if (p) h.weekStart = hwYmd(p.st); } return h; };
function hwCard(s) {
  const h = s.hwk;
  if (!h) return `<section class="card col"><div class="row between"><h2>주간 숙제</h2><button class="btn sm" data-act="hwSet" data-v="${s.id}">숙제 설정</button></div><p class="small">구두 테스트 요일 · 단어 범위 · 강의 범위만 넣으면 요일별 숙제 문장이 나오고 인증 체크 · 주 마감 기록이 쌓여요 · 학부모 링크에도 나감</p></section>`;
  const r = hwOf(s), p = r.p, q = h.pending || {}, H = h.history || [];
  const seg = (k, v) => ['통과', '재시험', ''].map(x => `<button type="button" class="btn sm ${v === x ? 'dark' : 'ghost'}" data-act="hwRes" data-v="${s.id}|${k}|${x}">${x || '안 봄'}</button>`).join('');
  const rate = (() => { let d = 0, t = 0, re = 0; H.forEach(x => { d += x.done || 0; t += x.total || 0; if (x.wordRes === '재시험') re++; if (x.oralRes === '재시험') re++; }); return H.length ? `${H.length}주 · 숙제 인증 ${t ? Math.round(d / t * 100) : 0}% · 재시험 ${re}번` : '아직 마감한 주가 없어요'; })();
  return `<section class="card col" id="hwk"><div class="row between" style="flex-wrap:wrap;gap:6px"><h2>주간 숙제 <span class="small">${p ? `${hwMd(p.st)}(${HWD[p.st.getDay()]}) ~ ${hwMd(p.test)}(${HWD[p.tw]}) 테스트 · 인증 ${r.t.done}/${r.t.total}` : ''}</span></h2><span class="row" style="gap:4px"><button class="btn sm ghost" data-act="hwWk" data-v="${s.id}|-7" aria-label="앞 주">◀</button><button class="btn sm ghost" data-act="hwWk" data-v="${s.id}|7" aria-label="다음 주">▶</button><button class="btn sm" data-act="hwSet" data-v="${s.id}">설정</button><button class="btn sm dark" data-copy="${esc(r.text)}">문장 복사</button></span></div>
    ${r.hints.length ? `<p class="small" style="color:var(--amb)">${esc(r.hints.join(' · '))}</p>` : ''}
    <div class="hwdays">${p ? p.days.map(x => `<div class="col" style="gap:4px"><b class="small">${HWD[x.d.getDay()]} ${hwMd(x.d)}</b>${x.items.map(i => `<label class="hwck"><input type="checkbox" data-hwc="${s.id}|${esc(i.k)}" ${(h.checks || {})[i.k] ? 'checked' : ''}><span>${esc(i.t)}</span></label>`).join('')}</div>`).join('') : ''}</div>
      <div class="hwres"><div class="col" style="gap:6px"><b class="small">단어 테스트</b><span class="row" style="gap:4px;flex-wrap:wrap">${seg('word', q.word || '')}<input type="text" data-hwp="${s.id}|score" value="${esc(q.score || '')}" placeholder="점수" style="width:90px"></span>
      </div><div class="col" style="gap:6px"><b class="small">구두 테스트</b><span class="row" style="gap:4px;flex-wrap:wrap">${seg('oral', q.oral || '')}</span></div>
      <div class="col" style="gap:6px">${p && p.days.some(x => x.items.some(i => i.k.endsWith('|p'))) || q.paper ? `<label class="f">페이퍼 테스트 점수<input type="text" data-hwp="${s.id}|paper" value="${esc(q.paper || '')}" maxlength="20"></label>` : ''}<label class="f">이번 주 메모<input type="text" data-hwp="${s.id}|memo" value="${esc(q.memo || '')}" maxlength="120"></label>
      <span class="row" style="gap:6px;flex-wrap:wrap"><button class="btn dark" data-act="hwClose" data-v="${s.id}">이번 주 마감 · 기록에 쌓기</button>${h.prev ? `<button class="btn ghost" data-act="hwUndo" data-v="${s.id}">마감 취소</button>` : ''}</span><p class="small">통과한 단어 · 강의는 다음 주로 · 재시험이면 같은 범위로</p></div></div>
    <details><summary><b>쌓인 기록</b> <span class="small">${rate}</span></summary><div class="col" style="gap:6px;margin-top:6px">${H.slice().reverse().map((x, i) => `<div class="small" style="border-top:1px solid var(--line);padding-top:6px"><b>${x.start.slice(5).replace('-', '/')} ~ ${x.end.slice(5).replace('-', '/')} · 숙제 ${x.done}/${x.total}</b>${x.words ? ` · day ${esc(x.words)}${x.score ? ` (${esc(x.score)})` : ''} ${x.wordRes ? `<span class="pill ${x.wordRes === '통과' ? 'p-grn' : 'p-red'}">${esc(x.wordRes)}</span>` : ''}` : ''}${x.syn ? ` · ${esc(x.synLabel || HWS().synName)} ${esc(x.syn)}강 ${x.oralRes ? `<span class="pill ${x.oralRes === '통과' ? 'p-grn' : 'p-red'}">${esc(x.oralRes)}</span>` : ''}` : ''}${x.paper ? ` · ${esc(x.paperLabel ? x.paperLabel + ' ' : '')}페이퍼 ${esc(x.paper)}` : ''}${x.memo ? ` · ${esc(x.memo)}` : ''} <button class="btn sm ghost" data-copy="${esc(hwResult(s.name, x, HWS()))}">결과 복사</button>${i === 0 && h.prev ? '' : ` <button class="btn sm ghost" data-act="hwDelH" data-v="${s.id}|${H.length - 1 - i}">이 주 지우기</button>`}</div>`).join('')}</div></details></section>`;
}
const hwAsk = (title, msg, ok, fn) => dlg(title, `<p>${esc(msg)}</p>`, `<button class="btn dark" type="submit">${ok}</button>`, null, async () => { if (await fn()) $('#dlg').close(); });
const hwMd = d => (d.getMonth() + 1) + '/' + d.getDate();
VIEWS.hwk = () => {
  const L = live(), on = L.filter(s => s.hwk), off = L.filter(s => !s.hwk), C = HWC(), f = S.hwFlt || '';
  const rows = on.filter(s => !f || s.hwk.cls === f).sort((a, b) => (+a.hwk.testDay || 0) - (+b.hwk.testDay || 0) || a.name.localeCompare(b.name, 'ko')).map(s => { const r = hwOf(s); return `<div class="hwrow"><div class="col" style="gap:2px;min-width:0"><span><a href="#student/${s.id}"><b>${esc(s.name)}</b></a> <span class="small">${esc(s.hwk.cls || '')}</span></span><span class="small">${r.p ? `${HWD[r.p.tw]} ${hwMd(r.p.test)} 테스트` : '테스트 요일 없음'}${r.p && r.p.words ? ' · day ' + esc(r.p.words) : ''}${r.p && r.p.syn ? ` · ${esc(r.p.sname)} ${esc(r.p.syn)}강` : ''} · 인증 ${r.t.done}/${r.t.total}</span></div><button class="btn sm dark" data-copy="${esc(r.text)}">문장 복사</button></div>`; }).join('');
  return `<div class="col" style="gap:14px"><h1>주간 숙제 <span class="small">숙제 설정한 학생 ${on.length}명</span></h1>
  <section class="card col"><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm ${f ? 'ghost' : 'dark'}" data-act="hwFlt" data-v="">전체 반</button>${C.map(c => `<button class="btn sm ${f === c.name ? 'dark' : 'ghost'}" data-act="hwFlt" data-v="${esc(c.name)}">${esc(c.name)}</button>`).join('')}</div>
  ${rows ? `<div class="col" style="gap:0">${rows}</div>` : '<p class="small">아직 숙제를 설정한 학생이 없어요 · 학생 카드 「주간 숙제」에서 「숙제 설정」</p>'}</section>
  ${off.length ? `<section class="card col"><h2>숙제 설정 안 한 학생 ${off.length}명</h2><div class="row" style="gap:6px;flex-wrap:wrap">${off.slice(0, 80).map(s => `<button class="btn sm ghost" data-act="hwSet" data-v="${s.id}">${esc(s.name)}</button>`).join('')}</div></section>` : ''}</div>`;
};
function hwDlg(sid) {
  const s = S.students[sid]; if (!s) return toast('학생이 없어졌어요');
  const h = s.hwk || { testDay: 6, startDay: '', hwDays: [], cls: '', book: '', perWeek: '', wordStart: '', synStart: '', synCount: '', memo: '', synLevel: '', paperDay: '' }, C = HWC();
  const dsel = (id, v, blank) => `<select id="${id}">${blank ? `<option value="">${blank}</option>` : ''}${[1, 2, 3, 4, 5, 6, 0].map(i => `<option value="${i}" ${String(v) === String(i) ? 'selected' : ''}>${HWD[i]}</option>`).join('')}</select>`;
  const hd = Array.isArray(h.hwDays) && h.hwDays.length ? h.hwDays : [0, 1, 2, 3, 4, 5, 6];
  const nv = id => { const v = fv(id); return v === '' ? '' : Math.max(0, Math.round(+v)); };
  const read = () => hwResnap({ ...h, cls: fv('hwCls'), synLevel: HW_LV.includes(fv('hwLv')) ? fv('hwLv') : '', paperDay: fv('hwP') === '' ? '' : +fv('hwP'), testDay: +fv('hwT'), startDay: fv('hwS') === '' ? '' : +fv('hwS'), hwDays: (() => { const a = [...document.querySelectorAll('#dlg [name=hwD]:checked')].map(x => +x.value); return a.length === 7 ? [] : a; })(), book: fv('hwB').slice(0, 40), perWeek: nv('hwN'), wordStart: nv('hwW'), synStart: nv('hwG'), synCount: nv('hwGc'), memo: fv('hwM').slice(0, 120) });
  const prev = () => { if (!$('#hwPrev')) return; const r = hwText(s.name, read(), HWS(), HWC()); $('#hwPrev').textContent = r.text || r.hints.join(' '); $('#hwHint').textContent = r.hints.join(' · '); };
  dlg(`주간 숙제 설정 · ${esc(s.name)}`, `<div class="grid g2"><label class="f">반 <span class="small">설정 「주간 숙제 문구 · 반」</span><select id="hwCls"><option value="">반 숙제 없음</option>${C.map(c => `<option ${c.name === h.cls ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label class="f">단어책<input type="text" id="hwB" value="${esc(h.book || '')}" placeholder="예: 워드마스터 고등 베이직"></label>
    <label class="f">신택스 진도<select id="hwLv"><option value="">선택 안 함</option>${HW_LV.map(v => `<option ${v === h.synLevel ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label class="f">기출고 · 런(페이퍼) 테스트 요일${dsel('hwP', h.paperDay ?? '', '반 기본')}</label>
    <label class="f">신택스(구두) 테스트 요일${dsel('hwT', h.testDay)}</label><label class="f">숙제 시작 요일${dsel('hwS', h.startDay, '테스트 날')}</label></div>
    <div class="col" style="gap:4px"><b class="small">숙제 가능한 요일 <span class="small">학원 오는 날 등 숙제 없는 날은 끄기</span></b><span class="row" style="gap:10px;flex-wrap:wrap">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label class="row" style="gap:4px"><input type="checkbox" name="hwD" value="${i}" ${hd.includes(i) ? 'checked' : ''}>${HWD[i]}</label>`).join('')}</span></div>
    <div class="grid g2"><label class="f">단어 주당 day 수<input type="number" id="hwN" min="0" max="40" value="${esc(h.perWeek ?? '')}"></label><label class="f">단어 시작 day<input type="number" id="hwW" min="1" value="${esc(h.wordStart ?? '')}"></label>
    <label class="f">강의 시작 강<input type="number" id="hwG" min="0" value="${esc(h.synStart ?? '')}"></label><label class="f">강의 강 수 (주당)<input type="number" id="hwGc" min="0" max="7" value="${esc(h.synCount ?? '')}"></label></div>
    <label class="f">끝에 붙일 말<input type="text" id="hwM" value="${esc(h.memo || '')}" maxlength="120"></label>
    <p class="small" id="hwHint" style="color:var(--amb)"></p><pre id="hwPrev" class="hwtx"></pre>`,
    `${s.hwk ? '<button type="button" class="btn ghost" data-hwx="off">숙제 끄기</button>' : ''}<button class="btn dark" type="submit">저장</button>`,
    async b => { if (b.dataset.hwx === 'off') { if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '한 번 더 누르면 꺼짐 · 기록도 지워짐'; return; } if (await hwSave(sid, DEL, '주간 숙제를 껐어요')) $('#dlg').close(); } },
    async () => { const n = read(); if (isNaN(n.testDay)) return toast('구두 테스트 요일을 골라 주세요'); if (await hwSave(sid, n, '숙제 설정을 저장했어요')) $('#dlg').close(); });
  $('#dlg').oninput = prev; $('#dlg').onchange = prev; prev();
}
function wpDlg(sid) {
  const s = S.students[sid]; if (!s) return toast('학생이 없어졌어요');
  const BK = WPB(), M = WPM(), w = s.wplan || { start: today(), end: (S.meta && S.meta.wpEnd) || '', items: [], brk: [], mo: M.map((_, i) => i), say: '' };
  const bOpt = sel => BK.map(b => `<option value="${esc(b.n)}" ${b.n === sel ? 'selected' : ''}>${b.k === 'voc' ? '단어 · ' : ''}${esc(b.n)} (${b.t}강)</option>`).join('');
  const itRow = it => { const bk = BK.find(b => b.n === it.b) || BK[0], v = bk && bk.k === 'voc'; return `<div class="wpi"><select class="wpB" aria-label="교재">${bOpt(bk && bk.n)}</select><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><input type="number" class="wpF" min="1" value="${esc(it.from || 1)}" style="width:76px" aria-label="몇 강부터"><span>강 ~</span><input type="number" class="wpT" min="1" value="${esc(it.to || (bk ? bk.t : 1))}" style="width:76px" aria-label="몇 강까지"><span>강</span><span class="wpRw row" style="gap:4px;align-items:center" ${v ? '' : 'hidden'}><select class="wpR" aria-label="회독">${[1, 2, 3, 4, 5].map(n => `<option ${+(it.rep || 1) === n ? 'selected' : ''}>${n}</option>`).join('')}</select><span>회독</span></span><button type="button" class="btn sm ghost" data-wp="del" style="margin-left:auto">빼기</button></div></div>`; };
  const brRow = b => `<div class="wpk2 row" style="gap:6px"><input type="date" class="wpBf" value="${esc(b.f || '')}"><span>~</span><input type="date" class="wpBt" value="${esc(b.t || '')}"><button type="button" class="btn sm ghost" data-wp="del">빼기</button></div>`;
  const read = () => ({ start: fv('wpS'), end: fv('wpE'), items: [...document.querySelectorAll('#dlg .wpi')].map(r => ({ b: r.querySelector('.wpB').value, from: +r.querySelector('.wpF').value, to: +r.querySelector('.wpT').value, rep: +r.querySelector('.wpR').value })), brk: [...document.querySelectorAll('#dlg .wpk2')].map(r => ({ f: r.querySelector('.wpBf').value, t: r.querySelector('.wpBt').value })).filter(x => x.f && x.t), mo: [...document.querySelectorAll('#dlg [name=wpMo]:checked')].map(x => +x.value), say: fv('wpSay') });
  const prev = () => { const P = read(); $('#wpPrev').innerHTML = wpHtml(P, BK, esc, wpOpt(s, P)); };
  dlg(`방학 완주 계획 · ${esc(s.name)}`, `<div class="grid g2"><label class="f">시작일 <span class="small">학생과 같이 정하기</span><input type="date" id="wpS" value="${esc(w.start || '')}"></label><label class="f">목표일<input type="date" id="wpE" value="${esc(w.end || '')}"></label></div>
    <div class="col" style="gap:6px"><b class="small">교재 · 몇 강부터 몇 강까지 <span class="small">교재 목록은 설정 「완주 계획 교재」</span></b><div id="wpItems" class="col" style="gap:6px">${(w.items.length ? w.items : [{}]).map(itRow).join('')}</div><span class="row" style="gap:6px"><button type="button" class="btn sm" data-wp="add">+ 교재 추가</button></span></div>
    <div class="col" style="gap:6px"><b class="small">쉬는 기간 <span class="small">그 기간에 시작하는 주는 빼고 계산</span></b><div id="wpBrk" class="col" style="gap:6px">${(w.brk || []).map(brRow).join('')}</div><span><button type="button" class="btn sm" data-wp="brk">+ 쉬는 기간</button></span></div>
    ${M.length ? `<div class="col" style="gap:4px"><b class="small">방학 특강</b>${M.map((m, i) => `<label class="row" style="gap:6px"><input type="checkbox" name="wpMo" value="${i}" ${(w.mo || []).includes(i) ? 'checked' : ''}>${esc(m.m)} ${esc(m.t)} <span class="small">${esc(m.d)}</span></label>`).join('')}</div>` : ''}
    <label class="f">선생님 한마디<textarea id="wpSay" rows="2" maxlength="200">${esc(w.say || '')}</textarea></label>
    <div class="col" style="gap:6px"><b class="small">미리 보기</b><div id="wpPrev" class="card" style="padding:12px"></div></div>`,
    `${s.wplan ? '<button type="button" class="btn ghost" data-wp="off">계획 지우기</button>' : ''}<button class="btn dark" type="submit">저장</button>`,
    async b => {
      const k = b.dataset.wp; if (!k) return;
      if (k === 'add') { $('#wpItems').insertAdjacentHTML('beforeend', itRow({})); return prev(); }
      if (k === 'brk') { $('#wpBrk').insertAdjacentHTML('beforeend', brRow({})); return prev(); }
      if (k === 'del') { b.closest('.wpi,.wpk2').remove(); return prev(); }
      if (k === 'off') { if (await save(() => st.merge(`${B}/students/${sid}`, { wplan: DEL }), '계획을 지웠어요')) { $('#dlg').close(); setTimeout(() => syncShare([sid]), 300); } }
    }, async () => {
      const P = read(), C = wpCalc(P, BK);
      if (!C.ok) return toast(C.why);
      const ok = await save(() => st.merge(`${B}/students/${sid}`, { wplan: { ...P, by: (meStaff() || {}).name || '', at: Date.now() } }), '계획을 저장했어요');
      if (ok) { $('#dlg').close(); setTimeout(() => syncShare([sid]), 300); }
    });
  $('#dlg').oninput = prev; $('#dlg').onchange = e => { const r = e.target.closest('.wpi'); if (r && e.target.classList.contains('wpB')) { const bk = BK.find(x => x.n === e.target.value); if (bk) { r.querySelector('.wpT').value = bk.t; r.querySelector('.wpF').value = 1; r.querySelector('.wpRw').hidden = bk.k !== 'voc'; if (bk.k !== 'voc') r.querySelector('.wpR').value = '1'; } } prev(); };
  prev();
}
function staffDlg(id) {
  const x = id ? S.staff[id] : { role: 'teacher' }, y = (id && S.staffPay[id]) || { employ: EMPLOY[0] };
  if (id && !x) return toast('직원 정보가 없어졌어요');
  dlg(id ? `직원 · ${esc(x.name)}` : '직원 추가', `<div class="grid g2">
    <label class="f">이름<input type="text" id="sfName" value="${esc(x.name || '')}"></label><label class="f">로그인 계정${id && id === x.email ? ' <span class="small">바꾸려면 새로 추가</span>' : ''}<input type="text" id="sfEmail" value="${esc(x.email || '')}" placeholder="Google 메일 또는 PLAN·T 계정" ${id && id === x.email ? 'readonly' : ''}></label>
    <label class="f">다른 로그인 계정 <span class="small">같은 사람이 계정을 둘 쓰면</span><input type="text" id="sfEmail2" value="${esc(x.email2 || '')}" placeholder="없으면 비워 두기"></label><span></span>
    <label class="f">역할<select id="sfRole">${Object.entries(ROLES).map(([k, t]) => `<option value="${k}" ${x.role === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label class="f">직급<input type="text" id="sfTitle" value="${esc(x.title || '')}" placeholder="예: 원장 · 부원장 · 강사 · 조교"></label>
    <label class="f">맡은 반 (선생님 이름)<select id="sfTeacher"><option value="">없음</option>${optList(teachers(), x.teacherName)}</select></label><label class="f">출퇴근 번호 (4자리)<input type="text" id="sfCode" inputmode="numeric" maxlength="4" value="${esc(x.code || '')}"></label>
    <label class="f">고용 형태<select id="sfEmploy">${optList(EMPLOY, y.employ)}</select></label><label class="f">월 기본급 (원)<input type="number" step="10000" min="0" id="sfBase" value="${esc(y.base || '')}"></label>
    <label class="f">시급 (원)<input type="number" step="10" min="0" id="sfWage" value="${esc(y.wage || '')}" placeholder="수업 · 조교 시간제"></label><label class="f">입사일<input type="date" id="sfJoin" value="${esc(x.joined || today())}"></label>
    <label class="f">퇴사일 <span class="small">넣으면 그날부터 접속이 막힘</span><input type="date" id="sfLeft" value="${esc(x.left || '')}"></label></div>`,
    '<button class="btn dark" type="submit">저장</button>', null, async () => {
      const email = fv('sfEmail').toLowerCase(), email2 = fv('sfEmail2').toLowerCase(), code = fv('sfCode');
      if (!fv('sfName')) return toast('이름을 적어 주세요');
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast('계정 주소 모양이 아니에요');
      if (code && !/^\d{4}$/.test(code)) return toast('출퇴근 번호는 숫자 4자리예요');
      if (code && Object.entries(S.staff).some(([k, o]) => k !== id && o.code === code && !o.left)) return toast('같은 출퇴근 번호를 쓰는 직원이 있어요');
      if (email2 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email2)) return toast('다른 계정 주소 모양이 아니에요');
      if ([email, email2].filter(Boolean).some(m => Object.entries(S.staff).some(([k, o]) => k !== id && mailsOf(o).includes(m)))) return toast('같은 계정의 직원이 있어요');
      // 계정이 있으면 계정 주소를 문서 번호로 — 보안 규칙이 이 번호로 역할을 찾음
      const nid = id || (email && okId(email) && !S.staff[email] ? email : newId('m'));
      await save(async () => {
        await st.set(`${B}/staff/${nid}`, { name: fv('sfName'), email, email2, role: fv('sfRole'), title: fv('sfTitle'), teacherName: fv('sfTeacher'), code, joined: fv('sfJoin'), left: fv('sfLeft') });
        await st.set(`${B}/staffPay/${nid}`, { employ: fv('sfEmploy'), base: Math.max(0, Math.round(+fv('sfBase') || 0)), wage: Math.max(0, Math.round(+fv('sfWage') || 0)) });
      }, '저장했어요');
      $('#dlg').close();
    });
}
async function staffPunch(x) {
  const d = today(), w = S.work[d] || {}, now = Date.now(), i = (w.in || {})[x.id], o = (w.out || {})[x.id], hm = t => new Date(t + 9 * 3600e3).toISOString().slice(11, 16);
  if (!i) { await save(() => st.merge(`${B}/work/${d}`, { d, in: { [x.id]: now } })); kmsg = `<div class="msg ok">${esc(x.name)} 출근 ${hm(now)}</div>`; }
  else if (!o) { await save(() => st.merge(`${B}/work/${d}`, { d, out: { [x.id]: now } })); kmsg = `<div class="msg ok">${esc(x.name)} 퇴근 ${hm(now)} · 오늘 ${Math.round((now - i) / 360e4 * 10) / 10}시간</div>`; }
  else kmsg = `<div class="msg no">${esc(x.name)} 오늘은 이미 퇴근했어요</div>`;
  render();
}

// ---------- 저장 ----------
function toast(t, ms = 2200) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, ms); }
// 저장 — 성공하면 true · 실패하면 까닭별 안내 뒤 false (뒤따르는 동작은 이 값을 보고 멈춤)
// 인터넷이 끊겼을 때는 이 기기에 먼저 저장되고 연결되면 저절로 올라감(Firestore 기기 저장) — 기다리지 않음
const errMsg = e => { const c = (e && e.code) || ''; if (c === 'unavailable') return '인터넷이 끊겨 저장하지 못했어요 · 연결되면 다시 해 주세요'; if (c === 'permission-denied') return '이 계정은 여기 저장할 권한이 없어요 · 운영진에게 말해 주세요'; if (c === 'unauthenticated') return '로그인이 풀렸어요 · 다시 로그인해 주세요'; return '저장하지 못했어요' + (c ? ` (${c})` : '') + ' · 다시 해 보고 안 되면 운영진에게 말해 주세요'; };
async function save(fn, ok) {
  if (st.kind === 'fb' && !navigator.onLine) { fn().catch(e => { console.error(e); toast(errMsg(e), 5000); }); toast('인터넷이 끊겨 이 기기에 먼저 저장했어요 · 연결되면 저절로 올라가요', 4000); return true; }
  try { await fn(); if (ok) toast(ok); return true; } catch (e) { console.error(e); toast(errMsg(e), 5000); return false; }
}
const by = () => (S.user && S.user.name) || '';
function addEvent(sid, t, x, d = today(), more = {}) { const id = newId('e'); return st.set(`${B}/events/${id}`, { ...more, sid, t, x, d, by: by(), at: Date.now() }).then(() => id); }
// 카드 하나만 따로 떼어 인쇄 (나머지 화면은 안 나감)
function printBox(html, tag) {
  const old = $('#printbox'); if (old) old.remove();
  const box = document.createElement('div'); box.id = 'printbox'; box.className = 'col'; box.innerHTML = html; document.body.appendChild(box); document.body.dataset.print = tag;
  const end = () => { delete document.body.dataset.print; box.remove(); window.removeEventListener('afterprint', end); }; window.addEventListener('afterprint', end); window.print(); setTimeout(end, 1500);
}
async function copy(t) {
  try { await navigator.clipboard.writeText(t); toast('복사했어요'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('복사했어요'); } catch (e2) { toast('복사하지 못했어요'); } ta.remove(); }
}
function billText(s, m = S.month, kind = 'bill') {
  const x = billRows(m)[s.id]; if (!x) return '';
  const link = (S.meta && S.meta.payLink) || '';
  const bk = Object.values(x.books || {}).filter(b => +b.p > 0), fee = x.total - bookSum(x.books);
  const detail = `${ymLabel(m)} 수업 ${x.sessions}회 · ${won(fee)}원${x.disc ? ` (가족 할인 ${won(x.disc)}원 포함)` : ''}${bk.map(b => `\n교재 ${b.n} ${wonKo(b.p)}`).join('')}${bk.length ? `\n합계 ${won(x.total)}원` : ''}${x.note ? '\n' + x.note : ''}${link ? '\n결제 · ' + link : ''}${(S.meta && S.meta.bankInfo) ? '\n계좌 · ' + S.meta.bankInfo : ''}`;
  return tpl(kind, { 이름: s.name, 달: ymLabel(m), 금액: won(x.total), 상세: detail, 마감: `${+m.slice(5)}월 ${payDue()}일` });
}

// ---------- 대화 상자 ----------
function dlg(title, body, foot, onClick, onSubmit) {
  const d = $('#dlg'); d.oninput = null; d.onchange = null;
  d.innerHTML = `<form method="dialog" id="dlgForm"><div class="dh"><h2>${title}</h2><button type="button" class="btn sm ghost" data-x="close">닫기</button></div><div class="db">${body}</div><div class="df">${foot}</div></form>`;
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x === 'close') { d.close(); return; } onClick && onClick(b, e); };
  $('#dlgForm').onsubmit = e => { e.preventDefault(); onSubmit && onSubmit(); };
  d.showModal();
}
const fv = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
const daysPick = (sel = []) => `<div class="days">${['월', '화', '수', '목', '금', '토'].map(d => `<label><input type="checkbox" name="dd" value="${d}" ${sel.includes(d) ? 'checked' : ''}>${d}</label>`).join('')}</div>`;
const optList = (arr, v) => arr.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');

function stuForm(s = {}) {
  const m = S.meta || {};
  return `<div class="grid g2"><label class="f">이름<input type="text" id="fName" required value="${esc(s.name || '')}"></label><label class="f">학교<input type="text" id="fSchool" value="${esc(s.school || '')}" placeholder="예: 만월중"></label>
  <label class="f">학년<input type="text" id="fGrade" value="${esc(s.grade || '')}" placeholder="예: 중2"></label><label class="f">요금 구분<select id="fGcode">${optList(Object.keys(m.base || {}), s.gcode)}</select></label>
  <label class="f">담당<select id="fTeacher">${optList(teachers(), s.teacher)}</select></label><label class="f">보호자 휴대폰<input type="tel" id="fPhone" value="${esc(s.parentPhone || '')}" placeholder="010-0000-0000"></label>
  <label class="f">신택스<select id="fSyntax"><option value="">-</option>${optList(m.syntax || [], s.syntax)}</select></label><label class="f">단어<select id="fVocab"><option value="">-</option>${optList(m.vocab || [], s.vocab)}</select></label></div>
  <div class="col" style="gap:6px"><span class="label">수업 요일</span>${daysPick(s.days || [])}</div>
  <div class="row"><label class="ck"><input type="checkbox" id="fFam" ${s.famDisc ? 'checked' : ''}>가족 할인</label><label class="f" style="flex-direction:row;align-items:center;gap:8px">출결번호<input type="text" id="fNo" value="${esc(s.no || '')}" maxlength="4" style="width:80px" placeholder="뒷 4자리"></label></div>`;
}
function readStu() {
  const phone = fv('fPhone'), no = fv('fNo') || phone.replace(/\D/g, '').slice(-4);
  return { name: fv('fName'), school: fv('fSchool'), grade: fv('fGrade'), gcode: fv('fGcode'), teacher: fv('fTeacher'), parentPhone: phone, no, syntax: fv('fSyntax'), vocab: fv('fVocab'),
    days: [...document.querySelectorAll('input[name=dd]:checked')].map(x => x.value), famDisc: $('#fFam').checked };
}
function newStuDlg(fromInq) {
  const q = fromInq ? S.inq[fromInq] : null;
  const pre = q ? { name: q.name, school: (q.school || '').replace(/\d$/, ''), grade: (q.school || '').match(/[초중고]?\d$/) ? (q.school.match(/([초중고])\d$/) || ['', (q.school.match(/(중|고|초)/) || [''])[0]])[0] : '', parentPhone: q.phone, syntax: q.syntax, vocab: q.vocab, teacher: (q.teacher || '').replace(/T$/, '') } : {};
  dlg(q ? `등록 · ${esc(q.name)}` : '새 학생', stuForm(pre), '<button class="btn dark" type="submit">등록</button>', null, async () => {
    const s = readStu(); if (!s.name) return; if (s.no && !/^\d{4}$/.test(s.no)) return toast('출결번호는 숫자 4자리예요');
    const id = newId('s');
    await save(async () => {
      await st.set(`${B}/students/${id}`, Object.assign(s, { status: '재원', joined: today(), src: q ? q.src : '', inq: q ? q.id : '', lastConsult: today(), winter: {} }));
      await addEvent(id, '등록', [s.school + ' ' + s.grade, s.teacher, (s.days || []).join(''), s.syntax ? '신택스 ' + s.syntax : ''].filter(Boolean).join(' · '));
      if (q) await st.merge(`${B}/inq/${q.id}`, { st: '등록', registered: 'O', sid: id });
    }, '등록했어요');
    $('#dlg').close(); go('student/' + id);
  });
}
function editStuDlg(id) {
  const s = S.students[id];
  dlg(`정보 고치기 · ${esc(s.name)}`, stuForm(s), '<button class="btn dark" type="submit">저장</button>', null, async () => {
    const n = readStu(); if (!n.name) return toast('이름을 적어 주세요'); if (n.no && !/^\d{4}$/.test(n.no)) return toast('출결번호는 숫자 4자리예요'); await save(() => st.merge(`${B}/students/${id}`, n), '저장했어요'); $('#dlg').close();
  });
}
function exitDlg(id) {
  const s = S.students[id], cats = (S.meta && S.meta.exitCategories) || ['기타'];
  let type = '일반 퇴원', cat = null, sub = '';
  const sigNow = signals(s).map(r => r[0]);
  const bm = ym(today()), br = billRows(bm)[id];
  let refundInfo = null;
  if (br && br.paid) { const left = (s.days || []).length ? sessionsBetween(shift(today(), 1), bm, s.days) : 0, amt = Math.max(0, Math.round(br.base / 8 * left)); refundInfo = { amount: amt, label: `${ymLabel(bm)} 남은 수업 ${left}회 × ${won(br.base / 8)}`, m: bm }; }
  const body = () => `<div class="col" style="gap:6px"><span class="label">유형</span><div class="chips">${['일반 퇴원', '강제 퇴원', '행정 처리'].map(t => `<button type="button" data-t="${t}" class="${t === type ? 'on' : ''}">${t}</button>`).join('')}</div>${type === '행정 처리' ? '<p class="small">반 이동 · 요일 변경 · 재결제 같은 처리 — 퇴원 숫자에 들어가지 않고 기록만 남음</p>' : ''}</div>
    <div class="col" style="gap:6px"><span class="label">사유 (꼭 고름)</span><div class="chips">${cats.map((c, i) => `<button type="button" data-c="${i}" class="${cat === i ? 'on' : ''}">${esc(c)}</button>`).join('')}</div></div>
    ${cat !== null && SUBR[cats[cat]] ? `<div class="col" style="gap:6px"><span class="label">조금 더 구체적으로</span><div class="chips">${SUBR[cats[cat]].map(c => `<button type="button" data-sub="${esc(c)}" class="${sub === c ? 'on' : ''}">${esc(c)}</button>`).join('')}</div></div>` : ''}
    <div class="col" style="gap:4px"><span class="label">미리 보인 신호 <span class="small">지금 학생 카드에 뜬 것 · 자동 기록</span></span>${sigNow.length ? pillsOf(signals(s)) : '<span class="small">없음 — 신호 없이 나간 학생</span>'}</div>
    <label class="f">자세한 사유 ${cat !== null && cats[cat] === '기타' ? '(기타는 꼭)' : ''}<textarea id="xReason"></textarea></label>
    <label class="f">우리가 고칠 점<input type="text" id="xFix" placeholder="예: 숙제 양 조절 · 상담 주기"></label>
    ${refundInfo ? `<div class="card" style="padding:12px 14px;background:var(--soft)"><div class="row between"><span class="small">${refundInfo.label}</span><b>${won(refundInfo.amount)}원</b></div><label class="f">실제 환불 금액 (원)<input type="number" step="10" min="0" id="xRefAmt" value="${refundInfo.amount}"></label><label class="ck"><input type="checkbox" id="xRefund" ${refundInfo.amount ? 'checked' : ''}>환불로 남기기 (수강료 표에 기록)</label></div>` : ''}`;
  const draw = () => { const r = $('#xReason') ? $('#xReason').value : '', f = $('#xFix') ? $('#xFix').value : '', ra = $('#xRefAmt') ? $('#xRefAmt').value : null; $('#dlg .db').innerHTML = body(); $('#xReason').value = r; $('#xFix').value = f; if (ra !== null && $('#xRefAmt')) $('#xRefAmt').value = ra; };
  dlg(`퇴원 처리 · ${esc(s.name)}`, body(), '<button class="btn danger" type="submit">저장</button>', b => {
    if (b.dataset.t) { type = b.dataset.t; draw(); } else if (b.dataset.c) { cat = +b.dataset.c; sub = ''; draw(); } else if (b.dataset.sub) { sub = sub === b.dataset.sub ? '' : b.dataset.sub; draw(); }
  }, async () => {
    if (cat === null) return toast('사유를 하나 골라 주세요');
    const reason = fv('xReason'), fix = fv('xFix');
    if (cats[cat] === '기타' && !reason) return toast('기타는 자세한 사유를 꼭 적어 주세요');
    await save(async () => {
      if (type === '행정 처리') { await addEvent(id, '행정 처리', cats[cat] + (reason ? ' · ' + reason : '')); }
      else {
        const stayM = s.joined ? Math.max(1, Math.round(ago(s.joined) / 30)) + '개월' : '';
        if (s.shareTok) { const sb = sibsOf(s).map(x => x.id); await st.del(`${B}/share/${s.shareTok}`); await st.merge(`${B}/students/${id}`, { shareTok: DEL }); setTimeout(() => syncShare(sb), 800); }
        await st.merge(`${B}/students/${id}`, { status: '퇴원', exit: { d: today(), month: +today().slice(5, 7) + '월', type, category: cats[cat], sub, signals: sigNow, reason, fix, stay: stayM } });
        await addEvent(id, '퇴원', `${type} · ${cats[cat]}${reason ? ' · ' + reason : ''}`);
        const refAmt = refundInfo && $('#xRefAmt') ? Math.max(0, Math.round(+$('#xRefAmt').value || 0)) : 0;
        if (refundInfo && $('#xRefund') && $('#xRefund').checked && refAmt) { await st.merge(`${B}/bills/${refundInfo.m}`, { rows: { [id]: { refund: refAmt, refundAt: today(), refundCalc: refundInfo.amount } } }); await addEvent(id, '결제', `환불 ${won(refAmt)}원 · ${refundInfo.label}${refAmt !== refundInfo.amount ? ` (계산 ${won(refundInfo.amount)}원)` : ''}`); }
      }
    }, '저장했어요');
    $('#dlg').close();
  });
}
function inqDlg(qid) {
  const q = qid ? S.inq[qid] : { st: '새 문의', d: today(), who: '어머니' }, m = S.meta || {};
  const sts = [...INQ_COLS, '등록', '미등록'];
  dlg(qid ? `문의 · ${esc(q.name || '')}` : '새 문의', `<div class="grid g2">
    <label class="f">날짜<input type="date" id="iD" value="${esc(q.d || today())}"></label><label class="f">단계<select id="iSt">${optList(sts, q.st)}</select></label>
    <label class="f">학생 이름<input type="text" id="iName" required value="${esc(q.name || '')}"></label><label class="f">학교 · 학년<input type="text" id="iSchool" value="${esc(q.school || '')}" placeholder="예: 만월중2"></label>
    <label class="f">연락한 사람<select id="iWho">${optList(['어머니', '아버지', '학생', '기타'], q.who)}</select></label><label class="f">연락처<input type="tel" id="iPhone" value="${esc(q.phone || '')}"></label>
    <label class="f">알게 된 곳<select id="iSrc">${optList(['', ...new Set([...SRC_BASE, ...(m.sources || []), q.src].filter(Boolean))], q.src || '')}</select></label><label class="f">연락 방법 <span class="small">플레이스 · QR은 여기</span><select id="iVia">${optList(VIA, q.via || '')}</select></label><label class="f">상담 일시<input type="text" id="iWhen" value="${esc(q.when || '')}" placeholder="예: 12/3 18:00"></label>
    <label class="f">상담자<select id="iBy">${optList(['', ...teachers()], q.by)}</select></label><label class="f">레벨테스트 결과<input type="text" id="iTest" value="${esc(q.test || '')}"></label>
    <label class="f">신택스 배정<select id="iSyn"><option value="">-</option>${optList(m.syntax || [], q.syntax)}</select></label><label class="f">단어 배정<select id="iVoc"><option value="">-</option>${optList(m.vocab || [], q.vocab)}</select></label>
    <label class="f">이전 학원<input type="text" id="iPrev" value="${esc(q.prevAcademy || '')}"></label><label class="f">목표<input type="text" id="iGoal" value="${esc(q.goal || '')}"></label>
    <label class="f">다음 연락일<input type="date" id="iNext" value="${inqNext(q)}"></label><label class="f">연락 메모<input type="text" id="iNextM" maxlength="200" value="${esc(q.nextMemo || '')}" placeholder="예: 기말 끝나고 다시"></label></div>
    <label class="f">전화 상담 내용<textarea id="iCall">${esc(q.call || '')}</textarea></label><label class="f">대면 상담 내용<textarea id="iFace">${esc(q.face || '')}</textarea></label>`,
    `<button type="button" class="btn" data-lt="1">레벨테스트 입력</button>${qid && q.st !== '등록' ? '<button type="button" class="btn" data-reg="1">학생으로 등록</button>' : ''}${q.sid ? `<a class="btn" href="#student/${q.sid}">학생 카드</a>` : ''}${qid && !q.sid && isAdmin() ? '<button type="button" class="btn ghost" data-delq="1">지우기</button>' : ''}<span class="sp"></span><button class="btn dark" type="submit">저장</button>`,
    b => { if (b.dataset.delq) { const n = Object.values(S.lt || {}).filter(x => x.inq === qid).length; return dlg('문의 지우기', `<p>${esc(q.name || '')} 문의를 지울까요? 되돌릴 수 없어요${n ? ` · 이 문의의 레벨테스트 ${n}건은 레벨테스트 목록에 남아요` : ''} · 잘못 넣은 문의만 지우고, 상담한 문의는 「미등록」으로 두는 게 좋아요</p>`, '<button type="button" class="btn dark" data-x="go">지우기</button>', b2 => { if (b2.dataset.x !== 'go') return; $('#dlg').close(); save(() => st.del(`${B}/inq/${qid}`), '지웠어요'); }); } if (b.dataset.reg) { saveInq().then(() => newStuDlg(qid)); } if (b.dataset.lt) { saveInq().then(id => { $('#dlg').close(); const n = S.inq[id] || {}; ltNew({ inq: id, name: String(n.name || ''), school: String(n.school || '').replace(/\s?[1-6]$/, ''), grade: ltGrade(n.school) }); }).catch(() => { }); } },
    async () => { await saveInq(); $('#dlg').close(); });
  async function saveInq() {
    const id = qid || newId('q');
    const n = { d: fv('iD'), st: fv('iSt'), name: fv('iName'), school: fv('iSchool'), who: fv('iWho'), phone: fv('iPhone'), src: fv('iSrc'), via: fv('iVia'), when: fv('iWhen'), by: fv('iBy'), test: fv('iTest'), syntax: fv('iSyn'), vocab: fv('iVoc'), prevAcademy: fv('iPrev'), goal: fv('iGoal'), call: fv('iCall'), face: fv('iFace'), next: fv('iNext'), nextMemo: fv('iNextM') };
    if (!n.name) { toast('학생 이름을 적어 주세요'); throw new Error('no name'); }
    if (['등록', '미등록', '고민중', '레벨테스트'].includes(n.st)) n.consulted = 'O';
    await save(() => st.merge(`${B}/inq/${id}`, n), '저장했어요');
    if (!S.inq[id]) S.inq[id] = Object.assign({ id }, n);
    return id;
  }
}

// ---------- 학생 찾기 — 어느 화면에서든 이름 · 학교 · 번호 뒷자리로 바로 카드 (버튼 · 키보드 「/」 · 12-04) ----------
function findHits(q) {
  q = q.replace(/\s/g, ''); if (!q) return [];
  const sc = s => { const n = s.name || ''; return n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : 3; };
  return Object.values(S.students).filter(s => ((s.name || '') + (s.school || '') + (s.grade || '') + String(s.parentPhone || '').replace(/\D/g, '') + (s.no || '')).replace(/\s/g, '').includes(q))
    .sort((a, b) => (a.status === '재원' ? 0 : 1) - (b.status === '재원' ? 0 : 1) || sc(a) - sc(b) || sortName(a, b)).slice(0, 8);
}
function findDlg() {
  dlg('학생 찾기', '<input type="search" id="findQ" placeholder="이름 · 학교 · 전화 뒷자리" autocomplete="off" style="width:100%"><div id="findR" class="list findr"><p class="small">두 글자쯤 치면 바로 떠요 · Enter = 첫 학생</p></div>', '',
    b => { if (b.dataset.sid) { $('#dlg').close(); go('student/' + b.dataset.sid); } },
    () => { const h = findHits(fv('findQ'))[0]; if (h) { $('#dlg').close(); go('student/' + h.id); } });
  const q = $('#findQ'), r = $('#findR');
  q.oninput = () => { const L = findHits(q.value.trim()); r.innerHTML = L.length ? L.map(s => `<button type="button" class="findi" data-sid="${esc(s.id)}"><b>${esc(s.name)}</b><span class="small">${esc(sg(s))} · ${esc(s.teacher || '담당 없음')}</span>${s.status !== '재원' ? '<span class="pill p-red">퇴원</span>' : ''}</button>`).join('') : `<p class="small">${q.value.trim() ? '맞는 학생이 없어요' : '두 글자쯤 치면 바로 떠요 · Enter = 첫 학생'}</p>`; };
  q.focus();
}
// 하루 순서에서 누른 칸 — 같은 화면 안 그 자리로 (학부모 문구는 펼쳐서)
document.addEventListener('click', e => { const r = e.target.closest('[data-rt]'); if (!r) return; const k = r.dataset.rt; if (k === 'dm') S.dmOpen = true;
  setTimeout(() => { const el = k === 'dm' ? $('.dmsg') : k === 'fs' ? $('table.fs') : [...document.querySelectorAll('main h2')].find(h => h.textContent.startsWith('나에게 온 할 일')); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 350); });
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('dmsg')) S.dmOpen = e.target.open; }, true); // 다시 그려도 펼친 채로
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'gPw') { e.preventDefault(); return pwLogin(); } }, true);
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || !S.user || $('#dlg').open || S.view === 'kiosk') return;
  const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  e.preventDefault(); findDlg();
});

// ---------- 누르기 ----------
function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
function route() {
  rollDay();
  // 화면을 옮길 때는 쓰던 칸을 닫고 바로 그림
  const ae = document.activeElement; if (ae && ae !== document.body && ae.blur) { ae.blur(); pending = false; }
  const h = decodeURIComponent(location.hash.slice(1)) || 'today';
  const [v, id] = h.split('/');
  S.view = VIEWS[v] ? v : 'today'; S.sel = v === 'student' ? id : null;
  // 「안 채운 수업」에서 지난 날짜로 갔다가 다른 화면으로 나오면 날짜 · 선생님을 되돌림 (다음에 여는 출결이 지난 날짜에 적히지 않게) · 그날 수업을 보는 화면끼리는 그대로
  if (S.ufBack && !['cls', 'att', 'journal', 'student'].includes(S.view)) { S.date = today(); S.teacher = S.ufBack.teacher; S.ufBack = null; }
  if (S.view === 'student') watchStudent(id); else if (selUnsub) { selUnsub(); selUnsub = null; S.stuEv = []; }
  render(); window.scrollTo(0, 0);
}
document.addEventListener('toggle', e => { if (e.target.id === 'wkAdd' && innerWidth <= 900) S.wkAdd = e.target.open; }, true);
window.addEventListener('hashchange', () => { document.body.classList.remove('navopen'); route(); });
// 켜 둔 채 자정이 지나면(태블릿 · 원장 PC) 직접 고른 날짜가 아닐 때만 오늘로 바꿈
let autoDay = today();
function rollDay() {
  const t = today(); if (t === autoDay) return;
  if (S.date === autoDay) { S.date = t; if (st) watchDay(); }
  if (S.testDate === autoDay) S.testDate = t;
  autoDay = t;
}
setInterval(() => { const b = autoDay; rollDay(); if (b !== autoDay) render(); }, 60e3);

document.addEventListener('click', async e => {
  if (e.target.closest('dialog')) return;
  const t = e.target.closest('[data-gn],[data-act],[data-actres],[data-open],[data-att],[data-hw],[data-inq],[data-copy],[data-copy-bill],[data-paydlg],[data-unpay],[data-bkx],[data-k],[data-km],[data-kpick],[data-receipt],[data-review],[data-todo],[data-send-content],[data-del-content]');
  if (!t) return;
  const D = t.dataset, a = D.act;
  if (D.open) return go('student/' + D.open);
  if (D.inq) return inqDlg(D.inq);
  if (D.copy) return copy(D.copy);
  if (D.copyBill) return S.students[D.copyBill] && billRows(S.month)[D.copyBill] ? copy(billText(S.students[D.copyBill])) : toast('학생이나 청구가 없어졌어요 · 화면을 다시 볼게요');
  if (a === 'login') return save(() => st.signIn());
  if (D.gn !== undefined) { gPick = D.gn; try { localStorage.setItem('crm_pick', gPick); } catch (e2) { } document.querySelectorAll('#gNames button').forEach(b => b.classList.toggle('on', b.dataset.gn === gPick)); return $('#gPw').focus(); }
  if (a === 'pwLogin') return pwLogin();
  if (a === 'wplan') return wpDlg(D.v);
  if (a === 'hwSet') return hwDlg(D.v);
  if (a === 'hwFlt') { S.hwFlt = D.v; return render(); }
  if (a === 'hwWk' || a === 'hwRes' || a === 'hwClose' || a === 'hwUndo') {
    const [sid, k, v] = D.v.split('|'), s = S.students[sid]; if (!s || !s.hwk) return toast('숙제 설정이 없어졌어요');
    let h = JSON.parse(JSON.stringify(s.hwk)); const p = hwPlan(h, HWS(), HWC());
    if (a === 'hwWk') { if (!p) return; const d = new Date(p.st); d.setDate(d.getDate() + (+k)); h.weekStart = hwYmd(d); return hwSave(sid, h); }
    if (a === 'hwRes') { if (!['word', 'oral'].includes(k) || !['통과', '재시험', ''].includes(v)) return; hwPin(s, h); h.pending = { ...(h.pending || {}), [k]: v }; return hwSave(sid, h); }
    if (a === 'hwClose') { if (!p) return toast('구두 테스트 요일을 먼저 골라 주세요'); hwPin(s, h); const t = hwTally(h, p); return hwAsk('이번 주 마감', `${hwMd(p.st)} ~ ${hwMd(p.test)} 주 · 숙제 인증 ${t.done}/${t.total}${(h.pending || {}).word ? '' : ' · 단어 테스트 결과를 안 넣었어요(안 봄으로 기록)'}`, '마감', () => hwSave(sid, hwClose(h, hwPlan(h, HWS(), HWC())), '기록에 쌓고 다음 주로 넘겼어요')); }
    if (a === 'hwDelH') { const n = +k; if (!(n >= 0 && n < (h.history || []).length)) return; const x = h.history[n]; return hwAsk('기록 지우기', `${x.start.slice(5).replace('-', '/')} ~ ${x.end.slice(5).replace('-', '/')} 주 기록을 지워요 · 되돌릴 수 없어요`, '지우기', () => { h.history.splice(n, 1); return hwSave(sid, h, '그 주 기록을 지웠어요'); }); }
    if (a === 'hwUndo') { const u = hwUndo(h); if (!u) return; return hwAsk('마감 취소', '마지막 마감을 되돌려요 · 그 주 체크 · 결과도 돌아와요', '되돌리기', () => hwSave(sid, u, '마감 전으로 되돌렸어요')); }
  }
  if (a === 'find') return findDlg();
  if (a === 'routine') { try { if (D.v === 'off') localStorage.setItem(ROUTINE_KEY, '1'); else localStorage.removeItem(ROUTINE_KEY); } catch (e) { } return render(); }
  if (a === 'navOpen') { document.body.classList.toggle('navopen'); return nav(); }
  if (a === 'logout') { await st.signOut(); return location.reload(); }
  if (a === 'teacher') { S.teacher = D.v; if (S.ufBack) S.ufBack.teacher = D.v; return render(); }
  if (a === 'ufAll') { S.ufAll = !S.ufAll; return render(); }
  if (a === 'ufGo') { const i = D.v.indexOf('|'), d = D.v.slice(0, i), t = D.v.slice(i + 1); if (!isDate(d)) return; S.ufBack = S.ufBack || { teacher: S.teacher }; S.date = d; S.teacher = t || '전체'; return go('cls'); }
  if (a === 'lmsMode') { S.lmsMode = D.v; return render(); }
  if (a === 'actMake') { const s = S.students[D.v]; if (!s) return; let n = 0; await save(async () => { n = await actMake(s, signals(s)); }); return toast(n ? `할 일 ${n}개를 담당 선생님께 넣었어요` : '이미 진행 중이에요'); }
  if (a === 'nxRx') { const s = S.students[D.v]; if (!s) return; const W = nxRx(s).weak.filter(t => !rxOpen(s.id, t.k)); if (!W.length) return toast('이미 진행 중이에요');
    return save(() => st.batch(W.map(t => { const id = newId('t'); return { path: `${B}/todos/${id}`, data: { id, text: `${s.name} · 내신 처방 · ${t.k} 틀린 문항 다시 풀고 같은 유형 5문항`, sig: '내신 ' + t.k, sigFull: `내신 ${t.k} ${t.rate}%`, sid: s.id, who: s.teacher || '', due: shift(today(), 3), kind: '업무', part: '공통', st: '할 일', done: false, at: Date.now(), d: today(), by: by(), src: '신호' } }; })), `처방 ${W.length}개를 담당 선생님께 넣었어요`); }
  if (a === 'actAll') { let n = 0; await save(async () => { for (const s of live()) { const r = signals(s); if (r.length >= 2) n += await actMake(s, r); } }); return toast(`할 일 ${n}개를 담당 선생님께 넣었어요`); }
  if (a === 'dGo') { const el = document.getElementById(D.v); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (a === 'dschAll') { S.dschAll = true; return render(); }
  if (a === 'progTab') { S.progTab = D.v; return render(); }
  if (a === 'reqDone') { const r = reqs().find(x => x.id === D.v); if (!r) return; return save(async () => { await addEvent(r.sid, '요청', `${r.kind}${r.d ? ' · ' + md(r.d) + (r.time ? ' ' + r.time : '') : ''} · ${r.text || ''}${r.who ? ' (' + r.who + ')' : ''} → 처리 ${(meStaff() || {}).name || ''}`.slice(0, 300), today()); await st.del(`${B}/inbox/${r.id}`); }, '처리했어요 · 학생 기록에 남겼어요'); }
  if (a === 'absReq') return absReqDlg(D.v);
  if (a === 'rtUse') { const r = reqs().find(x => x.id === D.v); if (!r) return; const d = S.testDate; setTimeout(() => syncShare([r.sid]), 500); return save(() => st.merge(`${B}/tests/${d}`, { d, rt: { [r.sid]: { range: String(r.text || '').slice(0, 60) } } }), '범위를 넣었어요'); }
  if (a === 'absFill') { const d = D.v, L = unmarkedOn(d); if (!isDate(d) || d >= today() || !L.length) return; return dlg('체크 안 된 학생 결석 처리', `<p>${md(d)} (${wd(d)}) 수업인데 출결이 비어 있는 ${L.length}명을 결석으로 적어요. 사유 칸은 「무단」으로 들어가고, 아래 결석 목록에서 바꿀 수 있어요.</p><p class="small">${L.map(s => esc(s.name)).join(' · ')}</p>`, '<button type="button" class="btn dark" data-x="go">결석으로 처리</button>', b => { if (b.dataset.x !== 'go') return; $('#dlg').close(); save(() => absFill(d, L, '무단'), L.length + '명 결석으로 적었어요'); }); }
  if (a === 'bookNew' || a === 'bookEdit') { if (!isAdmin()) return; return bookDlg(a === 'bookEdit' ? D.v : ''); }
  if (a === 'bookGive') { if (!isAdmin()) return; return giveDlg(D.v); }
  if (a === 'clsNew' || a === 'clsEdit') { if (!isAdmin()) return; return clsDlg(a === 'clsEdit' ? D.v : ''); }
  if (a === 'ntNew' || a === 'ntEdit') { if (!isAdmin()) return; return ntDlg(a === 'ntEdit' ? D.v : ''); }
  if (a === 'calNew' || a === 'calEdit') { if (!isAdmin()) return; return calDlg(a === 'calEdit' ? D.v : ''); }
  if (a === 'schWho') { S.schWho = D.v; return render(); }
  if (a === 'schWk') { S.schWk = +D.v ? shift(monOf(S.schWk || today()), +D.v) : today(); return render(); }
  if (a === 'schNew') return schDlg('');
  if (a === 'schOpen') { if (D.auto === '반') { if (!isAdmin()) return toast('반 시간표에서 온 수업이에요 · 「시간표 · 공지」에서 원장이 고쳐요'); return clsDlg(D.ref); } if (D.auto === '문의') return inqDlg(D.ref); if (!D.v || !S.sched[D.v]) return; return schDlg(D.v); }
  if (a === 'calMove') { const [y, m] = S.calM.split('-').map(Number), t = new Date(Date.UTC(y, m - 1 + +D.v, 1)); S.calM = t.toISOString().slice(0, 7); return render(); }
  if (a === 'workView') { S.workView = D.v; return render(); }
  if (a === 'workPart') { S.workPart = D.v; return render(); }
  if (a === 'workWho') { S.workWho = D.v; return render(); }
  if (a === 'wkNext') { const x = S.todos[D.v]; if (!x) return; const nx = wkSt(x) === '할 일' ? '하는 중' : '확인 대기'; return save(() => st.merge(`${B}/todos/${x.id}`, { st: nx }), nx === '확인 대기' ? '확인 요청했어요' : '시작했어요'); }
  if (a === 'wkCheck') { if (!isAdmin()) return; const x = S.todos[D.v]; if (!x) return; return save(() => st.merge(`${B}/todos/${x.id}`, { checkedBy: (meStaff() || {}).name || (S.user && S.user.name) || '운영진', checkedAt: Date.now(), ...(wkSt(x) === '확인 대기' ? { done: true, doneAt: today() } : {}) }), '확인했어요'); }
  if (a === 'wkUndo') { if (!isAdmin()) return; return save(() => st.merge(`${B}/todos/${D.v}`, { done: false, doneAt: DEL, st: '하는 중' }), '되살렸어요'); }
  if (a === 'wkDel') { if (!isAdmin()) return; const x = S.todos[D.v]; if (!x) return; return dlg('업무 지우기', `<p>「${esc(x.text)}」을 지울까요? 되돌릴 수 없어요 · 끝난 일이면 「끝냄」을 눌러 기록으로 남기는 게 좋아요</p>`, '<button type="button" class="btn dark" data-x="go">지우기</button>', b => { if (b.dataset.x !== 'go') return; $('#dlg').close(); save(() => st.del(`${B}/todos/${x.id}`), '지웠어요'); }); }
  if (a === 'backup') { if (!isAdmin()) return; if (S.bkBusy) return; S.bkBusy = true; return backupNow().catch(e => { console.error(e); S.bkMsg = '받지 못했어요 · ' + (e.code || e.message || ''); const el = $('#bkMsg'); if (el) el.textContent = S.bkMsg; }).finally(() => { S.bkBusy = false; render(); }); }
  if (a === 'nxKind') { const f = S.nxDraft || (S.nxDraft = {}); f.kind = D.v; return render(); }
  if (a === 'nxNew') { S.nxEdit = null; S.nxDraft = null; return render(); }
  if (a === 'nxEdit') { S.nxEdit = D.v; S.nxDraft = null; render(); return window.scrollTo(0, 0); }
  if (a === 'nxRes') return nxLoad(D.v);
  if (a === 'nxRvDays' || a === 'nxRvBy' || a === 'nxRvEx') { const s = S.students[S.sel]; if (!s) return; const o = nxRvSt(s); if (a === 'nxRvDays') { o.days = +D.v || 0; o.off = []; } else if (a === 'nxRvBy') o.by = D.v === '시험' ? '시험' : '유형'; else o.off = o.off.includes(D.v) ? o.off.filter(x => x !== D.v) : [...o.off, D.v]; return render(); }
  if (a === 'rptK') { const s = S.students[S.sel]; if (!s || !RPT_K.includes(D.v)) return; const o = rptSt(s); o.k = D.v; S.rptD = {}; if (D.v === '직접' && !o.from) { o.to = today(); o.from = shift(today(), -29); } return render(); }
  if (a === 'rptReset') { const v = S.rptView; if (v && S.rpt) delete S.rpt.ed[v.r.key]; return render(); }
  if (a === 'rptCopy' || a === 'rptPrint') { const v = S.rptView, s = v && S.students[v.sid]; if (!s || s.id !== S.sel) return; if (a === 'rptCopy') return copy(rptMsg(s, v.r, v.rows, rptText(s, v.r, v.c, v.p))); return printBox(rptPrintHtml(s, v), 'rpt'); }
  if (a === 'nxRvPrint') { const src = $('#nxrv'); if (!src) return; return printBox(src.innerHTML, 'nxrv'); } // 이 카드만 따로 떼어 인쇄 (나머지 화면은 안 나감)
  if (a === 'nxOpen') { const x = S.nexam[D.v]; if (!x) return; return save(() => st.merge(`${B}/nexam/${x.id}`, { open: !x.open }), x.open ? '닫았어요 · 학생 링크에서 빠져요' : '열었어요 · 대상 학생 링크에 나와요').then(ok => ok && setTimeout(() => syncShare(nxTargets(x).map(y => y.id)), 300)); }
  if (a === 'nxSave') {
    const f = S.nxDraft || {}, acad = f.kind === '학원', P = parseItems(f.items), school = acad ? '' : (f.school || '').trim(), grade = acad ? '' : (f.grade || '').trim(), title = (f.title || '').trim(), to = acad ? (f.to || '').trim() : '';
    if (acad ? !to || !title : !school || !grade || !title) return toast(acad ? '대상 · 시험 이름을 넣어 주세요' : '학교 · 학년 · 시험 이름을 넣어 주세요');
    if (acad && !targetOf(to).length) return toast('대상에 맞는 재원 학생이 없어요 · 「김선생 반」 · 「신택스 ○○」처럼 골라 주세요');
    if (!P.items.length || P.bad.length || P.dup.length) return toast(!P.items.length ? '문항표를 넣어 주세요' : P.bad.length ? `${P.bad[0]}번째 줄을 못 읽었어요 · 「번호 유형 정답 배점」` : '문항 번호가 겹쳐요');
    if (P.items.length > 60) return toast('문항은 60개까지예요');
    const id = S.nxEdit || newId('nx'), old = S.nexam[id];
    return save(() => st.set(`${B}/nexam/${id}`, { kind: acad ? '학원' : '내신', to: to.slice(0, 30), school: school.slice(0, 20), grade: grade.slice(0, 4), title: title.slice(0, 30), d: f.d || '', note: (f.note || '').slice(0, 600), items: P.items, marks: (old && old.marks) || {}, open: !!(old && old.open), by: S.user.email, at: Date.now() }), old ? '고쳤어요' : '저장했어요 · 「열기」를 누르면 학생 링크에 나와요').then(ok => { if (!ok) return; S.nxEdit = id; S.nxDraft = null; if (old && old.open) setTimeout(() => syncShare(nxTargets(old).map(y => y.id)), 300); render(); });
  }
  if (a === 'planOff') { S.planOff = +D.v ? (S.planOff || 0) + 1 : 0; return render(); }
  if (a === 'progOpen') { S.progOpen = S.progOpen === D.v ? '' : D.v; return render(); }
  if (a === 'repMode') { S.repMode = D.v === '월간' ? '월간' : '주간'; return render(); }
  if (a === 'repMonth') { const [y, mo] = ym(S.weekOf).split('-').map(Number); S.weekOf = new Date(Date.UTC(y, mo - 1 + +D.v, 15)).toISOString().slice(0, 10); return render(); }
  if (a === 'weekMove') { S.weekOf = +D.v ? shift(S.weekOf, +D.v) : today(); return render(); }
  if (a === 'photo') return photoDlg(+D.v);
  if (a === 'evAll') { S.evAll = D.v; return render(); }
  if (a === 'shareCut') { const s = S.students[D.v]; if (!s || !s.shareTok) return; const tok = s.shareTok; return dlg('링크 끊기', `<p>${esc(s.name)} 학생 링크를 끊으면 지금 링크로는 더 못 들어와요. 톡 · 보낸 사진은 운영 도구에 남지 않고 같이 닫혀요. 새 링크는 다시 만들 수 있어요.</p>`, '<button class="btn danger" type="submit">끊기</button>', null, async () => { await save(async () => { const sb = sibsOf(s).map(x => x.id); await st.del(`${B}/share/${tok}`); await st.merge(`${B}/students/${s.id}`, { shareTok: DEL }); setTimeout(() => syncShare(sb), 800); }, '링크를 끊었어요'); $('#dlg').close(); watchStudent(s.id); }); }
  if (a === 'talkSel') { S.talkSel = D.v || null; render(); talkMarkRead(); setTimeout(() => { const m = $('.msgs'); if (m) m.scrollTop = m.scrollHeight; }, 50); return; }
  if (a === 'roomMake') { const t = D.v, rt = newTok(); return save(async () => { await st.set(`${B}/room/${rt}`, { teacher: t }); await st.merge(B, { rooms: { [t]: rt } }); syncShare(live().filter(x => x.teacher === t).map(x => x.id)); }, t + ' 반 공지방을 만들었어요'); }
  if (a === 'shareMake' || a === 'shareSync') { const s = S.students[D.v]; if (!s) return; const tok = s.shareTok || newTok(); return save(async () => { if (!s.shareTok) { await st.merge(`${B}/students/${s.id}`, { shareTok: tok }); s.shareTok = tok; watchStudent(s.id); } await st.set(`${B}/share/${tok}`, buildShare(Object.assign({}, s, { shareTok: tok }), await nxInsOf(Object.assign({}, s, { shareTok: tok })))); syncShare(sibsOf(s).map(x => x.id)); }, a === 'shareMake' ? '링크를 만들었어요 · 「링크 복사」로 보내면 돼요' : '새로 고쳤어요'); }
  if (a === 'profApply') { const s = S.students[D.v], p = S.stuIn.filter(x => x.type === 'profile').sort((x, y) => y.at - x.at)[0]; if (!s || !p) return; return save(() => st.merge(`${B}/students/${s.id}`, { profile: { prev: p.prev || '', prevLen: p.prevLen || '', eng: p.eng || '', other: p.other || '', books: p.books || '', goal: p.goal || '', mbti: p.mbti || '', note: p.note || '', from: '학생 링크 ' + today() } }), '학생 정보에 넣었어요'); }
  if (a === 'inboxTake') { const x = S.inbox[D.v]; if (!x) return; const id = newId('q'); return save(async () => { await st.set(`${B}/inq/${id}`, { d: x.d || today(), st: '새 문의', name: x.name || '', school: x.school || '', who: x.who || '', phone: x.phone || '', src: x.src || '', via: x.via || '', when: x.want || '', call: x.note ? '온라인 신청 · ' + x.note : '온라인 신청' }); await st.del(`${B}/inbox/${D.v}`); }, '문의로 옮겼어요'); }
  if (a === 'inboxDel') return save(() => st.del(`${B}/inbox/${D.v}`), '지웠어요');
  if (a === 'payM') { S.payM = D.v; return render(); }
  if (a === 'staffDlg') return staffDlg(D.v);
  if (a === 'payslip') return payslipDlg(D.v);
  if (a === 'payClose') return payClose();
  if (a === 'hwPrev') { const v = prevHw(S.date, D.v); return save(() => st.merge(`${B}/journal/${S.date}`, { d: S.date, hw: { [D.v]: v } })); }
  if (a === 'cmsTab') { S.cmsTab = D.v; return render(); }
  if (a === 'attScope') { S.attScope = D.v; return render(); }
  if (a === 'kioskExit') {
    const pin = (S.meta && S.meta.kioskPin) || '';
    if (!pin) return go('today');
    return dlg('태블릿 나가기', '<label class="f">나가기 번호 4자리<input type="password" inputmode="numeric" maxlength="4" id="kPin" autocomplete="off"></label>', '<button class="btn dark" type="submit">나가기</button>', null, () => {
      if (fv('kPin') === pin) { $('#dlg').close(); go('today'); } else toast('번호가 달라요');
    });
  }
  if (D.receipt) { const [sid, m] = D.receipt.split('|'); return save(() => st.merge(`${B}/bills/${m}`, { rows: { [sid]: { receiptAt: today() } } }), '현금영수증 처리로 바꿨어요'); }
  if (D.review) return save(() => st.merge(`${B}/students/${D.review}`, { review: true }), '후기 받음으로 바꿨어요');
  if (D.actres) { const [id, r] = D.actres.split('|'), x = S.todos[id]; if (!x || ![...ACT_RES, ...ACT_RES_W].includes(r)) return; const s = S.students[x.sid]; return save(async () => {
    await st.merge(`${B}/todos/${id}`, { done: true, doneAt: today(), st: '확인 대기', res: r });
    if (s) { const t = r === '상담함' ? '상담' : ['연락 안 됨', '했음', '못 함'].includes(r) ? '메모' : '학부모 연락'; await addEvent(s.id, t, `${x.sigFull || x.sig} → ${x.text.replace(s.name + ' · ', '')} · ${r}`); if (t !== '메모') await st.merge(`${B}/students/${s.id}`, { lastConsult: today() }); }
  }, r === '연락 안 됨' || r === '못 함' ? '남겼어요 · 신호가 남아 있으면 또 뜰 거예요' : '남겼어요 · 학생 기록에도 들어갔어요'); }
  if (D.todo) return save(() => st.merge(`${B}/todos/${D.todo}`, { done: true, doneAt: today() }), '끝냈어요');
  if (D.delContent) return save(() => st.del(`${B}/contents/${D.delContent}`), '지웠어요');
  if (D.sendContent) { const c = S.contents[D.sendContent]; if (!c) return toast('지워진 자료예요'); const n = targetOf(c.to).length; return copy(`[${ORG()}] ${c.kind} 안내 · ${c.title}${c.note ? '\n' + c.note : ''}\n${c.url}`).then(() => toast(`복사했어요 · ${c.to} ${n}명에게 보내면 돼요`)); }
  if (a === 'newContent') return dlg('자료 올리기', `<div class="grid g2"><label class="f">제목<input type="text" id="cT" required placeholder="예: 레디 12강 복습 영상"></label><label class="f">종류<select id="cK">${optList(['영상', '교재', '프린트', '링크'], '영상')}</select></label></div>
    <label class="f">링크 (유튜브 일부공개 · 구글드라이브 공유 주소)<input type="text" id="cU" required placeholder="https://"></label><label class="f">받는 학생<input type="text" id="cTo" list="targets" value="재원 전체"></label><label class="f">설명<input type="text" id="cN" placeholder="예: 목요일 수업 전까지 보고 오기"></label>
    <div class="grid g3"><label class="f">강좌 <span class="small">영상을 묶으면 학생별 진도율이 나와요</span><input type="text" id="cC" list="courses" maxlength="30" placeholder="예: 레디 구문"><datalist id="courses">${courses().map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>
    <label class="f">몇 강<input type="number" id="cNo" min="1" max="200" placeholder="예: 12"></label>
    <label class="f">확인 문제 <span class="small">시험 채점의 학원 TEST</span><select id="cQ"><option value="">없음</option>${Object.values(S.nexam).filter(nxAcad).sort((a, b) => (b.d || '').localeCompare(a.d || '')).map(e => `<option value="${esc(e.id)}">${esc(e.title)} · ${esc(e.to)}</option>`).join('')}</select></label></div>`,
    '<button class="btn dark" type="submit">올리기</button>', null, async () => {
      const u = fv('cU'); if (!/^https?:\/\//i.test(u)) return toast('링크는 https:// 로 시작해야 해요');
      if (fv('cC') && !(+fv('cNo') > 0)) return toast('강좌에 넣으려면 몇 강인지도 넣어 주세요');
      const q = S.nexam[fv('cQ')]; if (q && !q.open) toast('확인 문제 TEST가 닫혀 있어요 · 시험 채점에서 「열기」를 눌러야 학생 링크에 나와요', 4500);
      const id = newId('c'); await save(() => st.set(`${B}/contents/${id}`, { title: fv('cT'), kind: fv('cK'), url: u, to: fv('cTo') || '재원 전체', note: fv('cN'), course: fv('cC').slice(0, 30), no: Math.max(0, Math.min(200, Math.round(+fv('cNo') || 0))) || null, quiz: S.nexam[fv('cQ')] ? fv('cQ') : '', at: Date.now(), by: by() }), '올렸어요'); $('#dlg').close();
    });
  if (a === 'stuTab') { S.stuTab = D.v; return render(); }
  if (a === 'inqTab') { S.inqTab = D.v; return render(); }
  if (a === 'winTab') { S.winTab = D.v; return render(); }
  if (a === 'month') { S.month = D.v; watchMonth(); return render(); }
  if (a === 'newStu') return newStuDlg();
  if (a === 'newInq') return inqDlg();
  if (a === 'inqCall') return inqCallDlg(D.v);
  if (a === 'ltNew') return ltNew();
  if (a === 'ltClose') { S.ltDraft = null; return render(); }
  if (a === 'ltAllOn') { S.ltAllOn = true; return render(); }
  if (a === 'ltOpen') { const x = S.lt[D.v]; if (!x) return; S.ltDraft = JSON.parse(JSON.stringify(Object.assign({}, x, { memoEdit: !!x.memo }))); render(); return window.scrollTo(0, 0); }
  if (a === 'ltLv') { if (!S.ltDraft || !LT_LV[D.v]) return; const last = ltAll().find(x => x.lv === D.v), sc = {}; ltParts(D.v, ltCfg()).forEach(n => { const o = (S.ltDraft.sc || {})[n]; sc[n] = o || ['', last && last.sc && last.sc[n] ? last.sc[n][1] : 100]; }); Object.assign(S.ltDraft, { lv: D.v, sc }); return render(); }
  if (a === 'ltAuto') { if (!S.ltDraft) return; Object.assign(S.ltDraft, { memoEdit: false, memo: '' }); return render(); }
  if (a === 'ltSave') return ltSave();
  if (a === 'ltDel') { if (!isAdmin()) return; const x = S.lt[D.v]; if (!x) return; return dlg('레벨테스트 지우기', `<p>${esc(x.name)} 학생 ${esc(md(x.d))} 레벨테스트 기록을 지울까요? 되돌릴 수 없어요</p>`, '<button type="button" class="btn dark" data-x="go">지우기</button>', b => { if (b.dataset.x !== 'go') return; $('#dlg').close(); S.ltDraft = null; save(() => st.del(`${B}/lt/${x.id}`), '지웠어요'); }); }
  if (a === 'ltSms') { if (!S.ltDraft) return; const t = ltSms(ltEff(S.ltDraft), ltCfg()); return t ? copy(t) : toast('점수를 먼저 넣어 주세요'); }
  if (a === 'ltView') { const cv = await ltCanvas(); if (!cv) return; return dlg('결과표', `<img src="${cv.toDataURL('image/png')}" alt="레벨테스트 결과표" style="width:100%;border-radius:8px;border:1px solid var(--line)">`, ''); }
  if (a === 'ltPng') { const cv = await ltCanvas(); if (!cv) return; const b = await ltBlob(cv), el = document.createElement('a'); el.href = URL.createObjectURL(b); el.download = `레벨테스트_${(S.ltDraft.name || '').replace(/[\\/:*?"<>|\s]/g, '')}_${S.ltDraft.d}.png`; el.click(); setTimeout(() => URL.revokeObjectURL(el.href), 5000); return toast('이미지를 받았어요'); }
  if (a === 'ltCopyImg') { const cv = await ltCanvas(); if (!cv) return; try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': ltBlob(cv) })]); toast('이미지를 복사했어요 · 문자 · 카톡에 붙여 넣어요'); } catch (e) { toast('이 브라우저는 이미지 복사가 안 돼요 · 「이미지 저장」을 써 주세요', 4000); } return; }
  if (a === 'ltStu') { const s = S.students[D.v]; if (!s) return; return ltNew({ sid: s.id, name: s.name || '', school: sch(s), grade: ltGrade(s.grade) || ltGrade(sg(s)) }); }
  if (['editStu', 'exitStu', 'reStu', 'makeup'].includes(a) && !S.students[D.v]) return toast('학생 정보가 없어졌어요');
  if (a === 'editStu') return editStuDlg(D.v);
  if (a === 'exitStu') return exitDlg(D.v);
  if (a === 'reStu') return save(async () => { await st.merge(`${B}/students/${D.v}`, { status: '재원', exit: DEL }); await addEvent(D.v, '등록', '재등록'); }, '재등록했어요');
  if (D.att) {
    const sid = D.att, d = S.date, a0 = S.att[d] || {}, cur = (a0.marks || {})[sid], nx = [...ATT, undefined][(ATT.indexOf(cur) + 1) % 5];
    return save(async () => {
      const evId = (a0.ev || {})[sid];
      if (evId) await st.del(`${B}/events/${evId}`);
      let newEv = DEL;
      if (nx === '결석' || nx === '보충') newEv = await addEvent(sid, nx === '결석' ? '결석' : '보충', nx === '결석' ? `${md(d)} 수업 결석` : `${md(d)} 보충 수업`, d);
      await st.merge(`${B}/att/${d}`, { d, marks: { [sid]: nx || DEL }, ev: { [sid]: newEv }, ...(nx === '결석' ? {} : { why: { [sid]: DEL } }), ...((a0.pre || {})[sid] ? { pre: { [sid]: DEL } } : {}) });
    }).then(() => setTimeout(() => syncShare([sid]), 300));
  }
  if (a === 'allPresent') {
    const d = S.date, m = (S.att[d] || {}).marks || {}, dn = wd(d), L = byTeacher(live()).filter(s => (s.days || []).includes(dn) && !m[s.id]);
    if (!L.length) return toast('남은 학생이 없어요');
    return save(() => st.merge(`${B}/att/${d}`, { d, marks: Object.fromEntries(L.map(s => [s.id, '출석'])) }), L.length + '명 출석');
  }
  if (a === 'allHwDone') {
    const d = S.date, m = (S.att[d] || {}).marks || {}, j = (S.journal[d] && S.journal[d].rows) || {}, dn = wd(d), L = byTeacher(live()).filter(s => ((s.days || []).includes(dn) || m[s.id]) && m[s.id] !== '결석' && !(j[s.id] || {}).hw);
    if (!L.length) return toast('남은 학생이 없어요');
    return save(() => st.merge(`${B}/journal/${d}`, { d, rows: Object.fromEntries(L.map(s => [s.id, { hw: '완료' }])) }), L.length + '명 숙제 완료').then(() => setTimeout(() => syncShare(L.map(s => s.id)), 300));
  }
  if (a === 'makeup') return makeupDlg(D.v, S.date);
  if (D.hw) { const d = S.date, r = ((S.journal[d] || {}).rows || {})[D.hw] || {}, nx = HW[(HW.indexOf(r.hw || '') + 1) % HW.length]; return save(() => st.merge(`${B}/journal/${d}`, { d, rows: { [D.hw]: { hw: nx || DEL } } })); }
  if (D.paydlg) {
    const sid = D.paydlg, s = S.students[sid], x = billRows(S.month)[sid]; let k = '카드';
    if (!s || !x) return toast('학생이나 청구가 없어졌어요');
    return dlg(`납부 표시 · ${esc(s.name)}`, `<p><b>${ymLabel(S.month)} ${won(x.total)}원</b> <span class="small">${esc(x.sessions)}회</span></p><div class="col" style="gap:6px"><span class="label">결제 방법</span><div class="chips">${['카드', '계좌', '현금', '결제선생'].map(m => `<button type="button" data-m="${m}" class="${m === k ? 'on' : ''}">${m}</button>`).join('')}</div></div><label class="f">납부일<input type="date" id="pD" value="${today()}"></label><p class="small">카드 번호는 어디에도 적지 않아요 · 결제 방법과 날짜만 남겨요</p>`,
      '<button class="btn dark" type="submit">납부로 저장</button>', b => { if (b.dataset.m) { k = b.dataset.m; b.parentElement.querySelectorAll('button').forEach(x2 => x2.classList.toggle('on', x2 === b)); } },
      async () => { const d = fv('pD') || today(); await save(async () => { await st.merge(`${B}/bills/${S.month}`, { rows: { [sid]: { paid: true, method: k, paidAt: d } } }); await addEvent(sid, '결제', `${ymLabel(S.month)} 수강료 ${won(x.total)}원 · ${k}`, d); }, '납부로 바꿨어요'); $('#dlg').close(); });
  }
  if (D.bkx) { const [sid, eid] = D.bkx.split('|'), x = billRows(S.month)[sid]; if (!x || !(x.books || {})[eid]) return toast('청구 줄이 없어졌어요'); if (x.paid) return toast('이미 낸 달은 바꾸지 않아요');
    const bk = { ...x.books }; delete bk[eid]; return save(async () => { await st.merge(`${B}/bills/${S.month}`, { rows: { [sid]: { books: { [eid]: DEL }, total: rowTotal(x, bk) } } }); await st.merge(`${B}/events/${eid}`, { billed: '뺌' }); }, '교재비를 뺐어요'); }
  if (D.unpay) return save(() => st.merge(`${B}/bills/${S.month}`, { rows: { [D.unpay]: { paid: false, method: DEL, paidAt: DEL } } }), '미납으로 되돌렸어요');
  if (a === 'makeBill' || a === 'syncBill') {
    const m = S.month, meta = S.meta, rows = {};
    let have = billRows(m); try { const f = await st.getDoc(`${B}/bills/${m}`); have = (f && f.rows) || {}; } catch (e) { }
    const evs = [];
    for (const s of live()) {
      if (have[s.id]) { const h = have[s.id], due = h.paid ? [] : bookDue(s.id, m).filter(e => !(h.books || {})[e.id]); if (due.length) { const bk = Object.fromEntries(due.map(e => [e.id, { n: e.bk || '교재', p: +e.price, d: e.d }])); rows[s.id] = { books: bk, total: rowTotal(h, { ...(h.books || {}), ...bk }) }; evs.push(...due.map(e => e.id)); } continue; }
      const mid = isDate(s.joined) && s.joined > `${m}-01` && s.joined.slice(0, 7) === m, n = (s.days || []).length ? (mid ? sessionsBetween(s.joined, m, s.days) : sessionsIn(m, s.days)) : 8, base = baseOf(s), disc = s.famDisc ? (meta.famDisc || 0) : 0;
      const due = bookDue(s.id, m), books = Object.fromEntries(due.map(e => [e.id, { n: e.bk || '교재', p: +e.price, d: e.d }])); evs.push(...due.map(e => e.id));
      rows[s.id] = { sessions: n, base, disc, total: feeOf(base, n, disc) + bookSum(books), note: mid ? `일할 · ${md(s.joined)} 등록 · ${n}회` : '', paid: false, ...(due.length ? { books } : {}) };
    }
    if (!Object.keys(rows).length) return toast('빠진 학생이 없어요');
    const nNew = Object.keys(rows).filter(k => !have[k]).length, nBk = evs.length;
    return save(async () => { await st.merge(`${B}/bills/${m}`, { m, rows }); for (const id of evs) await st.merge(`${B}/events/${id}`, { billed: m }); }, [nNew ? nNew + '명 청구를 만들었어요' : '', nBk ? `교재비 ${nBk}건을 더했어요` : ''].filter(Boolean).join(' · '));
  }
  if (a === 'copyUnpaid') { const L = unpaidRows(); return copy(L.map(([sid, x]) => `${S.students[sid].name} ${won(x.total)}원 ${S.students[sid].parentPhone || ''}`).join('\n') || '미납 없음'); }
  if (D.km) { kmode = D.km; kmsg = ''; kbuf = ''; kpick = []; return render(); }
  if (D.kpick) { punch(S.students[D.kpick]); kpick = []; return render(); }
  if (D.k !== undefined) {
    const k = D.k;
    if (k === '지움') kbuf = kbuf.slice(0, -1);
    else if (k === '확인' && kmode === 'staff') { if (kbuf.length === 4) { const x = Object.entries(S.staff).map(([id, o]) => Object.assign({ id }, o)).find(o => o.code === kbuf && !o.left); kbuf = ''; if (!x) kmsg = '<div class="msg no">등록되지 않은 출퇴근 번호예요</div>'; else staffPunch(x); } else kmsg = '<div class="msg no">번호 4자리를 눌러 주세요</div>'; }
    else if (k === '확인') { if (kbuf.length === 4) { const L = live().filter(s => s.no === kbuf); kbuf = ''; if (!L.length) kmsg = '<div class="msg no">등록되지 않은 번호예요 · 선생님께 말해 주세요</div>'; else if (L.length > 1) kpick = L; else punch(L[0]); } else kmsg = '<div class="msg no">번호 4자리를 눌러 주세요</div>'; }
    else if (kbuf.length < 4) { kbuf += k; kmsg = ''; }
    return render();
  }
});
async function punch(s) {
  const d = today(), a = S.att[d] || {}, now = Date.now(), inAt = (a.inAt || {})[s.id], outAt = (a.outAt || {})[s.id];
  if (kmode === 'in') {
    if (inAt) { kmsg = `<div class="msg no">${esc(s.name)} 학생은 이미 등원했어요</div>`; return render(); }
    const pre = (a.marks || {})[s.id] === '결석' && (a.pre || {})[s.id], ev = (a.ev || {})[s.id]; // 미리 알린 결석인데 실제로 온 학생 → 출석
    await save(() => pre ? st.batch([{ path: `${B}/att/${d}`, data: { d, marks: { [s.id]: '출석' }, inAt: { [s.id]: now }, why: { [s.id]: DEL }, ev: { [s.id]: DEL }, pre: { [s.id]: DEL } }, merge: true }, ...(ev ? [{ path: `${B}/events/${ev}`, del: true }] : [])])
      : st.merge(`${B}/att/${d}`, { d, marks: { [s.id]: (a.marks || {})[s.id] || '출석' }, inAt: { [s.id]: now } }));
    kmsg = `<div class="msg ok">${esc(s.name)} 학생 등원 ${new Date(now + 9 * 3600e3).toISOString().slice(11, 16)}</div>`;
  } else {
    if (!inAt) { kmsg = '<div class="msg no">등원 기록이 없어요 · 등원부터 눌러 주세요</div>'; return render(); }
    if (outAt) { kmsg = `<div class="msg no">${esc(s.name)} 학생은 이미 하원했어요</div>`; return render(); }
    const left = 5 - Math.floor((now - inAt) / 60000);
    if (left > 0) { kmsg = `<div class="msg no">등원하고 5분이 지나야 하원할 수 있어요 · ${left}분 남음</div>`; return render(); }
    await save(() => st.merge(`${B}/att/${d}`, { outAt: { [s.id]: now } }));
    kmsg = `<div class="msg ok">${esc(s.name)} 학생 하원</div>`;
  }
  setTimeout(() => syncShare([s.id, ...sibsOf(s).map(x => x.id)]), 300);
  render();
}

document.addEventListener('change', e => {
  const t = e.target, D = t.dataset;
  if (D.rpt === 'from' || D.rpt === 'to') { if (!S.rpt || S.rpt.sid !== S.sel) return; S.rpt[D.rpt] = isDate(t.value) ? t.value : ''; S.rptD = {}; return render(); }
  if (t.id === 'attDate') { S.date = t.value || today(); watchDay(); return render(); }
  if (D.why !== undefined && t.matches('[data-why]')) { const sid = D.why, d = S.date, v = t.value; if (v && !ABS_WHY.includes(v) && v !== '자동') return; if (((S.att[d] || {}).marks || {})[sid] !== '결석') return; return save(() => st.merge(`${B}/att/${d}`, { d, why: { [sid]: v || DEL } }), '사유를 적었어요').then(() => setTimeout(() => syncShare([sid]), 300)); }
  if (D.hwc) { const i = D.hwc.indexOf('|'), sid = D.hwc.slice(0, i), k = D.hwc.slice(i + 1), s = S.students[sid]; if (!s || !s.hwk || !/^\d{4}-\d{2}-\d{2}\|[wsncp]$/.test(k)) return; const h = hwPin(s, JSON.parse(JSON.stringify(s.hwk))); h.checks = { ...(h.checks || {}) }; if (t.checked) h.checks[k] = true; else delete h.checks[k]; return hwSave(sid, h); }
  if (D.hwp) { const [sid, f] = D.hwp.split('|'), s = S.students[sid]; if (!s || !s.hwk || !['score', 'memo', 'paper'].includes(f)) return; const h = hwPin(s, JSON.parse(JSON.stringify(s.hwk))); h.pending = { ...(h.pending || {}), [f]: t.value.trim().slice(0, f === 'memo' ? 120 : 20) }; return hwSave(sid, h); }
  if (D.wk) { const [id, f] = D.wk.split('|'), x = S.todos[id]; if (!x || !['who', 'kind', 'prep', 'share', 'due', 'st'].includes(f)) return; let v = t.value.trim(); if (f === 'kind' && !WK_KIND.includes(v)) return; if (f === 'st' && !WK_ST.includes(v)) return; if ((f === 'share' || f === 'due') && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return; return save(() => st.merge(`${B}/todos/${id}`, { [f]: f === 'prep' ? v.slice(0, 120) : v })); }
  if (D.jhw) { const dn = wd(S.date), rt = ((S.meta && S.meta.rooms) || {})[D.jhw], v = t.value.trim(); if (rt) (v ? st.set(`${B}/room/${rt}/msgs/hw_${S.date}`, { from: 's', by: D.jhw + ' 반 숙제', text: hwMsg(S.date, v), at: Date.now() }) : st.del(`${B}/room/${rt}/msgs/hw_${S.date}`)).catch(() => { }); return save(() => st.merge(`${B}/journal/${S.date}`, { d: S.date, hw: { [D.jhw]: v || DEL } })).then(() => syncShare(live().filter(x => x.teacher === D.jhw && (x.days || []).includes(dn)).map(x => x.id))); }
  if (D.j) { const [sid, f] = D.j.split('|'); if (!S.students[sid] || !['hw', 'prog', 'lec', 'memo', 'say'].includes(f)) return; let v = t.value.trim(); if (f === 'say') v = v.slice(0, 200); if (f === 'lec' && v !== '') { v = Math.max(0, Math.min(20, Math.round(+v * 2) / 2 || 0)); t.value = v; } setTimeout(() => syncShare([sid]), 500); return save(() => st.merge(`${B}/journal/${S.date}`, { d: S.date, rows: { [sid]: { [f]: v === '' ? DEL : v } } })); }
  if (D.bill) {
    const [sid, f] = D.bill.split('|'), x = billRows(S.month)[sid];
    if (!x) return toast('청구 줄이 없어졌어요');
    if (f === 'sessions') { const n = Math.max(0, Math.min(31, Math.round(+t.value || 0))); t.value = n; return save(() => st.merge(`${B}/bills/${S.month}`, { rows: { [sid]: { sessions: n, total: rowTotal({ ...x, sessions: n }) } } }), '횟수를 고쳤어요'); }
    return save(() => st.merge(`${B}/bills/${S.month}`, { rows: { [sid]: { note: t.value.trim() } } }));
  }
  if (D.win) {
    const [sid, f] = D.win.split('|'), w = (S.meta && S.meta.winter) || {}, patch = { [f]: t.value.trim() };
    if (f === 'type') patch.amount = w[t.value] || 0;
    return save(() => st.merge(`${B}/students/${sid}`, { winter: patch }), f === 'type' ? '바꿨어요' : '');
  }
  if (D.exam) {
    const [i, f] = D.exam.split('|'), v = t.value.trim(), mine = (S.meta.exams || [])[+i];
    return save(async () => {
      // 다른 선생님이 그사이 고친 칸을 덮지 않게 저장 직전 최신 목록을 읽고, 같은 학교 · 학년 줄에 이 칸만 바꿈
      const cur = ((await st.getDoc(B)) || {}).exams || [], E = JSON.parse(JSON.stringify(cur));
      const j = mine ? E.findIndex(e => e.school === mine.school && e.grade === mine.grade) : -1;
      if (j < 0) throw new Error('exam row gone');
      E[j][f] = v; await st.merge(B, { exams: E });
    });
  }
  if (t.id === 'importFile' && !isOwner()) return toast('가져오기는 원장 계정만 할 수 있어요');
  if ((D.meta || D.metat || D.tpl || D.rate || D.tk || D.tkd) && !isAdmin()) return toast('설정은 운영진 계정만 바꿀 수 있어요');
  if (D.tk || D.tkd) {
    const v = t.value.trim(), was = JSON.stringify(talkHr()); if (D.tk && !['from', 'to', 'note'].includes(D.tk)) return; if ((D.tk === 'from' || D.tk === 'to') && v && !TK_T.includes(v)) return;
    const p = D.tkd ? { days: [...document.querySelectorAll('[data-tkd]:checked')].map(x => x.dataset.tkd) } : { [D.tk]: D.tk === 'note' ? v.slice(0, 80) : v };
    return save(() => st.merge(B, { talkHr: p }), '저장했어요').then(ok => ok && setTimeout(() => talkHrSync(was), 300));
  }
  if (D.tpl) { if (!TPL0[D.tpl]) return; return save(() => st.merge(B, { tpl: { [D.tpl]: t.value.trim() || DEL } }), '저장했어요'); }
  if (D.rate) { const v = Math.max(0, Math.min(100, +t.value || 0)); return save(() => st.merge(B, { payRates: { [D.rate]: v } }), '저장했어요'); }
  if (D.pay) { const [id, f] = D.pay.split('|'), v = t.value.trim(); return save(() => st.merge(`${B}/payroll/${S.payM}`, { m: S.payM, rows: { [id]: { [f]: v === '' ? DEL : Math.max(0, Math.round(+v * (f === 'hours' ? 2 : 1)) / (f === 'hours' ? 2 : 1)) } } })); }
  if (D.rt) {
    const [sid, f, area] = D.rt.split('|'), v = t.value.trim(), d = S.testDate;
    if (!S.students[sid]) return;
    if (!['g', 'range', 'memo', 'relay'].includes(f)) return;
    if (f === 'g' && (!rtAreas().includes(area) || (v && !RT_PT[v]))) return;
    const row = f === 'g' ? { g: { [area]: v || DEL } } : { [f]: v ? v.slice(0, f === 'range' ? 60 : 300) : DEL };
    setTimeout(() => syncShare([sid]), 500);
    return save(() => st.merge(`${B}/tests/${d}`, { d, rt: { [sid]: row } }));
  }
  if (D.oral) { const [sid, f] = D.oral.split('|'), v = t.value.trim(); setTimeout(() => syncShare([sid]), 500); return save(() => st.merge(`${B}/tests/${S.testDate}`, { d: S.testDate, oral: { [sid]: { [f]: v === '' ? DEL : (f === 'score' ? Math.max(1, Math.min(5, +v)) : v) } } })); }
  if (D.meta) {
    const k = D.meta, v = t.value; let patch;
    if (k === 'autoAbs') { autoAbsDone = false; return save(() => st.merge(B, { autoAbs: t.checked, autoAbsFrom: t.checked ? today() : DEL }), t.checked ? '켰어요 · 오늘부터 판정해요' : '껐어요'); }
    if (k === 'payDue' || k === 'payNotice') { const v2 = Math.round(+v || 0); if (k === 'payDue' && (v2 < 1 || v2 > 28)) return toast('1~28일로 적어 주세요'); return save(() => st.merge(B, { [k]: Math.max(0, Math.min(k === 'payDue' ? 28 : 15, v2)) }), '저장했어요'); }
    if (k === 'holidays') { const all = v.split(/[,\s]+/).map(x => x.trim()).filter(Boolean), good = all.filter(isDate); patch = { holidays: [...new Set(good)].sort() }; if (good.length < all.length) toast(`날짜 모양이 아닌 ${all.length - good.length}개는 뺐어요 (YYYY-MM-DD)`); }
    else if (k === 'teachers') patch = { [k]: v.split(/[,\s]+/).map(x => x.trim()).filter(Boolean) };
    else if (k === 'rtAreas') patch = { rtAreas: [...new Set(v.split(/[,，]/).map(x => x.trim().slice(0, 20)).filter(x => x && !/[|.]/.test(x)))].slice(0, 8) };
    else if (k.includes('.')) { const [a, b] = k.split('.'); patch = { [a]: { [b]: +v || 0 } }; }
    else patch = { [k]: Math.max(0, Math.round(+v || 0)) };
    if (k.includes('.')) { const [a, b] = k.split('.'); patch[a][b] = Math.max(0, Math.round(patch[a][b])); }
    return save(() => st.merge(B, patch), k === 'holidays' && patch.holidays.length < v.split(/[,\s]+/).filter(Boolean).length ? '' : '저장했어요');
  }
  if (t.id === 'importFile' && t.files[0]) return importFile(t.files[0]);
  if (t.id === 'testDate') { S.testDate = t.value || today(); return render(); }
  if (D.score) { const v = t.value.trim(); setTimeout(() => syncShare([D.score]), 500); return save(() => st.merge(`${B}/tests/${S.testDate}`, { d: S.testDate, total: +((S.tests[S.testDate] || {}).total || 20), rows: { [D.score]: v === '' ? DEL : Math.max(0, Math.min(999, Math.round(+v || 0))) } })); }
  if (D.tmeta) return save(() => st.merge(`${B}/tests/${S.testDate}`, { d: S.testDate, [D.tmeta]: D.tmeta === 'total' ? Math.max(1, +t.value || 20) : t.value.trim() }));
  if (D.stu) { const [sid, f] = D.stu.split('|'); return save(() => st.merge(`${B}/students/${sid}`, { [f]: t.value.trim() })); }
  if (D.nxm) {
    const [eid, sid] = D.nxm.split('|'), e = S.nexam[eid]; if (!e || !S.students[sid]) return;
    const v = t.value.trim(), nos = (e.items || []).map(x => x.no);
    if (!v) return save(() => st.merge(`${B}/nexam/${eid}`, { marks: { [sid]: null } }), '지웠어요').then(ok => { if (ok) { nxLoad(eid); setTimeout(() => syncShare([sid]), 300); } });
    const w = /^없음$/.test(v) ? [] : [...new Set(v.split(/[\s,·]+/).filter(Boolean))], bad = w.filter(x => !nos.includes(x));
    if (bad.length) return toast(`문항표에 없는 번호예요 · ${bad.slice(0, 3).join(', ')}`);
    S.nxmOpen = true;
    return save(() => st.merge(`${B}/nexam/${eid}`, { marks: { [sid]: { wrong: w, at: Date.now(), by: by() } } }), `${S.students[sid].name} · 틀림 ${w.length}개`).then(ok => { if (ok) { nxLoad(eid); setTimeout(() => syncShare([sid]), 300); } });
  }
  if (D.ntfs) { if (!isAdmin()) return toast('운영진 계정만 바꿀 수 있어요'); const sid = D.ntfs; return save(() => st.merge(`${B}/students/${sid}`, { notify: !!t.checked }), t.checked ? '학부모 알림톡을 켰어요' : '학부모 알림톡을 껐어요'); }
  if (D.ntf) { const k = D.ntf; let v = t.type === 'checkbox' ? !!t.checked : t.value.trim();
    if (k === 'from' && v && !/^0\d{8,10}$/.test(String(v).replace(/\D/g, ''))) { t.value = ((S.meta || {}).notifyCfg || {}).from || ''; return toast('발신번호는 솔라피에 등록한 학원 번호(숫자)예요'); }
    const o = {}; let cur = o; const parts = k.split('.'); parts.slice(0, -1).forEach(p => { cur = cur[p] = {}; }); cur[parts[parts.length - 1]] = v;
    return save(() => st.merge(B, { notifyCfg: o }), '저장했어요'); }
  if (D.metat) {
    const v = t.value.trim();
    if (D.metat === 'winterPlan' && v.length > 600) { t.value = v.slice(0, 600); return toast('겨울방학 문구는 600자까지예요'); }
    if ((D.metat === 'rtWrong' || D.metat === 'rtRoutine') && v.length > 300) { t.value = v.slice(0, 300); return toast('300자까지예요'); }
    if (D.metat === 'rtPass' && v.length > 1000) { t.value = v.slice(0, 1000); return toast('통과 기준은 1,000자까지예요'); }
    if (D.metat === 'kioskPin' && v && !/^\d{4}$/.test(v)) { t.value = (S.meta && S.meta.kioskPin) || ''; return toast('나가기 번호는 숫자 4자리예요'); }
    if (D.metat === 'ltBlog' && v && !/^https:\/\//i.test(v)) { t.value = (S.meta && S.meta.ltBlog) || ''; return toast('링크는 https:// 로 시작해야 해요'); }
    if (/^lt/.test(D.metat) && v.length > 800) { t.value = v.slice(0, 800); return toast('800자까지예요'); }
    if (D.metat === 'wpBooks' && !wpBooks(v).length) { t.value = (S.meta && S.meta.wpBooks) || BOOKS0; return toast('「커리큘럼 | 이름 | 강 수」 모양의 줄이 하나도 없어요'); }
    if (D.metat === 'wpEnd' && v && !isDate(v)) { t.value = (S.meta && S.meta.wpEnd) || ''; return toast('날짜 모양이 아니에요'); }
    if (D.metat === 'orgName' && !v) { t.value = ORG(); return toast('학원 이름은 비울 수 없어요'); }
    if (D.metat === 'goLive' && !(isDate(v) && v <= today())) { t.value = (S.meta && S.meta.goLive) || GOLIVE0; return toast('오늘이나 그 전 날짜로 넣어 주세요'); }
    if (D.metat === 'payLink' && v && !/^https:\/\//i.test(v)) { t.value = (S.meta && S.meta.payLink) || ''; return toast('결제 링크는 https:// 로 시작해야 해요'); }
    const tkWas = JSON.stringify(talkHr());
    return save(() => st.merge(B, { [D.metat]: v }), '저장했어요').then(ok => { if (ok && D.metat === 'ltTel') setTimeout(() => talkHrSync(tkWas), 300); if (ok && D.metat === 'winterPlan') setTimeout(() => syncShare(live().filter(x => nxOpen(x).length).map(x => x.id)), 300); });
  }
});
document.addEventListener('input', e => { if (e.target.dataset && ['good', 'fix', 'memo'].includes(e.target.dataset.rpt)) { const v = S.rptView; if (v && S.rpt && S.rpt.sid === v.sid) { const n = !S.rpt.ed[v.r.key]; (S.rpt.ed[v.r.key] || (S.rpt.ed[v.r.key] = {}))[e.target.dataset.rpt] = e.target.value; if (n) render(); } return; } const L = e.target.dataset && e.target.dataset.lt; if (L && S.ltDraft) { const r = S.ltDraft, v = e.target.value; if (L.startsWith('sc|')) { const [, n, i] = L.split('|'); r.sc = r.sc || {}; const o = r.sc[n] || ['', 100]; o[+i] = v; r.sc[n] = o; } else if (['name', 'd', 'school', 'grade', 'syn', 'voc', 'inq'].includes(L)) r[L] = v; else if (L === 'memo') { r.memo = v; r.memoEdit = true; } ltRefresh(); return; } if (e.target.dataset && e.target.dataset.nx) { (S.nxDraft || (S.nxDraft = {}))[e.target.dataset.nx] = e.target.value; if (e.target.dataset.nx === 'items') { const p = $('#nxPrev'); if (p) p.innerHTML = nxPrev(parseItems(e.target.value)); } return; } if (e.target.id === 'q') { S.q = e.target.value; clearTimeout(S.qt); S.qt = setTimeout(() => { const pos = e.target.selectionStart; draw(); const q = $('#q'); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }, 150); } });
document.addEventListener('submit', e => {
  if (e.target.id === 'talkForm') {
    e.preventDefault(); const text = fv('tkText'), sel = S.talkSel || ''; if (!text) return;
    const msg = { from: 's', by: by(), text: text.slice(0, 1000), at: Date.now() };
    const path = sel.startsWith('r:') ? `${B}/room/${((S.meta && S.meta.rooms) || {})[sel.slice(2)]}/msgs/${newId('m')}` : (() => { const x = S.students[sel.slice(2)]; return x && x.shareTok ? `${B}/share/${x.shareTok}/talk/${newId('m')}` : ''; })();
    if (!path || path.includes('/undefined/')) return toast('방이 없어졌어요');
    $('#tkText').value = '';
    return save(() => st.set(path, msg)).then(ok => { if (!ok) { const el = $('#tkText'); if (el && !el.value) el.value = text; return; } talkMarkRead(); setTimeout(() => { const m = $('.msgs'); if (m) m.scrollTop = m.scrollHeight; }, 80); });
  }
  if (e.target.id === 'todoForm') { e.preventDefault(); const text = fv('tdText'); if (!text) return; const id = newId('t'), kind = WK_KIND.includes(fv('tdKind')) ? fv('tdKind') : '업무', part = WK_PART.includes(fv('tdPart')) ? fv('tdPart') : '공통'; save(() => st.set(`${B}/todos/${id}`, { id, text: text.slice(0, 200), due: fv('tdDue'), sid: fv('tdSid'), who: fv('tdWho'), kind, part, prep: fv('tdPrep').slice(0, 120), share: fv('tdShare'), st: '할 일', done: false, at: Date.now(), d: today(), by: by() }), '적었어요'); ['tdText', 'tdPrep'].forEach(k => { const el = $('#' + k); if (el) el.value = ''; }); return; }
  if (e.target.id !== 'evForm') return; e.preventDefault();
  const sid = S.sel, t = fv('evT'), x = fv('evX'), d = fv('evD') || today(), next = fv('evNext'); if (!x) return;
  save(async () => {
    await addEvent(sid, t, x, d);
    const p = { nextCall: next || DEL }; if (t === '상담' || t === '학부모 연락') p.lastConsult = d > (S.students[sid].lastConsult || '') ? d : S.students[sid].lastConsult;
    await st.merge(`${B}/students/${sid}`, p);
  }, '남겼어요');
  $('#evX').value = '';
});

// ---------- 백업 · 되돌리기 · 가져오기 ----------
// 무료 요금제라 자동 백업이 없음 — 원장 화면에서 전체를 파일로 받고, 그 파일로 되돌림
const BK_COLS = ['students', 'events', 'inq', 'sched', 'att', 'journal', 'bills', 'tests', 'todos', 'nexam', 'contents', 'staff', 'staffPay', 'payroll', 'payslips', 'work', 'logins', 'inbox', 'talkRead', 'share', 'room', 'books', 'lt', 'plant', 'notify'];
const BK_SUB = { share: ['in', 'talk'], room: ['msgs'] };
async function backupAll(say = () => { }) {
  const docs = {}, meta = await st.getDoc(B); if (meta) docs[B] = meta;
  for (const c of BK_COLS) {
    say(`${c} 읽는 중…`);
    const L = await st.getCol(`${B}/${c}`);
    for (const d of L) {
      docs[`${B}/${c}/${d.id}`] = d.data;
      for (const sub of BK_SUB[c] || []) (await st.getCol(`${B}/${c}/${d.id}/${sub}`)).forEach(x => docs[`${B}/${c}/${d.id}/${sub}/${x.id}`] = x.data);
    }
  }
  return { backup: B, v: 1, at: Date.now(), by: (S.user && S.user.email) || '', n: Object.keys(docs).length, docs };
}
function saveFile(obj, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(obj)], { type: 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
const hhmm = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0'); };
// 받기 — 끝나면 마지막 백업 시각을 기본값에 남김(설정 · 자료 점검에 보임)
async function backupNow(why = '직접') {
  const el = $('#bkMsg'), say = t => { S.bkMsg = t; if (el) el.textContent = t; };
  const J = await backupAll(say);
  saveFile(J, `영발_백업_${today()}_${hhmm()}.json`);
  await st.merge(B, { lastBackup: { at: J.at, by: J.by, n: J.n, why } });
  say(`받았어요 · 문서 ${J.n}개 · 내려받기 폴더를 확인해 주세요`);
  return J;
}
const bkAge = () => { const b = S.meta && S.meta.lastBackup; return b && b.at ? Math.floor((Date.now() - b.at) / 864e5) : null; };
const pathOk = p => typeof p === 'string' && (p === B || (p.startsWith(B + '/') && p.split('/').length % 2 === 0 && p.split('/').every(okId)));
// 이미 있는 문서는 파일이 빈 칸만 채움 — 도구에서 고친 내용(퇴원 · 링크 · 상담 상태 · 요금 등)은 그대로
const isEmpty = v => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
const fillOnly = (cur, f) => { const o = {}; for (const [k, v] of Object.entries(f || {})) if (isEmpty(cur[k]) && !isEmpty(v)) o[k] = v; return o; };

/* PRD108 ① 단어 앱 명단(이름 · 학교 · 학년 · 전화번호 · 코드 · 상태) → 재원생 카드에 ecode · ephone · 파일은 저장하지 않음 */
function csvRows(t) { const out = []; let row = [], cur = '', q = false; t = t.replace(/^\uFEFF/, ''); const sep = /^[^\n]*;/.test(t) && !/^[^\n]*,/.test(t) ? ';' : ','; /* 엑셀 지역 설정 세미콜론 (레드팀 12-13) */ for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"' && t[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; } else if (c === '"') q = true; else if (c === sep) { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(x => x.trim())) out.push(row); row = []; } else cur += c; } row.push(cur); if (row.some(x => x.trim())) out.push(row); return out; }
const nmKey = v => String(v || '').replace(/\s+/g, '').replace(/[A-Za-z0-9]+$/, '');
const ePhone = v => { const d = phoneKey(v); return /^1\d{9}$/.test(d) ? '0' + d : d; }; /* 엑셀이 앞의 0을 지운 번호 (레드팀 12-13) */
function codeMatch(txt) {
  const R = csvRows(txt), h = (R.shift() || []).map(x => x.trim().replace(/^"|"$/g, '')), ix = k => h.indexOf(k);
  if ([ '이름', '전화번호', '코드' ].some(k => ix(k) < 0)) return null;
  const L = live(), M = [], pick = [], none = [], skip = [], nP = [];
  const rows = R.map(r => ({ name: (r[ix('이름')] || '').trim(), phone: ePhone(r[ix('전화번호')]), code: (r[ix('코드')] || '').replace(/\s+/g, '').toUpperCase(), stt: ix('상태') >= 0 ? (r[ix('상태')] || '').trim() : '사용', sch: ix('학교') >= 0 ? (r[ix('학교')] || '').trim() : '' }));
  const cN = {}; rows.forEach(x => { if (x.stt === '사용' && x.code) cN[x.code] = (cN[x.code] || 0) + 1; });
  for (const x of rows) {
    const { name, phone, code } = x;
    if (!name || !/^[A-Z0-9]{4,8}$/.test(code)) { skip.push({ name: name || '(빈 이름)', why: '코드 모양 다름' }); continue; }
    if (x.stt !== '사용' || x.sch === '강사') { skip.push({ name, why: x.stt !== '사용' ? x.stt : '강사' }); continue; }
    if (cN[code] > 1) { skip.push({ name, why: '같은 코드가 두 줄' }); continue; }
    const c = L.filter(s => nmKey(s.name) === nmKey(name)), phOk = s => phone.length >= 9 && (ePhone(s.parentPhone) === phone || ePhone(s.ephone) === phone);
    const byPh = c.filter(phOk), row = { name, phone, code };
    if (phone.length < 9) nP.push(name);
    if (byPh.length === 1) M.push(Object.assign(row, { id: byPh[0].id }));
    else if (c.length === 1 && nmKey(name) === String(name).replace(/\s+/g, '')) M.push(Object.assign(row, { id: c[0].id })); /* 단어 앱 번호는 학생 폰일 때가 많아 이름 하나면 짝 · 한 학생에 두 줄이 걸리면 아래에서 직접 고르기로 */
    else if (c.length) pick.push(Object.assign(row, { cand: c.map(s => s.id) }));
    else none.push(row);
  }
  const cnt = {}; M.forEach(x => { cnt[x.id] = (cnt[x.id] || 0) + 1; });
  for (let i = M.length - 1; i >= 0; i--) if (cnt[M[i].id] > 1) { const x = M.splice(i, 1)[0]; pick.push(Object.assign(x, { cand: L.filter(s => nmKey(s.name) === nmKey(x.name)).map(s => s.id) })); } /* 한 학생에 두 줄 → 직접 고르기 */
  const taken = []; for (let i = M.length - 1; i >= 0; i--) { const o = Object.values(S.students).find(s => s.id !== M[i].id && s.ecode === M[i].code); if (o) { taken.push(M[i].name + '(' + o.name + ' 코드)'); M.splice(i, 1); } }
  const used = new Set(M.map(x => x.id));
  return { M, pick, none, skip, taken, nP, only: L.filter(s => !used.has(s.id) && !s.ecode && !pick.some(p => p.cand.includes(s.id))).map(s => s.id) };
}
function importCodes(txt, msg) {
  const r = codeMatch(txt); msg.textContent = '';
  if (!r) { msg.textContent = '단어 앱 명단이 아니에요 · 이름 · 전화번호 · 코드 칸이 있어야 해요'; return; }
  const same = r.M.filter(x => S.students[x.id].ecode === x.code).length, chg = r.M.filter(x => S.students[x.id].ecode && S.students[x.id].ecode !== x.code).length;
  const nm = id => esc(S.students[id].name) + ' <span class="small">' + esc([S.students[id].school, S.students[id].grade].filter(Boolean).join(' ')) + '</span>';
  dlg('단어 앱 명단 넣기', `<ul class="pts">
    <li>짝 찾음 <b>${r.M.length}명</b>${same ? ` · 그대로 ${same}` : ''}${chg ? ` · <b>코드 바뀜 ${chg}</b>` : ''}</li>
    ${r.pick.length ? `<li>직접 고르기 <b>${r.pick.length}명</b> — 같은 이름이 둘 이상이에요</li>` : ''}
    ${r.none.length ? `<li>운영 도구에 없음 ${r.none.length}명 — ${r.none.map(x => esc(x.name)).join(' · ')}</li>` : ''}
    ${r.taken.length ? `<li><b>다른 학생이 쓰는 코드 ${r.taken.length}명</b> — ${r.taken.map(esc).join(' · ')} · 단어 앱에서 코드를 확인해 주세요</li>` : ''}
    ${r.nP.length ? `<li>전화번호 없음 ${r.nP.length}명 — ${r.nP.map(esc).join(' · ')} · 코드만 넣어요 · PLAN·T 계정은 번호가 있어야 만들어져요</li>` : ''}
    ${r.skip.length ? `<li class="small">건너뜀 ${r.skip.length} — ${r.skip.map(x => esc(x.name) + '(' + esc(x.why) + ')').join(' · ')}</li>` : ''}
    ${r.only.length ? `<li class="small">운영 도구에만 있는 재원생 ${r.only.length}명 — ${r.only.map(id => esc(S.students[id].name)).join(' · ')}</li>` : ''}
    <li class="small">이 파일은 저장하지 않아요 · 학생 카드에 코드와 단어 앱 번호만 넣어요 · 학부모 링크에는 안 보여요</li></ul>
    ${r.pick.map((x, i) => `<label class="f">${esc(x.name)} <span class="small">${esc(x.phone.replace(/(\d{3})(\d+)(\d{4})/, '$1-$2-$3'))}</span><select data-pick="${i}"><option value="">건너뜀</option>${x.cand.map(id => `<option value="${esc(id)}">${nm(id).replace(/<[^>]+>/g, '')}</option>`).join('')}</select></label>`).join('')}`,
    `<button type="button" class="btn dark" data-x="go">저장</button>`, async b => {
      if (b.dataset.x !== 'go') return;
      const W = r.M.slice(); document.querySelectorAll('#dlg [data-pick]').forEach(el => { const x = r.pick[+el.dataset.pick]; if (el.value && x) W.push(Object.assign({}, x, { id: el.value })); });
      const seen = new Map(); for (const x of W) seen.set(x.id, (seen.get(x.id) || 0) + 1);
      const dup = [...seen].filter(([, n]) => n > 1).map(([id]) => S.students[id].name); if (dup.length) return toast(`한 학생에게 코드 두 개 · ${dup.join(' · ')} · 다시 골라 주세요`);
      const cs = new Map(); for (const x of W) cs.set(x.code, (cs.get(x.code) || 0) + 1);
      const tk = W.filter(x => cs.get(x.code) > 1 || Object.values(S.students).some(o => o.id !== x.id && o.ecode === x.code)).map(x => x.name); if (tk.length) return toast(`다른 학생과 겹치는 코드 · ${tk.join(' · ')} · 다시 골라 주세요`); /* 직접 고른 줄도 남의 코드 검사 (레드팀 12-14) */
      const ops = W.filter(x => S.students[x.id].ecode !== x.code || (x.phone.length >= 9 && phoneKey(S.students[x.id].ephone) !== x.phone)).map(x => ({ path: `${B}/students/${x.id}`, data: x.phone.length >= 9 ? { ecode: x.code, ephone: x.phone } : { ecode: x.code }, merge: true })); /* 빈 번호로 덮어쓰지 않음 */
      $('#dlg').close(); if (!ops.length) { msg.textContent = '바뀐 것이 없어요 · 이미 다 들어와 있어요'; return; }
      try { msg.textContent = `${ops.length}명 쓰는 중…`; await st.batch(ops); msg.textContent = `단어 앱 코드 넣음 · ${ops.length}명`; toast('단어 앱 코드 넣기 끝'); }
      catch (e) { console.error(e); msg.textContent = '쓰지 못했어요 · ' + (e.code || e.message || ''); }
    });
}
async function importFile(f) {
  const msg = { set textContent(t) { S.importMsg = t; const el = $('#importMsg'); if (el) el.textContent = t; } }; msg.textContent = '읽는 중…';
  let txt = await f.text();
  const head = txt.replace(/^\uFEFF/, '').split(/\r?\n/)[0] || '';
  if (!/^\s*[{[]/.test(txt.replace(/^\uFEFF/, '')) && (/\.csv$/i.test(f.name || '') || (/이름/.test(head) && /코드/.test(head)))) { /* 한 줄짜리 백업 JSON을 명단으로 오인하지 않게 (레드팀 12-14) */ /* 단어 앱 명단 · 열 순서 · 엑셀 저장(euc-kr) 상관없이 (레드팀 12-13) */
    if (txt.includes('\uFFFD')) { try { txt = new TextDecoder('euc-kr').decode(await f.arrayBuffer()); } catch (e) { } }
    return importCodes(txt, msg); } /* 단어 앱 「학생 코드 관리」 내려받기 (PRD108) */
  let J; try { J = JSON.parse(txt); } catch (e) { msg.textContent = 'JSON 파일이 아니에요'; return; }
  if (J && J.backup) return restoreFile(J, msg);
  if (J.patch && J.patch.students) {
    // 고치기 파일 — 적힌 칸만 바꾸고 나머지(직접 고친 내용)는 그대로
    const ids = Object.keys(J.patch.students).filter(id => okId(id) && S.students[id] && J.patch.students[id] && typeof J.patch.students[id] === 'object');
    try { for (const id of ids) await st.merge(`${B}/students/${id}`, J.patch.students[id]); msg.textContent = `고쳤어요 · 학생 ${ids.length}명 (적힌 칸만)`; toast('고치기 끝'); }
    catch (e) { console.error(e); msg.textContent = '쓰지 못했어요 · ' + (e.code || e.message || ''); }
    return;
  }
  if (!J.students || !J.meta) { msg.textContent = '영어발전소 가져오기 파일이 아니에요'; return; }
  const bad = [...Object.keys(J.students), ...(J.events || []).map(e => e && e.id), ...Object.keys(J.inq || {})].filter(k => !okId(k)).concat(Object.keys(J.bills || {}).filter(m => !/^\d{4}-\d{2}$/.test(m)));
  if (bad.length) { msg.textContent = `번호가 이상한 줄이 있어 가져오지 않았어요 · ${bad.slice(0, 3).map(String).join(', ')}${bad.length > 3 ? ' 외 ' + (bad.length - 3) : ''}`; return; }
  const ops = [], n = { sNew: 0, sFill: 0, sSame: 0, ev: 0, q: 0, b: 0, m: 0 };
  const mp = S.meta ? fillOnly(S.meta, J.meta) : J.meta; n.m = Object.keys(mp).length; if (n.m) ops.push({ path: B, data: mp, merge: !!S.meta });
  for (const [id, x] of Object.entries(J.students)) { const cur = S.students[id]; if (!cur) { n.sNew++; ops.push({ path: `${B}/students/${id}`, data: x }); continue; } const p = fillOnly(cur, x); if (Object.keys(p).length) { n.sFill++; ops.push({ path: `${B}/students/${id}`, data: p, merge: true }); } else n.sSame++; }
  const evHave = new Set((await st.getCol(`${B}/events`)).map(d => d.id));
  for (const ev of J.events || []) if (!evHave.has(ev.id)) { n.ev++; ops.push({ path: `${B}/events/${ev.id}`, data: ev }); }
  for (const [id, q] of Object.entries(J.inq || {})) { const cur = S.inq[id]; if (!cur) { n.q++; ops.push({ path: `${B}/inq/${id}`, data: q }); } else { const p = fillOnly(cur, q); if (Object.keys(p).length) ops.push({ path: `${B}/inq/${id}`, data: p, merge: true }); } }
  for (const [m, b] of Object.entries(J.bills || {})) if (!S.bills[m]) { n.b++; ops.push({ path: `${B}/bills/${m}`, data: b }); }
  for (const [id, x] of Object.entries(J.sched || {})) if (okId(id) && x && typeof x === 'object' && !S.sched[id]) { n.h = (n.h || 0) + 1; ops.push({ path: `${B}/sched/${id}`, data: x }); }
  msg.textContent = '';
  if (!ops.length) { msg.textContent = '새로 들어갈 내용이 없어요 · 이미 다 들어와 있어요'; return; }
  const first = !Object.keys(S.students).length;
  dlg('가져오기 전에 확인', `<ul class="pts">
    <li>새 학생 <b>${n.sNew}명</b> · 이미 있는 학생 ${n.sFill + n.sSame}명 중 <b>${n.sFill}명은 빈 칸만 채움</b> · ${n.sSame}명은 그대로</li>
    <li>새 기록 ${n.ev}건 · 새 상담 ${n.q}건 · 새 달 수강료 ${n.b}개${n.h ? ` · 새 일정 ${n.h}개` : ''}${n.m ? ` · 기본값 빈 칸 ${n.m}개` : ''}</li>
    <li>이미 있는 학생 · 상담은 <b>덮어쓰지 않아요</b> — 도구에서 고친 퇴원 · 학부모 링크 · 상담 상태 · 요금은 그대로 남아요</li>
    ${first ? '' : '<li>가져오기 전에 지금 자료 전체를 백업 파일로 먼저 받아요</li>'}</ul>`,
    `<button type="button" class="btn dark" data-x="go">${first ? '가져오기' : '백업 받고 가져오기'}</button>`, async b => {
      if (b.dataset.x !== 'go') return; $('#dlg').close();
      try {
        if (!first) { msg.textContent = '백업 받는 중…'; await backupNow('가져오기 전'); }
        msg.textContent = `${ops.length}건 쓰는 중…`; await st.batch(ops);
        msg.textContent = `들어왔어요 · 새 학생 ${n.sNew} · 빈 칸 채움 ${n.sFill} · 새 기록 ${n.ev} · 새 상담 ${n.q}`; toast('가져오기 끝');
      } catch (e) { console.error(e); msg.textContent = '쓰지 못했어요 · ' + (e.code || e.message || ''); }
    });
}
// 되돌리기 — 백업에 있는 문서를 백업 때 내용으로 다시 씀 · 백업 뒤 새로 생긴 문서는 남김 · 시작 전에 지금 상태를 한 번 더 받음
function restoreFile(J, msg) {
  if (J.backup !== B || !J.docs || typeof J.docs !== 'object') { msg.textContent = '이 지점 백업 파일이 아니에요'; return; }
  const paths = Object.keys(J.docs), bad = paths.filter(p => !pathOk(p) || !J.docs[p] || typeof J.docs[p] !== 'object');
  if (bad.length) { msg.textContent = `위치가 이상한 문서가 있어 되돌리지 않았어요 · ${bad.slice(0, 2).map(String).join(', ')}`; return; }
  msg.textContent = '';
  const when = new Date(J.at || 0), cnt = c => paths.filter(p => p.split('/')[2] === c && p.split('/').length === 4).length;
  dlg('백업으로 되돌리기', `<ul class="pts">
    <li>백업 시각 <b>${when.getFullYear()}.${when.getMonth() + 1}.${when.getDate()} ${String(when.getHours()).padStart(2, '0')}:${String(when.getMinutes()).padStart(2, '0')}</b> · 받은 사람 ${esc(J.by || '-')}</li>
    <li>문서 ${paths.length}개 · 학생 ${cnt('students')} · 기록 ${cnt('events')} · 출결 ${cnt('att')}일 · 수업일지 ${cnt('journal')}일</li>
    <li>백업에 있는 문서는 <b>백업 때 내용으로 돌아가요</b> · 백업 뒤 새로 생긴 문서는 그대로 남아요</li>
    <li>시작 전에 지금 상태를 백업 파일로 한 번 더 받아요 (잘못 되돌려도 다시 돌아올 수 있게)</li></ul>`,
    `<button type="button" class="btn dark" data-x="go">지금 상태 받고 되돌리기</button>`, async b => {
      if (b.dataset.x !== 'go') return; $('#dlg').close();
      try {
        msg.textContent = '지금 상태 받는 중…'; const now = await backupNow('되돌리기 전');
        msg.textContent = `${paths.length}개 되돌리는 중…`; await st.batch(paths.map(p => ({ path: p, data: J.docs[p] })));
        await st.merge(B, { lastBackup: { at: now.at, by: now.by, n: now.n, why: '되돌리기 전' } }); // 기본값 문서도 옛날로 돌아가므로 방금 받은 백업 기록을 다시 남김
        msg.textContent = `되돌렸어요 · 문서 ${paths.length}개`; toast('되돌리기 끝');
      } catch (e) { console.error(e); msg.textContent = '되돌리지 못했어요 · ' + (e.code || e.message || ''); }
    });
}

// ---------- 구독 ----------
function watchDay() {
  // 출결 · 수업일지는 최근 45일을 한 번에 구독 (신호 계산 · 학생 카드에 씀) + 고른 날이 그 밖이면 그날 하나 더
  for (const u of watchDay.u || []) u(); watchDay.u = [];
  const from = shift(today(), -45);
  watchDay.u.push(st.watchCol(`${B}/att`, [['d', '>=', from]], docs => { const o = {}; docs.forEach(d => o[d.id] = d.data); if (S.date < from && S.att[S.date]) o[S.date] = S.att[S.date]; S.att = o; S.ready.att = true; render(); autoAbs(); }, err));
  watchDay.u.push(st.watchCol(`${B}/journal`, [['d', '>=', from]], docs => { const o = {}; docs.forEach(d => o[d.id] = d.data); S.journal = Object.assign({}, o); S.ready.journal = true; render(); }, err));
  if (S.date < from) {
    watchDay.u.push(st.watchDoc(`${B}/att/${S.date}`, d => { S.att = Object.assign({}, S.att, { [S.date]: d || {} }); render(); }, err));
    watchDay.u.push(st.watchDoc(`${B}/journal/${S.date}`, d => { S.journal = Object.assign({}, S.journal, { [S.date]: d || {} }); render(); }, err));
  }
}
function watchMonth() {
  if (monthUnsub) monthUnsub();
  monthUnsub = st.watchCol(`${B}/bills`, [], docs => {
    const o = {}; docs.forEach(d => o[d.id] = d.data); S.bills = o;
    // 처음 한 번: 다음 달 청구가 이미 있으면(보통 25일 전후 발송) 그 달을 기본으로
    if (!watchMonth.picked) { watchMonth.picked = true; const nx = nextYm(ym(today())); if (o[nx]) S.month = nx; }
    render();
  }, err);
}
function watchStudent(id) {
  if (selUnsub) selUnsub();
  S.stuEv = [];
  const u1 = st.watchCol(`${B}/events`, [['sid', '==', id]], docs => { S.stuEv = docs.map(d => Object.assign({ id: d.id }, d.data)); render(); }, err);
  const tok = S.students[id] && S.students[id].shareTok; S.stuIn = []; S.stuInSid = id;
  const u2 = tok ? st.watchCol(`${B}/share/${tok}/in`, [], docs => { S.stuIn = docs.map(d => d.data); render(); }, () => { }) : null;
  selUnsub = () => { u1(); if (u2) u2(); };
}
function err(e) { console.error(e); const el = $('#offline'); if (el) { el.hidden = false; el.textContent = e && e.code === 'permission-denied' ? '이 계정은 운영 자료를 볼 권한이 없어요' : '자료를 불러오지 못했어요 · 인터넷을 확인해 주세요'; } }

function startData() {
  unsub.push(st.watchDoc(B, d => { S.meta = d; S.ready.meta = true; syncTalkWatch(); render(); autoAbs(); }, e => { S.ready.meta = true; err(e); }));
  unsub.push(st.watchCol(`${B}/students`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.students = o; S.ready.students = true; syncTalkWatch(); render(); autoAbs(); }, e => { S.ready.students = true; err(e); }));
  unsub.push(st.watchCol(`${B}/inq`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.inq = o; render(); }, err));
  unsub.push(st.watchCol(`${B}/plant`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = d.data); S.plant = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/sched`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.sched = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/lt`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.lt = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/todos`, [['done', '==', false]], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.todos = o; render(); }, err));
  unsub.push(st.watchCol(`${B}/todos`, [['doneAt', '>=', shift(today(), -21)]], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.todosDone = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/tests`, [['d', '>=', shift(today(), -120)]], docs => { const o = {}; docs.forEach(d => o[d.id] = d.data); S.tests = o; render(); }, err));
  unsub.push(st.watchCol(`${B}/nexam`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({}, d.data, { id: d.id })); S.nexam = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/contents`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.contents = o; render(); }, err));
  unsub.push(st.watchCol(`${B}/events`, [['d', '>=', shift(today(), -60)]], docs => { S.evRecent = keep(docs).map(d => Object.assign({ id: d.id }, d.data)); render(); }, err));
  unsub.push(st.watchCol(`${B}/talkRead`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = d.data.at || 0); S.talkRead = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/inbox`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = d.data); S.inbox = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/notify`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = d.data); S.notify = o; render(); }, () => { })); /* 학부모 알림톡 보낸 기록 (PRD111) */
  unsub.push(st.watchCol(`${B}/staff`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = d.data); S.staff = o; S.ready.staff = true; if (!S.teacherSet) { S.teacherSet = true; const me = meStaff(); if (me && me.role !== 'admin' && me.teacherName) S.teacher = me.teacherName; } render(); autoAbs(); }, err));
  unsub.push(st.watchCol(`${B}/work`, [['d', '>=', shift(today(), -100)]], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = d.data); S.work = o; render(); }, err));
  unsub.push(st.watchCol(`${B}/payslips`, [['email', '==', S.user.email.toLowerCase()]], docs => { S.payslips = docs.map(d => d.data); render(); }, () => { }));
  startAdminData();
  watchDay(); watchMonth(); route();
}
let adminOn = false;
function startAdminData() {
  if (adminOn || !isAdmin()) return; adminOn = true;
  unsub.push(st.watchCol(`${B}/books`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.books = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/staffPay`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = d.data); S.staffPay = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/payroll`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = d.data); S.payroll = o; render(); }, () => { }));
  unsub.push(st.watchCol(`${B}/logins`, [['d', '>=', shift(today(), -30)]], docs => { S.logins = docs.map(d => d.data).sort((a, b) => b.at - a.at); render(); }, () => { }));
}

// ---------- 시작 ----------
(async () => {
  let seed = null;
  if (new URLSearchParams(location.search).has('mem')) { try { seed = await (await fetch('../tests/fake.json')).json(); } catch (e) { } }
  st = await openStore(seed && { [B]: seed.meta, ...Object.fromEntries([...Object.entries(seed.students).map(([k, v]) => [`${B}/students/${k}`, v]), ...(seed.events || []).map(e => [`${B}/events/${e.id}`, e]), ...Object.entries(seed.inq || {}).map(([k, v]) => [`${B}/inq/${k}`, v]), ...Object.entries(seed.bills || {}).map(([k, v]) => [`${B}/bills/${k}`, v])]) });
  if (st.kind === 'mem') window.__store = st;
  st.onUser(async u => {
    if (!u) { $('#gate').hidden = false; $('#shell').hidden = true; $('#gateMsg').textContent = idleMsg; gateStaff(); return; }
    if (!(await st.isStaff(u.email))) { $('#gate').hidden = false; $('#shell').hidden = true; $('#gateMsg').textContent = `${u.email} 계정은 아직 허락되지 않았어요 · PLAN·T 설정의 「접속 관리」에서 이 주소를 넣어 주세요`; $('#gateOut').hidden = false; return; }
    let staffL = []; try { staffL = await st.getCol(`${B}/staff`); } catch (e) { }
    const mine = staffL.find(d => mailsOf(d.data).includes(u.email.toLowerCase()));
    if (u.email !== OWNER && mine && mine.data.left && mine.data.left <= today()) { $('#gate').hidden = false; $('#shell').hidden = true; $('#gateMsg').textContent = '퇴사 처리된 계정이에요 · 운영진에게 말해 주세요'; $('#gateOut').hidden = false; return; }
    S.user = u; $('#gate').hidden = true; $('#shell').hidden = false;
    if (st.setWho) st.setWho(u.email);
    try { await st.set(`${B}/logins/${newId('l')}`, { email: u.email, name: u.name || '', at: Date.now(), d: today() }); } catch (e) { }
    if (!unsub.length) startData(); else render();
  });
})();
