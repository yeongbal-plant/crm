// 영어발전소 공개 화면 — 로그인 없이 여는 두 가지
//  #q            상담 신청 (홈페이지 · 설명회 QR) → crm/yb/inbox 에 들어가고 운영 도구 「문의 · 상담」에 뜸
//  #s/{링크번호}  학생 · 학부모 화면 → 숙제 · 출결 · 점수 · 시험 범위 · 내신 채점 · 영상(시청 기록) · 등록 정보 · 사진 올리기
import { openStore } from './store.js?v=1230a';
import { WHY_OBJ, WHY_SUB, analyze, analysisHtml, reviewHtml } from './naesin.js?v=1230a';
import { monthCal, weekGrid } from './cal.js?v=1230a';
import { books as wpBooks, html as wpHtml } from './wplan.js?v=1230a';

const B = 'crm/yb';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const wdk = d => '일월화수목금토'[new Date(String(d).slice(0, 10) + 'T00:00:00Z').getUTCDay()] || '';
const md = d => d ? String(d).slice(5, 10).replace('-', '/') : '';
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const fv = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2400); }
const SRC = ['친구/지인소개', '맘카페', '블로그', '인스타그램', '네이버 검색', '설명회', 'PLAN·T 무료판', '전단 · 현수막', '기타'];
const logo = `<header><img src="logo.svg" alt="영어발전소"><span class="small">인천 서창</span></header>`;

let st;
(async () => {
  st = await openStore(null, true);
  window.addEventListener('hashchange', route);
  route();
})();

function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('s/')) return studentPage(h.slice(2));
  consultPage();
}

