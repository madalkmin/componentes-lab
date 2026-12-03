import { stack, IC, esc, num, brl } from './_shared.js';

export const meta = {
  id: 'kpi', name: 'Cards de KPI com sparkline', category: 'dados', styles: ['minimal', 'soft'],
  tags: ['kpi', 'metricas', 'indicadores', 'dashboard', 'sparkline', 'mini grafico', 'variacao', 'cards', 'estatisticas'],
  description: 'Cartões de métrica com valor, variação colorida e mini gráfico que revela o valor de cada ponto no hover.',
};

/** sparkline(values, { w, h }) → { svg, points } */
export function sparkline(vals, { w = 200, h = 46 } = {}) {
  const lo = Math.min(...vals), hi = Math.max(...vals), sx = w / (vals.length - 1), y = (v) => h - 3 - ((v - lo) / (hi - lo || 1)) * (h - 6);
  const pts = vals.map((v, i) => [i * sx, y(v)]);
  const d = pts.map(([x, yy], i) => {
    if (!i) return `M${x},${yy}`;
    const [px, py] = pts[i - 1], cx = (px + x) / 2; return `C${cx},${py} ${cx},${yy} ${x},${yy}`;
  }).join('');
  return { pts, svg: `<svg class="sp" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${d}L${w},${h}L0,${h}Z"/><path class="l" d="${d}" vector-effect="non-scaling-stroke"/><line class="hl" y1="0" y2="${h}" x1="-9" x2="-9" vector-effect="non-scaling-stroke"/></svg>` };
}

/** createKpi(el, { label, value, format(v), delta (%), invert?, data: number[], color }) */
export function createKpi(root, { label, value, format = num, delta = 0, invert = false, data = [], color = 'var(--c-primary)', period = 'vs. mês passado', labels } = {}) {
  const good = invert ? delta < 0 : delta >= 0, sp = sparkline(data);
  root.innerHTML = `<div class="dx-card kpi" style="--e:${color}"><small>${esc(label)}</small><strong>${format(value)}</strong>
    <span class="kpi-d ${good ? '' : 'neg'}">${delta >= 0 ? IC.up : IC.down}${Math.abs(delta).toLocaleString('pt-BR')}%<span>${esc(period)}</span></span>${sp.svg}<span class="kpi-tip"></span></div>`;
  const card = root.firstElementChild, svg = card.querySelector('svg.sp'), hl = svg.querySelector('.hl'), tip = card.querySelector('.kpi-tip');
  svg.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect(), i = Math.round(((e.clientX - r.left) / r.width) * (data.length - 1)), x = sp.pts[i][0];
    hl.setAttribute('x1', x); hl.setAttribute('x2', x);
    tip.textContent = `${labels ? labels[i] + ': ' : ''}${format(data[i])}`;
  });
  svg.addEventListener('pointerleave', () => { hl.setAttribute('x1', -9); hl.setAttribute('x2', -9); tip.textContent = ''; });
}

export function render(el) {
  const root = stack(el, `<div class="kpi-g"><div data-a></div><div data-b></div><div data-c></div><div data-d></div></div>`, 'wide');
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }); });
  createKpi(root.querySelector('[data-a]'), { label: 'Receita', value: 128430, format: (v) => brl(v), delta: 12.4, color: '#6d5efc', labels: days, data: [72, 78, 74, 85, 83, 90, 88, 96, 94, 102, 99, 110, 118, 128.4].map((v) => v * 1000) });
  createKpi(root.querySelector('[data-b]'), { label: 'Usuários ativos', value: 8942, delta: 4.1, color: '#0ea5e9', labels: days, data: [7600, 7800, 7700, 8000, 8100, 7950, 8200, 8300, 8250, 8500, 8600, 8700, 8800, 8942] });
  createKpi(root.querySelector('[data-c]'), { label: 'Taxa de cancelamento', value: 2.8, format: (v) => `${num(v, 1)}%`, delta: -0.6, invert: true, color: '#10b981', labels: days, data: [3.6, 3.5, 3.6, 3.3, 3.4, 3.2, 3.1, 3.2, 3, 2.9, 3, 2.9, 2.8, 2.8] });
  createKpi(root.querySelector('[data-d]'), { label: 'Tempo de resposta', value: 342, format: (v) => `${num(v)} ms`, delta: 18.2, invert: true, color: '#e5484d', labels: days, data: [280, 270, 290, 285, 300, 295, 310, 305, 320, 330, 325, 335, 338, 342] });
}

export const code = `import { createKpi, sparkline } from './kpi.js';

createKpi(el, {
  label: 'Receita', value: 128430, format: (v) => brl(v),
  delta: 12.4, invert: false, // invert: true quando cair é bom
  data: [72000, 78000, ...], color: '#6d5efc',
});`;
