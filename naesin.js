// 내신 빠른채점 — 문항표 읽기 · 채점 · 틀린 이유 · 분석지 (운영 도구와 학생 링크 화면이 같이 씀)
export const WHY_OBJ = ['단어 뜻을 몰랐어요', '문장 구조가 안 보였어요', '연결어 · 지시어를 놓쳤어요', '선지를 끝까지 안 봤어요', '글 전체 흐름을 못 잡았어요', '아는 글이라 빨리 넘겼어요', '어법 개념을 몰랐어요', '시간이 모자랐어요', '실수했어요 (마킹 · 발문)'];
export const WHY_SUB = ['조건(어형 · 단어 수)을 안 지켰어요', '본문 표현을 형태에 맞게 못 바꿨어요', '철자 · 문법 실수가 있었어요', '무엇을 쓸지 몰랐어요', '어법 개념을 몰랐어요', '단어 뜻을 몰랐어요', '시간이 모자랐어요'];
export const FIX = {
  '단어 뜻을 몰랐어요': '본문 · 선지 단어를 뜻 하나가 아니라 문맥 속 뜻으로 외워요',
  '문장 구조가 안 보였어요': '긴 문장은 주어 · 동사부터 표시하고 끊어 읽는 연습을 해요',
  '연결어 · 지시어를 놓쳤어요': '연결어 · 지시어에 표시하고 앞뒤 관계를 한 줄로 적어 봐요',
  '선지를 끝까지 안 봤어요': '맞힌 문제도 나머지 선지가 왜 틀렸는지 근거를 말해 봐요',
  '글 전체 흐름을 못 잡았어요': '문단마다 핵심 문장을 한 줄로 요약하며 흐름을 잡아요',
  '아는 글이라 빨리 넘겼어요': '아는 지문도 발문 조건부터 표시하고 풀어요',
  '어법 개념을 몰랐어요': '틀린 어법 개념을 정리하고 같은 개념 문제를 다시 풀어요',
  '시간이 모자랐어요': '시간을 재고 풀어 보고, 오래 걸린 유형부터 연습해요',
  '실수했어요 (마킹 · 발문)': '발문 핵심(옳은 / 틀린 · 개수)에 표시하고 마킹을 다시 확인해요',
  '조건(어형 · 단어 수)을 안 지켰어요': '답을 쓴 뒤 조건을 하나씩 체크하는 습관을 들여요',
  '본문 표현을 형태에 맞게 못 바꿨어요': '본문 문장을 다른 형태(수동 · 분사 · 관계사)로 바꿔 쓰는 연습을 해요',
  '철자 · 문법 실수가 있었어요': '서답형 답안을 소리 내어 읽으며 철자 · 수 일치를 확인해요',
  '무엇을 쓸지 몰랐어요': '본문 핵심 내용을 우리말 · 영어로 요약하는 연습을 해요'
};
// 출처 글에서 갈래 · 변형 여부를 읽음 (교과서 · 모의고사 · 부교재 · 외부 지문 / 원문 · 변형)
export const srcKind = src => { const t = String(src || ''); return { k: /외부|새\s?지문|범위\s?밖/.test(t) ? '외부 지문' : /모의|학평|평가원|수능|학력평가/.test(t) ? '모의고사' : /부교재|올림포스|수특|수능특강|EBS|프린트|리딩|워크북/.test(t) ? '부교재' : /교과서|본문|\d+\s?과|lesson/i.test(t) ? '교과서' : '', v: /변형/.test(t) ? '변형 O' : /원문/.test(t) ? '변형 X' : '' }; };
const n = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(x) ? x : null; };

