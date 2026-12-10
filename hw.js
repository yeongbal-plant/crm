// 주간 숙제 — 학생마다 구두 테스트 요일 · 단어 범위 · 강의 범위 · 반 수업(Day)으로 요일별 숙제 문장 · 인증 체크 · 주 마감 기록
// 계산 규칙은 원장님 「주간 숙제 만들기」와 같음(단어는 복습 날을 뺀 날에 고르게 나눔 · 강의는 하루 한 강 · 수업 날 · 다음 날 반 숙제)
export const WD = ['일', '월', '화', '수', '목', '금', '토'];
export const LEVELS = ['프롤로그', '레디1', '레디2', '런1', '런2'];
export const PAPER0 = '페이퍼 테스트 (수업 끝나고)';
export const SET0 = { reviewDays: 2, headLine: '', tailLine: '', wordPhrase: '암기 + 어플 뜻쓰기테스트 (연습모드) 인증!', reviewPhrase: '총복습 + 어플 뜻쓰기테스트 (연습모드) 인증!', synPhrase: '강의 듣고 인증!', synName: '신택스' };
export const CLS0 = '기출고 월수 | 월수 | 2026-12-07 | 7 | 리뷰테스트 풀고 채점 후 인증! (필기보고) | 워크북 풀고 채점 후 인증! (답지보고)\n기출고 화목 | 화목 | 2026-12-08 | 7 | 리뷰테스트 풀고 채점 후 인증! (필기보고) | 워크북 풀고 채점 후 인증! (답지보고)';
// 설정 「숙제 반」 한 줄 = 반 이름 | 수업 요일 | 기준 수업 날짜 | 그날 Day | 수업 날 숙제 | 다음 날 숙제 | 페이퍼 테스트 요일 | 페이퍼 테스트 문구
export function classes(text) {
  return String(text ?? CLS0).split('\n').map(l => l.split('|').map(x => x.trim())).filter(p => p[0])
    .map(([name, days, anchorDate, anchorDay, lesson, next, paper, pPh]) => ({ name: name.slice(0, 30), days: [...(days || '')].map(c => WD.indexOf(c)).filter(i => i >= 0), paperDays: [...(paper || '')].map(c => WD.indexOf(c)).filter(i => i >= 0), paperPhrase: (pPh || PAPER0).slice(0, 60), anchorDate: /^\d{4}-\d{2}-\d{2}$/.test(anchorDate || '') ? anchorDate : '', anchorDay: anchorDay === '' || anchorDay == null || isNaN(+anchorDay) ? null : +anchorDay, lesson: (lesson || '').slice(0, 80), next: (next || '').slice(0, 80) })).slice(0, 20);
}
const pd = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const md = d => (d.getMonth() + 1) + '/' + d.getDate();
export const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const num = v => (v === '' || v == null || isNaN(Number(v))) ? null : Number(v);
const today0 = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };

function classDayNo(c, date) { // 그 날짜 수업이 몇 번째 Day
  if (!c.anchorDate || c.anchorDay == null || !c.days.length) return null;
  const a = pd(c.anchorDate); let n = c.anchorDay, d = new Date(a), g = 0;
  if (date >= a) { while (d < date && g++ < 800) { d = add(d, 1); if (c.days.includes(d.getDay())) n++; } }
  else { d = new Date(date); while (d < a && g++ < 800) { if (c.days.includes(d.getDay())) n--; d = add(d, 1); } }
  return n;
}

