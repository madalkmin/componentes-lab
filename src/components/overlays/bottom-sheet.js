import { stack, esc, pushLayer, lockScroll, trapFocus } from './_shared.js';

export const meta = {
  id: 'bottom-sheet', name: 'Bottom sheet', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['bottom sheet', 'folha', 'mobile', 'arrastar', 'snap', 'pontos de parada', 'mapa', 'gaveta', 'ios', 'android'],
  description: 'Painel inferior com pontos de parada (25%, 55%, 92%), arraste com inércia e fundo que escurece junto.',
};

/** openSheet({ title, subtitle, body, snaps: [0.25, 0.55, 0.92], start: 1 }) → { el, snapTo(i), close } */
export function openSheet({ title = '', subtitle = '', body = '', snaps = [0.25, 0.55, 0.92], start = 1, onClose } = {}) {
  const back = document.createElement('div'); back.className = 'ov-back';
  const bs = document.createElement('section');
  bs.className = 'bs'; bs.setAttribute('role', 'dialog'); bs.setAttribute('aria-modal', 'true'); bs.setAttribute('aria-label', title); bs.tabIndex = -1;
  bs.innerHTML = `<div class="bs-top"><div class="grab"></div><h3>${esc(title)}</h3>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}
    <div class="bs-snaps">${snaps.map((s, i) => `<button type="button" data-snap="${i}">${Math.round(s * 100)}%</button>`).join('')}</div></div><div class="bs-body">${body}</div>`;
  document.body.append(back, bs);
  const H = () => bs.offsetHeight;
  const yFor = (s) => H() - innerHeight * s;
  let cur = start, closed = false;
  const paint = (y) => { bs.style.transform = `translateY(${y}px)`; back.style.opacity = String(Math.min(1, Math.max(0, (H() - y) / (innerHeight * snaps[Math.min(1, snaps.length - 1)])))); };
  const snapTo = (i) => {
    cur = i; bs.classList.remove('drag'); paint(yFor(snaps[i]));
    // a parte fora da tela vira espaço extra no fim, para todo o conteúdo ser alcançável em qualquer altura
    bs.querySelector('.bs-body').style.paddingBottom = `${Math.max(0, yFor(snaps[i])) + 24}px`;
    bs.querySelectorAll('[data-snap]').forEach((b) => b.classList.toggle('on', +b.dataset.snap === i));
  };
  const unlock = lockScroll(), untrap = trapFocus(bs, bs);
  const close = () => {
    if (closed) return; closed = true; unlayer(); untrap(); unlock();
    bs.classList.remove('drag'); bs.style.transform = 'translateY(100%)'; back.classList.add('out'); back.style.opacity = '';
    setTimeout(() => { bs.remove(); back.remove(); }, 420); onClose?.();
  };
  const unlayer = pushLayer(close);
  back.addEventListener('pointerdown', close);
  void bs.offsetHeight; requestAnimationFrame(() => snapTo(start)); setTimeout(() => cur === start && snapTo(start), 30);
  bs.querySelector('.bs-snaps').addEventListener('click', (e) => { const i = e.target.dataset.snap; if (i != null) snapTo(+i); });
  const bodyEl = bs.querySelector('.bs-body');
  let y0 = null, base = 0, lastY = 0, lastT = 0, v = 0;
  bs.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    // no ponto mais alto, arrastar dentro do conteúdo rola a lista em vez de mover o painel
    if (e.target.closest('.bs-body') && bodyEl.scrollHeight > bodyEl.clientHeight && (cur === snaps.length - 1 || bodyEl.scrollTop > 0)) return;
    y0 = e.clientY; lastY = y0; lastT = performance.now(); base = yFor(snaps[cur]); bs.classList.add('drag'); bs.setPointerCapture(e.pointerId);
  });
  bs.addEventListener('pointermove', (e) => {
    if (y0 === null) return;
    const now = performance.now(); v = (e.clientY - lastY) / Math.max(1, now - lastT); lastY = e.clientY; lastT = now;
    let y = base + (e.clientY - y0); const top = yFor(snaps[snaps.length - 1]);
    if (y < top) y = top - (top - y) / 5;
    paint(y);
  });
  const end = () => {
    if (y0 === null) return; y0 = null;
    const curY = new DOMMatrix(getComputedStyle(bs).transform).m42;
    const projected = curY + v * 180;
    const lowest = yFor(snaps[0]);
    if (projected > lowest + (H() - lowest) * 0.4) return close();
    let best = 0; snaps.forEach((s, i) => { if (Math.abs(yFor(s) - projected) < Math.abs(yFor(snaps[best]) - projected)) best = i; });
    snapTo(best);
  };
  bs.addEventListener('pointerup', end); bs.addEventListener('pointercancel', end);
  return { el: bs, snapTo, close };
}

const PLACES = [['Café Aurora', '4,8 ★ · 350 m · Aberto', 'linear-gradient(135deg,#f59e0b,#ef4444)'], ['Parque das Flores', '4,6 ★ · 1,2 km', 'linear-gradient(135deg,#10b981,#06b6d4)'],
  ['Livraria Página', '4,9 ★ · 800 m · Fecha às 20h', 'linear-gradient(135deg,#6d5efc,#ec4899)'], ['Mercado Central', '4,5 ★ · 2 km', 'linear-gradient(135deg,#3b82f6,#8b5cf6)'],
  ['Museu da Cidade', '4,7 ★ · 3,1 km', 'linear-gradient(135deg,#64748b,#0ea5e9)'], ['Pizzaria Forno', '4,4 ★ · 600 m', 'linear-gradient(135deg,#f97316,#facc15)']];

export function render(el) {
  const root = stack(el, `<div class="ov-row"><button class="ov-btn solid" data-open>Abrir bottom sheet</button></div><p class="ov-out">Arraste para cima/baixo, solte com força para "jogar" até o próximo ponto</p>`);
  root.querySelector('[data-open]').addEventListener('click', () => openSheet({
    title: 'Lugares por perto', subtitle: `${PLACES.length * 2} resultados`,
    body: [...PLACES, ...PLACES].map(([n, d, g]) => `<div class="place"><i style="--g:${g}"></i><div><b>${n}</b><small>${d}</small></div></div>`).join(''),
  }));
}

export const code = `import { openSheet } from './bottom-sheet.js';

const s = openSheet({ title: 'Lugares', body: '…', snaps: [0.25, 0.55, 0.92], start: 1 });
s.snapTo(2); // tela cheia`;