// 「번호 유형 정답 배점 출처 | 핵심 포인트」 한 줄에 한 문항 · 출처에 교과서 · 모의 · 부교재 · 외부 와 원문 · 변형을 쓰면 출처별 정답률이 나옴 · 번호가 「서답」으로 시작하면 서답형(정답 칸은 - 로)
export function parseItems(text) {
  const items = [], bad = [];
  String(text || '').split('\n').map(l => l.trim()).filter(Boolean).forEach((l, i) => {
    const p = l.split(/\s+/); const [no, type, ans, pt] = p, src = p.slice(4).join(' ');
    const sub = /^서답/.test(no || ''), ptv = n(pt);
    if (!/^[0-9A-Za-z가-힣-]{1,10}$/.test(no || '') || !type || ptv === null || ptv <= 0 || ptv > 30 || (!sub && !/^[1-5]$/.test(ans || ''))) { bad.push(i + 1); return; }
    const [sr, key] = src.split('|').map(x => x.trim()); // 「출처 | 핵심 포인트」
    items.push({ no, type: type.slice(0, 20), ans: sub ? '' : ans, pt: ptv, sub, src: (sr || '').slice(0, 40), ...(key ? { key: key.slice(0, 80) } : {}) });
  });
  const dup = items.map(x => x.no).filter((x, i, a) => a.indexOf(x) !== i);
  return { items, bad, dup: [...new Set(dup)] };
}

export function analyze(ex, sub) {
  const ans = (sub && sub.ans) || {}, why = (sub && sub.why) || {}, its = (ex && ex.items) || [];
  let got = 0, max = 0, objOk = 0, objN = 0, subGot = 0, subMax = 0; const byType = {}, bySrc = {}, wrong = [], rc = {};
  its.forEach(it => {
    max += it.pt; const t = byType[it.type] || (byType[it.type] = { got: 0, max: 0 }), sk = srcKind(it.src);
    let g;
    if (it.sub) { g = Math.max(0, Math.min(it.pt, n(ans[it.no]) ?? 0)); subGot += g; subMax += it.pt; }
    else { objN++; g = String(ans[it.no] || '') === it.ans ? it.pt : 0; if (g) objOk++; }
    got += g; t.got += g; t.max += it.pt;
    [sk.k, sk.v].filter(Boolean).forEach(k => { const o = bySrc[k] || (bySrc[k] = { n: 0, ok: 0 }); o.n++; if (g >= it.pt) o.ok++; });
    if (g < it.pt) { const w = (why[it.no] || []).filter(x => FIX[x] || WHY_OBJ.includes(x) || WHY_SUB.includes(x)); w.forEach(x => rc[x] = (rc[x] || 0) + 1); wrong.push({ ...it, mine: ans[it.no] ?? '', got: g, why: w }); }
  });
  const reasons = Object.entries(rc).sort((a, b) => b[1] - a[1]);
  const types = Object.entries(byType).map(([k, v]) => ({ k, ...v, rate: v.max ? Math.round(v.got / v.max * 100) : 0 })).sort((a, b) => a.rate - b.rate);
  const SO = ['교과서', '모의고사', '부교재', '외부 지문', '변형 O', '변형 X'], srcs = SO.filter(k => bySrc[k]).map(k => ({ k, ...bySrc[k], rate: Math.round(bySrc[k].ok / bySrc[k].n * 100) }));
  return { srcs, got: Math.round(got * 10) / 10, max: Math.round(max * 10) / 10, objOk, objN, subGot: Math.round(subGot * 10) / 10, subMax, types, wrong, reasons, fixes: reasons.map(([k]) => FIX[k]).filter(Boolean) };
}

