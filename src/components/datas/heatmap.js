import { stack, today, addDays, MONTHS } from './_shared.js';

export const meta = {
  id: 'heatmap', name: 'Heatmap de atividade', category: 'datas', styles: ['minimal'],
  tags: ['heatmap', 'contribuicoes', 'github', 'atividade', 'calendario', 'ano', 'frequencia', 'habitos', 'streak'],
  description: 'Grade de um ano no estilo contribuições do GitHub, com tooltip por dia, legenda e total.',
};

/** createHeatmap(el, { data: Map<'yyyy-mm-dd', number>, weeks: 53, label: 'contribuições' }) */
export function createHeatmap(root, { data = new Map(), weeks = 53, label = 'contribuições' } = {}) {
  const t = today(), start = addDays(t, -(weeks * 7 - 1) - t.getDay());
  const key = (d) => d.toISOString().slice(0, 10);
  const days = []; for (let d = start; d <= t; d = addDays(d, 1)) days.push(d);
  const max = Math.max(1, ...days.map((d) => data.get(key(d)) || 0)), total = days.reduce((s, d) => s + (data.get(key(d)) || 0), 0);
  const lvl = (v) => (v ? Math.min(4, Math.ceil((v / max) * 4)) : 0);
  let months = '', last = -1;
  for (let w = 0; w * 7 < days.length; w++) { const m = days[w * 7].getMonth(); months += `<span>${m !== last ? MONTHS[m].slice(0, 3) : ''}</span>`; last = m; }
  root.innerHTML = `<div class="hm-top"><span><b>${total.toLocaleString('pt-BR')}</b> ${label} no último ano</span></div>
    <div class="hm"><div class="hm-wrap"><div class="hm-days"><span></span><span>Seg</span><span></span><span>Qua</span><span></span><span>Sex</span><span></span></div>
    <div><div class="hm-months">${months}</div><div class="hm-grid" role="grid" aria-label="Atividade">${days.map((d, i) => { const v = data.get(key(d)) || 0;
      return `<span class="hm-c" data-i="${i}" data-v="${v}" style="--l:${lvl(v)};animation-delay:${Math.floor(i / 7) * 8}ms" aria-label="${v} em ${d.toLocaleDateString('pt-BR')}"></span>`; }).join('')}</div></div></div></div>
    <div class="hm-leg">Menos${[0, 1, 2, 3, 4].map((l) => `<i class="hm-c" style="--l:${l};animation:none"></i>`).join('')}Mais</div>`;
  let tip;
  const grid = root.querySelector('.hm-grid');
  grid.addEventListener('pointerover', (e) => {
    const c = e.target.closest('.hm-c'); if (!c) return;
    tip ??= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'hm-tip' }));
    const v = +c.dataset.v, d = days[+c.dataset.i], r = c.getBoundingClientRect();
    tip.textContent = `${v ? `${v} ${label}` : `Nenhuma ${label.replace(/ões$/, 'ão')}`} · ${d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })}`;
    Object.assign(tip.style, { left: `${r.left + r.width / 2}px`, top: `${r.top}px`, display: '' });
  });
  grid.addEventListener('pointerleave', () => tip && (tip.style.display = 'none'));
  root.querySelector('.hm').scrollLeft = 9999;
}

export function render(el) {
  const root = stack(el, `<div data-h></div>`, 'wide');
  const data = new Map(), t = today();
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 371; i++) { const d = addDays(t, -i), wk = d.getDay() % 6 === 0, r = rnd(); if (r > (wk ? 0.75 : 0.28)) data.set(d.toISOString().slice(0, 10), Math.ceil(rnd() ** 2 * 14)); }
  createHeatmap(root.querySelector('[data-h]'), { data });
}

export const code = `import { createHeatmap } from './heatmap.js';

createHeatmap(el, { data: new Map([['2026-12-01', 4], ['2026-12-02', 9]]), label: 'contribuições' });`;
