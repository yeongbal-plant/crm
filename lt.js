// 레벨테스트 — 점수를 학년 기대치와 비교해 해석 · 강점과 보완 영역 · 추천 배정 · 코멘트 · 문자 · 결과 이미지
// 강점 · 보완은 ltCalc 한 곳에서만 정함 → 화면 · 이미지 · 문자 · 코멘트가 늘 같음
export const LT_G = ['초6', '중1', '중2', '중3', '고1', '고2', '고3'];
export const LT_LV = {
  mid: { t: '중등', start: 1, end: 4, range: '중1~고1', parts: ['단어', '구조', '문법', '독해', '언어'] },
  high: { t: '고등', start: 4, end: 6, range: '고1~고3', parts: ['단어', '구조', '독해', '언어'] }
};
// 학년 기대치 — 시험지 범위의 첫 학년 55%, 한 학년 올라갈 때마다 +10% (30~92%)
export const ltExp = (lv, g) => { const i = LT_G.indexOf(g); return i < 0 ? null : Math.max(30, Math.min(92, 55 + 10 * (i - LT_LV[lv].start))); };
const REL = [[15, '학년 대비 매우 우수', '학년보다 크게 앞서 있어요'], [5, '학년 대비 우수', '학년보다 앞서 있어요'], [-5, '학년 적정', '학년에 맞는 수준이에요'], [-15, '학년 대비 보완 필요', '학년 기대보다 조금 아래예요'], [-999, '기초부터 다지기', '기초를 먼저 다져야 하는 단계예요']];
const PLAN0 = {
  단어: '매 수업 단어 TEST와 주간 누적 TEST로 쌓고, 통과 기준에 못 미치면 재시험으로 끝까지 확인해요',
  구조: '신택스 수업에서 문장마다 S · V · O · C와 구 · 절을 표시하고 끊어 읽는 직독직해 훈련을 해요',
  문법: '개념을 말로 설명하게 한 뒤 유형별 문제와 오답 정리로 같은 실수가 반복되지 않게 해요',
  독해: '주제 · 요지 찾기와 근거 문장 표시 훈련으로 글 전체를 읽는 힘을 길러요',
  언어: '배운 구조로 직접 영작하고 원문과 비교하는 연습으로 활용 능력을 키워요'
};
const STRONG = {
  단어: '어휘 기반이 탄탄해 처음 보는 지문에서도 뜻을 빠르게 잡아요',
  구조: '문장 구조를 보는 눈이 있어 긴 문장도 정확하게 끊어 읽어요',
  문법: '핵심 문법 개념이 잘 정리되어 있어요',
  독해: '글의 흐름과 요지를 잡는 힘이 좋아요',
  언어: '문맥에 맞는 표현을 고르는 감각이 좋아요'
};
const WEAK = {
  단어: '기본 어휘가 부족해 지문을 읽다 이해가 끊기는 곳이 있어요',
  구조: '주어와 동사를 찾는 데 시간이 걸려 해석이 단어 나열에 머물러요',
  문법: '개념을 문제에 적용할 때 실수가 남아 있어요',
  독해: '세부 내용은 찾지만 주제 · 요지처럼 큰 그림을 묻는 문제에서 흔들려요',
  언어: '배운 표현을 상황에 맞게 쓰는 연습이 더 필요해요'
};
const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
const fmt = v => Number.isInteger(v) ? String(v) : String(Math.round(v * 10) / 10);
export const ltParts = (lv, cfg = {}) => { const p = (cfg.parts || {})[lv]; return Array.isArray(p) && p.length ? p : LT_LV[lv].parts; };
export const ltPlan = (cfg = {}) => { const o = Object.assign({}, PLAN0); String(cfg.plan || '').split('\n').forEach(l => { const m = l.match(/^\s*([^:：]+)[:：]\s*(.+)$/); if (m) o[m[1].trim()] = m[2].trim(); }); return o; };

