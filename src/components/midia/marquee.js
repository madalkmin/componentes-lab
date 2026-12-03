import { stack, esc } from './_shared.js';

export const meta = {
  id: 'marquee', name: 'Marquee infinito', category: 'midia', styles: ['minimal'],
  tags: ['marquee', 'letreiro', 'rolagem infinita', 'logos', 'clientes', 'depoimentos', 'ticker', 'loop', 'faixa', 'parceiros'],
  description: 'Faixa que rola em loop sem emenda (conteúdo duplicado), com bordas esmaecidas, pausa no hover, direção e velocidade configuráveis.',
};

/** marquee(el, { items: html[], speed = 40 (px/s), reverse, gap }) */
export function marquee(root, { items = [], speed = 40, reverse = false, gap = 14, label = 'Destaques' } = {}) {
  const row = items.join('');
  root.innerHTML = `<div class="mx-mq ${reverse ? 'rev' : ''}" style="--gap:${gap}px" role="region" aria-label="${esc(label)}"><div class="mx-mq-t">${row}<div style="display:contents" aria-hidden="true">${row}</div></div></div>`;
  const t = root.querySelector('.mx-mq-t');
  setTimeout(() => t.style.setProperty('--dur', `${t.scrollWidth / 2 / speed}s`), 0);
  return { pause: (v) => root.firstElementChild.classList.toggle('paused', v) };
}

export function render(el) {
  const B = [['Aurora', '#6d5efc,#ec4899'], ['Nimbus', '#0ea5e9,#10b981'], ['Vértice', '#f59e0b,#e5484d'], ['Polaris', '#8b5cf6,#0ea5e9'], ['Cobalto', '#10b981,#84cc16'], ['Ípsilon', '#ec4899,#f59e0b'], ['Quartzo', '#64748b,#0ea5e9']];
  const Q = [['Economizou semanas de trabalho no nosso painel.', 'Ana Souza · Produto'], ['Os componentes são lindos e fáceis de adaptar.', 'Bruno Lima · Front-end'], ['Finalmente um select que funciona no teclado.', 'Carla Mendes · Acessibilidade'], ['Trocar as cores do tema levou dois minutos.', 'Diego Rocha · Design']];
  const root = stack(el, `<div data-a></div><div data-b></div>`, 'wide');
  marquee(root.querySelector('[data-a]'), { label: 'Clientes', items: B.map(([n, g]) => `<span class="mx-chip"><i style="--g:linear-gradient(135deg,${g})"></i>${n}</span>`) });
  marquee(root.querySelector('[data-b]'), { label: 'Depoimentos', reverse: true, speed: 30, items: Q.map(([q, a]) => `<figure class="mx-quote" style="margin:0">“${esc(q)}”<b>${esc(a)}</b></figure>`) });
}

export const code = `import { marquee } from './marquee.js';

marquee(el, { items: logos.map((l) => \`<img src="\${l}" alt="">\`), speed: 40, reverse: false });`;
