import { stack, esc, num, onVisible, reduce } from './_shared.js';
import { showTip, hideTip } from './grafico-barras.js';

export const meta = {
  id: 'grafico-linha', name: 'Gráfico de linha', category: 'dados', styles: ['minimal'],
  tags: ['grafico', 'linha', 'area', 'chart', 'svg', 'tendencia', 'serie temporal', 'crosshair', 'tooltip', 'periodo'],
  description: 'Linhas suaves com área em degradê, cursor que segue o mouse por todas as séries, linha que se desenha e troca de período.',
};

/** createLineChart(el, { labels, series: [{ name, color, data }], format, title }) → { update(labels, series) } */
export function createLineChart(root, { labels = [], series = [], format = num, title = '', sub = '', periods } = {}) {
  const W = 640, H = 240, pl = 44, pb = 26, pt = 12, iw = W - pl - 10, ih = H - pb - pt;
  root.innerHTML = `<div class="dx-card ch"><div class="ch-h"><div><b>${esc(title)}</b><small>${esc(sub)}</small></div>${periods ? `<select class="dx-sel" aria-label="Período">${Object.keys(periods).map((p) => `<option>${p}</option>`).join('')}</select>` : ''}</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}"></svg><div class="ch-leg"></div></div>`;
  const svg = root.querySelector('svg');
  let L, S, x, y;
  const path = (d) => d.map((v, i) => [x(i), y(v)]).map(([px, py], i, a) => { if (!i) return `M${px},${py}`; const [qx, qy] = a[i - 1], c = (qx + px) / 2; return `C${c},${qy} ${c},${py} ${px},${py}`; }).join('');
  const draw = (labels2, series2) => {
    L = labels2; S = series2;
    const all = S.flatMap((s) => s.data), lo = Math.min(...all) * 0.9, hi = Math.max(...all) * 1.05;
    x = (i) => pl + (i / (L.length - 1)) * iw; y = (v) => pt + ih - ((v - lo) / (hi - lo)) * ih;
    const step = Math.ceil(L.length / 8);
    svg.innerHTML = `<defs>${S.map((s, k) => `<linearGradient id="lg${k}${root.dataset.u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".28"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`).join('')}</defs>
      <g class="grid ax">${[0, 1, 2, 3, 4].map((i) => { const v = lo + ((hi - lo) / 4) * i; return `<line x1="${pl}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${format(v)}</text>`; }).join('')}</g>
      <g class="ax">${L.map((l, i) => (i % step ? '' : `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(l)}</text>`)).join('')}</g>
      ${S.map((s, k) => `<path d="${path(s.data)}L${x(L.length - 1)},${pt + ih}L${pl},${pt + ih}Z" fill="url(#lg${k}${root.dataset.u})"/><path class="ln" style="--e:${s.color}" d="${path(s.data)}"/>`).join('')}
      <g class="cur" style="display:none"><line y1="${pt}" y2="${pt + ih}"/>${S.map((s) => `<circle r="4.5" style="--e:${s.color}"/>`).join('')}</g><rect x="${pl}" y="0" width="${iw}" height="${H}" fill="transparent"/>`;
    root.querySelector('.ch-leg').innerHTML = S.map((s) => `<span><i style="--e:${s.color}"></i>${esc(s.name)}</span>`).join('');
    if (!reduce()) svg.querySelectorAll('.ln').forEach((p) => { const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.style.transition = 'none'; void p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1)'; setTimeout(() => { p.style.strokeDashoffset = 0; }, 20); });
  };
  root.dataset.u = Math.random().toString(36).slice(2, 6);
  svg.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect(), sx = ((e.clientX - r.left) / r.width) * W, i = Math.max(0, Math.min(L.length - 1, Math.round(((sx - pl) / iw) * (L.length - 1))));
    const g = svg.querySelector('.cur'); g.style.display = '';
    g.querySelector('line').setAttribute('x1', x(i)); g.querySelector('line').setAttribute('x2', x(i));
    g.querySelectorAll('circle').forEach((c, k) => { c.setAttribute('cx', x(i)); c.setAttribute('cy', y(S[k].data[i])); });
    const top = Math.min(...S.map((s) => y(s.data[i])));
    showTip(r.left + (x(i) / W) * r.width, r.top + (top / H) * r.height, `<b>${esc(L[i])}</b>${S.map((s) => `<span><i style="--e:${s.color}"></i>${esc(s.name)}: ${format(s.data[i])}</span>`).join('')}`);
  });
  svg.addEventListener('pointerleave', () => { svg.querySelector('.cur').style.display = 'none'; hideTip(); });
  root.querySelector('select')?.addEventListener('change', (e) => { const p = periods[e.target.value]; draw(p.labels, p.series); });
  onVisible(root, () => draw(labels, series));
  return { update: draw };
}

export function render(el) {
  let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const walk = (n, start, vol, trend) => { let v = start; return Array.from({ length: n }, () => (v = Math.max(5, v + (r() - 0.45) * vol + trend))); };
  const mk = (n, lab) => ({ labels: Array.from({ length: n }, (_, i) => lab(i)), series: [{ name: 'Visitas', color: 'var(--c-primary)', data: walk(n, 120, 30, 2) }, { name: 'Cadastros', color: '#0ea5e9', data: walk(n, 60, 14, 1) }] });
  const day = (n) => (i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1) + i); return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }); };
  const periods = { 'Últimos 7 dias': mk(7, day(7)), 'Últimos 30 dias': mk(30, day(30)), '12 meses': mk(12, (i) => ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][i]) };
  const root = stack(el, `<div data-c></div>`, 'wide');
  const first = periods['Últimos 7 dias'];
  createLineChart(root.querySelector('[data-c]'), { title: 'Tráfego do site', sub: 'visitas e cadastros', ...first, periods, format: (v) => num(Math.round(v)) });
}

export const code = `import { createLineChart } from './grafico-linha.js';

const ch = createLineChart(el, {
  title: 'Tráfego', labels: ['1 dez', '2 dez', '3 dez'],
  series: [{ name: 'Visitas', color: '#6d5efc', data: [120, 140, 135] }],
});
ch.update(novosLabels, novasSeries);`;