// rec = { lv, grade, sc: { 영역: [점수, 만점] } }
export function ltCalc(rec, cfg = {}) {
  const lv = LT_LV[rec.lv] ? rec.lv : 'mid', sc = rec.sc || {};
  const rows = ltParts(lv, cfg).map(n => { const [a, b] = sc[n] || [], max = +b > 0 ? +b : 100, raw = a === '' || a == null || isNaN(+a) ? null : Math.max(0, Math.min(max, +a)); return { n, sc: raw, max, p: raw == null ? null : raw / max * 100 }; });
  const got = rows.filter(r => r.sc != null);
  if (!got.length) return { lv, rows, got, pct: null };
  const pct = got.reduce((a, r) => a + r.sc, 0) / got.reduce((a, r) => a + r.max, 0) * 100;
  const exp = ltExp(lv, rec.grade), e = exp ?? 75, diff = pct - e;
  const rel = exp == null ? null : REL.find(([t]) => diff >= t);
  const strong = got.filter(r => r.p >= e + 10).sort((a, b) => b.p - a.p).slice(0, 2);
  let weak = got.filter(r => r.p < e).sort((a, b) => a.p - b.p).slice(0, 2);
  if (!weak.length && got.length > 1) { const lo = [...got].sort((a, b) => a.p - b.p)[0]; if (!strong.includes(lo)) weak = [lo]; }
  return { lv, rows, got, pct, exp, e, diff, rel, strong, weak };
}

// 추천 배정 — 신택스는 구조 점수, 단어는 학년과 단어 점수로 (목록은 설정의 신택스 · 단어 단계)
export function ltPick(rec, cfg = {}) {
  const c = ltCalc(rec, cfg); if (c.pct == null) return { syn: '', voc: '' };
  const d = n => { const r = c.rows.find(x => x.n === n); return r && r.p != null ? r.p - c.e : c.diff; };
  const syn = (cfg.syntax || []).filter(x => !/내신/.test(x)), s = d('구조');
  const si = s < -15 ? 0 : s < 5 ? 1 : 2;
  const gi = Math.max(0, LT_G.indexOf(rec.grade)), v = d('단어'), voc = cfg.vocab || [];
  let stage = gi === 0 ? '초등' : gi <= 3 ? '중등' : '고등';
  if (v < -15) stage = stage === '고등' ? '중등' : '초등';
  const pool = voc.filter(x => x.includes(stage)), hard = stage === '중등' && v >= 5 ? pool.find(x => /고난도|심화/.test(x)) : null;
  return { syn: syn.length ? syn[Math.min(si, syn.length - 1)] : '', voc: hard || pool.find(x => !/고난도|심화/.test(x)) || pool[0] || voc[0] || '' };
}

export function ltComment(rec, cfg = {}) {
  const c = ltCalc(rec, cfg); if (c.pct == null) return '';
  const L = LT_LV[c.lv], nm = rec.name ? rec.name + ' 학생' : '학생', plan = ltPlan(cfg), out = [];
  if (c.rel) out.push(`이번 레벨테스트는 ${L.range} 범위의 ${L.t} 시험지예요. ${nm}의 종합 ${Math.round(c.pct)}%는 ${rec.grade} 기대치(${c.exp}%)와 비교하면 ${c.rel[2]}.`);
  else out.push(`${nm}의 종합 점수는 ${Math.round(c.pct)}%예요.`);
  c.strong.forEach(r => out.push(`${josa(r.n, '은', '는')} ${STRONG[r.n] || '학년 기대보다 앞서 있어요'}.`));
  c.weak.forEach((r, i) => out.push(`${i ? '또 ' : c.strong.length ? '반면 ' : ''}${josa(r.n, '은', '는')} ${WEAK[r.n] || '더 다져야 해요'}.`));
  if (c.weak.length) out.push('\n수업에서는 ' + c.weak.map(r => `${r.n} 보완을 위해 ${plan[r.n] || '이 영역을 집중해서 봐요'}`).join('. 그리고 ') + '.');
  const pk = { syn: rec.syn, voc: rec.voc };
  if (pk.syn || pk.voc) { const w = [pk.syn ? '신택스 ' + pk.syn : '', pk.voc ? '단어 ' + pk.voc : ''].filter(Boolean).join(' · '), k = w.charCodeAt(w.length - 1) - 0xAC00, ro = k >= 0 && k < 11172 && k % 28 && k % 28 !== 8 ? '으로' : '로'; out.push(`시작 단계는 ${w}${ro} 잡았어요.`); }
  return out.join(' ').replace(/ \n/g, '\n');
}

