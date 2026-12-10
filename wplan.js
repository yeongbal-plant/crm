// 방학 완주 계획 — 시작일 · 목표일 · 교재별 강 범위로 주당 강 수 · 교재별 마감 주차 · 날짜를 계산 (운영 도구 · 학부모 링크가 같이 씀)
// 교재 목록은 설정 「완주 계획 교재」 한 줄에 「커리큘럼|단어 · 이름 · 총 강 수」
export const BOOKS0 = '커리큘럼 | START-UP | 42\n커리큘럼 | BUILD-UP | 42\n커리큘럼 | ESSENTIAL | 41\n단어 | 고단끝 | 120';
export const MONTHS0 = '1월 | 01.02 ~ 01.31 | 독해특강\n2월 | 02.01 ~ 02.28 | 서술형특강 (고등 내신)\n3월 | ~ 03.05 | 내신 대비 · 학교별 맞춤';
export function books(text) {
  return String(text || BOOKS0).split('\n').map(l => l.split('|').map(x => x.trim())).filter(p => p.length >= 3 && p[1] && +p[2] > 0)
    .map(([k, n, t]) => ({ k: /단어/.test(k) ? 'voc' : 'cur', n: n.slice(0, 30), t: Math.min(999, Math.round(+t)) })).slice(0, 30);
}
export function months(text) {
  return String(text ?? MONTHS0).split('\n').map(l => l.split('|').map(x => x.trim())).filter(p => p[0]).map(([m, d, t]) => ({ m: m.slice(0, 10), d: (d || '').slice(0, 30), t: (t || '').slice(0, 40) })).slice(0, 6);
}
const D = s => new Date(s + 'T00:00:00Z'), ymd = d => d.toISOString().slice(0, 10), add = (s, n) => ymd(new Date(D(s).getTime() + n * 864e5));
const isD = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(D(s));
export const wkLabel = s => `${+s.slice(5, 7)}월 ${Math.ceil(+s.slice(8, 10) / 7)}주`; // 그 달 몇째 주 (날짜 ÷ 7 올림)
export const md = s => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`;

// p = { start, end, items: [{ b: 교재 이름, from, to, rep }], brk: [{ f, t }] } · B = books()
export function calc(p, B) {
  if (!p || !isD(p.start) || !isD(p.end)) return { ok: false, why: '시작일 · 목표일을 넣어 주세요' };
  if (p.end < p.start) return { ok: false, why: '목표일이 시작일보다 앞이에요' };
  const brk = (p.brk || []).filter(x => isD(x.f) && isD(x.t) && x.t >= x.f);
  const weeks = []; for (let s = p.start; s <= p.end; s = add(s, 7)) if (!brk.some(x => s >= x.f && s <= x.t)) weeks.push(s);
  if (!weeks.length) return { ok: false, why: '쉬는 기간을 빼면 남는 주가 없어요' };
  const tracks = {};
  (p.items || []).forEach(it => {
    const bk = B.find(x => x.n === it.b); if (!bk) return;
    const from = Math.max(1, Math.min(bk.t, Math.round(+it.from || 1))), to = Math.max(from, Math.min(bk.t, Math.round(+it.to || bk.t))), rep = bk.k === 'voc' ? Math.max(1, Math.min(5, Math.round(+it.rep || 1))) : 1;
    (tracks[bk.k] = tracks[bk.k] || []).push({ b: bk.n, k: bk.k, from, to, rep, n: (to - from + 1) * rep });
  });
  const out = {};
  Object.entries(tracks).forEach(([k, R]) => {
    const total = R.reduce((a, x) => a + x.n, 0), per = Math.ceil(total / weeks.length); let cum = 0;
    R.forEach(r => { const s0 = cum; cum += r.n; r.sw = Math.floor(s0 / per) + 1; r.ew = Math.ceil(cum / per); r.date = weeks[r.ew - 1]; r.perW = r.ew - r.sw + 1; });
    out[k] = { total, per, used: Math.ceil(total / per), rows: R };
  });
  if (!Object.keys(out).length) return { ok: false, why: '교재 범위를 하나 이상 넣어 주세요' };
  return { ok: true, weeks: weeks.length, wkStarts: weeks, start: p.start, end: p.end, brk, tracks: out };
}

// 한 장 그리기 — esc는 부르는 쪽 것 · opt.mo = 고른 방학 특강 · opt.say = 선생님 한마디 · opt.title
export function html(p, B, esc, opt = {}) {
  const C = calc(p, B); if (!C.ok) return `<p class="small">${esc(C.why)}</p>`;
  const W = C.weeks, cur = C.tracks.cur, voc = C.tracks.voc, all = [cur, voc].filter(Boolean);
  const lastCur = cur && cur.rows[cur.rows.length - 1], lastVoc = voc && voc.rows[voc.rows.length - 1];
  const kp = (k, v, s, dark) => `<div class="wpk${dark ? ' on' : ''}"><span class="k">${k}</span><b>${v}</b><span class="small">${s}</span></div>`;
  const row = r => `<div class="wpr"><div class="row between" style="gap:8px;flex-wrap:wrap"><b>${esc(r.b)} <span class="small">${r.from}강 ~ ${r.to}강${r.rep > 1 ? ` × ${r.rep}회독` : ''}</span></b><span class="wpd">마감 ${r.ew}주차 · ${wkLabel(r.date)} (${md(r.date)})</span></div>
    <div class="wpbar"><i style="left:${(r.sw - 1) / W * 100}%;width:${r.perW / W * 100}%"></i></div><span class="small">${r.sw}~${r.ew}주차 · ${r.n}강</span></div>`;
  const mo = opt.mo || [];
  return `<div class="wplan col" style="gap:10px">
  <div class="row between" style="flex-wrap:wrap;gap:6px"><b>${esc(opt.title || '방학 완주 계획')}</b><span class="pill">${md(C.start)} ~ ${md(C.end)} · ${W}주${C.brk.length ? ' · 쉬는 주 뺌' : ''}</span></div>
  ${mo.length ? `<div class="wpmo">${mo.map(m => `<div><b>${esc(m.m)} ${esc(m.t)}</b><span class="small">${esc(m.d)}</span></div>`).join('')}</div>` : ''}
  <div class="wpks">${cur ? kp('커리큘럼 완료까지', `${cur.used}주`, lastCur ? `${wkLabel(lastCur.date)} 마감` : '', true) + kp('주당 강의', `${cur.per}강`, `한 달(4주) ${cur.per * 4}강`) + kp('커리큘럼 전체', `${cur.total}강`, `교재 ${cur.rows.length}권`) : ''}${voc ? kp('단어 주당', `${voc.per}강`, `총 ${voc.total}강`, !cur) : ''}</div>
  ${cur ? `<div class="col" style="gap:8px"><b class="small">커리큘럼</b>${cur.rows.map(row).join('')}</div>` : ''}
  ${voc ? `<div class="col" style="gap:8px"><b class="small">단어 병행</b>${voc.rows.map(row).join('')}</div>` : ''}
  <div class="wpcall">${all.map(t => `<span><b>1주에 ${t.per}강</b> ${t === cur ? '커리큘럼' : '단어'} · ${t.used}주 · 총 ${t.total}강</span>`).join('')}<span class="small">목표일 ${md(C.end)}까지 · 마감 날짜는 그 주 분량을 점검하는 테스트 날</span></div>
  ${opt.say ? `<div class="wpsay">${esc(opt.say)}${opt.by ? `<span class="small">— ${esc(opt.by)}</span>` : ''}</div>` : ''}
  </div>`;
}
