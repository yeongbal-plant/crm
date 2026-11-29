// 영어발전소 운영 — 문의 · 학생 · 출결 · 수업일지 · 수강료 · 퇴원 · 시험 일정을 한 곳에서
import { openStore, DEL, OWNER } from './store.js';

const B = 'crm/yb';
const PLANT = 'https://yeongbal-plant.github.io/plant/';
const WK = ['일', '월', '화', '수', '목', '금', '토'];
const HW = ['', '완료', '부분', '미완'];
const ATT = ['출석', '결석', '지각', '보충'];
const INQ_COLS = ['새 문의', '상담 예정', '레벨테스트', '고민중'];
const SRC_BASE = ['지인 소개', '맘카페', '네이버 블로그', '인스타그램', '네이버 검색', '설명회', 'PLAN·T 무료판', '전단 · 현수막', '기타'];
const VIA = ['', '전화', '문자 · 카톡', '네이버 플레이스', '방문', '설명회 QR', 'PLAN·T 신청'];
const prevHw = (d, t) => { const e = Object.entries(S.journal).filter(([k, j]) => k < d && j.hw && j.hw[t]).sort((a, b) => b[0].localeCompare(a[0]))[0]; return e ? e[1].hw[t] : ''; };
const hwMsg = (d, t) => `[영어발전소] ${md(d)}(${wd(d)}) 숙제\n${t}`;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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
  exit: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
  pay: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
  winter: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
  exams: '<rect x="4" y="4.5" width="16" height="16" rx="2.5"/><path d="M4 9.5h16M8.5 3v3M15.5 3v3"/>',
  kiosk: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M10 18h4"/>',
  plant: '<path d="M12 21V11"/><path d="M12 11c0-4 3-7 8-7 0 5-3 7-8 7zM12 13c0-3-2.5-5.5-7-5.5 0 4 2.5 5.5 7 5.5z"/>',
  admin: '<path d="M9 5h10M9 12h10M9 19h10"/><path d="m3.5 5 1 1 2-2M3.5 12l1 1 2-2M3.5 19l1 1 2-2"/>',
  lms: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  cms: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
