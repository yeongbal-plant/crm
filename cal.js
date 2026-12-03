// 학원 달력 — 한 달을 주 단위 줄로 · 여러 날 일정은 이어진 막대 (운영 도구 · 학부모 링크가 같이 씀)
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