// 분석지 — 점수 · 영역별 정답률 · 틀린 문항과 이유 · 해결책 · 겨울방학 연결
export function analysisHtml(ex, sub, name, winter, esc) {
  const A = analyze(ex, sub), weak = A.types.filter(t => t.rate < 100).slice(0, 2);
  return `<div class="col" style="gap:12px">
  <div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(112px,1fr))"><span class="kpi"><span class="k">총점</span><span class="v">${A.got}<small>/ ${A.max}</small></span></span><span class="kpi"><span class="k">객관식</span><span class="v">${A.objOk}<small>/ ${A.objN}문항</small></span></span>${A.subMax ? `<span class="kpi"><span class="k">서답형</span><span class="v">${A.subGot}<small>/ ${A.subMax}</small></span></span>` : ''}<span class="kpi"><span class="k">틀린 문항</span><span class="v">${A.wrong.length}<small>개</small></span></span></div>
  ${ex.note ? `<div><b>이번 시험 총평</b><p class="small" style="white-space:pre-wrap">${esc(ex.note)}</p></div>` : ''}
  <div><b>${esc(name)} 학생 분석</b><ul class="pts">${weak.length ? `<li>정답률이 가장 낮은 영역은 ${weak.map(t => `${esc(t.k)} (${t.rate}%)`).join(' · ')}입니다.</li>` : '<li>모든 영역을 맞혔습니다.</li>'}${(() => { const g = k => A.srcs.find(x => x.k === k), tb = g('교과서'), nw = [g('모의고사'), g('외부 지문')].filter(Boolean).sort((a, b) => a.rate - b.rate)[0]; return tb && nw && nw.rate < tb.rate ? `<li>${esc(nw.k)} 지문 정답률(${nw.rate}%)이 교과서(${tb.rate}%)보다 낮아요 · 처음 보는 지문 독해를 보완해야 해요.</li>` : ''; })()}${A.reasons.length ? `<li>가장 많이 고른 틀린 이유는 「${esc(A.reasons[0][0])}」(${A.reasons[0][1]}문항)입니다.</li>` : ''}</ul></div>
  <div><b>영역별 정답률</b><div class="col" style="gap:6px;margin-top:6px">${A.types.map(t => `<div style="display:grid;grid-template-columns:96px minmax(0,1fr) 92px;gap:8px;align-items:center"><span class="small">${esc(t.k)}</span><div class="bar" style="height:10px"><i style="width:${t.rate}%"></i></div><span class="small" style="text-align:right">${t.got}/${t.max} · ${t.rate}%</span></div>`).join('')}</div></div>
  ${A.srcs.length > 1 ? `<div><b>출처 · 변형별 정답률 <span class="small">문항 수 기준</span></b><div class="col" style="gap:6px;margin-top:6px">${A.srcs.map(t => `<div style="display:grid;grid-template-columns:96px minmax(0,1fr) 92px;gap:8px;align-items:center"><span class="small">${esc(t.k)}</span><div class="bar" style="height:10px"><i style="width:${t.rate}%"></i></div><span class="small" style="text-align:right">${t.ok}/${t.n} · ${t.rate}%</span></div>`).join('')}</div></div>` : ''}
  ${A.wrong.length ? `<div><b>틀린 문항</b><div class="list">${A.wrong.map(w => `<div style="display:block"><div class="row between"><b>${esc(w.no)}번 · ${esc(w.type)}</b><span class="pill p-red">${w.sub ? `${w.got}/${w.pt}점` : `내 답 ${esc(w.mine || '-')} → 정답 ${esc(w.ans)}`}</span></div>${w.src ? `<p class="small">${esc(w.src)}</p>` : ''}${w.key ? `<p class="small"><b>핵심 포인트</b> ${esc(w.key)}</p>` : ''}${w.why.length ? `<p class="small"><b>틀린 이유</b> ${w.why.map(esc).join(' · ')}</p>` : ''}</div>`).join('')}</div></div>` : ''}
  ${A.fixes.length ? `<div><b>해결책</b><ol style="margin:6px 0 0;padding-left:20px;display:grid;gap:4px">${A.fixes.map(f => `<li class="small">${esc(f)}</li>`).join('')}</ol></div>` : ''}
  ${winter ? `<div class="card" style="background:var(--soft);border-color:transparent;padding:12px"><b>겨울방학 대비</b><p class="small" style="white-space:pre-wrap">${esc(winter)}</p>${A.fixes.length ? `<p class="small"><b>${esc(name)} 학생 중점</b> · ${A.fixes.slice(0, 2).map(esc).join(' · ')}</p>` : ''}</div>` : ''}
  </div>`;
}

