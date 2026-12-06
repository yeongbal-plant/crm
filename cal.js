// 학원 달력 · 주간 격자 — 운영 도구 · 학부모 링크가 같이 씀
// monthCal: 한 달을 주 단위 줄로 · 여러 날 일정은 이어진 막대 / weekGrid: 요일마다 계획(반 숙제)과 실제(출결 · 숙제 · 진도 · TEST · 단어)
const add = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const KIND = { 휴원: 'k-off', 시험: 'k-exam', 설명회: 'k-ev', 행사: 'k-ev', 보강: 'k-etc', 기타: 'k-etc' };
export function monthCal(items, m, today, esc, maxLanes = 3) {
  const [y, mo] = m.split('-').map(Number), first = `${m}-01`, last = new Date(Date.UTC(y, mo, 0)).toISOString().slice(0, 10);
  const pad = (new Date(first + 'T00:00:00Z').getUTCDay() + 6) % 7; let ws = add(first, -pad); const weeks = [];
  while (ws <= last) { weeks.push(ws); ws = add(ws, 7); }
  const head = ['월', '화', '수', '목', '금', '토', '일'].map((d, i) => `<span class="cw${i > 4 ? ' we' : ''}">${d}</span>`).join('');
  return `<div class="mcal"><div class="mrow mh">${head}</div>${weeks.map(w0 => {
    const w6 = add(w0, 6), ev = items.filter(e => e.d <= w6 && (e.end || e.d) >= w0).sort((a, b) => a.d.localeCompare(b.d) || ((b.end || b.d).localeCompare(a.end || a.d)));
    const lanes = []; ev.forEach(e => { const s = e.d < w0 ? w0 : e.d, t = (e.end || e.d) > w6 ? w6 : (e.end || e.d); const c0 = Math.round((Date.parse(s) - Date.parse(w0)) / 864e5), c1 = Math.round((Date.parse(t) - Date.parse(w0)) / 864e5);
      let L = lanes.findIndex(l => l.every(x => x[1] < c0 || x[0] > c1)); if (L < 0) { lanes.push([]); L = lanes.length - 1; } lanes[L].push([c0, c1, e]); });
    const more = lanes.slice(maxLanes).flat().length;
    const days = Array.from({ length: 7 }, (_, i) => { const d = add(w0, i), out = d.slice(0, 7) !== m, off = items.some(e => e.kind === '휴원' && e.d <= d && (e.end || e.d) >= d);
      return `<span class="cd${out ? ' out' : ''}${d === today ? ' on' : ''}${off || i > 4 ? ' we' : ''}" style="grid-column:${i + 1};grid-row:1">${+d.slice(8)}</span>`; }).join('');
    const bars = lanes.slice(0, maxLanes).map((l, li) => l.map(([c0, c1, e]) => `<span class="cb ${KIND[e.kind] || 'k-etc'}${e.d < w0 ? ' cont' : ''}" style="grid-column:${c0 + 1}/${c1 + 2};grid-row:${li + 2}" title="${esc(e.title)}">${esc(e.title)}</span>`).join('')).join('');
    return `<div class="mrow">${days}${bars}${more ? `<span class="small cm" style="grid-column:1/-1;grid-row:${maxLanes + 2}">+ ${more}개 더</span>` : ''}</div>`; }).join('')}</div>`;
}

const TONE = { 완료: 'ok', 출석: 'ok', 보충: 'ok', 부분: 'mid', 지각: 'mid', 미완: 'bad', 결석: 'bad' };
export function weekGrid(days, esc, today) {
  const wd = d => '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()], md = d => d.slice(5).replace('-', '/');
  const chip = (t, k) => t ? `<span class="gc g-${TONE[k || t] || 'n'}">${esc(t)}</span>` : '';
  return `<div class="wgrid">${days.map(x => { const any = x.cls || x.att || x.hw || x.lec || x.rt || x.word || (x.pt && x.pt.pl);
    return `<div class="wd${x.d === today ? ' on' : ''}${x.cls ? ' cls' : ''}${!any && !x.plan ? ' nil' : ''}"><b>${wd(x.d)} <span>${md(x.d)}</span></b>
      ${x.plan ? `<p class="wp" title="${esc(x.plan)}">${esc(x.plan)}</p>` : x.cls ? '<p class="wp small">수업</p>' : ''}
      ${x.pt && x.pt.pl ? `<p class="wpt" title="PLAN·T 플래너 ${esc(x.pt.s || '')}"><i style="width:${Math.min(100, Math.round(x.pt.dn / x.pt.pl * 100))}%"></i><span>플래너 ${Math.round(x.pt.dn)}/${Math.round(x.pt.pl)}분${x.pt.s ? ' · ' + esc(x.pt.s) : ''}</span></p>` : ''}
      <div class="wc">${chip(x.att)}${x.hw ? chip('숙제 ' + x.hw, x.hw) : ''}${x.lec ? chip(x.lec + '강', '완료') : ''}${x.rt ? chip('TEST ' + x.rt, /재시험/.test(x.rt) ? '미완' : '완료') : ''}${x.word ? chip('단어 ' + x.word) : ''}${!any ? '<span class="small">-</span>' : ''}</div></div>`; }).join('')}</div>`;
}
