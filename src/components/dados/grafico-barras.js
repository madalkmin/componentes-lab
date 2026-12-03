import { stack, esc, num, onVisible, tween } from './_shared.js';

export const meta = {
  id: 'grafico-barras', name: 'Gráfico de barras', category: 'dados', styles: ['minimal'],
  tags: ['grafico', 'barras', 'colunas', 'chart', 'svg', 'comparacao', 'agrupado', 'tooltip', 'dashboard'],
  description: 'Barras em SVG puro, agrupadas por série, com eixo arredondado, animação de entrada, foco no hover e tooltip.',
};

const nice = (m) => { const p = 10 ** Math.floor(Math.log10(m)), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };
let tip;
export const showTip = (x, y, html) => { tip ??= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'ch-tip' })); tip.innerHTML = html; Object.assign(tip.style, { left: `${x}px`, top: `${y}px`, display: '' }); };
export const hideTip = () => tip && (tip.style.display = 'none');

/** createBarChart(el, { labels, series: [{ name, color, data }], format, title, sub }) */
export function createBarChart(root, { labels = [], series = [], format = num, title = '', sub = '', height = 240 } = {}) {
  const W = 640, H = height, pl = 44, pb = 26, pt = 10, iw = W - pl - 8, ih = H - pb - pt;
  const max = nice(Math.max(...series.flatMap((s) => s.data)) * 1.05), ticks = 4;
  const gw = iw / labels.length, bw = Math.min(26, (gw * 0.7) / series.length), y = (v) => pt + ih - (v / max) * ih;
  root.innerHTML = `<div class="dx-card ch"><div class="ch-h"><div><b>${esc(title)}</b><small>${esc(sub)}</small></div><div class="ch-leg">${series.map((s) => `<span><i style="--e:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div></div>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}"><g class="grid ax">${Array.from({ length: ticks + 1 }, (_, i) => { const v = (max / ticks) * i; return `<line x1="${pl}" x2="${W - 8}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${format(v)}</text>`; }).join('')}</g>
    <g class="ax">${labels.map((l, i) => `<text x="${pl + gw * i + gw / 2}" y="${H - 6}" text-anchor="middle">${esc(l)}</text>`).join('')}</g>
    <g>${labels.map((_, i) => series.map((s, k) => { const x = pl + gw * i + (gw - bw * series.length - 3 * (series.length - 1)) / 2 + k * (bw + 3);
      return `<path class="bar" style="--e:${s.color}" data-i="${i}" data-k="${k}" data-x="${x}" data-w="${bw}" data-v="${s.data[i]}"/>`; }).join('')).join('')}</g></svg></div>`;
  const bars = [...root.querySelectorAll('.bar')];
  const shape = (b, p) => { const x = +b.dataset.x, w = +b.dataset.w, top = y(+b.dataset.v * p), base = pt + ih, r = Math.min(5, w / 2, base - top);
    b.setAttribute('d', `M${x},${base}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${base}Z`); };
  bars.forEach((b) => shape(b, 0));
  onVisible(root, () => tween(900, (p) => bars.forEach((b, i) => shape(b, Math.max(0, Math.min(1, p * 1.6 - (i / bars.length) * 0.6))))));
  const svg = root.querySelector('svg');
  svg.addEventListener('pointermove', (e) => {
    const b = e.target.closest('.bar'); if (!b) { bars.forEach((x) => x.classList.remove('dim')); return hideTip(); }
    const i = +b.dataset.i; bars.forEach((x) => x.classList.toggle('dim', +x.dataset.i !== i));
    const r = b.getBoundingClientRect();
    showTip(r.left + r.width / 2, r.top, `<b>${esc(labels[i])}</b>${series.map((s) => `<span><i style="--e:${s.color}"></i>${esc(s.name)}: ${format(s.data[i])}</span>`).join('')}`);
  });
  svg.addEventListener('pointerleave', () => { bars.forEach((x) => x.classList.remove('dim')); hideTip(); });
}

export function render(el) {
  const root = stack(el, `<div data-c></div>`, 'wide');
  createBarChart(root.querySelector('[data-c]'), {
    title: 'Vendas por mês', sub: '2026 vs. 2025', labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago'],
    format: (v) => `${num(v)}k`,
    series: [{ name: '2025', color: 'color-mix(in srgb,var(--c-text) 22%,transparent)', data: [32, 41, 38, 45, 52, 48, 55, 61] }, { name: '2026', color: 'var(--c-primary)', data: [40, 46, 51, 49, 63, 70, 68, 82] }],
  });
}

export const code = `import { createBarChart } from './grafico-barras.js';

createBarChart(el, {
  title: 'Vendas', labels: ['Jan', 'Fev', 'Mar'],
  series: [{ name: '2026', color: '#6d5efc', data: [40, 46, 51] }],
  format: (v) => v + 'k',
});`;