// 시험 전 다시 볼 문항 — 여러 시험의 틀린 문항을 한 목록으로 · 유형별로 묶음 (L = [{ e: 문항표, sub: 제출, d: 시험 날짜 }] · 같은 시험은 하나만 넣어 부름)
export function review(L, from, to) {
  const exams = [], items = [], rc = {};
  L.forEach(({ e, sub, d }) => {
    const A = analyze(e, sub), t = e.kind === '학원' ? e.title || '' : [e.school, e.title].filter(Boolean).join(' ');
    exams.push({ eid: e.id || '', t, d, n: A.wrong.length, got: A.got, max: A.max, teacher: !!sub.teacher });
    A.wrong.forEach(w => { w.why.forEach(x => rc[x] = (rc[x] || 0) + 1); items.push({ eid: e.id || '', t, d, no: w.no, type: w.type, sub: !!w.sub, mine: String(w.mine ?? ''), ans: w.ans, got: w.got, pt: w.pt, src: w.src || '', why: w.why, teacher: !!sub.teacher }); });
  });
  const G = {}; items.forEach(x => (G[x.type] = G[x.type] || []).push(x));
  const groups = Object.entries(G).map(([k, I]) => ({ k, items: I })).sort((a, b) => b.items.length - a.items.length || a.k.localeCompare(b.k));
  const reasons = Object.entries(rc).sort((a, b) => b[1] - a[1]);
  return { from, to, exams, groups, n: items.length, reasons: reasons.slice(0, 5), fixes: reasons.map(([k]) => FIX[k]).filter(Boolean).slice(0, 4) };
}
// 목록 그리기 — by 유형(묶음) · 시험(시험 순) · 운영 도구 · 학부모 링크 · 인쇄가 같이 씀
export function reviewHtml(rv, esc, by) {
  const md = d => d ? esc(String(d).slice(5, 10).replace('-', '/')) : '';
  if (!rv || !rv.n) return `<p class="small">${rv && rv.exams && rv.exams.length ? '고른 시험에서 틀린 문항이 없어요' : '이 기간에 채점한 시험이 없어요'}</p>`;
  const row = (x, head) => `<div class="rvi"><div class="row between"><b>${head}</b><span class="pill p-red">${x.sub ? `${x.got} / ${x.pt}점` : x.mine ? `내 답 ${esc(x.mine)} · 정답 ${esc(x.ans)}` : `정답 ${esc(x.ans)}`}</span></div>${x.src ? `<p class="small">${esc(x.src)}</p>` : ''}<p class="small">${x.why.length ? `<b>틀린 이유</b> ${x.why.map(esc).join(' · ')}` : x.teacher ? '틀린 이유 없음 · 선생님 입력' : '틀린 이유 안 고름'}</p>${x.why.length && FIX[x.why[0]] ? `<p class="small"><b>해결책</b> ${esc(FIX[x.why[0]])}</p>` : ''}</div>`;
  const body = by === '시험'
    ? rv.exams.filter(x => x.n).map(x => `<div class="rvg"><div class="row between"><b>${esc(x.t)} <span class="small">${md(x.d)}${x.teacher ? ' · 선생님 입력' : ''}</span></b><span class="small">${x.got} / ${x.max} · 틀림 ${x.n}</span></div>${rv.groups.flatMap(g => g.items).filter(y => y.eid === x.eid).map(y => row(y, `${esc(y.no)}번 · ${esc(y.type)}`)).join('')}</div>`).join('')
    : rv.groups.map(g => `<div class="rvg"><div class="row between"><b>${esc(g.k)}</b><span class="small">${g.items.length}문항</span></div>${g.items.map(y => row(y, `${esc(y.t)} <span class="small">${md(y.d)}</span> · ${esc(y.no)}번`)).join('')}</div>`).join('');
  return `<p class="small">${md(rv.from) || '처음'} ~ ${md(rv.to)} · 시험 ${rv.exams.length}개 · 틀린 문항 ${rv.n}개${rv.groups.length ? ' · 많이 틀린 유형 ' + rv.groups.slice(0, 3).map(g => `${esc(g.k)} ${g.items.length}`).join(' · ') : ''}</p>
  <div class="col rvl" style="gap:12px">${body}</div>
  ${rv.fixes.length ? `<div><b>시험 전 해결책</b><ol style="margin:6px 0 0;padding-left:20px;display:grid;gap:4px">${rv.fixes.map(f => `<li class="small">${esc(f)}</li>`).join('')}</ol></div>` : ''}`;
}