const ico = k => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k] || ''}</svg>`;

// ---------- 상태 ----------
const S = {
  user: null, meta: null, students: {}, inq: {}, att: {}, journal: {}, bills: {}, stuEv: [], todos: {}, tests: {}, contents: {}, evRecent: [], testDate: today(), cmsTab: '전체', attScope: '전체',
  view: 'today', sel: null, date: today(), month: ym(today()), teacher: '전체', q: '', inqTab: '진행 중', winTab: '전체', stuTab: '재원',
  ready: { meta: false, students: false }
};
let st, unsub = [], selUnsub = null, monthUnsub = null;
const keep = docs => docs.filter(d => okId(d.id));
const live = () => Object.values(S.students).filter(s => s.status === '재원');
const teachers = () => (S.meta && S.meta.teachers) || [...new Set(live().map(s => s.teacher).filter(Boolean))];
const byTeacher = L => S.teacher === '전체' ? L : L.filter(s => s.teacher === S.teacher);
const sortName = (a, b) => (a.name || '').localeCompare(b.name || '', 'ko');
const isOwner = () => S.user && S.user.email === OWNER;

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
  nav();
  const v = VIEWS[S.view] ? S.view : 'today';
  const loading = !S.ready.meta || !S.ready.students;
  $('main').innerHTML = loading ? '<div class="card empty">불러오는 중…</div>' : (!S.meta && v !== 'settings' ? noData() : VIEWS[v]());
  if (v === 'kiosk') document.body.classList.add('kioskmode'); else document.body.classList.remove('kioskmode');
}

function nav() {
  const L = live(), unpaid = unpaidRows().length, newInq = Object.values(S.inq).filter(q => q.st === '새 문의').length;
  const g = [
    [null, [['today', '오늘'], ['dash', '대시보드']]],
    ['학생', [['students', '학생'], ['att', '출결'], ['journal', '수업일지 · 숙제'], ['lms', '단어 · 진도'], ['cms', '자료실']]],
    ['상담 · 등록', [['inq', '문의 · 상담', newInq], ['exit', '퇴원']]],
    ['운영', [['admin', '행정', adminTasks().filter(t => t.urgent).reduce((a, t) => a + t.items.length, 0)], ['pay', '수강료 · 결제', unpaid], ['winter', '윈터스쿨']]],
    ['학교', [['exams', '시험 · 방학']]],
    ['서비스', [['plant', 'PLAN·T'], ['kiosk', '출결 태블릿']]]
  ];
  if (isOwner()) g.push([null, [['settings', '설정 · 가져오기']]]);
  $('#nav').innerHTML = g.map(([h, items]) => (h ? `<div class="ng">${h}</div>` : '') + items.map(([k, t, n]) =>
    k === 'plant' ? `<a href="${PLANT}" target="_blank" rel="noopener">${ico('plant')}<span>${t}</span><span class="ext">새 창</span></a>`
      : `<a href="#${k}" class="${S.view === k || (k === 'students' && S.view === 'student') ? 'on' : ''}">${ico(k)}<span>${t}</span>${n ? `<span class="n">${n}</span>` : ''}</a>`).join('')).join('');
  $('#who').innerHTML = `<b>${esc(S.user.name || '')}</b><span>${esc(S.user.email)}</span><span>재원 ${L.length}명</span><button class="btn sm" data-act="logout">로그아웃</button>`;
}

const head = (title, sub, actions = '') => `<div class="ph"><div><h1>${title}</h1>${sub ? `<p class="small" style="margin-top:4px">${sub}</p>` : ''}</div><div class="row">${actions}</div></div>`;
const teacherSeg = () => `<div class="seg">${['전체', ...teachers()].map(t => `<button data-act="teacher" data-v="${esc(t)}" class="${S.teacher === t ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>`;
const scopeSeg = (nAll, nDay, dn) => `<div class="seg"><button data-act="attScope" data-v="전체" class="${S.attScope === '전체' ? 'on' : ''}">전체 ${nAll}</button><button data-act="attScope" data-v="요일" class="${S.attScope === '요일' ? 'on' : ''}">${dn}요일 수업 ${nDay}</button></div>`;
const who = s => `<span class="who"><b>${esc(s.name)}</b><span class="small">${esc(s.school || '')} ${esc(s.grade || '')}</span></span>`;

function noData() {
  return head('영어발전소 운영', '아직 들어온 자료가 없어요') + `<div class="card col"><p>처음 한 번, 「설정 · 가져오기」에서 영어발전소 자료 파일(JSON)을 올리면 학생 · 상담 · 수강료가 모두 들어옵니다.</p>
  ${isOwner() ? '<a class="btn dark" href="#settings" style="align-self:flex-start">설정 · 가져오기로</a>' : '<p class="small">가져오기는 원장 계정만 할 수 있어요.</p>'}</div>`;
}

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
function unpaidRows(m = S.month) {
  const r = billRows(m); if (m > ym(today())) return [];
  return Object.entries(r).filter(([sid, x]) => !x.paid && x.total > 0 && S.students[sid] && S.students[sid].status === '재원');
}
function recentAtt(sid, days = 30) {
  const from = shift(S.date > today() ? S.date : today(), -days); const out = [];
  for (const [d, a] of Object.entries(S.att)) if (d >= from && a.marks && a.marks[sid]) out.push([d, a.marks[sid]]);
  return out.sort((a, b) => b[0].localeCompare(a[0]));
}
function signals(s) {
  const r = [];
  const abs = recentAtt(s.id).filter(x => x[1] === '결석').length;
  if (abs >= 2) r.push(['결석 ' + abs + '회 (30일)', 'red']);
  const hw = Object.entries(S.journal).filter(([d]) => d >= shift(today(), -14)).sort((a, b) => b[0].localeCompare(a[0])).map(([, j]) => j.rows && j.rows[s.id] && j.rows[s.id].hw).filter(Boolean);
  if (hw.length >= 2 && hw[0] === '미완' && hw[1] === '미완') r.push(['숙제 2번 연속 미완', 'red']);
  if (unpaidRows(ym(today())).some(([sid]) => sid === s.id) && kst().getUTCDate() > 5) r.push([ymLabel(S.month) + ' 미납', 'amb']);
  const lc = ago(s.lastConsult); if (lc === null || lc > 30) r.push([lc === null ? '상담 기록 없음' : '상담 ' + lc + '일 없음', 'amb']);
  if (s.winter && s.winter.type === '결제대기') r.push(['윈터 결제대기', 'amb']);
  const wt = testsOf(s.id).slice(0, 2);
  if (wt.length === 2 && wt.every(t => t.pct < 60)) r.push(['단어 60% 아래 2번', 'red']);
  return r;
}
function testsOf(sid) {
  return Object.entries(S.tests).filter(([, t]) => t.rows && t.rows[sid] != null && t.rows[sid] !== '').sort((a, b) => b[0].localeCompare(a[0]))
    .map(([d, t]) => ({ d, score: +t.rows[sid], total: +t.total || 0, pct: t.total ? Math.round(+t.rows[sid] / +t.total * 100) : 0, title: t.title || '' }));
}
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

// ---------- 행정 할 일 (자동으로 모임) ----------
function adminTasks() {
  if (!S.meta) return [];
  const L = live(), m = ym(today()), soon = shift(today(), 3);
  const receipt = Object.keys(S.bills).sort().flatMap(bm => Object.entries(billRows(bm)).filter(([sid, x]) => x.paid && /계좌|현금/.test(x.method || '') && !x.receiptAt && S.students[sid]).map(([sid, x]) => ({ sid, text: `${ymLabel(bm)} ${won(x.total)}원 · ${x.method} ${md(x.paidAt)}`, act: `<button class="btn sm" data-receipt="${sid}|${bm}">처리함</button>` })));
  const unpaid = kst().getUTCDate() > 5 ? unpaidRows(m).map(([sid, x]) => ({ sid, text: `${ymLabel(m)} ${won(x.total)}원 미납`, act: `<button class="btn sm" data-copy-bill="${sid}">안내 문구</button>` })) : [];
  const calls = L.filter(s => s.nextCall && s.nextCall <= soon).sort((a, b) => a.nextCall.localeCompare(b.nextCall)).map(s => ({ sid: s.id, text: `연락 예정 ${md(s.nextCall)}${s.nextCall < today() ? ' · 지남' : ''}`, act: `<a class="btn sm" href="#student/${s.id}">카드</a>` }));
  const mk = S.evRecent.filter(e => e.t === '보충' && e.d >= today() && e.d <= shift(today(), 7) && S.students[e.sid]).sort((a, b) => a.d.localeCompare(b.d)).map(e => ({ sid: e.sid, text: `${md(e.d)} (${wd(e.d)}) 보충 · ${e.x}`, act: '' }));
  const winter = L.filter(s => s.winter && s.winter.type === '결제대기').map(s => ({ sid: s.id, text: '윈터스쿨 결제대기', act: `<a class="btn sm" href="#winter">윈터</a>` }));
  const review = L.filter(s => !s.review && s.joined && ago(s.joined) >= 90).map(s => ({ sid: s.id, text: `재원 ${Math.round(ago(s.joined) / 30)}개월 · 네이버 후기 아직`, act: `<button class="btn sm" data-review="${s.id}">받음</button>` }));
  const todo = Object.values(S.todos).filter(t => !t.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')).map(t => ({ sid: t.sid || '', text: `${t.text}${t.due ? ' · ' + md(t.due) : ''}`, act: `<button class="btn sm" data-todo="${t.id}">끝냄</button>`, todo: true }));
  return [
    { k: '직접 적은 할 일', items: todo, note: '위 칸에 적으면 여기 쌓임', urgent: true, keep: true },
    { k: '현금영수증 처리', items: receipt, note: '계좌 · 현금으로 낸 학생', urgent: true },
    { k: '수강료 미납', items: unpaid, note: '매달 6일부터', urgent: true },
    { k: '학부모 연락 (3일 안)', items: calls, note: '학생 카드의 다음 연락일', urgent: true },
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
  <form id="todoForm" class="card row" style="padding:12px 16px"><input type="text" id="tdText" placeholder="할 일 (예: 교재 주문 · 2월 시간표 공지)" style="flex:1;min-width:220px" required><input type="date" id="tdDue"><select id="tdSid"><option value="">학생 없음</option>${live().sort(sortName).map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select><button class="btn dark">적기</button></form>
  <div class="grid g2">${T.map(t => `<section class="card col"><div class="row between"><h2>${t.k} <span class="small">${t.items.length}</span></h2>${t.note ? `<span class="small">${t.note}</span>` : ''}</div>
    ${t.items.length ? `<div class="list">${t.items.slice(0, 30).map(i => `<div><span>${i.sid && S.students[i.sid] ? `<a class="who" href="#student/${i.sid}"><b>${esc(S.students[i.sid].name)}</b><span class="small">${esc(i.text)}</span></a>` : `<b>${esc(i.text)}</b>`}</span>${i.act}</div>`).join('')}</div>` : '<p class="empty">없어요</p>'}</section>`).join('')}</div>`;
};

VIEWS.lms = () => {
  const d = S.testDate, t = S.tests[d] || {}, rows = t.rows || {}, L = byTeacher(live()).sort(sortName);
  const dates = Object.keys(S.tests).sort().reverse().slice(0, 4);
  return head('단어 · 진도', '단어 시험 점수와 신택스 · 단어 교재 진도를 한 표에서 · 칸을 벗어나면 저장', `<input type="date" id="testDate" value="${d}">`) + `
  <div class="row">${teacherSeg()}<span class="sp"></span><label class="f" style="flex-direction:row;align-items:center;gap:8px">시험 이름<input type="text" data-tmeta="title" value="${esc(t.title || '')}" placeholder="예: TEST DAY 단어" style="width:180px"></label><label class="f" style="flex-direction:row;align-items:center;gap:8px">만점<input type="number" data-tmeta="total" value="${esc(t.total || 20)}" style="width:70px"></label></div>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>단어 교재</th><th>${md(d)} 점수</th>${dates.filter(x => x !== d).slice(0, 3).map(x => `<th class="r">${md(x)}</th>`).join('')}<th>신택스</th><th style="width:22%">진도 (강 · 쪽)</th></tr></thead><tbody>
  ${L.map(s => { const past = dates.filter(x => x !== d).slice(0, 3).map(x => { const tt = S.tests[x], v = tt.rows && tt.rows[s.id]; const p = v != null && v !== '' && tt.total ? Math.round(v / tt.total * 100) : null; return `<td data-l="${md(x)}" class="r" style="${p !== null && p < 60 ? 'color:var(--red);font-weight:700' : ''}">${v != null && v !== '' ? esc(v) : '-'}</td>`; }).join('');
    return `<tr><td data-l="학생"><a class="who" href="#student/${s.id}"><b>${esc(s.name)}</b><span class="small">${esc(s.school)} ${esc(s.grade)} · ${esc(s.teacher)}</span></a></td><td data-l="단어">${esc(s.vocab || '-')}</td>
    <td data-l="점수"><input type="number" min="0" style="width:72px" data-score="${s.id}" value="${esc(rows[s.id] ?? '')}"></td>${past}
    <td data-l="신택스"><select data-stu="${s.id}|syntax"><option value="">-</option>${optList((S.meta && S.meta.syntax) || [], s.syntax)}</select></td><td data-l="진도"><input type="text" data-stu="${s.id}|progress" value="${esc(s.progress || '')}"></td></tr>`; }).join('')}
  </tbody></table></div></section>`;
};

VIEWS.cms = () => {
  const C = Object.values(S.contents).sort((a, b) => (b.at || 0) - (a.at || 0)), kinds = ['전체', '교재', '영상', '프린트', '링크'];
  const show = C.filter(c => S.cmsTab === '전체' || c.kind === S.cmsTab);
  const targets = ['재원 전체', ...teachers().map(t => t + ' 반'), ...((S.meta && S.meta.syntax) || []).map(x => '신택스 ' + x), ...Object.keys((S.meta && S.meta.base) || {})];
  return head('자료실', '교재 · 영상 · 프린트를 링크로 모아 두고 반 · 단계별로 보내기 · 파일은 구글드라이브 · 유튜브에 두고 링크만', `<button class="btn dark" data-act="newContent">자료 올리기</button>`) + `
  <div class="seg">${kinds.map(k => `<button data-act="cmsTab" data-v="${k}" class="${S.cmsTab === k ? 'on' : ''}">${k} ${k === '전체' ? C.length : C.filter(c => c.kind === k).length}</button>`).join('')}</div>
  ${show.length ? `<section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>자료</th><th>종류</th><th>받는 학생</th><th class="r">인원</th><th></th></tr></thead><tbody>${show.map(c => { const n = targetOf(c.to).length; return `<tr><td data-l="자료"><b>${esc(c.title)}</b>${c.note ? `<span class="small" style="display:block">${esc(c.note)}</span>` : ''}<a class="small" href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener" style="display:block;overflow-wrap:anywhere">${esc(c.url)}</a></td><td data-l="종류"><span class="pill">${esc(c.kind)}</span></td><td data-l="받는 학생">${esc(c.to)}</td><td data-l="인원" class="r">${n}명</td><td><span class="row" style="gap:4px;justify-content:flex-end"><button class="btn sm" data-send-content="${c.id}">안내 문구</button><button class="btn sm ghost" data-del-content="${c.id}">지움</button></span></td></tr>`; }).join('')}</tbody></table></div></section>` : '<div class="card empty">아직 올린 자료가 없어요 · 오른쪽 위 「자료 올리기」</div>'}
  <datalist id="targets">${targets.map(t => `<option value="${esc(t)}">`).join('')}</datalist>`;
};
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
      <div class="mini"><span>${+m.slice(5)}월 신규 · 퇴원</span><b>${joined} · ${left}</b></div>${bm ? `<div class="mini"><span>${ymLabel(bm)} 수강료 납부</span><b>${won(bpaid / 10000)}만 / ${won(btot / 10000)}만</b></div>` : ''}</div></div>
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
VIEWS.dash = () => {
  const months = Object.keys(S.bills).sort(), cur = ym(today());
  const cnt = months.map(m => ({ m, n: Object.keys(billRows(m)).length, amt: Object.values(billRows(m)).reduce((a, x) => a + (x.total || 0), 0) }));
  const peak = cnt.reduce((a, x) => (x.n > (a ? a.n : -1) ? x : a), null);
  const all = Object.values(S.students), inq = Object.values(S.inq);
  const mset = [...new Set([...months, ...inq.map(q => (q.d || '').slice(0, 7)).filter(Boolean)])].sort().filter(m => m <= nextYm(cur)).slice(-8);
  const joinedBy = m => all.filter(s => (s.joined || '').startsWith(m)).length, leftBy = m => all.filter(s => s.status === '퇴원' && s.exit && (s.exit.d || '').startsWith(m)).length;
  const inqBy = m => inq.filter(q => (q.d || '').startsWith(m)).length;
  const exitCat = {}; all.filter(s => s.status === '퇴원').forEach(s => { const c = (s.exit && s.exit.category) || '기타'; exitCat[c] = (exitCat[c] || 0) + 1; });
  const src = {}; inq.forEach(q => (q.src || '기타').split(',').forEach(x => { x = x.trim() || '기타'; src[x] = (src[x] || 0) + 1; }));
  const reg = inq.filter(q => q.st === '등록').length, consulted = inq.filter(q => q.consulted === 'O' || ['등록', '미등록', '고민중'].includes(q.st)).length;
  const L = live(), stay = all.filter(s => s.status === '퇴원' && s.exit && s.exit.stay).map(s => s.exit.stay);
  const curRow = cnt.find(x => x.m === cur) || cnt[cnt.length - 1] || { n: 0, amt: 0 };
  return head('대시보드', `${months.length ? ymLabel(months[0]) + ' ~ ' + ymLabel(months[months.length - 1]) : ''} · 수강료 표 · 상담 · 퇴원 기록에서 자동 계산`) + `
  <div class="kpis">
    <span class="kpi"><span class="k">재원생 (지금)</span><span class="v"><span class="hl">${L.length}</span><small>명</small></span><span class="s">초 ${L.filter(s => /^초/.test(gradeKey(s))).length} · 중 ${L.filter(s => /^중/.test(gradeKey(s))).length} · 고 ${L.filter(s => /^고/.test(gradeKey(s))).length}</span></span>
    <span class="kpi"><span class="k">올해 최고</span><span class="v">${peak ? peak.n : 0}<small>명</small></span><span class="s">${peak ? ymLabel(peak.m) + ' 청구 기준' : '-'}</span></span>
    <span class="kpi"><span class="k">${ymLabel(cur)} 신규 · 퇴원</span><span class="v">${joinedBy(cur)}<small>· ${leftBy(cur)}</small></span><span class="s">등록일 · 퇴원일 기준</span></span>
    <span class="kpi"><span class="k">상담 → 등록</span><span class="v">${inq.length ? Math.round(reg / inq.length * 100) : 0}<small>%</small></span><span class="s">문의 ${inq.length} · 상담 ${consulted} · 등록 ${reg}</span></span>
    <span class="kpi"><span class="k">${ymLabel(curRow.m || cur)} 수강료</span><span class="v" style="font-size:19px">${won(curRow.amt / 10000)}<small>만원</small></span><span class="s">${curRow.n}명 청구</span></span>
  </div>
  <div class="grid g2">
    <section class="card col"><div class="row between"><h2>달별 재원생</h2><span class="small">그달 수강료를 청구한 학생 수 · 노랑 = 최고</span></div>${bars(cnt.map(x => ({ l: ymLabel(x.m), v: x.n, hl: peak && x.m === peak.m })), { label: '달별 재원생' })}</section>
    <section class="card col"><div class="row between"><h2>달별 수강료</h2><span class="small">청구 합계 · 만원</span></div>${bars(cnt.map(x => ({ l: ymLabel(x.m), v: x.amt, t: won(x.amt / 10000), hl: x.m === cur })), { label: '달별 수강료' })}</section>
    <section class="card col"><div class="row between"><h2>달별 문의 · 등록 · 퇴원</h2><span class="small">상담 시트 · 등록일 · 퇴원일</span></div>
      <div class="scroll"><table><thead><tr><th>달</th>${mset.map(m => `<th class="r">${ymLabel(m)}</th>`).join('')}</tr></thead><tbody>
      <tr><td>문의</td>${mset.map(m => `<td class="r num">${inqBy(m) || '-'}</td>`).join('')}</tr>
      <tr><td>등록</td>${mset.map(m => `<td class="r num">${joinedBy(m) || '-'}</td>`).join('')}</tr>
      <tr><td>퇴원</td>${mset.map(m => `<td class="r num" style="color:${leftBy(m) ? 'var(--red)' : 'inherit'}">${leftBy(m) || '-'}</td>`).join('')}</tr>
      <tr><td>재원 (청구)</td>${mset.map(m => { const c = cnt.find(x => x.m === m); return `<td class="r num">${c ? c.n : '-'}</td>`; }).join('')}</tr>
      </tbody></table></div></section>
    <section class="card col"><div class="row between"><h2>들어온 경로</h2><span class="small">문의 ${inq.length}건</span></div>${hbars(src, inq.length)}</section>
    <section class="card col"><div class="row between"><h2>퇴원 사유</h2><span class="small">퇴원 ${all.length - L.length}명${stay.length ? ' · 재원 기간 기록 ' + stay.length + '명' : ''}</span></div>${hbars(exitCat, all.length - L.length)}</section>
    <section class="card col"><div class="row between"><h2>담당 · 요금 구분</h2><span class="small">지금 재원</span></div>${hbars(Object.fromEntries(teachers().map(t => [t + ' 선생님', L.filter(s => s.teacher === t).length])), L.length)}<div style="height:6px"></div>${hbars(L.reduce((o, s) => (o[s.gcode || '미정'] = (o[s.gcode || '미정'] || 0) + 1, o), {}), L.length)}</section>
  </div>
  <p class="note">6 ~ 11월은 시트의 달별 수강료 탭을 그대로 가져온 것이라 납부 여부는 「납부」로 들어가 있어요 · 12월부터는 이 도구에서 납부 표시한 대로</p>`;
};

VIEWS.today = () => {
  const L = live(), dayName = wd(today()), todays = L.filter(s => (s.days || []).includes(dayName));
  const att = S.att[today()] || {}, checked = todays.filter(s => att.marks && att.marks[s.id]).length;
  const flagged = L.map(s => [s, signals(s)]).filter(x => x[1].length >= 2).sort((a, b) => b[1].length - a[1].length);
  const unpaid = unpaidRows(), ex = examDays().filter(e => e.dd !== null && e.dd >= 0 && e.dd <= 21);
  const inqOpen = Object.values(S.inq).filter(q => INQ_COLS.includes(q.st)).sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  const due = Object.values(S.students).filter(s => s.status === '재원' && s.nextCall && s.nextCall <= today());
  return head(`${+today().slice(5, 7)}월 ${+today().slice(8)}일 ${dayName}요일`, `오늘 수업 ${todays.length}명 · 먼저 볼 학생 ${flagged.length}명`, `<a class="btn" href="#att">출결 체크</a><button class="btn dark" data-act="newInq">새 문의</button>`) + `
  ${dashboard()}
  <div class="kpis">
    <a class="kpi" href="#admin"><span class="k">행정 할 일</span><span class="v">${adminTasks().filter(t => t.urgent).reduce((a, t) => a + t.items.length, 0)}<small>건</small></span><span class="s">현금영수증 · 연락 · 보충</span></a>
    <a class="kpi" href="#att"><span class="k">오늘 출결</span><span class="v">${checked}<small>/ ${todays.length}</small></span><span class="s">${dayName}요일 수업 학생</span></a>
    ${S.month > ym(today()) ? (() => { const v = Object.values(billRows(S.month)), p = v.filter(x => x.paid).length; return `<a class="kpi" href="#pay"><span class="k">${ymLabel(S.month)} 수강료 납부</span><span class="v">${p}<small>/ ${v.length}</small></span><span class="s">청구 ${won(v.reduce((a, x) => a + (x.total || 0), 0))}원</span></a>`; })()
      : `<a class="kpi ${unpaid.length ? 'bad' : ''}" href="#pay"><span class="k">${ymLabel(S.month)} 미납</span><span class="v">${unpaid.length}<small>명</small></span><span class="s">${won(unpaid.reduce((a, [, x]) => a + x.total, 0))}원</span></a>`}
    <a class="kpi" href="#inq"><span class="k">진행 중 문의</span><span class="v">${inqOpen.length}<small>건</small></span><span class="s">새 문의 ${inqOpen.filter(q => q.st === '새 문의').length}</span></a>
    <span class="kpi ${flagged.length ? 'bad' : ''}"><span class="k">먼저 볼 학생</span><span class="v">${flagged.length}<small>명</small></span><span class="s">신호 2개 이상</span></span>
  </div>
  <div class="split">
    <section class="card col"><div class="row between"><h2>먼저 볼 학생</h2><span class="small">결석 · 숙제 · 미납 · 상담 30일 · 윈터 결제대기</span></div>
      ${flagged.length ? `<div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>담당</th><th>걸린 신호</th></tr></thead><tbody>${flagged.slice(0, 15).map(([s, r]) => `<tr class="click" data-open="${s.id}"><td data-l="학생">${who(s)}</td><td data-l="담당">${esc(s.teacher)}</td><td data-l="신호">${pillsOf(r)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">신호 두 개 이상 걸린 학생이 없어요</p>'}
    </section>
    <div class="col">
      ${due.length ? `<section class="card col"><h2>오늘 연락할 학부모</h2><div class="list">${due.map(s => `<div><span>${who(s)}</span><button class="btn sm" data-open="${s.id}">카드 열기</button></div>`).join('')}</div></section>` : ''}
      <section class="card col"><h2>다가오는 시험</h2>${ex.length ? `<div class="list">${ex.map(e => `<div><span>${esc(e.school)} · ${esc(e.label)}</span><b style="color:${e.dd <= 7 ? 'var(--red)' : 'inherit'}">D-${e.dd}</b></div>`).join('')}</div>` : '<p class="empty">3주 안에 시험이 없어요</p>'}<a class="small" href="#exams">학교별 범위 보기</a></section>
      <section class="card col"><h2>진행 중 문의</h2>${inqOpen.length ? `<div class="list">${inqOpen.slice(0, 6).map(q => `<div><span><b>${esc(q.name || q.who)}</b> <span class="small">${esc(q.school || '')} · ${esc(q.src || '')}</span></span><span class="pill">${esc(q.st)}</span></div>`).join('')}</div>` : '<p class="empty">진행 중인 문의가 없어요</p>'}</section>
    </div>
  </div>`;
};

VIEWS.students = () => {
  const all = Object.values(S.students), q = S.q.trim();
  let L = all.filter(s => S.stuTab === '전체' || s.status === S.stuTab);
  L = byTeacher(L).filter(s => !q || (s.name + s.school + s.grade + (s.parentPhone || '')).includes(q)).sort(sortName);
  const bm = billRows(S.month);
  return head('학생', `재원 ${live().length}명 · 퇴원 ${all.length - live().length}명 · 줄을 누르면 학생 카드`, `<button class="btn dark" data-act="newStu">새 학생</button>`) + `
  <div class="row between"><div class="row">${teacherSeg()}<div class="seg">${['재원', '퇴원', '전체'].map(t => `<button data-act="stuTab" data-v="${t}" class="${S.stuTab === t ? 'on' : ''}">${t}</button>`).join('')}</div></div>
  <input type="search" id="q" placeholder="이름 · 학교 · 번호" value="${esc(S.q)}" style="min-width:220px"></div>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>담당 · 요일</th><th>요금</th><th>신택스 · 단어</th><th class="r">${ymLabel(S.month)} 수강료</th><th>윈터</th></tr></thead><tbody>
  ${L.map(s => { const b = bm[s.id]; return `<tr class="click" data-open="${s.id}"><td data-l="학생">${who(s)}${s.status !== '재원' ? ' <span class="pill p-red">퇴원</span>' : ''}</td><td data-l="담당">${esc(s.teacher || '-')} · ${dayStr(s) || '-'}</td><td data-l="요금">${esc(s.gcode || '-')}${s.famDisc ? ' <span class="pill p-info">가족</span>' : ''}</td><td data-l="신택스">${[s.syntax, s.vocab].filter(Boolean).map(esc).join(' · ') || '<span class="small">-</span>'}</td><td data-l="수강료" class="r num">${b ? won(b.total) + (b.paid ? ' <span class="pill p-grn">납부</span>' : '') : '-'}</td><td data-l="윈터">${s.winter && s.winter.type ? `<span class="pill ${/하프|풀/.test(s.winter.type) ? 'p-grn' : s.winter.type === '결제대기' ? 'p-amb' : ''}">${esc(s.winter.type)}</span>` : '-'}</td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">맞는 학생이 없어요</td></tr>'}
  </tbody></table></div></section>`;
};

VIEWS.student = () => {
  const s = S.students[S.sel]; if (!s) return VIEWS.students();
  const b = billRows(S.month)[s.id], sig = s.status === '재원' ? signals(s) : [];
  const att = recentAtt(s.id), inq = s.inq && S.inq[s.inq], prof = s.profile || {};
  const clsHw = (d, j) => j.hw && j.hw[s.teacher] && (s.days || []).includes(wd(d)) ? j.hw[s.teacher] : '';
  const jr = Object.entries(S.journal).filter(([d, j]) => { const x = (j.rows || {})[s.id]; return (x && (x.hw || x.prog || x.memo)) || clsHw(d, j); }).sort((a, b2) => b2[0].localeCompare(a[0])).slice(0, 8);
  const ev = [...S.stuEv].sort((a, b2) => (b2.d || '').localeCompare(a.d || '') || (b2.at || 0) - (a.at || 0));
  return `<a class="small" href="#students">← 학생 목록</a>` + head(`${esc(s.name)} <span style="font-size:15px;font-weight:600;color:var(--sub)">${esc(s.school)} ${esc(s.grade)}</span>`,
    `${esc(s.teacher || '담당 없음')} · ${dayStr(s, '·') || '요일 없음'} · ${esc(s.gcode || '')} ${s.famDisc ? '· 가족 할인' : ''} · 출결번호 ${esc(s.no || '-')}`,
    `<a class="btn" href="${PLANT}" target="_blank" rel="noopener">PLAN·T에서 보기</a><button class="btn" data-act="editStu" data-v="${s.id}">정보 고치기</button>${s.status === '재원' ? `<button class="btn danger" data-act="exitStu" data-v="${s.id}">퇴원 처리</button>` : `<button class="btn" data-act="reStu" data-v="${s.id}">재등록</button>`}`) + `
  ${sig.length ? `<div class="card row" style="padding:12px 16px">${pillsOf(sig)}</div>` : ''}
  ${s.status === '퇴원' && s.exit ? `<div class="card col" style="background:var(--redbg);border-color:transparent"><b>퇴원 ${esc(s.exit.d || s.exit.month || '')} · ${esc(s.exit.category || '')}</b><p class="x" style="white-space:pre-wrap">${esc(s.exit.reason || '')}</p>${s.exit.fix ? `<p class="small">개선할 점 · ${esc(s.exit.fix)}</p>` : ''}</div>` : ''}
  <div class="split">
    <section class="card col"><div class="row between"><h2>기록 한 줄</h2><span class="small">문의 · 등록 · 상담 · 결석 · 결제 · 퇴원</span></div>
      <form id="evForm" class="col" style="gap:8px"><div class="row"><select id="evT"><option>상담</option><option>학부모 연락</option><option>메모</option></select><input type="date" id="evD" value="${today()}"><label class="ck"><span class="small">다음 연락</span><input type="date" id="evNext" value="${s.nextCall || ''}"></label></div>
      <textarea id="evX" placeholder="이야기한 것 · 학부모님이 알려 주신 것" required></textarea><button class="btn dark" style="align-self:flex-end">남기기</button></form>
      ${ev.length ? `<ul class="tl">${ev.map(e => `<li><span class="d">${esc(dshort(e.d))}</span><span class="x"><span class="pill ${{ 퇴원: 'p-red', 결석: 'p-red', 등록: 'p-grn', 결제: 'p-grn', 상담: 'p-info', '학부모 연락': 'p-info' }[e.t] || ''}">${esc(e.t)}</span> ${esc(e.x)}${e.by ? ` <span class="small">· ${esc(e.by)}</span>` : ''}</span></li>`).join('')}</ul>` : '<p class="empty">기록이 없어요</p>'}
    </section>
    <div class="col">
      <section class="card col"><h2>연락</h2><div class="list"><div><span>보호자</span><span class="row"><b>${esc(s.parentPhone || '-')}</b>${s.parentPhone ? `<button class="btn sm" data-copy="${esc(s.parentPhone)}">복사</button>` : ''}</span></div>${s.src ? `<div><span>들어온 경로</span><b>${esc(s.src)}</b></div>` : ''}${s.joined ? `<div><span>등록일</span><b>${esc(s.joined)}</b></div>` : ''}</div></section>
      <section class="card col"><h2>${ymLabel(S.month)} 수강료</h2>${b ? `<div class="list"><div><span>${esc(b.sessions)}회 × ${won(b.base / 8)}${b.disc ? ' − ' + won(b.disc) : ''}</span><b>${won(b.total)}원</b></div><div><span>상태</span>${b.paid ? `<span class="pill p-grn">납부 ${esc(b.method || '')} ${md(b.paidAt)}</span>` : '<span class="pill p-amb">미납</span>'}</div>${b.note ? `<div><span class="small">${esc(b.note)}</span></div>` : ''}</div><button class="btn sm" data-copy-bill="${s.id}" style="align-self:flex-start">수강료 안내 문구 복사</button>` : '<p class="empty">이번 달 청구가 없어요</p>'}</section>
      <section class="card col"><h2>최근 출결 · 30일</h2>${att.length ? `<div class="pills">${att.map(([d, v]) => `<span class="pill ${v === '결석' ? 'p-red' : v === '지각' ? 'p-amb' : v === '보충' ? 'p-info' : ''}">${md(d)} ${esc(v)}</span>`).join('')}</div>` : '<p class="empty">체크한 출결이 없어요</p>'}</section>
      <section class="card col"><h2>최근 수업일지</h2>${jr.length ? `<div class="list">${jr.map(([d, j]) => { const x = (j.rows || {})[s.id] || {}, ch = clsHw(d, j); return `<div style="display:block"><div class="row between"><b>${md(d)} (${wd(d)})</b>${x.hw ? `<span class="pill ${hwCls(x.hw)}">${esc(x.hw)}</span>` : ''}</div>${ch ? `<p class="small" style="white-space:pre-wrap">숙제 · ${esc(ch)}</p>` : ''}${x.prog ? `<p class="small">진도 · ${esc(x.prog)}</p>` : ''}${x.memo ? `<p class="small">${esc(x.memo)}</p>` : ''}</div>`; }).join('')}</div>` : '<p class="empty">2주 안에 쓴 수업일지가 없어요</p>'}</section>
      <section class="card col"><h2>학생 정보</h2><div class="list">
        <div><span>신택스</span><b>${esc(s.syntax || '-')}${s.progress ? ' · ' + esc(s.progress) : ''}</b></div><div><span>단어</span><b>${esc(s.vocab || '-')}</b></div>
        <div><span>단어 시험</span><b>${testsOf(s.id).slice(0, 4).map(t => `<span style="color:${t.pct < 60 ? 'var(--red)' : 'inherit'}">${md(t.d)} ${t.score}/${t.total}</span>`).join(' · ') || '-'}</b></div>
        <div><span>윈터스쿨</span><b>${esc((s.winter && s.winter.type) || '-')}${s.winter && s.winter.reason ? ' · ' + esc(s.winter.reason) : ''}</b></div>
        <div><span>네이버 후기</span><b>${s.review ? '작성함' : '아직'}</b></div>
        ${Object.entries(prof).map(([k, v]) => `<div style="display:block"><span class="small">${esc(k)}</span><p style="white-space:pre-wrap">${esc(v)}</p></div>`).join('')}
      </div></section>
      ${inq ? `<section class="card col"><h2>처음 상담 (${esc(inq.d || '')})</h2><div class="list">${[['구분', inq.who], ['상담', inq.by], ['레벨테스트', inq.test], ['이전 학원', inq.prevAcademy], ['목표', inq.goal]].filter(x => x[1]).map(([k, v]) => `<div><span>${k}</span><b style="text-align:right;white-space:pre-wrap">${esc(v)}</b></div>`).join('')}</div>${inq.call ? `<p class="small" style="white-space:pre-wrap">${esc(inq.call)}</p>` : ''}${inq.face ? `<p class="small" style="white-space:pre-wrap">${esc(inq.face)}</p>` : ''}</section>` : ''}
    </div>
  </div>`;
};

VIEWS.att = () => {
  const d = S.date, dn = wd(d), a = S.att[d] || {}, m = a.marks || {};
  const all = byTeacher(live()), isDay = s => (s.days || []).includes(dn), todays = all.filter(isDay);
  const L = (S.attScope === '전체' ? all : all.filter(s => isDay(s) || m[s.id])).sort((a, b) => (isDay(b) - isDay(a)) || sortName(a, b)), done = L.filter(s => m[s.id]).length;
  const absent = L.filter(s => m[s.id] === '결석');
  return head(`출결 · ${md(d)} (${dn})`, `누를 때마다 출석 → 결석 → 지각 → 보충 → 비움 · ${done} / ${L.length} 체크 · ${dn}요일 수업 학생이 맨 앞`, `<input type="date" id="attDate" value="${d}">`) + `
  <div class="row">${teacherSeg()}${scopeSeg(all.length, todays.length, dn)}<span class="sp"></span>${todays.length ? `<button class="btn" data-act="allPresent">${dn}요일 수업 학생 모두 출석</button>` : ''}</div>
  ${L.length ? `<div class="att">${L.map(s => `<button data-att="${s.id}"><span class="who"><b>${esc(s.name)}</b><span class="small">${esc(s.school)} ${esc(s.grade)} · ${esc(s.teacher)} · ${dayStr(s) || '요일 미정'}</span></span><span class="s ${attCls(m[s.id])}">${esc(m[s.id] || '체크')}</span></button>`).join('')}</div>` : `<div class="card empty">${dn}요일 수업 학생이 없어요 · 「전체」를 누르면 모두 보여요</div>`}
  ${absent.length ? `<section class="card col"><h2>결석 ${absent.length}명 — 보충 · 안내</h2><div class="list">${absent.map(s => `<div><span>${who(s)}</span><span class="row"><button class="btn sm" data-copy="${esc(`[영어발전소] ${s.name} 학생이 오늘(${md(d)}) 수업에 출석하지 않았습니다. 보충 일정은 따로 안내드리겠습니다.`)}">결석 안내 복사</button><button class="btn sm" data-act="makeup" data-v="${s.id}">보충 잡기</button></span></div>`).join('')}</div></section>` : ''}`;
};

VIEWS.journal = () => {
  const d = S.date, dn = wd(d), j = (S.journal[d] && S.journal[d].rows) || {};
  const all = byTeacher(live()), isDay = s => (s.days || []).includes(dn);
  const L = (S.attScope === '전체' ? all : all.filter(s => isDay(s) || j[s.id])).sort((a, b) => (isDay(b) - isDay(a)) || sortName(a, b));
  const hwT = (S.journal[d] && S.journal[d].hw) || {}, tl = [...new Set(all.filter(isDay).map(s => s.teacher).filter(Boolean))];
  return head(`수업일지 · 숙제 · ${md(d)} (${dn})`, `반 숙제는 한 번만 쓰면 그날 수업 학생 모두에게 들어감 · 학생 칸은 완료 → 부분 → 미완`, `<input type="date" id="attDate" value="${d}">`) + `
  <div class="row">${teacherSeg()}${scopeSeg(all.length, all.filter(isDay).length, dn)}</div>
  ${tl.length ? `<div class="grid g2">${tl.map(t => { const v = hwT[t] || ''; return `<section class="card col"><div class="row between"><h2>${esc(t)} 반 숙제 <span class="small">${all.filter(s => isDay(s) && s.teacher === t).length}명</span></h2><span class="row">${!v && prevHw(d, t) ? `<button class="btn sm" data-act="hwPrev" data-v="${esc(t)}">지난 수업 숙제 불러오기</button>` : ''}${v ? `<button class="btn sm" data-copy="${esc(hwMsg(d, v))}">카톡 문구 복사</button>` : ''}</span></div><textarea data-jhw="${esc(t)}" rows="3" placeholder="예: 신택스 3강 복습 · 단어 Day 12 · 워크북 20~23쪽">${esc(v)}</textarea></section>`; }).join('')}</div>` : ''}
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>숙제</th><th style="width:30%">진도</th><th style="width:36%">메모</th></tr></thead><tbody>
  ${L.map(s => { const r = j[s.id] || {}; return `<tr><td data-l="학생">${who(s)}${isDay(s) ? ' <span class="pill p-info">오늘 수업</span>' : ''}</td><td data-l="숙제"><button class="hwb ${hwCls(r.hw)}" data-hw="${s.id}">${esc(r.hw || '—')}</button></td><td data-l="진도"><input type="text" data-j="${s.id}|prog" value="${esc(r.prog || '')}" placeholder="${esc(s.syntax ? '신택스 ' + s.syntax : '')}"></td><td data-l="메모"><input type="text" data-j="${s.id}|memo" value="${esc(r.memo || '')}"></td></tr>`; }).join('') || `<tr><td colspan="4" class="empty">${dn}요일 수업 학생이 없어요</td></tr>`}
  </tbody></table></div></section>`;
};

VIEWS.inq = () => {
  const all = Object.values(S.inq).sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  const consulted = all.filter(q => q.consulted === 'O' || ['등록', '미등록', '고민중'].includes(q.st)).length, reg = all.filter(q => q.st === '등록').length;
  const src = {}; all.forEach(q => (q.src || '기타').split(',').forEach(x => { x = x.trim() || '기타'; src[x] = (src[x] || 0) + 1; }));
  const via = {}; all.forEach(q => { if (q.via) via[q.via] = (via[q.via] || 0) + 1; }); const nVia = Object.values(via).reduce((a, b) => a + b, 0);
  const tabs = ['진행 중', '등록', '미등록'];
  const list = S.inqTab === '진행 중' ? null : all.filter(q => q.st === S.inqTab);
  return head('문의 · 상담', `전체 ${all.length}건 · 상담 ${consulted}건 · 등록 ${reg}건 (${all.length ? Math.round(reg / all.length * 100) : 0}%)`, `<button class="btn dark" data-act="newInq">새 문의</button>`) + `
  <section class="card col"><h2>들어온 경로</h2><div class="col" style="gap:8px">${Object.entries(src).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `<div style="display:grid;grid-template-columns:120px minmax(0,1fr) 40px;gap:10px;align-items:center"><span class="small">${esc(k)}</span><div class="bar"><i style="width:${Math.round(n / all.length * 100)}%"></i></div><b style="text-align:right">${n}</b></div>`).join('')}</div>${nVia ? `<h2 style="margin-top:6px">연락 방법 <span class="small">${nVia}건</span></h2>${hbars(via, nVia)}` : ''}</section>
  <div class="seg">${tabs.map(t => `<button data-act="inqTab" data-v="${t}" class="${S.inqTab === t ? 'on' : ''}">${t} ${t === '진행 중' ? all.filter(q => INQ_COLS.includes(q.st)).length : all.filter(q => q.st === t).length}</button>`).join('')}</div>
  ${list ? `<section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>날짜</th><th>이름</th><th>경로</th><th>상담</th><th>신택스 · 단어</th></tr></thead><tbody>${list.map(q => `<tr class="click" data-inq="${q.id}"><td data-l="날짜">${esc(q.d)}</td><td data-l="이름"><b>${esc(q.name)}</b> <span class="small">${esc(q.school || '')}</span></td><td data-l="경로">${esc(q.src || '-')}</td><td data-l="상담">${esc(q.by || '-')}</td><td data-l="신택스">${esc(q.syntax || '-')} · ${esc(q.vocab || '-')}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">없어요</td></tr>'}</tbody></table></div></section>`
    : `<div class="scroll"><div class="kan">${INQ_COLS.map(c => { const xs = all.filter(q => q.st === c); return `<div class="colm"><h3>${c} <span class="small">${xs.length}</span></h3>${xs.map(q => `<button class="it" data-inq="${q.id}"><b>${esc(q.name || q.who)}</b><span class="small">${esc(q.d)} · ${esc(q.school || '')} · ${esc(q.src || '')}</span>${q.when ? `<span class="small">상담 ${esc(q.when)}</span>` : ''}</button>`).join('') || '<span class="small" style="padding:4px">없음</span>'}</div>`; }).join('')}</div></div>`}`;
};

VIEWS.exit = () => {
  const X = Object.values(S.students).filter(s => s.status === '퇴원').sort((a, b) => ((b.exit && b.exit.d) || '').localeCompare((a.exit && a.exit.d) || ''));
  const cat = {}; X.forEach(s => { const c = (s.exit && s.exit.category) || '기타'; cat[c] = (cat[c] || 0) + 1; });
  return head('퇴원', `퇴원 ${X.length}명 · 학생 카드의 「퇴원 처리」에서 사유를 고르면 여기 쌓임`) + `
  <section class="card col"><h2>퇴원 사유</h2><div class="col" style="gap:8px">${Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div style="display:grid;grid-template-columns:170px minmax(0,1fr) 40px;gap:10px;align-items:center"><span class="small">${esc(k)}</span><div class="bar"><i style="width:${Math.round(n / X.length * 100)}%"></i></div><b style="text-align:right">${n}</b></div>`).join('') || '<p class="empty">퇴원 기록이 없어요</p>'}</div></section>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>퇴원</th><th>담당 · 커리큘럼</th><th>재원</th><th>사유</th><th>개선할 점</th></tr></thead><tbody>
  ${X.map(s => { const e = s.exit || {}; return `<tr class="click" data-open="${s.id}"><td data-l="학생">${who(s)}</td><td data-l="퇴원">${esc(e.d || e.month || '')}<br><span class="pill p-red">${esc(e.category || '')}</span></td><td data-l="담당">${esc(s.teacher || '')} · ${esc(s.syntax || '-')}</td><td data-l="재원">${esc(e.stay || '-')}</td><td data-l="사유" style="max-width:320px;white-space:pre-wrap">${esc(e.reason || '')}</td><td data-l="개선" style="max-width:240px;white-space:pre-wrap">${esc(e.fix || '')}</td></tr>`; }).join('')}
  </tbody></table></div></section>`;
};

VIEWS.pay = () => {
  const m = S.month, rows = billRows(m), L = byTeacher(Object.values(S.students).filter(s => rows[s.id] || (s.status === '재원' && S.bills[m]))).sort(sortName);
  const vals = Object.entries(rows).filter(([sid]) => S.students[sid]), tot = vals.reduce((a, [, x]) => a + (x.total || 0), 0), paid = vals.filter(([, x]) => x.paid);
  const ks = Object.keys(S.bills), last = [...ks, ym(today())].sort().pop();
  const months = [...new Set([...ks, m, nextYm(last)])].sort().slice(-4);
  return head(`${ymLabel(m)} 수강료`, `월 8회 기준 요금 ÷ 8 × 수업 횟수 − 가족 할인 · 횟수 · 메모는 칸에서 바로 고침`, `${months.map(x => `<button class="btn ${x === m ? 'dark' : ''}" data-act="month" data-v="${esc(x)}">${ymLabel(x)}</button>`).join('')}`) + `
  ${S.bills[m] ? `<div class="kpis">
    <span class="kpi"><span class="k">청구</span><span class="v">${vals.length}<small>명</small></span><span class="s">${won(tot)}원</span></span>
    <span class="kpi"><span class="k">납부</span><span class="v"><span class="hl">${paid.length}</span><small>명</small></span><span class="s">${won(paid.reduce((a, [, x]) => a + x.total, 0))}원</span></span>
    <span class="kpi ${vals.length - paid.length ? 'bad' : ''}"><span class="k">미납</span><span class="v">${vals.length - paid.length}<small>명</small></span><span class="s">${won(tot - paid.reduce((a, [, x]) => a + x.total, 0))}원</span></span>
    <span class="kpi"><span class="k">수업 횟수</span><span class="v" style="font-size:17px">${(() => { const c = [...new Set(live().map(s => (s.days || []).join('·')).filter(Boolean))].sort(); return (c.length ? c : ['월·수', '화·목']).slice(0, 4).map(k => esc(k) + ' ' + sessionsIn(m, k.split('·'))).join(' · '); })()}</span><span class="s">공휴일 ${((S.meta.holidays || []).filter(h => h.startsWith(m))).length}일 뺌</span></span>
    <span class="kpi"><span class="k">요금 (8회)</span><span class="v" style="font-size:14px;white-space:normal">${Object.entries(S.meta.base || {}).map(([k, v]) => esc(k) + ' ' + won(v / 1000) + '천').join(' · ')}</span></span>
  </div>
  <div class="row">${teacherSeg()}<span class="sp"></span><button class="btn" data-act="copyUnpaid">미납 명단 복사</button><button class="btn" data-act="syncBill">재원생 빠진 줄 채우기</button></div>
  <section class="card" style="padding:8px 16px"><div class="scroll"><table class="stack"><thead><tr><th>학생</th><th>담당 · 요일</th><th class="r">횟수</th><th class="r">기준</th><th class="r">할인</th><th class="r">수강료</th><th>납부</th><th>현금영수증</th><th style="width:20%">메모</th><th></th></tr></thead><tbody>
  ${L.map(s => { const x = rows[s.id]; if (!x) return `<tr><td data-l="학생">${who(s)}</td><td colspan="8" class="small">청구 없음 · 「재원생 빠진 줄 채우기」</td></tr>`; return `<tr><td data-l="학생"><a href="#student/${s.id}" class="who"><b>${esc(s.name)}</b><span class="small">${esc(s.school)} ${esc(s.grade)}${s.status !== '재원' ? ' · 퇴원' : ''}</span></a></td><td data-l="담당">${esc(s.teacher)} · ${dayStr(s)}</td>
    <td data-l="횟수" class="r"><input type="number" min="0" max="31" style="width:64px" data-bill="${s.id}|sessions" value="${esc(x.sessions)}"></td><td data-l="기준" class="r">${won(x.base)}</td><td data-l="할인" class="r">${x.disc ? won(x.disc) : '-'}</td><td data-l="수강료" class="r num">${won(x.total)}</td>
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
  ${show.map(s => { const x = s.winter || {}; return `<tr><td data-l="학생"><a href="#student/${s.id}" class="who"><b>${esc(s.name)}</b><span class="small">${esc(s.school)} ${esc(s.grade)}</span></a></td><td data-l="담당">${esc(s.teacher)}</td><td data-l="신청"><select data-win="${s.id}|type"><option value="">미정</option>${types.map(t => `<option ${x.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></td><td data-l="금액" class="r num">${/하프|풀/.test(x.type || '') ? won(x.amount || w[x.type]) : '-'}</td><td data-l="이유"><input type="text" data-win="${s.id}|reason" value="${esc(x.reason || '')}"></td></tr>`; }).join('') || '<tr><td colspan="5" class="empty">없어요</td></tr>'}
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

let kbuf = '', kmode = 'in', kmsg = '', kpick = [];
VIEWS.kiosk = () => `<div class="kiosk"><div class="row between"><button class="btn sm ghost" data-act="kioskExit">← 나가기</button><span class="small">${md(today())} (${wd(today())})</span></div>
  <h1>등원 · 하원</h1><p class="small">보호자 휴대폰 뒷 4자리를 누르세요</p>
  <div class="seg" style="align-self:center"><button class="${kmode === 'in' ? 'on' : ''}" data-km="in">등원</button><button class="${kmode === 'out' ? 'on' : ''}" data-km="out">하원</button></div>
  <div class="disp">${kbuf.padEnd(4, '·')}</div>
  ${kpick.length ? `<div class="col" style="gap:6px"><p class="small">같은 번호 학생이 ${kpick.length}명이에요 · 이름을 눌러 주세요</p>${kpick.map(s => `<button class="btn" data-kpick="${s.id}">${esc(s.name)} · ${esc(s.school)} ${esc(s.grade)}</button>`).join('')}</div>`
    : `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '지움', 0, '확인'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>`}
  ${kmsg}</div>`;

VIEWS.settings = () => {
  if (!isOwner()) return head('설정', '원장 계정만 볼 수 있어요');
  const m = S.meta || {};
  return head('설정 · 가져오기', '요금 · 공휴일 · 선생님 · 자료 가져오기') + `
  <section class="card col"><h2>자료 가져오기</h2><p class="note">영어발전소 시트에서 만든 가져오기 파일(JSON)을 고르면 학생 · 기록 · 상담 · 수강료 · 시험 일정이 한 번에 들어갑니다. 같은 번호의 학생은 덮어씁니다. 이미 쓰던 출결 · 수업일지는 그대로 둡니다.</p>
  <div class="row"><input type="file" id="importFile" accept=".json,application/json"><b id="importMsg">${esc(S.importMsg || '')}</b></div></section>
  ${S.meta ? `<section class="card col"><h2>기본값</h2><div class="grid g2">
    ${Object.entries(m.base || {}).map(([k, v]) => `<label class="f">${esc(k)} 월 8회 요금<input type="number" step="1000" data-meta="base.${esc(k)}" value="${esc(v)}"></label>`).join('')}
    <label class="f">가족 할인 (원)<input type="number" step="1000" data-meta="famDisc" value="${esc(m.famDisc || 0)}"></label>
    <label class="f">하프윈터 (원)<input type="number" step="10000" data-meta="winter.하프윈터" value="${esc((m.winter || {})['하프윈터'] || 0)}"></label>
    <label class="f">풀윈터 (원)<input type="number" step="10000" data-meta="winter.풀윈터" value="${esc((m.winter || {})['풀윈터'] || 0)}"></label>
    <label class="f">담당 선생님 (쉼표로)<input type="text" data-meta="teachers" value="${esc((m.teachers || []).join(', '))}"></label>
    <label class="f">결제 링크 (결제선생 · 카드 결제 주소)<input type="text" data-metat="payLink" value="${esc(m.payLink || '')}" placeholder="https://"></label>
    <label class="f">출결 태블릿 나가기 번호 (4자리 · 비우면 바로 나감)<input type="text" inputmode="numeric" maxlength="4" data-metat="kioskPin" value="${esc(m.kioskPin || '')}"></label>
    <label class="f">계좌 안내<input type="text" data-metat="bankInfo" value="${esc(m.bankInfo || '')}" placeholder="은행 · 계좌번호 · 예금주"></label>
    <label class="f">공휴일 (YYYY-MM-DD 쉼표로)<input type="text" data-meta="holidays" value="${esc((m.holidays || []).join(', '))}"></label>
  </div></section>` : ''}`;
};

// ---------- 저장 ----------
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2200); }
async function save(fn, ok) { try { await fn(); if (ok) toast(ok); } catch (e) { console.error(e); toast('저장하지 못했어요 · 인터넷과 로그인 상태를 확인해 주세요'); } }
const by = () => (S.user && S.user.name) || '';
function addEvent(sid, t, x, d = today()) { const id = newId('e'); return st.set(`${B}/events/${id}`, { sid, t, x, d, by: by(), at: Date.now() }).then(() => id); }
async function copy(t) {
  try { await navigator.clipboard.writeText(t); toast('복사했어요'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('복사했어요'); } catch (e2) { toast('복사하지 못했어요'); } ta.remove(); }
}
function billText(s, m = S.month) {
  const x = billRows(m)[s.id]; if (!x) return '';
  const link = (S.meta && S.meta.payLink) || '';
  return `[영어발전소] ${s.name} 학생 ${ymLabel(m)} 수강료 안내\n${ymLabel(m)} 수업 ${x.sessions}회 · ${won(x.total)}원${x.disc ? ` (가족 할인 ${won(x.disc)}원 포함)` : ''}${x.note ? '\n' + x.note : ''}${link ? '\n결제 · ' + link : ''}${(S.meta && S.meta.bankInfo) ? '\n계좌 · ' + S.meta.bankInfo : ''}\n감사합니다.`;
}

// ---------- 대화 상자 ----------
function dlg(title, body, foot, onClick, onSubmit) {
  const d = $('#dlg');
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
  let type = '일반 퇴원', cat = null;
  const bm = ym(today()), br = billRows(bm)[id];
  let refundInfo = null;
  if (br && br.paid) { const left = (s.days || []).length ? sessionsBetween(shift(today(), 1), bm, s.days) : 0, amt = Math.max(0, Math.round(br.base / 8 * left)); refundInfo = { amount: amt, label: `${ymLabel(bm)} 남은 수업 ${left}회 × ${won(br.base / 8)}`, m: bm }; }
  const body = () => `<div class="col" style="gap:6px"><span class="label">유형</span><div class="chips">${['일반 퇴원', '강제 퇴원', '행정 처리'].map(t => `<button type="button" data-t="${t}" class="${t === type ? 'on' : ''}">${t}</button>`).join('')}</div>${type === '행정 처리' ? '<p class="small">반 이동 · 요일 변경 · 재결제 같은 처리 — 퇴원 숫자에 들어가지 않고 기록만 남음</p>' : ''}</div>
    <div class="col" style="gap:6px"><span class="label">사유 (꼭 고름)</span><div class="chips">${cats.map((c, i) => `<button type="button" data-c="${i}" class="${cat === i ? 'on' : ''}">${esc(c)}</button>`).join('')}</div></div>
    <label class="f">자세한 사유 ${cat !== null && cats[cat] === '기타' ? '(기타는 꼭)' : ''}<textarea id="xReason"></textarea></label>
    <label class="f">우리가 고칠 점<input type="text" id="xFix" placeholder="예: 숙제 양 조절 · 상담 주기"></label>
    ${refundInfo ? `<div class="card" style="padding:12px 14px;background:var(--soft)"><div class="row between"><span class="small">${refundInfo.label}</span><b>${won(refundInfo.amount)}원</b></div><label class="ck"><input type="checkbox" id="xRefund" ${refundInfo.amount ? 'checked' : ''}>환불로 남기기 (수강료 표에 기록)</label></div>` : ''}`;
  const draw = () => { const r = $('#xReason') ? $('#xReason').value : '', f = $('#xFix') ? $('#xFix').value : ''; $('#dlg .db').innerHTML = body(); $('#xReason').value = r; $('#xFix').value = f; };
  dlg(`퇴원 처리 · ${esc(s.name)}`, body(), '<button class="btn danger" type="submit">저장</button>', b => {
    if (b.dataset.t) { type = b.dataset.t; draw(); } else if (b.dataset.c) { cat = +b.dataset.c; draw(); }
  }, async () => {
    if (cat === null) return toast('사유를 하나 골라 주세요');
    const reason = fv('xReason'), fix = fv('xFix');
    if (cats[cat] === '기타' && !reason) return toast('기타는 자세한 사유를 꼭 적어 주세요');
    await save(async () => {
      if (type === '행정 처리') { await addEvent(id, '행정 처리', cats[cat] + (reason ? ' · ' + reason : '')); }
      else {
        const stayM = s.joined ? Math.max(1, Math.round(ago(s.joined) / 30)) + '개월' : '';
        await st.merge(`${B}/students/${id}`, { status: '퇴원', exit: { d: today(), month: +today().slice(5, 7) + '월', type, category: cats[cat], reason, fix, stay: stayM } });
        await addEvent(id, '퇴원', `${type} · ${cats[cat]}${reason ? ' · ' + reason : ''}`);
        if (refundInfo && $('#xRefund') && $('#xRefund').checked && refundInfo.amount) { await st.merge(`${B}/bills/${refundInfo.m}`, { rows: { [id]: { refund: refundInfo.amount, refundAt: today() } } }); await addEvent(id, '결제', `환불 ${won(refundInfo.amount)}원 · ${refundInfo.label}`); }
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
    <label class="f">이전 학원<input type="text" id="iPrev" value="${esc(q.prevAcademy || '')}"></label><label class="f">목표<input type="text" id="iGoal" value="${esc(q.goal || '')}"></label></div>
    <label class="f">전화 상담 내용<textarea id="iCall">${esc(q.call || '')}</textarea></label><label class="f">대면 상담 내용<textarea id="iFace">${esc(q.face || '')}</textarea></label>`,
    `${qid && q.st !== '등록' ? '<button type="button" class="btn" data-reg="1">학생으로 등록</button>' : ''}${q.sid ? `<a class="btn" href="#student/${q.sid}">학생 카드</a>` : ''}<span class="sp"></span><button class="btn dark" type="submit">저장</button>`,
    b => { if (b.dataset.reg) { saveInq().then(() => newStuDlg(qid)); } },
    async () => { await saveInq(); $('#dlg').close(); });
  async function saveInq() {
    const id = qid || newId('q');
    const n = { d: fv('iD'), st: fv('iSt'), name: fv('iName'), school: fv('iSchool'), who: fv('iWho'), phone: fv('iPhone'), src: fv('iSrc'), via: fv('iVia'), when: fv('iWhen'), by: fv('iBy'), test: fv('iTest'), syntax: fv('iSyn'), vocab: fv('iVoc'), prevAcademy: fv('iPrev'), goal: fv('iGoal'), call: fv('iCall'), face: fv('iFace') };
    if (!n.name) { toast('학생 이름을 적어 주세요'); throw new Error('no name'); }
    if (['등록', '미등록', '고민중', '레벨테스트'].includes(n.st)) n.consulted = 'O';
    await save(() => st.merge(`${B}/inq/${id}`, n), '저장했어요');
  }
}

// ---------- 누르기 ----------
function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
function route() {
  rollDay();
  const h = decodeURIComponent(location.hash.slice(1)) || 'today';
  const [v, id] = h.split('/');
  S.view = VIEWS[v] ? v : 'today'; S.sel = v === 'student' ? id : null;
  if (S.view === 'student') watchStudent(id); else if (selUnsub) { selUnsub(); selUnsub = null; S.stuEv = []; }
  render(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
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
  const t = e.target.closest('[data-act],[data-open],[data-att],[data-hw],[data-inq],[data-copy],[data-copy-bill],[data-paydlg],[data-unpay],[data-k],[data-km],[data-kpick],[data-receipt],[data-review],[data-todo],[data-send-content],[data-del-content]');
  if (!t) return;
  const D = t.dataset, a = D.act;
  if (D.open) return go('student/' + D.open);
  if (D.inq) return inqDlg(D.inq);
  if (D.copy) return copy(D.copy);
  if (D.copyBill) return S.students[D.copyBill] && billRows(S.month)[D.copyBill] ? copy(billText(S.students[D.copyBill])) : toast('학생이나 청구가 없어졌어요 · 화면을 다시 볼게요');
  if (a === 'login') return save(() => st.signIn());
  if (a === 'logout') { await st.signOut(); return location.reload(); }
  if (a === 'teacher') { S.teacher = D.v; return render(); }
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
  if (D.todo) return save(() => st.merge(`${B}/todos/${D.todo}`, { done: true, doneAt: today() }), '끝냈어요');
  if (D.delContent) return save(() => st.del(`${B}/contents/${D.delContent}`), '지웠어요');
  if (D.sendContent) { const c = S.contents[D.sendContent]; if (!c) return toast('지워진 자료예요'); const n = targetOf(c.to).length; return copy(`[영어발전소] ${c.kind} 안내 · ${c.title}${c.note ? '\n' + c.note : ''}\n${c.url}`).then(() => toast(`복사했어요 · ${c.to} ${n}명에게 보내면 돼요`)); }
  if (a === 'newContent') return dlg('자료 올리기', `<div class="grid g2"><label class="f">제목<input type="text" id="cT" required placeholder="예: 레디 12강 복습 영상"></label><label class="f">종류<select id="cK">${optList(['영상', '교재', '프린트', '링크'], '영상')}</select></label></div>
    <label class="f">링크 (유튜브 일부공개 · 구글드라이브 공유 주소)<input type="text" id="cU" required placeholder="https://"></label><label class="f">받는 학생<input type="text" id="cTo" list="targets" value="재원 전체"></label><label class="f">설명<input type="text" id="cN" placeholder="예: 목요일 수업 전까지 보고 오기"></label>`,
    '<button class="btn dark" type="submit">올리기</button>', null, async () => {
      const u = fv('cU'); if (!/^https?:\/\//i.test(u)) return toast('링크는 https:// 로 시작해야 해요');
      const id = newId('c'); await save(() => st.set(`${B}/contents/${id}`, { title: fv('cT'), kind: fv('cK'), url: u, to: fv('cTo') || '재원 전체', note: fv('cN'), at: Date.now(), by: by() }), '올렸어요'); $('#dlg').close();
    });
  if (a === 'stuTab') { S.stuTab = D.v; return render(); }
  if (a === 'inqTab') { S.inqTab = D.v; return render(); }
  if (a === 'winTab') { S.winTab = D.v; return render(); }
  if (a === 'month') { S.month = D.v; watchMonth(); return render(); }
  if (a === 'newStu') return newStuDlg();
  if (a === 'newInq') return inqDlg();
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
      await st.merge(`${B}/att/${d}`, { d, marks: { [sid]: nx || DEL }, ev: { [sid]: newEv } });
    });
  }
  if (a === 'allPresent') {
    const d = S.date, m = (S.att[d] || {}).marks || {}, dn = wd(d), L = byTeacher(live()).filter(s => (s.days || []).includes(dn) && !m[s.id]);
    if (!L.length) return toast('남은 학생이 없어요');
    return save(() => st.merge(`${B}/att/${d}`, { d, marks: Object.fromEntries(L.map(s => [s.id, '출석'])) }), L.length + '명 출석');
  }
  if (a === 'makeup') {
    const s = S.students[D.v];
    return dlg(`보충 잡기 · ${esc(s.name)}`, `<label class="f">보충 날짜<input type="date" id="mD" value="${shift(S.date, 2)}"></label><label class="f">메모<input type="text" id="mX" placeholder="예: 녹화본 보고 오기 · 금요일 4시"></label>`, '<button class="btn dark" type="submit">저장</button>', null, async () => {
      if (!isDate(fv('mD'))) return toast('보충 날짜를 골라 주세요');
      await save(() => addEvent(s.id, '보충', `${md(fv('mD'))} 보충 예정${fv('mX') ? ' · ' + fv('mX') : ''}`), '저장했어요'); $('#dlg').close();
    });
  }
  if (D.hw) { const d = S.date, r = ((S.journal[d] || {}).rows || {})[D.hw] || {}, nx = HW[(HW.indexOf(r.hw || '') + 1) % HW.length]; return save(() => st.merge(`${B}/journal/${d}`, { d, rows: { [D.hw]: { hw: nx || DEL } } })); }
  if (D.paydlg) {
    const sid = D.paydlg, s = S.students[sid], x = billRows(S.month)[sid]; let k = '카드';
    if (!s || !x) return toast('학생이나 청구가 없어졌어요');
    return dlg(`납부 표시 · ${esc(s.name)}`, `<p><b>${ymLabel(S.month)} ${won(x.total)}원</b> <span class="small">${esc(x.sessions)}회</span></p><div class="col" style="gap:6px"><span class="label">결제 방법</span><div class="chips">${['카드', '계좌', '현금', '결제선생'].map(m => `<button type="button" data-m="${m}" class="${m === k ? 'on' : ''}">${m}</button>`).join('')}</div></div><label class="f">납부일<input type="date" id="pD" value="${today()}"></label><p class="small">카드 번호는 어디에도 적지 않아요 · 결제 방법과 날짜만 남겨요</p>`,
      '<button class="btn dark" type="submit">납부로 저장</button>', b => { if (b.dataset.m) { k = b.dataset.m; b.parentElement.querySelectorAll('button').forEach(x2 => x2.classList.toggle('on', x2 === b)); } },
      async () => { const d = fv('pD') || today(); await save(async () => { await st.merge(`${B}/bills/${S.month}`, { rows: { [sid]: { paid: true, method: k, paidAt: d } } }); await addEvent(sid, '결제', `${ymLabel(S.month)} 수강료 ${won(x.total)}원 · ${k}`, d); }, '납부로 바꿨어요'); $('#dlg').close(); });
  }
  if (D.unpay) return save(() => st.merge(`${B}/bills/${S.month}`, { rows: { [D.unpay]: { paid: false, method: DEL, paidAt: DEL } } }), '미납으로 되돌렸어요');
  if (a === 'makeBill' || a === 'syncBill') {
    const m = S.month, meta = S.meta, rows = {};
    let have = billRows(m); try { const f = await st.getDoc(`${B}/bills/${m}`); have = (f && f.rows) || {}; } catch (e) { }
    for (const s of live()) {
      if (have[s.id]) continue;
      const n = (s.days || []).length ? sessionsIn(m, s.days) : 8, base = baseOf(s), disc = s.famDisc ? (meta.famDisc || 0) : 0;
      rows[s.id] = { sessions: n, base, disc, total: feeOf(base, n, disc), note: '', paid: false };
    }
    if (!Object.keys(rows).length) return toast('빠진 학생이 없어요');
    return save(() => st.merge(`${B}/bills/${m}`, { m, rows }), Object.keys(rows).length + '명 청구를 만들었어요');
  }
  if (a === 'copyUnpaid') { const L = unpaidRows(); return copy(L.map(([sid, x]) => `${S.students[sid].name} ${won(x.total)}원 ${S.students[sid].parentPhone || ''}`).join('\n') || '미납 없음'); }
  if (D.km) { kmode = D.km; kmsg = ''; kbuf = ''; kpick = []; return render(); }
  if (D.kpick) { punch(S.students[D.kpick]); kpick = []; return render(); }
  if (D.k !== undefined) {
    const k = D.k;
    if (k === '지움') kbuf = kbuf.slice(0, -1);
    else if (k === '확인') { if (kbuf.length === 4) { const L = live().filter(s => s.no === kbuf); kbuf = ''; if (!L.length) kmsg = '<div class="msg no">등록되지 않은 번호예요 · 선생님께 말해 주세요</div>'; else if (L.length > 1) kpick = L; else punch(L[0]); } else kmsg = '<div class="msg no">번호 4자리를 눌러 주세요</div>'; }
    else if (kbuf.length < 4) { kbuf += k; kmsg = ''; }
    return render();
  }
});
async function punch(s) {
  const d = today(), a = S.att[d] || {}, now = Date.now(), inAt = (a.inAt || {})[s.id], outAt = (a.outAt || {})[s.id];
  if (kmode === 'in') {
    if (inAt) { kmsg = `<div class="msg no">${esc(s.name)} 학생은 이미 등원했어요</div>`; return render(); }
    await save(() => st.merge(`${B}/att/${d}`, { d, marks: { [s.id]: (a.marks || {})[s.id] || '출석' }, inAt: { [s.id]: now } }));
    kmsg = `<div class="msg ok">${esc(s.name)} 학생 등원 ${new Date(now + 9 * 3600e3).toISOString().slice(11, 16)}</div>`;
  } else {
    if (!inAt) { kmsg = '<div class="msg no">등원 기록이 없어요 · 등원부터 눌러 주세요</div>'; return render(); }
    if (outAt) { kmsg = `<div class="msg no">${esc(s.name)} 학생은 이미 하원했어요</div>`; return render(); }
    const left = 5 - Math.floor((now - inAt) / 60000);
    if (left > 0) { kmsg = `<div class="msg no">등원하고 5분이 지나야 하원할 수 있어요 · ${left}분 남음</div>`; return render(); }
    await save(() => st.merge(`${B}/att/${d}`, { outAt: { [s.id]: now } }));
    kmsg = `<div class="msg ok">${esc(s.name)} 학생 하원</div>`;
  }
  render();
}

document.addEventListener('change', e => {
  const t = e.target, D = t.dataset;
  if (t.id === 'attDate') { S.date = t.value || today(); watchDay(); return render(); }
  if (D.jhw) return save(() => st.merge(`${B}/journal/${S.date}`, { d: S.date, hw: { [D.jhw]: t.value.trim() || DEL } }));
  if (D.j) { const [sid, f] = D.j.split('|'); return save(() => st.merge(`${B}/journal/${S.date}`, { d: S.date, rows: { [sid]: { [f]: t.value.trim() || DEL } } })); }
  if (D.bill) {
    const [sid, f] = D.bill.split('|'), x = billRows(S.month)[sid];
    if (!x) return toast('청구 줄이 없어졌어요');
    if (f === 'sessions') { const n = Math.max(0, Math.min(31, Math.round(+t.value || 0))); t.value = n; return save(() => st.merge(`${B}/bills/${S.month}`, { rows: { [sid]: { sessions: n, total: feeOf(x.base, n, x.disc) } } }), '횟수를 고쳤어요'); }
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
  if ((D.meta || D.metat || t.id === 'importFile') && !isOwner()) return toast('설정은 원장 계정만 바꿀 수 있어요');
  if (D.meta) {
    const k = D.meta, v = t.value; let patch;
    if (k === 'holidays') { const all = v.split(/[,\s]+/).map(x => x.trim()).filter(Boolean), good = all.filter(isDate); patch = { holidays: [...new Set(good)].sort() }; if (good.length < all.length) toast(`날짜 모양이 아닌 ${all.length - good.length}개는 뺐어요 (YYYY-MM-DD)`); }
    else if (k === 'teachers') patch = { [k]: v.split(/[,\s]+/).map(x => x.trim()).filter(Boolean) };
    else if (k.includes('.')) { const [a, b] = k.split('.'); patch = { [a]: { [b]: +v || 0 } }; }
    else patch = { [k]: Math.max(0, Math.round(+v || 0)) };
    if (k.includes('.')) { const [a, b] = k.split('.'); patch[a][b] = Math.max(0, Math.round(patch[a][b])); }
    return save(() => st.merge(B, patch), k === 'holidays' && patch.holidays.length < v.split(/[,\s]+/).filter(Boolean).length ? '' : '저장했어요');
  }
  if (t.id === 'importFile' && t.files[0]) return importFile(t.files[0]);
  if (t.id === 'testDate') { S.testDate = t.value || today(); return render(); }
  if (D.score) { const v = t.value.trim(); return save(() => st.merge(`${B}/tests/${S.testDate}`, { d: S.testDate, total: +((S.tests[S.testDate] || {}).total || 20), rows: { [D.score]: v === '' ? DEL : Math.max(0, Math.min(999, Math.round(+v || 0))) } })); }
  if (D.tmeta) return save(() => st.merge(`${B}/tests/${S.testDate}`, { d: S.testDate, [D.tmeta]: D.tmeta === 'total' ? Math.max(1, +t.value || 20) : t.value.trim() }));
  if (D.stu) { const [sid, f] = D.stu.split('|'); return save(() => st.merge(`${B}/students/${sid}`, { [f]: t.value.trim() })); }
  if (D.metat) {
    const v = t.value.trim();
    if (D.metat === 'kioskPin' && v && !/^\d{4}$/.test(v)) { t.value = (S.meta && S.meta.kioskPin) || ''; return toast('나가기 번호는 숫자 4자리예요'); }
    if (D.metat === 'payLink' && v && !/^https:\/\//i.test(v)) { t.value = (S.meta && S.meta.payLink) || ''; return toast('결제 링크는 https:// 로 시작해야 해요'); }
    return save(() => st.merge(B, { [D.metat]: v }), '저장했어요');
  }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; clearTimeout(S.qt); S.qt = setTimeout(() => { const pos = e.target.selectionStart; draw(); const q = $('#q'); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }, 150); } });
document.addEventListener('submit', e => {
  if (e.target.id === 'todoForm') { e.preventDefault(); const text = fv('tdText'); if (!text) return; const id = newId('t'); save(() => st.set(`${B}/todos/${id}`, { id, text, due: fv('tdDue'), sid: fv('tdSid'), done: false, at: Date.now(), by: by() }), '적었어요'); $('#tdText').value = ''; return; }
  if (e.target.id !== 'evForm') return; e.preventDefault();
  const sid = S.sel, t = fv('evT'), x = fv('evX'), d = fv('evD') || today(), next = fv('evNext'); if (!x) return;
  save(async () => {
    await addEvent(sid, t, x, d);
    const p = { nextCall: next || DEL }; if (t === '상담' || t === '학부모 연락') p.lastConsult = d > (S.students[sid].lastConsult || '') ? d : S.students[sid].lastConsult;
    await st.merge(`${B}/students/${sid}`, p);
  }, '남겼어요');
  $('#evX').value = '';
});

async function importFile(f) {
  const msg = { set textContent(t) { S.importMsg = t; const el = $('#importMsg'); if (el) el.textContent = t; } }; msg.textContent = '읽는 중…';
  let J; try { J = JSON.parse(await f.text()); } catch (e) { msg.textContent = 'JSON 파일이 아니에요'; return; }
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
  const ops = [{ path: B, data: Object.assign({}, S.meta || {}, J.meta) }];
  for (const [id, s] of Object.entries(J.students)) ops.push({ path: `${B}/students/${id}`, data: s });
  for (const ev of J.events || []) ops.push({ path: `${B}/events/${ev.id}`, data: ev });
  for (const [id, q] of Object.entries(J.inq || {})) ops.push({ path: `${B}/inq/${id}`, data: q });
  for (const [m, b] of Object.entries(J.bills || {})) if (!S.bills[m]) ops.push({ path: `${B}/bills/${m}`, data: b });
  msg.textContent = `${ops.length}건 쓰는 중…`;
  try { await st.batch(ops); msg.textContent = `들어왔어요 · 학생 ${Object.keys(J.students).length} · 기록 ${(J.events || []).length} · 상담 ${Object.keys(J.inq || {}).length}`; toast('가져오기 끝'); }
  catch (e) { console.error(e); msg.textContent = '쓰지 못했어요 · ' + (e.code || e.message || ''); }
}

// ---------- 구독 ----------
function watchDay() {
  // 출결 · 수업일지는 최근 45일을 한 번에 구독 (신호 계산 · 학생 카드에 씀) + 고른 날이 그 밖이면 그날 하나 더
  for (const u of watchDay.u || []) u(); watchDay.u = [];
  const from = shift(today(), -45);
  watchDay.u.push(st.watchCol(`${B}/att`, [['d', '>=', from]], docs => { const o = {}; docs.forEach(d => o[d.id] = d.data); if (S.date < from && S.att[S.date]) o[S.date] = S.att[S.date]; S.att = o; render(); }, err));
  watchDay.u.push(st.watchCol(`${B}/journal`, [['d', '>=', from]], docs => { const o = {}; docs.forEach(d => o[d.id] = d.data); S.journal = Object.assign({}, o); render(); }, err));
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
  selUnsub = st.watchCol(`${B}/events`, [['sid', '==', id]], docs => { S.stuEv = docs.map(d => Object.assign({ id: d.id }, d.data)); render(); }, err);
}
function err(e) { console.error(e); const el = $('#offline'); if (el) { el.hidden = false; el.textContent = e && e.code === 'permission-denied' ? '이 계정은 운영 자료를 볼 권한이 없어요' : '자료를 불러오지 못했어요 · 인터넷을 확인해 주세요'; } }

function startData() {
  unsub.push(st.watchDoc(B, d => { S.meta = d; S.ready.meta = true; render(); }, e => { S.ready.meta = true; err(e); }));
  unsub.push(st.watchCol(`${B}/students`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.students = o; S.ready.students = true; render(); }, e => { S.ready.students = true; err(e); }));
  unsub.push(st.watchCol(`${B}/inq`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.inq = o; render(); }, err));
  unsub.push(st.watchCol(`${B}/todos`, [['done', '==', false]], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.todos = o; render(); }, err));
  unsub.push(st.watchCol(`${B}/tests`, [['d', '>=', shift(today(), -120)]], docs => { const o = {}; docs.forEach(d => o[d.id] = d.data); S.tests = o; render(); }, err));
  unsub.push(st.watchCol(`${B}/contents`, [], docs => { const o = {}; keep(docs).forEach(d => o[d.id] = Object.assign({ id: d.id }, d.data)); S.contents = o; render(); }, err));
  unsub.push(st.watchCol(`${B}/events`, [['d', '>=', shift(today(), -60)]], docs => { S.evRecent = keep(docs).map(d => Object.assign({ id: d.id }, d.data)); render(); }, err));
  watchDay(); watchMonth(); route();
}

// ---------- 시작 ----------
(async () => {
  let seed = null;
  if (new URLSearchParams(location.search).has('mem')) { try { seed = await (await fetch('../tests/fake.json')).json(); } catch (e) { } }
  st = await openStore(seed && { [B]: seed.meta, ...Object.fromEntries([...Object.entries(seed.students).map(([k, v]) => [`${B}/students/${k}`, v]), ...(seed.events || []).map(e => [`${B}/events/${e.id}`, e]), ...Object.entries(seed.inq || {}).map(([k, v]) => [`${B}/inq/${k}`, v]), ...Object.entries(seed.bills || {}).map(([k, v]) => [`${B}/bills/${k}`, v])]) });
  if (st.kind === 'mem') window.__store = st;
  st.onUser(async u => {
    if (!u) { $('#gate').hidden = false; $('#shell').hidden = true; $('#gateMsg').textContent = ''; return; }
    if (!(await st.isStaff(u.email))) { $('#gate').hidden = false; $('#shell').hidden = true; $('#gateMsg').textContent = `${u.email} 계정은 아직 허락되지 않았어요 · PLAN·T 설정의 「접속 관리」에서 이 주소를 넣어 주세요`; $('#gateOut').hidden = false; return; }
    S.user = u; $('#gate').hidden = true; $('#shell').hidden = false;
    if (!unsub.length) startData(); else render();
  });
})();