export function ltSms(rec, cfg = {}) {
  const c = ltCalc(rec, cfg); if (c.pct == null) return '';
  const org = cfg.org || '영어발전소', L = LT_LV[c.lv], all100 = c.rows.every(r => r.max === 100);
  const T = [`[${org}] 레벨테스트 결과 안내`, '', `안녕하세요, ${rec.name ? rec.name + ' 학생 ' : ''}학부모님. 오늘 시간 내 주셔서 감사합니다.`, ''];
  T.push(`▶ 결과 (${L.t} 시험지${rec.grade ? ` · ${rec.grade} 기준` : ''})`);
  T.push(`· 종합 ${Math.round(c.pct)}%${c.rel ? ` (${c.rel[1]})` : ''}`);
  T.push('· ' + c.rows.map(r => `${r.n} ${r.sc == null ? '-' : fmt(r.sc)}${all100 ? '' : '/' + fmt(r.max)}`).join(' / '));
  if (c.strong.length) T.push(`· 강점: ${c.strong.map(r => r.n).join(', ')}`);
  if (c.weak.length) T.push(`· 보완: ${c.weak.map(r => r.n).join(', ')}`);
  if (rec.syn || rec.voc) { T.push('', '▶ 시작 단계'); if (rec.syn) T.push(`· 신택스 ${rec.syn}`); if (rec.voc) T.push(`· 단어 ${rec.voc}`); }
  if (rec.memo) T.push('', '▶ 선생님 의견', rec.memo.trim());
  if (cfg.blog) T.push('', '▶ 수업 이야기', cfg.blog);
  T.push('', '자세한 결과는 함께 보내 드린 결과표 이미지를 봐 주세요.', '궁금하신 점은 언제든 연락 주세요. 감사합니다.');
  if (cfg.tel) T.push('', `${org} ${cfg.tel}`);
  return T.join('\n');
}

