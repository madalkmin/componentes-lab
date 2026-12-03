import { stack, esc } from './_shared.js';

export const meta = {
  id: 'timeline', name: 'Linha do tempo', category: 'datas', styles: ['minimal', 'soft'],
  tags: ['timeline', 'linha do tempo', 'historico', 'atividade', 'rastreio', 'pedido', 'entrega', 'changelog', 'eventos'],
  description: 'Timeline vertical agrupada por dia, com ícones coloridos, item "ao vivo" pulsando e entrada animada ao rolar.',
};

const ICO = {
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 3h15v13H1zM16 8h4l3 3v5h-7"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
};

/** createTimeline(el, { items: [{ day, time, title, text, icon, color, tag, live }] }) */
export function createTimeline(root, { items = [] } = {}) {
  let lastDay = null;
  root.innerHTML = `<ol class="tl">${items.map((it) => {
    const head = it.day !== lastDay ? `<li class="tl-day">${esc(it.day)}</li>` : ''; lastDay = it.day;
    return `${head}<li class="tl-it ${it.live ? 'live' : ''}" style="--e:${it.color}"><span class="tl-ic">${ICO[it.icon] || ICO.check}</span><div class="tl-body"><time>${esc(it.time)}</time><b>${esc(it.title)}</b>${it.text ? `<p>${esc(it.text)}</p>` : ''}${it.tag ? `<span class="tl-tag">${esc(it.tag)}</span>` : ''}</div></li>`;
  }).join('')}</ol>`;
  const els = [...root.querySelectorAll('.tl-it')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('show')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const i = els.indexOf(e.target); setTimeout(() => e.target.classList.add('show'), (i % 6) * 70); io.unobserve(e.target); } }), { threshold: 0.2 });
  els.forEach((e) => io.observe(e));
}

export function render(el) {
  const root = stack(el, `<div data-t></div>`);
  createTimeline(root.querySelector('[data-t]'), { items: [
    { day: 'Hoje', time: '14:32', title: 'Saiu para entrega', text: 'O entregador está a caminho do seu endereço.', icon: 'pin', color: '#6d5efc', tag: 'Chega até 18h', live: true },
    { day: 'Hoje', time: '07:10', title: 'Chegou ao centro de distribuição', text: 'São Paulo · SP', icon: 'truck', color: '#0ea5e9' },
    { day: 'Ontem', time: '19:45', title: 'Em transporte', text: 'Curitiba · PR → São Paulo · SP', icon: 'truck', color: '#0ea5e9' },
    { day: 'Ontem', time: '10:02', title: 'Pedido enviado', icon: 'box', color: '#f59e0b', tag: 'Rastreio BR123456789' },
    { day: '1 de dezembro', time: '16:20', title: 'Pagamento aprovado', text: 'Pix · R$ 349,90', icon: 'card', color: '#10b981' },
    { day: '1 de dezembro', time: '16:18', title: 'Pedido realizado', icon: 'check', color: '#10b981' },
  ] });
}

export const code = `import { createTimeline } from './timeline.js';

createTimeline(el, { items: [
  { day: 'Hoje', time: '14:32', title: 'Saiu para entrega', icon: 'truck', color: '#6d5efc', live: true },
] });`;
