import { stack, num, onVisible, tween } from './_shared.js';

export const meta = {
  id: 'contador', name: 'Números que contam', category: 'dados', styles: ['minimal'],
  tags: ['contador', 'count up', 'numeros', 'animacao', 'estatisticas', 'landing page', 'marcos', 'metricas'],
  description: 'Números que sobem de zero até o valor quando entram na tela, com prefixo, sufixo, casas decimais e formato pt-BR.',
};

/** countUp(el, { to, from = 0, decimals = 0, prefix, suffix, ms = 1600 }) — anima quando visível */
export function countUp(el, { to, from = 0, decimals = 0, prefix = '', suffix = '', ms = 1600 } = {}) {
  const fmt = (v) => `${prefix}${num(v, decimals)}${suffix}`;
  el.setAttribute('aria-label', fmt(to));
  el.textContent = fmt(from);
  onVisible(el, () => tween(ms, (p) => { el.textContent = fmt(from + (to - from) * p); }));
}

export function render(el) {
  const stats = [{ to: 12480, suffix: '+', l: 'clientes ativos' }, { to: 99.98, decimals: 2, suffix: '%', l: 'de disponibilidade' }, { to: 4.9, decimals: 1, prefix: '★ ', l: 'nota média' }, { to: 2.4, decimals: 1, prefix: 'R$ ', suffix: ' mi', l: 'processados por dia' }];
  const root = stack(el, `<div class="ct-g">${stats.map((s) => `<div class="dx-card ct"><strong></strong><small>${s.l}</small></div>`).join('')}</div><button class="dx-btn" style="justify-self:center" data-r>Contar de novo</button>`, 'wide');
  const run = () => root.querySelectorAll('.ct strong').forEach((n, i) => countUp(n, stats[i]));
  root.querySelector('[data-r]').onclick = run; run();
}

export const code = `import { countUp } from './contador.js';

countUp(el, { to: 12480, suffix: '+' });
countUp(el2, { to: 99.98, decimals: 2, suffix: '%' });`;