// ---------- 결과 이미지 (1080 폭) ----------
const INK = '#16181D', SUB = '#454B57', MUTE = '#5F6672', LINE = '#E4E6EA', SOFT = '#F4F5F7', HL = '#FFC93C', GRN = '#0B7A5C', RED = '#C4261D', BAR = '#2B2F37';
const FF = '"Wanted Sans Variable","Wanted Sans","Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif';
function wrapLines(x, t, w) {
  const out = []; String(t).split('\n').forEach(par => { let line = ''; for (const ch of par) { if (x.measureText(line + ch).width > w && line) { out.push(line); line = ch.trimStart(); } else line += ch; } out.push(line); });
  return out;
}
export async function ltDraw(cv, rec, cfg = {}) {
  try { if (document.fonts) await Promise.race([Promise.all(['800 40px "Wanted Sans Variable"', '500 24px "Wanted Sans Variable"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* 글꼴 없이 그림 */ }
  const c = ltCalc(rec, cfg), W = 1080, P = 64, x = cv.getContext('2d');
  const f = (w, s) => { x.font = `${w} ${s}px ${FF}`; };
  const memo = String(rec.memo || ltComment(rec, cfg));
  f(500, 26); const mL = wrapLines(x, memo, W - P * 2 - 56);
  const rowsH = c.rows.length * 74, H = 330 + 290 + 70 + rowsH + 60 + ((rec.syn || rec.voc) ? 210 : 0) + 100 + mL.length * 40 + 140;
  cv.width = W; cv.height = H;
  x.fillStyle = SOFT; x.fillRect(0, 0, W, H);
  // 머리 — 잉크 띠 · 노란 줄
  x.fillStyle = INK; x.fillRect(0, 0, W, 300); x.fillStyle = HL; x.fillRect(0, 300, W, 10);
  x.fillStyle = HL; f(800, 26); x.fillText((cfg.org || '영어발전소') + '  ·  LEVEL TEST', P, 92);
  x.fillStyle = '#fff'; f(800, 64); x.fillText(rec.name ? rec.name + ' 학생' : '레벨테스트 결과', P, 178);
  x.fillStyle = '#C9CCD3'; f(500, 28); x.fillText([rec.school, rec.grade, LT_LV[c.lv].t + ' 시험지', rec.d ? rec.d.replace(/-/g, '. ') + '.' : ''].filter(Boolean).join('  ·  '), P, 238);
  let y = 350;
  // 종합 — 큰 숫자 + 기대치 막대
  const card = (h) => { x.fillStyle = '#fff'; x.strokeStyle = LINE; x.lineWidth = 2; x.beginPath(); x.roundRect(P, y, W - P * 2, h, 20); x.fill(); x.stroke(); };
  card(230);
  if (c.pct != null) {
    f(500, 24); x.fillStyle = MUTE; x.fillText('종합', P + 38, y + 44);
    x.fillStyle = INK; f(800, 92); const pt = String(Math.round(c.pct)); x.fillText(pt, P + 34, y + 140); const pw = x.measureText(pt).width; f(700, 36); x.fillText('%', P + 40 + pw, y + 140);
    if (c.rel) { f(800, 32); x.fillStyle = c.diff >= 5 ? GRN : c.diff >= -5 ? INK : RED; x.fillText(c.rel[1], P + 330, y + 92); f(500, 24); x.fillStyle = SUB; x.fillText(`${rec.grade} 기대치 ${c.exp}%  ·  ${c.diff >= 0 ? '+' : ''}${Math.round(c.diff)}%p`, P + 330, y + 132); }
    const bx = P + 36, bw = W - P * 2 - 72, by = y + 180; x.fillStyle = SOFT; x.beginPath(); x.roundRect(bx, by, bw, 14, 7); x.fill();
    x.fillStyle = BAR; x.beginPath(); x.roundRect(bx, by, Math.max(14, bw * c.pct / 100), 14, 7); x.fill();
    if (c.exp != null) { const ex = bx + bw * c.exp / 100; x.fillStyle = HL; x.fillRect(ex - 3, by - 10, 6, 34); }
  }
  y += 290;
  // 영역별 — 막대 + 기대치 눈금
  f(800, 30); x.fillStyle = INK; x.fillText('영역별 결과', P, y + 10); f(500, 22); x.fillStyle = MUTE; x.fillText('노란 눈금 = 학년 기대치', W - P - x.measureText('노란 눈금 = 학년 기대치').width, y + 10);
  y += 40; card(rowsH + 30); y += 30;
  c.rows.forEach(r => {
    const st = c.strong.includes(r), wk = c.weak.includes(r);
    f(700, 28); x.fillStyle = INK; x.fillText(r.n, P + 36, y + 30);
    if (st || wk) { f(700, 20); const tag = st ? '강점' : '보완', tw = x.measureText(tag).width + 20; x.fillStyle = st ? '#E6F5EF' : '#FDECEB'; x.beginPath(); x.roundRect(P + 120, y + 8, tw, 30, 15); x.fill(); x.fillStyle = st ? GRN : RED; x.fillText(tag, P + 130, y + 30); }
    const bx = P + 230, bw = W - P * 2 - 230 - 170; x.fillStyle = SOFT; x.beginPath(); x.roundRect(bx, y + 12, bw, 22, 11); x.fill();
    if (r.p != null) { x.fillStyle = st ? GRN : wk ? RED : BAR; x.beginPath(); x.roundRect(bx, y + 12, Math.max(22, bw * r.p / 100), 22, 11); x.fill(); }
    if (c.exp != null) { x.fillStyle = HL; x.fillRect(bx + bw * c.exp / 100 - 2, y + 4, 4, 38); }
    f(700, 26); x.fillStyle = INK; const s = r.sc == null ? '-' : `${fmt(r.sc)}/${fmt(r.max)}`; x.fillText(s, W - P - 36 - x.measureText(s).width, y + 32);
    y += 74;
  });
  y += 60;
  if (rec.syn || rec.voc) {
    f(800, 30); x.fillStyle = INK; x.fillText('시작 단계', P, y + 10); y += 40; card(100);
    let cx = P + 36; [['신택스', rec.syn], ['단어', rec.voc]].filter(a => a[1]).forEach(([k, v]) => { f(500, 22); x.fillStyle = MUTE; x.fillText(k, cx, y + 42); f(800, 30); x.fillStyle = INK; x.fillText(v, cx, y + 80); cx += Math.max(260, x.measureText(v).width + 80); });
    y += 170;
  }
  f(800, 30); x.fillStyle = INK; x.fillText('선생님 의견', P, y + 10); y += 40; card(mL.length * 40 + 50);
  f(500, 26); x.fillStyle = SUB; mL.forEach((l, i) => x.fillText(l, P + 28, y + 52 + i * 40));
  y += mL.length * 40 + 90;
  f(500, 22); x.fillStyle = MUTE; x.fillText([cfg.org || '영어발전소', cfg.tel].filter(Boolean).join('  ·  '), P, y + 20);
  return cv;
}