// h = 학생 숙제 설정 · S = 문구 설정 · C = classes() · now = 오늘(시험용)
export function plan(h, S, C, now) {
  const tw = num(h.testDay); if (tw === null) return null;
  const sw = num(h.startDay) === null ? tw : num(h.startDay);
  const base = h.weekStart ? pd(h.weekStart) : (now ? pd(now) : today0());
  const st = add(base, -((base.getDay() - sw + 7) % 7)), t = ((tw - sw - 1 + 7) % 7) + 1;
  const n = Math.floor(num(h.perWeek) || 0), w = num(h.wordStart), g = num(h.synStart), gc = Math.floor(num(h.synCount) || 0);
  const hd = Array.isArray(h.hwDays) && h.hwDays.length ? h.hwDays : null, av = [];
  for (let j = 0; j < t; j++) if (!hd || hd.includes(add(st, j).getDay())) av.push(j);
  const R = num(S.reviewDays) ?? 2, ld = Math.max(1, av.length - R);
  const hasW = n > 0 && w !== null && w > 0, hasS = g !== null && gc > 0, m = Math.min(gc, av.length), hints = [];
  const c = C.find(x => x.name === h.cls);
  if (!av.length && (n > 0 || gc > 0)) hints.push('숙제 가능한 요일이 테스트 전에 하루도 없어요');
  if (n > 0 && !hasW) hints.push('단어 시작 day가 비어 단어 줄이 빠졌어요');
  if (hasW && av.length && av.length <= R) hints.push('숙제 가능한 날이 적어 복습 일수를 다 못 채웠어요');
  if (av.length && gc > av.length) hints.push(`강의 수가 숙제 가능한 날(${av.length}일)보다 많아 뒤 강의는 빠졌어요`);
  if (c && classDayNo(c, st) === null) hints.push('설정 「숙제 반」에 이 반의 기준 수업 날짜 · Day를 넣어야 반 숙제가 나와요');
  const cname = c ? c.name.split(' ')[0] : '', sname = S.synName + (h.synLevel ? ' ' + h.synLevel : '');
  const words = hasW && av.length ? w + '~' + (w + n - 1) : '', syn = hasS && m > 0 ? (m === 1 ? '' + g : g + '~' + (g + m - 1)) : '';
  const days = [];
  for (let j = 0; j < 7; j++) {
    const d = add(st, j), k = ymd(d), L = [], i = av.indexOf(j);
    if (hasW && i >= 0) {
      if (i < ld) { const a = w + Math.ceil(i * n / ld), b = w + Math.ceil((i + 1) * n / ld) - 1; if (b >= a) L.push({ k: k + '|w', t: `day ${a === b ? a : a + '~' + b} ${S.wordPhrase}` }); }
      else L.push({ k: k + '|w', t: `day ${words} ${S.reviewPhrase}` });
    }
    if (hasS && i >= 0 && i < m) L.push({ k: k + '|s', t: `${sname} ${g + i}강 ${S.synPhrase}` });
    if (c) {
      const p = add(d, -1), n1 = c.days.includes(d.getDay()) ? classDayNo(c, d) : null, n0 = c.days.includes(p.getDay()) ? classDayNo(c, p) : null;
      if (n0 !== null && c.next) L.push({ k: k + '|n', t: `${cname} Day${n0} 복습\n> Day${n0} ${c.next}` });
      if (n1 !== null && c.lesson) L.push({ k: k + '|c', t: `${cname} Day${n1} 복습\n> Day${n1} ${c.lesson}` });
      const pd2 = num(h.paperDay) !== null ? [num(h.paperDay)] : (c.paperDays || []);
      if (pd2.includes(d.getDay())) L.push({ k: k + '|p', t: `${cname} ${c.paperPhrase || PAPER0}` });
    }
    if (L.length) days.push({ d, items: L });
  }
  return { st, test: add(st, t), tw, words, syn, sname, m, days, hints, cname };
}
export function text(name, h, S, C, now) {
  const p = plan(h, S, C, now); if (!p) return { text: '', hints: ['구두 테스트 요일을 골라 주세요'] };
  const parts = []; if (p.words) parts.push('day ' + p.words); if (p.syn) parts.push(`${p.sname} ${p.syn}강`);
  const out = [...(S.headLine ? [S.headLine, ''] : []), `${name} 숙제${h.book ? ` (${h.book})` : ''}`, `${md(p.test)}(${WD[p.tw]}) ${parts.length ? parts.join(' · ') + ' ' : ''}테스트`];
  p.days.forEach(x => out.push('\n' + WD[x.d.getDay()] + ` (${x.d.getMonth() + 1}월 ${x.d.getDate()}일)` + '\n' + x.items.map(i => '- ' + i.t).join('\n')));
  if (h.memo) out.push('\n' + h.memo);
  if (S.tailLine) out.push('\n' + S.tailLine);
  return { text: out.join('\n'), hints: p.hints, p };
}
export function tally(h, p) { let done = 0, total = 0; (p ? p.days : []).forEach(x => x.items.forEach(i => { total++; if ((h.checks || {})[i.k]) done++; })); return { done, total }; }
// 한 주 마감 → 기록 한 줄 · 통과면 다음 주 범위로 · 재시험이면 같은 범위
export function close(h, p) {
  const t = tally(h, p), q = h.pending || {}, n = num(h.perWeek) || 0;
  const rec = { start: ymd(p.st), end: ymd(p.test), book: h.book || '', words: p.words, wordRes: q.word || '', score: q.score || '', syn: p.syn, synLabel: p.sname, oralRes: q.oral || '', paper: q.paper || '', paperLabel: p.cname || '', done: t.done, total: t.total, memo: q.memo || '' };
  const nx = { ...h, history: [...(h.history || []), rec].slice(-60), checks: {}, pending: {}, weekStart: ymd(add(p.st, 7)), prev: { wordStart: h.wordStart, synStart: h.synStart, weekStart: ymd(p.st), checks: h.checks || {}, pending: q } };
  if (p.words && q.word !== '재시험') nx.wordStart = num(h.wordStart) + n;
  if (p.syn && q.oral !== '재시험') nx.synStart = num(h.synStart) + p.m;
  return nx;
}
export function undo(h) { const x = h.prev; if (!x) return null; const { prev, ...rest } = h; return { ...rest, ...x, history: (h.history || []).slice(0, -1) }; }
// 지난 주 결과 → 확인방에 올릴 문장
export function result(name, x, S) {
  const f = s => md(new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))), L = [`${name} 지난주 결과 (${f(x.start)}~${f(x.end)})`];
  if (x.words) L.push(`- 단어 day ${x.words}: ${x.wordRes || '테스트 안 봄'}${x.score ? ` (${x.score})` : ''}`);
  if (x.syn) L.push(`- ${x.synLabel || S.synName} ${x.syn}강 구두: ${x.oralRes || '테스트 안 봄'}`);
  if (x.paper) L.push(`- ${x.paperLabel ? x.paperLabel + ' ' : ''}페이퍼 테스트: ${x.paper}`);
  L.push(`- 숙제 인증: ${x.done}/${x.total}`); return L.join('\n');
}
// 테스트 · 시작 요일을 바꾸면 고정한 주 시작을 새 시작 요일로 맞춤
export function resnap(h) { if (!h.weekStart || num(h.testDay) === null) return h; const sw = num(h.startDay) === null ? num(h.testDay) : num(h.startDay), b = pd(h.weekStart); return { ...h, weekStart: ymd(add(b, (sw - b.getDay() + 7) % 7)) }; }
