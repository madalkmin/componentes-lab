import { stack } from './_shared.js';

export const meta = {
  id: 'tooltip', name: 'Tooltip', category: 'feedback', styles: ['minimal', 'soft'],
  tags: ['tooltip', 'dica', 'hover', 'balao', 'hint', 'popover', 'ajuda', 'atalho'],
  description: 'Posicionamento automático (inverte perto da borda), atraso inteligente, seta e atalho. Use data-tip.',
};

let tip, arrow, showT, hideT, warm = false, warmT;
function ensure() {
  if (tip?.isConnected) return;
  tip = document.createElement('div'); tip.className = 'tt'; tip.setAttribute('role', 'tooltip');
  document.body.append(tip);
}
function place(target) {
  const pos = target.dataset.tipPos ?? 'top', r = target.getBoundingClientRect(), t = tip.getBoundingClientRect(), m = 10, vw = innerWidth, vh = innerHeight;
  const fits = { top: r.top - t.height - m > 0, bottom: r.bottom + t.height + m < vh, left: r.left - t.width - m > 0, right: r.right + t.width + m < vw };
  const opp = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  const p = fits[pos] ? pos : fits[opp[pos]] ? opp[pos] : 'top';
  let x, y;
  if (p === 'top' || p === 'bottom') { x = r.left + r.width / 2 - t.width / 2; y = p === 'top' ? r.top - t.height - m : r.bottom + m; }
  else { y = r.top + r.height / 2 - t.height / 2; x = p === 'left' ? r.left - t.width - m : r.right + m; }
  const cx = Math.min(Math.max(8, x), vw - t.width - 8), cy = Math.min(Math.max(8, y), vh - t.height - 8);
  tip.style.left = `${cx}px`; tip.style.top = `${cy}px`;
  const a = tip.querySelector('.tt-arrow');
  a.style.cssText = p === 'top' || p === 'bottom' ? `left:${r.left + r.width / 2 - cx - 4}px;${p === 'top' ? 'bottom' : 'top'}:-4px` : `top:${r.top + r.height / 2 - cy - 4}px;${p === 'left' ? 'right' : 'left'}:-4px`;
  tip.style.setProperty('--tx', { left: '4px', right: '-4px' }[p] ?? '0'); tip.style.setProperty('--ty', { top: '4px', bottom: '-4px' }[p] ?? '0');
}
function show(target) {
  ensure(); clearTimeout(hideT); clearTimeout(warmT);
  showT = setTimeout(() => {
    const kbd = target.dataset.tipKbd;
    tip.innerHTML = `${target.dataset.tip.replace(/</g, '&lt;')}${kbd ? `<kbd>${kbd}</kbd>` : ''}<span class="tt-arrow"></span>`;
    tip.classList.remove('on'); place(target); void tip.offsetHeight; setTimeout(() => tip.classList.add('on'), 16); warm = true;
  }, warm ? 0 : 450);
}
function hide() { clearTimeout(showT); tip?.classList.remove('on'); warmT = setTimeout(() => (warm = false), 400); }

/** Ativa tooltips em qualquer elemento com data-tip (uma vez por página). */
export function initTooltips() {
  if (window.__ttOn) return; window.__ttOn = true;
  document.addEventListener('pointerover', (e) => { const t = e.target.closest?.('[data-tip]'); if (t && !t.contains(e.relatedTarget)) show(t); });
  document.addEventListener('pointerout', (e) => { const t = e.target.closest?.('[data-tip]'); if (t && !t.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusin', (e) => { const t = e.target.closest?.('[data-tip]'); if (t) show(t); });
  document.addEventListener('focusout', hide);
  document.addEventListener('scroll', hide, true);
  document.addEventListener('keydown', (e) => e.key === 'Escape' && hide());
}

export function render(el) {
  initTooltips();
  const root = stack(el, `<div class="tt-grid">
      <button class="fb-btn" data-tip="Aparece em cima" data-tip-pos="top">Topo</button>
      <button class="fb-btn" data-tip="Aparece embaixo" data-tip-pos="bottom">Baixo</button>
      <button class="fb-btn" data-tip="À esquerda" data-tip-pos="left">Esquerda</button>
      <button class="fb-btn" data-tip="À direita" data-tip-pos="right">Direita</button>
      <button class="fb-btn" data-tip="Salvar alterações" data-tip-kbd="Ctrl S">Com atalho</button>
      <button class="fb-btn" data-tip="Tooltips mais longos quebram a linha automaticamente, mantendo a leitura confortável.">Texto longo</button></div>
    <p class="fb-lbl" style="text-align:center;margin:0">Passe o mouse rápido entre botões: depois do primeiro, os outros aparecem na hora</p>`);
}

export const code = `import { initTooltips } from './tooltip.js';

initTooltips(); // uma vez
<button data-tip="Salvar" data-tip-pos="bottom" data-tip-kbd="Ctrl S">💾</button>`;