// ---------- 상담 신청 ----------
function consultPage() {
  const fromQR = new URLSearchParams(location.search).get('from') === 'qr';
  $('#pub').innerHTML = logo + `
  <section class="hero"><h1>영어발전소 상담 신청</h1><p>원장 출신 선생님 넷이 함께 운영하는 영어학원입니다. 주 2회 수업 · 1:1 구두 테스트 · <b>PLAN·T</b> 학습 설계와 입시 상담까지 함께 봅니다.</p></section>
  <form id="qf" class="card col">
    <div class="grid g2">
      <label class="f">학생 이름<input type="text" id="qName" maxlength="20" required></label>
      <label class="f">학교 · 학년<input type="text" id="qSchool" maxlength="30" placeholder="예: 만월중 2"></label>
      <label class="f">연락처<input type="tel" id="qPhone" maxlength="20" required placeholder="010-0000-0000"></label>
      <label class="f">신청하는 분<select id="qWho"><option>어머니</option><option>아버지</option><option>학생</option><option>기타</option></select></label>
      <label class="f">어떻게 알게 되셨나요<select id="qSrc"><option value=""></option>${SRC.map(x => `<option ${fromQR && x === '설명회' ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="f">편한 상담 날짜 · 시간<input type="text" id="qWant" maxlength="40" placeholder="예: 평일 저녁 6시 이후"></label>
    </div>
    <label class="f">궁금한 점<textarea id="qNote" maxlength="800" placeholder="현재 성적 · 다니던 학원 · 원하는 방향 등 편하게 적어 주세요"></textarea></label>
    <label class="ck"><input type="checkbox" id="qAgree" required>상담 연락을 위해 이름 · 학교 · 연락처를 받는 데 동의합니다 (상담 뒤 등록하지 않으면 6개월 안에 지움)</label>
    <button class="btn dark" type="submit" style="min-height:46px">상담 신청하기</button>
  </form>`;
  $('#qf').addEventListener('submit', async e => {
    e.preventDefault();
    const phone = fv('qPhone').replace(/[^\d-]/g, '');
    if (!fv('qName') || phone.replace(/\D/g, '').length < 9) return toast('이름과 연락처를 확인해 주세요');
    if (!$('#qAgree').checked) return toast('동의에 체크해 주세요');
    try {
      await st.set(`${B}/inbox/${rid()}`, { type: 'consult', name: fv('qName'), school: fv('qSchool'), phone, who: fv('qWho'), src: fv('qSrc'), via: fromQR ? '설명회 QR' : '홈페이지', want: fv('qWant'), note: fv('qNote'), agree: true, d: today(), at: Date.now() });
      $('#qf').outerHTML = `<div class="ok">신청이 접수됐어요. 곧 연락드릴게요.</div>`;
    } catch (err) { console.error(err); toast('보내지 못했어요 · 잠시 뒤 다시 눌러 주세요'); }
  });
}

// ---------- 학생 · 학부모 화면 ----------
async function studentPage(tok) {
  if (!/^[a-z0-9]{16,40}$/.test(tok)) return gone();
  let s = null;
  try { s = await st.getDoc(`${B}/share/${tok}`); } catch (e) { s = null; }
  if (!s) return gone();
  const P = `${B}/share/${tok}/in`;
  const vids = (s.contents || []).filter(c => ytId(c.url)).sort((a, b) => (a.course || '~').localeCompare(b.course || '~') || (a.no || 0) - (b.no || 0)); // 강좌끼리 · 강 순서
  const links = (s.contents || []).filter(c => !ytId(c.url));
  $('#pub').innerHTML = logo + `
  ${(s.sibs || []).length ? `<div class="seg" style="align-self:flex-start"><button type="button" class="on">${esc(s.name)}</button>${s.sibs.filter(x => /^[a-z0-9]{16,40}$/.test(x.tok || '')).map(x => `<a href="#s/${x.tok}" style="text-decoration:none;color:inherit;padding:6px 12px;font-weight:600;font-size:13.5px">${esc(x.name)}</a>`).join('')}</div>` : ''}
  <section class="hero stu"><h1>${esc(s.name)} 학생</h1><p>${esc(s.sg || ((s.school || '') + ' ' + (s.grade || '')))} · ${esc(s.teacher || '')} 선생님 · ${esc((s.days || []).join('·'))} 수업</p><p class="small" style="color:#AEB3BB">${md(s.updated)} 기준</p></section>
  ${tdyCard(s)}
  ${wkCard(s)}
  ${s.hwk ? `<section class="card col" id="hwk"><div class="row between"><h2>이번 주 숙제</h2><span class="small">인증 ${s.hwk.done}/${s.hwk.total}</span></div><p class="small">${esc(s.hwk.head)}</p>${s.hwk.days.map(x => `<div class="col" style="gap:2px"><b class="small">${esc(x.d)}</b>${x.items.map(([t, ok]) => `<p class="hwli${ok ? ' hwdone' : ''}">${ok ? '✓' : '○'} ${esc(t).replace(/\n/g, '<br>')}</p>`).join('')}</div>`).join('')}${s.hwk.last ? `<p class="small">지난주 ${esc(s.hwk.last.s.slice(5).replace('-', '/'))} ~ ${esc(s.hwk.last.e.slice(5).replace('-', '/'))} · 숙제 ${s.hwk.last.dn}/${s.hwk.last.tt}${s.hwk.last.w ? ` · 단어 day ${esc(s.hwk.last.w)} ${esc(s.hwk.last.wr || '안 봄')}${s.hwk.last.sc ? ` (${esc(s.hwk.last.sc)})` : ''}` : ''}${s.hwk.last.o ? ` · 구두 ${esc(s.hwk.last.o)}` : ''}${s.hwk.last.pp ? ` · 페이퍼 ${esc(s.hwk.last.pp)}` : ''}</p>` : ''}</section>` : ''}
  ${s.wplan ? `<section class="card col" id="wpl">${wpHtml(s.wplan.p, wpBooks(s.wplan.books), esc, { mo: s.wplan.mo || [], say: s.wplan.say, by: s.wplan.by, title: `${s.name} · 방학 완주 계획` })}</section>` : ''}
  ${(s.notices || []).length || (s.cal || []).length || (s.cls || []).length ? `<section class="card col" id="ann"><h2>공지 · 학원 일정</h2>
    ${(s.notices || []).map(n => `<p style="white-space:pre-wrap;margin:0">${n.pin ? '<span class="pill p-amb">공지</span> ' : ''}${esc(n.text)}</p>`).join('')}
    ${(s.cls || []).length ? `<div class="list">${s.cls.map(c => `<div><span>${esc(c.name)}${c.room ? ` <span class="small">${esc(c.room)}</span>` : ''}</span><b>${esc((c.days || []).join('·'))} ${esc(c.start)}~${esc(c.end)}</b></div>`).join('')}</div>` : ''}
    ${(s.cal || []).length ? `<div class="row between"><b>${+today().slice(5, 7)}월 학원 일정</b></div>${monthCal(s.cal, today().slice(0, 7), today(), esc)}<div class="list">${s.cal.filter(e => (e.end || e.d) >= today()).slice(0, 5).map(e => `<div><span>${md(e.d)}${e.end ? '~' + md(e.end) : ''} (${wdk(e.d)}) ${esc(e.title)}</span><span class="pill ${e.kind === '휴원' ? 'p-red' : e.kind === '시험' ? 'p-amb' : ''}">${esc(e.kind)}</span></div>`).join('')}</div>` : ''}</section>` : ''}
  ${(s.weeks || []).length ? (() => { const W = s.weeks, wk = w => { const a = (w.att || []), ab = a.filter(x => x[1] === '결석').length, lt = a.filter(x => x[1] === '지각').length, h = w.hw || {}; const b = w.brief; return `<div class="col" style="gap:8px"><b>${md(w.mon)} (월) ~ ${md(w.sun)} (일)</b>${b && (b.good.length || b.next.length || b.memo.length) ? `<div class="brief">${b.line ? `<b>${esc(b.line)}</b>` : ''}${b.good.length ? `<div><span class="label">잘한 점</span>${b.good.map(x => `<span class="bg">${esc(x)}</span>`).join('')}</div>` : ''}${b.next.length ? `<div><span class="label">다음 주 할 일</span>${b.next.map((x, i) => `<span class="bn"><i>${i + 1}</i>${esc(x)}</span>`).join('')}</div>` : ''}${b.memo.length ? `<div><span class="label">선생님 한마디</span>${b.memo.map(m => `<span>「${esc(m[1])}」</span>`).join('')}</div>` : ''}</div>` : ''}${(w.grid || []).length ? weekGrid(w.grid, esc, today()) : ''}
      <div class="list"><div><span>출결</span><b>${a.length ? `출석 ${a.length - ab - lt}${lt ? ' · 지각 ' + lt : ''}${ab ? ' · 결석 ' + ab : ''}` : '기록 없음'}</b></div>
      <div><span>숙제</span><b>${h.완료 + h.부분 + h.미완 ? `완료 ${h.완료} · 부분 ${h.부분} · 미완 ${h.미완}` : '기록 없음'}</b></div>
      ${w.lec ? `<div><span>나간 진도</span><b>${w.lec}강</b></div>` : ''}
      ${(w.rt || []).map(r => `<div><span>${md(r.d)} 정규 TEST <span class="small">${esc(r.range || '')}</span></span><b>${esc(r.total)} · ${esc(r.result)}</b></div>`).join('')}
      <div><span>벌점</span><b>${w.pen ? w.pen + '점' : '없음'}</b></div></div>
      ${(w.prog || []).filter(x => x.prog).length ? `<p class="small">배운 범위 · ${w.prog.filter(x => x.prog).map(x => `${md(x.d)} ${esc(x.prog)}`).join(' · ')}</p>` : ''}</div>`; };
    return `<section class="card col"><h2>주간 학습 리포트</h2>${wk(W[0])}${W[1] ? `<details><summary class="small" style="cursor:pointer">지난주 보기</summary><div style="margin-top:8px">${wk(W[1])}</div></details>` : ''}${s.penRule ? `<p class="small" style="color:var(--mute)">벌점 · ${esc(s.penRule)}</p>` : ''}</section>`; })() : ''}
  ${s.talkHr ? '<section class="card col" id="tkhr"></section>' : ''}
  <section class="card col"><h2>톡 <span class="small">선생님께 바로 · 답장은 여기로 와요</span></h2>
    ${s.room ? `<div class="col" style="gap:6px"><b class="small">${esc(s.teacher || '')} 반 공지</b><div class="msgs" id="roomBox" style="max-height:220px"></div></div>` : ''}
    <div class="msgs" id="talkBox"></div>
    <form id="tf" class="row"><select id="tWho"><option>어머니</option><option>아버지</option><option>학생</option></select><input type="text" id="tText" maxlength="1000" placeholder="메시지 쓰기" style="flex:1;min-width:0" required><button class="btn dark">보내기</button></form></section>
  <section class="card col" id="reqSec"><h2>요청 <span class="small">담당 선생님 오늘 화면 「특이사항」에 바로 떠요</span></h2>
    <form id="rqf" class="col" style="gap:8px"><div class="seg" id="rqKind">${['일정 변경', '전화 요청', 'TEST 범위'].map((k, i) => `<button type="button" data-qk="${k}" class="${i ? '' : 'on'}">${k === 'TEST 범위' ? '오늘 TEST 범위' : k}</button>`).join('')}</div>
      <div class="row" style="gap:6px;flex-wrap:wrap" id="rqWhen"><input type="date" id="rqD" value="${today()}"><input type="text" id="rqT" maxlength="20" placeholder="시간 (예: 오후 6시)" style="flex:1;min-width:120px"><select id="rqW"><option>어머니</option><option>아버지</option><option>학생</option></select></div>
      <textarea id="rqX" rows="2" maxlength="300" placeholder="바꾸고 싶은 날 · 이유" required></textarea><button class="btn dark">보내기</button><p class="small" id="rqMsg" hidden></p></form></section>
  <section class="card col"><h2>숙제</h2>${(s.hw || []).length ? `<div class="list">${s.hw.map(h => `<div style="display:block"><b>${md(h.d)}</b><p style="white-space:pre-wrap;margin-top:4px">${esc(h.t)}</p></div>`).join('')}</div>` : '<p class="empty">올라온 숙제가 없어요</p>'}</section>
  ${(s.rt || []).length ? (() => { const L = s.rt, x = L[0], tc = v => v === 'C' ? 'p-red' : v === 'A' ? 'p-grn' : 'p-amb'; return `<section class="card col"><h2>정규 TEST</h2>
    <div class="list">${L.map(r => `<div><span><b>${md(r.d)}</b> <span class="small">${esc(r.range || '')}</span></span><span class="pill ${tc(r.total)}">${esc(r.total)} · ${esc(r.result)}</span></div>`).join('')}</div>
    ${L.slice(0, 2).map(x => `<div class="col fbk" style="gap:8px">
    <div class="col" style="gap:6px"><b>${md(x.d)} 영역별 피드백 <span class="small">${esc(x.range || '')}</span></b><div class="rtl">${Object.entries(x.g || {}).map(([k, v]) => { const t = v === 'A' ? ((x.good || []).find(y => y.k === k) || {}).t : ((x.tips || []).find(y => y.k === k) || {}).tip; return `<div><b class="gr g-${esc(v)}">${esc(v)}</b><span><b>${esc(k)}</b>${t ? ' — ' + esc(t) : ''}</span></div>`; }).join('')}</div></div>
    ${x.memo ? `<div class="memo"><b>선생님 한마디</b> ${esc(x.memo)}</div>` : ''}
    ${x === L[0] && (x.tips || []).length && s.rtFix ? `<div class="fix"><p><b>틀린 문제 보는 법</b> ${esc(s.rtFix.wrong)}</p><p><b>숙제 루틴</b> ${esc(s.rtFix.routine)}</p></div>` : ''}
    </div>`).join('')}
    ${(s.pass || []).length ? `<div class="col" style="gap:2px"><b class="small">다음 TEST 통과 기준</b>${s.pass.map(p => `<p class="small">· ${esc(p)}</p>`).join('')}</div>` : ''}
    <p class="small" style="color:var(--mute)">A 도움 없이 설명 · 적용 · B 보완하면 적용 · C 다시 공부 필요</p></section>`; })() : ''}
  ${(s.naesin || []).length ? '<section class="card col" id="nx"></section>' : ''}
  ${s.nxRv && s.nxRv.n ? `<section class="card col" id="nxrv"><h2>시험 전 다시 볼 문항</h2><p class="small">최근 시험에서 틀린 문항을 유형별로 모았어요 · 시험 전에 이 문항부터 다시 풀어 봐요</p>${reviewHtml(s.nxRv, esc, '유형')}</section>` : ''}
  ${(s.exams || []).length ? `<section class="card col"><h2>다가오는 시험</h2><div class="list">${s.exams.map(x => `<div style="display:block"><b>${esc(x.title)} ${x.d ? md(x.d) : ''}</b><p class="small" style="white-space:pre-wrap">${esc(x.range || '')}</p></div>`).join('')}</div></section>` : ''}
  <section class="card col"><h2>최근 출결 · 점수</h2>
    ${(s.att || []).length ? `<div class="pills">${s.att.map(([d, v, i, o]) => `<span class="pill ${v === '결석' ? 'p-red' : v === '지각' ? 'p-amb' : ''}">${md(d)} ${esc(v)}${i ? ' ' + esc(i) : ''}${o ? '~' + esc(o) : ''}</span>`).join('')}</div>` : '<p class="small">출결 기록이 아직 없어요</p>'}
    ${(s.words || []).length ? `<div class="list">${s.words.map(w => `<div><span>${md(w.d)} 단어 ${esc(w.title || '')}</span><b>${esc(w.score)} / ${esc(w.total)}</b></div>`).join('')}</div>` : ''}
    ${(s.oral || []).length ? `<div class="list">${s.oral.map(w => `<div><span>${md(w.d)} 구두 테스트 <span class="small">${esc(w.memo || '')}</span></span><b>${esc(w.score)} / 5</b></div>`).join('')}</div>` : ''}
  </section>
  ${vids.length ? `<section class="card col"><h2>강의 영상</h2><p class="small">끝까지 보면 선생님께 시청 기록이 전달돼요</p>${vids.map((c, i) => `<div class="col" style="gap:6px"><b>${c.course ? `<span class="small">${esc(c.course)} ${c.no || ''}강 · </span>` : ''}${esc(c.title)}</b><div class="vid"><div id="yt${i}"></div></div>${c.quiz ? `<p class="small">다 보고 아래 「TEST 채점 · ${esc(c.quiz)}」를 풀어요</p>` : ''}</div>`).join('')}</section>` : ''}
  ${links.length ? `<section class="card col"><h2>자료</h2><div class="list">${links.map(c => `<div><span>${esc(c.title)} <span class="small">${esc(c.kind || '')}</span></span><a class="btn sm" href="${esc(c.url)}" target="_blank" rel="noopener">열기</a></div>`).join('')}</div></section>` : ''}
  <section class="card col"><h2>사진 올리기</h2><p class="small">시험지 · 숙제 · 페이퍼 테스트를 찍어 올리면 선생님 화면에 쌓여요</p>
    <div class="row"><select id="pKind"><option>시험지</option><option>숙제</option><option>페이퍼 테스트</option><option>기타</option></select><input type="file" id="pFile" accept="image/*" capture="environment"></div><div id="pMsg" class="small"></div></section>
  <form id="rf" class="card col"><h2>학생 정보 <span class="small">처음 한 번 · 바뀌면 다시</span></h2><div class="grid g2">
    <label class="f">전에 다닌 학원<input type="text" id="rPrev" maxlength="60"></label><label class="f">다닌 기간<input type="text" id="rPrevLen" maxlength="30" placeholder="예: 1년 6개월"></label>
    <label class="f">지난 시험 영어 점수<input type="text" id="rEng" maxlength="60" placeholder="예: 1학기 기말 87점"></label><label class="f">다른 과목 점수 (적고 싶은 것만)<input type="text" id="rOther" maxlength="120" placeholder="예: 수학 78 · 국어 90"></label>
    <label class="f">쓰던 영어 교재<input type="text" id="rBooks" maxlength="120" placeholder="예: 천일문 · 능률 VOCA"></label><label class="f">목표 (학교 · 대학 · 점수)<input type="text" id="rGoal" maxlength="80"></label>
    <label class="f">MBTI (알면)<input type="text" id="rMbti" maxlength="4"></label><label class="f">작성한 사람<select id="rWho"><option>학생</option><option>어머니</option><option>아버지</option></select></label></div>
    <label class="f">선생님께 하고 싶은 말<textarea id="rNote" maxlength="600"></textarea></label>
    <label class="ck"><input type="checkbox" id="rAgree" required>수업 · 상담에 쓰기 위해 위 정보를 학원에 주는 데 동의합니다 (만 14세 미만은 보호자가 체크)</label>
    <button class="btn dark" type="submit">보내기</button></form>`;
  pages(s); talkHr(s);
  const hm = t => new Date(t + 9 * 3600e3).toISOString().slice(5, 16).replace('T', ' ').replace('-', '/');
  const draw = (el, L) => { const b = $(el); if (!b) return; b.innerHTML = L.length ? L.map(m => `<div class="bub ${m.from === 'p' ? 'me' : ''}">${esc(m.text)}<span class="small">${esc(m.by || '')} · ${hm(m.at || 0)}</span></div>`).join('') : '<p class="small">아직 글이 없어요</p>'; b.scrollTop = b.scrollHeight; };
  st.watchCol(`${B}/share/${tok}/talk`, [], docs => draw('#talkBox', docs.map(d => d.data).sort((a, b) => a.at - b.at)), () => { });
  if (s.room) st.watchCol(`${B}/room/${s.room}/msgs`, [], docs => draw('#roomBox', docs.map(d => d.data).sort((a, b) => a.at - b.at).slice(-20)), () => { });
  let qk = '일정 변경'; const qPh = { '일정 변경': '바꾸고 싶은 날 · 이유', '전화 요청': '여쭤보실 내용 (통화 편한 날 · 시간은 위에)', 'TEST 범위': '오늘 볼 범위 (예: 신택스 3강 ~ 4강 · 교재 어휘 Day 5)' };
  document.querySelectorAll('[data-qk]').forEach(b => b.addEventListener('click', () => { qk = b.dataset.qk; document.querySelectorAll('[data-qk]').forEach(x => x.classList.toggle('on', x === b)); $('#rqX').placeholder = qPh[qk]; $('#rqT').hidden = qk === 'TEST 범위'; $('#rqD').hidden = qk === 'TEST 범위'; $('#rqW').value = qk === 'TEST 범위' ? '학생' : $('#rqW').value; }));
  $('#rqf').addEventListener('submit', async e => {
    e.preventDefault(); const text = fv('rqX'); if (!text) return; const d = qk === 'TEST 범위' ? today() : fv('rqD');
    if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) return toast('날짜를 다시 골라 주세요');
    try { await st.set(`${B}/inbox/${rid()}`, { type: 'req', tok, kind: qk, d: d || '', time: qk === 'TEST 범위' ? '' : fv('rqT').slice(0, 20), text: text.slice(0, 300), who: fv('rqW'), at: Date.now() }); $('#rqX').value = ''; $('#rqMsg').textContent = `${qk === 'TEST 범위' ? 'TEST 범위' : qk}를 보냈어요 · 확인하면 선생님이 연락드려요`; $('#rqMsg').hidden = false; }
    catch (err) { console.error(err); toast('보내지 못했어요 · 다시 눌러 주세요'); }
  });
  $('#tf').addEventListener('submit', async e => {
    e.preventDefault(); const text = fv('tText'); if (!text) return;
    try { await st.set(`${B}/share/${tok}/talk/${rid()}`, { from: 'p', by: fv('tWho'), text: text.slice(0, 1000), at: Date.now() }); $('#tText').value = ''; }
    catch (err) { console.error(err); toast('보내지 못했어요 · 다시 눌러 주세요'); }
  });
  $('#rf').addEventListener('submit', async e => {
    e.preventDefault(); if (!$('#rAgree').checked) return toast('동의에 체크해 주세요');
    try { await st.set(`${P}/${rid()}`, { type: 'profile', prev: fv('rPrev'), prevLen: fv('rPrevLen'), eng: fv('rEng'), other: fv('rOther'), books: fv('rBooks'), goal: fv('rGoal'), mbti: fv('rMbti').toUpperCase(), who: fv('rWho'), note: fv('rNote'), agree: true, at: Date.now() }); toast('보냈어요 · 고마워요'); $('#rf').reset(); }
    catch (err) { console.error(err); toast('보내지 못했어요 · 다시 눌러 주세요'); }
  });
  $('#pFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; $('#pMsg').textContent = '줄이는 중…';
    try { const img = await shrink(f); await st.set(`${P}/${rid()}`, { type: 'photo', kind: fv('pKind'), img, d: today(), at: Date.now() }); $('#pMsg').textContent = '올렸어요 · 더 올려도 돼요'; e.target.value = ''; }
    catch (err) { console.error(err); $('#pMsg').textContent = '올리지 못했어요 · 사진이 너무 크면 다시 찍어 주세요'; }
  });
  if ((s.naesin || []).length) naesin(s, tok, P);
  if (vids.length) loadYT(() => vids.forEach((c, i) => track(`yt${i}`, c, P)));
}
// 학부모 링크를 여러 장으로 — 위 메뉴(홈 · 리포트 · 내신 · 연락 · 자료)로 넘김 · 고른 장은 이 기기에 기억
const PG = [['home', '홈'], ['rep', '리포트'], ['nx', '내신'], ['talk', '연락'], ['more', '자료 · 정보']];
const pgOf = el => { const h = (el.querySelector('h2') || {}).textContent || '', id = el.id || '';
  if (id === 'wpl') return 'rep'; if (id === 'tkhr') return 'talk';
  if (id === 'tdy' || id === 'wk1' || id === 'hwk' || id === 'ann' || /^최근 출결|^다가오는 시험/.test(h)) return 'home'; if (/^주간 학습 리포트|^숙제|^정규 TEST/.test(h)) return 'rep'; if (id === 'nx' || id === 'nxrv') return 'nx';
  if (/^톡|^요청/.test(h)) return 'talk'; return 'more'; };
function pages(s) {
  const box = $('#pub'), secs = [...box.querySelectorAll(':scope > section.card, :scope > form.card')]; secs.forEach(el => el.dataset.pg = pgOf(el));
  const have = PG.filter(([k]) => secs.some(el => el.dataset.pg === k));
  let cur = 'home'; try { cur = sessionStorage.getItem('pg') || 'home'; } catch (e) { } if (!have.some(([k]) => k === cur)) cur = 'home';
  const bar = document.createElement('nav'); bar.className = 'pgbar'; bar.setAttribute('aria-label', '화면 고르기');
  const show = k => { cur = k; try { sessionStorage.setItem('pg', k); } catch (e) { } secs.forEach(el => el.hidden = el.dataset.pg !== k); bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.pg === k)); };
  bar.innerHTML = have.map(([k, t]) => `<button type="button" data-pg="${k}">${t}</button>`).join('');
  box.onclick = e => { const g = e.target.closest('[data-gopg]'); if (g && have.some(([k]) => k === g.dataset.gopg)) { show(g.dataset.gopg); window.scrollTo(0, 0); } }; // 다시 그려도 하나만
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show(b.dataset.pg); window.scrollTo(0, 0); } });
  box.querySelector('.hero').after(bar); show(cur);
}
// 홈 「오늘」 — 출결 태블릿 등원 · 하원 시각 (형제 함께)
// 홈 맨 위 · 이번 주 한눈에 — 리포트의 「이번 주 한 장」 요약 (기록이 없으면 지난주 · 둘 다 없으면 안 보임 · 12-04)
function wkCard(s) {
  const has = w => w && w.brief && (w.brief.line || w.brief.good.length || w.brief.next.length || w.brief.memo.length);
  const W = (s.weeks || []).find(has); if (!W) return '';
  const b = W.brief, a = W.att || [], ab = a.filter(x => x[1] === '결석').length, cur = W === s.weeks[0];
  return `<section class="card col" id="wk1"><div class="row between"><h2>${cur ? '이번 주' : '지난주'} 한눈에 <span class="small">${md(W.mon)} ~ ${md(W.sun)}${a.length ? ` · 출석 ${a.length - ab}/${a.length}` : ''}</span></h2><button type="button" class="btn sm" data-gopg="rep">리포트 전체</button></div>
    <div class="brief">${b.line ? `<b>${esc(b.line)}</b>` : ''}${b.good.length ? `<div><span class="label">잘한 점</span>${b.good.slice(0, 2).map(x => `<span class="bg">${esc(x)}</span>`).join('')}</div>` : ''}${b.next.length ? `<div><span class="label">다음 주 할 일</span><span class="bn"><i>1</i>${esc(b.next[0])}</span></div>` : ''}${b.memo.length ? `<div><span class="label">선생님 한마디</span><span>「${esc(b.memo[0][1])}」</span></div>` : ''}</div></section>`;
}
// 답장 시간 — 연락 장 맨 위 · 한국 시간 · 30초마다 다시 봄 · 설정이 비면 안 보임
let tkT = 0;
function talkHr(s) {
  clearInterval(tkT); const h = s.talkHr, W = '월화수목금토일'; if (!h || !(h.days || []).length) return;
  const at = t => { const [a, b] = t.split(':').map(Number); return `${a < 12 ? '오전' : a === 24 ? '밤' : '오후'} ${a > 12 ? a - 12 : a}시${b ? ` ${b}분` : ''}`; }, ix = h.days.map(d => W.indexOf(d));
  const days = ix.length === 7 ? '매일' : ix.length > 2 && ix.every((x, i) => !i || x === ix[i - 1] + 1) ? `${h.days[0]} ~ ${h.days[ix.length - 1]}` : h.days.join(' · '), tel = String(h.tel || '').replace(/[^\d+]/g, '');
  const show = () => { const el = $('#tkhr'); if (!el) return clearInterval(tkT);
    const now = new Date(Date.now() + 9 * 3600e3).toISOString(), d = now.slice(0, 10), hm = now.slice(11, 16), off = (s.cal || []).some(e => e.kind === '휴원' && e.d <= d && (e.end || e.d) >= d), on = !off && h.days.includes(wdk(d)) && hm >= h.from && hm < h.to;
    const x = `<div class="row between"><h2>답장 시간</h2><span class="pill ${on ? 'p-grn' : 'p-amb'}">${on ? '지금 답장 시간' : '답장 시간 아님'}</span></div><p><b>${esc(days)} ${at(h.from)} ~ ${at(h.to)}</b></p>${h.note ? `<p class="small">${esc(h.note)}</p>` : ''}${on ? '' : `<p>지금은 답장 시간이 아니에요 · 남겨 두시면 확인하고 연락드려요</p>${tel.length >= 8 ? `<p>급하면 학원으로 전화해 주세요 <a href="tel:${tel}"><b>${esc(h.tel)}</b></a></p>` : ''}`}`;
    if (el.dataset.k !== x) { el.dataset.k = x; el.innerHTML = x; } };
  show(); tkT = setInterval(show, 30e3);
}
function tdyCard(s0) {
  const fix = (t, cls) => t && t.d === today() ? t : t && (t.pre || []).includes(today()) ? { d: today(), cls: true, mark: '결석' } : cls ? { cls } : null; // 미리 알린 결석은 그날 아직 다시 안 써진 링크에도
  const s = { ...s0, sibs: (s0.sibs || []).map(x => ({ ...x, tdy: fix(x.tdy) })) }, me = fix(s.tdy, (s.days || []).includes(wdk(today()))) || {};
  const L = [[s.name, me], ...(s.sibs || []).map(x => [x.name, x.tdy])].filter(([, t]) => t && (t === me || t.d === today()) && (t.cls || t.in || t.mark));
  if (!L.length) return '';
  const row = ([n, t]) => t.mark === '결석' ? `<div><span>${esc(n)}</span><span class="pill p-red">결석</span></div>`
    : `<div><span>${esc(n)}</span><b>${t.mark === '지각' ? '<span class="pill p-amb">지각</span> ' : ''}등원 ${t.in ? esc(t.in) : '<span class="small">아직</span>'} · 하원 ${t.out ? esc(t.out) : '<span class="small">아직</span>'}</b></div>`;
  return `<section class="card col" id="tdy"><h2>오늘 <span class="small">${md(today())} (${wdk(today())}) · 출결 태블릿 기록</span></h2><div class="list">${L.map(row).join('')}</div></section>`;
}
function gone() { $('#pub').innerHTML = logo + '<div class="card empty">링크가 없거나 바뀌었어요 · 선생님께 새 링크를 받아 주세요</div>'; }

// 사진 — 긴 변 1280px · JPEG 품질 0.6으로 줄여 문서 한 칸(1MB 아래)에 담음
function shrink(f) {
  return new Promise((ok, no) => {
    const r = new FileReader(); r.onerror = no;
    r.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => {
      let q = 0.6, k = Math.min(1, 1280 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      let u = c.toDataURL('image/jpeg', q); while (u.length > 800000 && q > 0.25) { q -= 0.1; u = c.toDataURL('image/jpeg', q); }
      u.length > 850000 ? no(new Error('too big')) : ok(u); }; im.src = r.result; };
    r.readAsDataURL(f);
  });
}

// 영상 — 유튜브 재생 기록(본 초 · 배속 · 건너뛴 횟수)을 멈추거나 끝날 때 남김
function ytId(u) { const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/); return m ? m[1] : null; }
function loadYT(cb) { if (window.YT && window.YT.Player) return cb(); window.onYouTubeIframeAPIReady = cb; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s); }
function track(el, c, P) {
  let sec = 0, last = null, maxRate = 1, skips = 0, timer = null, sent = 0;
  const p = new YT.Player(el, { videoId: ytId(c.url), playerVars: { rel: 0, modestbranding: 1, playsinline: 1 }, events: { onStateChange: ev => {
    if (ev.data === YT.PlayerState.PLAYING) { last = p.getCurrentTime(); clearInterval(timer); timer = setInterval(() => { const t = p.getCurrentTime(), r = p.getPlaybackRate(); maxRate = Math.max(maxRate, r); if (t - last > 3 * r + 2) skips++; else if (t > last) sec += t - last; last = t; }, 1000); }
    else { clearInterval(timer); if ((ev.data === YT.PlayerState.PAUSED || ev.data === YT.PlayerState.ENDED) && sec - sent >= 5) { sent = sec; st.set(`${P}/${rid()}`, { type: 'watch', cid: String(c.id || '').slice(0, 40), title: String(c.title || '').slice(0, 120), sec: Math.round(sec), dur: Math.round(p.getDuration() || 0), maxRate, skips, ended: ev.data === YT.PlayerState.ENDED, at: Date.now() }).catch(() => { }); } }
  } } });
}

// 내신 채점 — 1 답 넣기 → 2 틀린 문항 이유 고르기 → 3 분석지 (선생님께 보내고 이 기기에 남김)
function naesin(s, tok, P) {
  const L = s.naesin, box = $('#nx'), key = id => `nx_${tok}_${id}`;
  const load = id => { try { return JSON.parse(localStorage.getItem(key(id)) || 'null'); } catch (e) { return null; } };
  const keep = (id, v) => { try { localStorage.setItem(key(id), JSON.stringify(v)); } catch (e) { } };
  let cur = L[0].id, step = 1, ans = {}, why = {}, who = '학생', sending = false;
  const ex = () => L.find(e => e.id === cur) || L[0];
  const pick = id => { cur = id; const k = load(id); ans = (k && k.ans) || {}; why = (k && k.why) || {}; step = k && k.sent ? 3 : 1; draw(); };
  function draw() {
    const e = ex(), its = e.items || [];
    const tabs = L.length > 1 ? `<div class="seg">${L.map(x => `<button type="button" data-nxe="${esc(x.id)}" class="${x.id === cur ? 'on' : ''}">${esc(x.title)}</button>`).join('')}</div>` : '';
    const top = `<div class="row between"><h2>${e.kind === '학원' ? 'TEST 채점' : '내신 채점'} · ${esc(e.title)}</h2><span class="small">${md(e.d)}</span></div>${tabs}`;
    if (step === 1) {
      const done = its.filter(it => String(ans[it.no] ?? '') !== '').length;
      box.innerHTML = top + `<p class="small">시험지에 쓴 답을 그대로 눌러요 · 서답형은 받은 점수를 넣어요 · ${done} / ${its.length}</p>
      <div>${its.map(it => `<div class="nxq"><span class="no">${esc(it.no)}번<small>${esc(it.type)} · ${it.pt}점</small></span>${it.sub
        ? `<label class="row" style="gap:6px"><input type="number" inputmode="decimal" min="0" max="${it.pt}" step="0.5" data-nxs="${esc(it.no)}" value="${esc(ans[it.no] ?? '')}"><span class="small">/ ${it.pt}점</span></label>`
        : `<div class="chips">${[1, 2, 3, 4, 5].map(k => `<button type="button" data-nxa="${esc(it.no)}|${k}" class="${String(ans[it.no]) === String(k) ? 'on' : ''}">${k}</button>`).join('')}</div>`}</div>`).join('')}</div>
      <button class="btn dark" type="button" data-nxgo="2" style="min-height:46px">채점하기</button>`;
    } else if (step === 2) {
      const A = analyze(e, { ans, why });
      box.innerHTML = top + `<div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))"><span class="kpi"><span class="k">점수</span><span class="v">${A.got}<small>/ ${A.max}</small></span></span><span class="kpi"><span class="k">틀린 문항</span><span class="v">${A.wrong.length}<small>개</small></span></span></div>
      ${A.wrong.length ? `<p class="small">틀린 문항마다 이유를 골라요 · 여러 개 골라도 돼요</p><div>${A.wrong.map(w => `<div class="nxw"><b>${esc(w.no)}번 · ${esc(w.type)} <span class="small">${w.sub ? `${w.got} / ${w.pt}점` : `내 답 ${esc(w.mine || '-')} · 정답 ${esc(w.ans)}`}</span></b><div class="chips">${(w.sub ? WHY_SUB : WHY_OBJ).map(r => `<button type="button" data-nxr="${esc(w.no)}|${esc(r)}" class="${(why[w.no] || []).includes(r) ? 'on' : ''}">${esc(r)}</button>`).join('')}</div></div>`).join('')}</div>` : '<p class="ok">다 맞혔어요</p>'}
      <label class="f">작성한 사람<select id="nxWho">${['학생', '어머니', '아버지'].map(x => `<option ${x === who ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <div class="row"><button class="btn" type="button" data-nxgo="1">답 고치기</button><button class="btn dark" type="button" data-nxsend style="flex:1;min-height:46px">${sending ? '보내는 중…' : '분석지 보기 · 선생님께 보내기'}</button></div>`;
    } else {
      box.innerHTML = top + analysisHtml(e, { ans, why }, s.name, s.winterPlan, esc) + (s.wplan ? `<div class="card" style="padding:12px">${wpHtml(s.wplan.p, wpBooks(s.wplan.books), esc, { mo: s.wplan.mo || [], say: s.wplan.say, by: s.wplan.by })}</div>` : '') + `<p class="small" style="color:var(--mute)">선생님께 보냈어요 · 이 기기에서 다시 열어도 보여요</p><button class="btn" type="button" data-nxgo="1" style="align-self:flex-start">다시 채점하기</button>`;
    }
  }
  box.addEventListener('click', async ev => {
    const t = ev.target.closest('button'); if (!t) return; const D = t.dataset;
    if (D.nxe) return pick(D.nxe);
    if (D.nxa) { const [no, k] = D.nxa.split('|'); ans[no] = String(ans[no]) === k ? '' : k; keep(cur, { ans, why }); return draw(); }
    if (D.nxr) { const [no, r] = [D.nxr.slice(0, D.nxr.indexOf('|')), D.nxr.slice(D.nxr.indexOf('|') + 1)], a = why[no] || (why[no] = []), i = a.indexOf(r); i < 0 ? a.push(r) : a.splice(i, 1); keep(cur, { ans, why }); return draw(); }
    if (D.nxgo) {
      if (D.nxgo === '2') { const miss = (ex().items || []).filter(it => String(ans[it.no] ?? '') === ''); if (miss.length) return toast(`${miss.slice(0, 3).map(x => x.no).join(', ')}번 답이 비었어요`); }
      step = +D.nxgo; draw(); return box.scrollIntoView({ block: 'start' });
    }
    if (D.nxsend !== undefined) {
      if (sending) return; const e = ex(), its = e.items || [], wn = new Set(analyze(e, { ans, why }).wrong.map(w => w.no));
      const okR = new Set([...WHY_OBJ, ...WHY_SUB]), A2 = {}, W2 = {};
      its.forEach(it => { A2[it.no] = String(ans[it.no] ?? '').slice(0, 4); if (wn.has(it.no) && (why[it.no] || []).length) W2[it.no] = why[it.no].filter(r => okR.has(r)).slice(0, 5); });
      who = fv('nxWho') || '학생'; sending = true; draw();
      try { await st.set(`${P}/${rid()}`, { type: 'naesin', eid: String(e.id).slice(0, 40), title: String(e.title || '').slice(0, 60), ans: A2, why: W2, who, at: Date.now() }); keep(cur, { ans, why, sent: true }); step = 3; }
      catch (err) { console.error(err); toast('보내지 못했어요 · 다시 눌러 주세요'); }
      sending = false; draw(); box.scrollIntoView({ block: 'start' });
    }
  });
  box.addEventListener('change', ev => { const D = ev.target.dataset; if (D.nxs) { const it = (ex().items || []).find(x => x.no === D.nxs), v = ev.target.value.trim(); ans[D.nxs] = v === '' ? '' : String(Math.max(0, Math.min(it ? it.pt : 30, Math.round(+v * 2) / 2 || 0))); ev.target.value = ans[D.nxs]; keep(cur, { ans, why }); } if (ev.target.id === 'nxWho') who = ev.target.value; });
  pick(cur);
}
