import { stack, esc, position, pushLayer } from './_shared.js';

export const meta = {
  id: 'tour', name: 'Tour guiado', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['tour', 'onboarding', 'guia', 'tutorial', 'destaque', 'spotlight', 'passo a passo', 'walkthrough', 'primeiro acesso'],
  description: 'Destaca elementos da página com spotlight animado e balão com passos, setas do teclado e pular.',
};

/** startTour(steps: [{ el, title, text, placement }], { onEnd }) */
export function startTour(steps, { onEnd } = {}) {
  const catcher = document.createElement('div'); catcher.className = 'tour-catch';
  const spot = document.createElement('div'); spot.className = 'tour-spot';
  const tip = document.createElement('div'); tip.className = 'fl tour-tip'; tip.setAttribute('role', 'dialog'); tip.tabIndex = -1;
  document.body.append(catcher, spot, tip);
  let i = 0, ended = false;
  const place = () => {
    const s = steps[i], r = s.el.getBoundingClientRect(), pad = 6;
    Object.assign(spot.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    position({ getBoundingClientRect: () => ({ left: r.left - pad, right: r.right + pad, top: r.top - pad, bottom: r.bottom + pad, width: r.width + pad * 2, height: r.height + pad * 2 }) }, tip, { placement: s.placement ?? 'bottom', offset: 14 });
  };
  const draw = () => {
    const s = steps[i];
    tip.innerHTML = `<small>Passo ${i + 1} de ${steps.length}</small><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p>
      <div class="tour-nav"><div class="tour-dots">${steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      ${i < steps.length - 1 ? '<button class="tour-skip" type="button" data-skip>Pular</button>' : ''}
      ${i ? '<button class="ov-btn" type="button" data-prev>Voltar</button>' : ''}<button class="ov-btn solid" type="button" data-next>${i === steps.length - 1 ? 'Concluir' : 'Próximo'}</button></div>`;
    s.el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    place(); setTimeout(place, 350);
    tip.querySelector('[data-next]').focus({ preventScroll: true });
  };
  const go = (n) => { if (n >= steps.length) return end(true); i = Math.max(0, n); draw(); };
  const end = (done) => {
    if (ended) return; ended = true; unlayer(); document.removeEventListener('keydown', key); removeEventListener('resize', place); document.removeEventListener('scroll', place, true);
    [spot, tip, catcher].forEach((x) => { x.style.transition = 'opacity .2s'; x.style.opacity = '0'; setTimeout(() => x.remove(), 200); });
    onEnd?.(!!done);
  };
  const unlayer = pushLayer(() => end(false));
  const key = (e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); };
  document.addEventListener('keydown', key); addEventListener('resize', place); document.addEventListener('scroll', place, true);
  tip.addEventListener('click', (e) => { if (e.target.closest('[data-next]')) go(i + 1); if (e.target.closest('[data-prev]')) go(i - 1); if (e.target.closest('[data-skip]')) end(false); });
  draw();
  return { next: () => go(i + 1), end };
}

export function render(el) {
  const root = stack(el, `<div class="tour-app">
      <div class="tour-side"><span data-t="menu">☰ Menu</span><span>Projetos</span><span>Equipe</span></div>
      <div class="tour-main"><div class="tour-top"><span data-t="busca">🔍 Buscar…</span><span data-t="novo">+ Novo</span></div>
        <div class="tour-cards"><div class="tour-card" data-t="card">📊 Relatório</div><div class="tour-card">📁 Arquivos</div></div></div></div>
    <div class="ov-row"><button class="ov-btn solid" data-go>Iniciar tour</button></div><p class="ov-out">&nbsp;</p>`, 'wide');
  const q = (k) => root.querySelector(`[data-t="${k}"]`), out = root.querySelector('.ov-out');
  root.querySelector('[data-go]').addEventListener('click', () => startTour([
    { el: q('menu'), title: 'Navegação', text: 'Todas as áreas do app ficam aqui na lateral.', placement: 'right' },
    { el: q('busca'), title: 'Busca rápida', text: 'Encontre projetos, pessoas e arquivos em segundos.' },
    { el: q('novo'), title: 'Crie algo novo', text: 'Comece um projeto do zero ou a partir de um modelo.', placement: 'bottom-end' },
    { el: q('card'), title: 'Seus relatórios', text: 'Acompanhe métricas e exporte quando precisar.', placement: 'top' },
  ], { onEnd: (done) => { out.textContent = done ? 'tour concluído 🎉' : 'tour pulado'; } }));
}

export const code = `import { startTour } from './tour.js';

startTour([
  { el: menuEl, title: 'Navegação', text: 'Tudo fica aqui.', placement: 'right' },
  { el: botaoNovo, title: 'Criar', text: 'Comece por aqui.' },
], { onEnd: (concluiu) => salvarOnboarding(concluiu) });`;
