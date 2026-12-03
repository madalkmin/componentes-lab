import { stack, IC, esc, pushLayer, lockScroll, trapFocus } from './_shared.js';

export const meta = {
  id: 'drawer', name: 'Drawer (gaveta)', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['drawer', 'gaveta', 'lateral', 'sidebar', 'painel', 'off-canvas', 'menu', 'arrastar', 'carrinho', 'filtros'],
  description: 'Abre da direita, esquerda ou de baixo; arraste para fechar com física de velocidade.',
};

/** openDrawer({ side: 'right'|'left'|'bottom', title, body, footer, onClose }) → { el, close } */
export function openDrawer({ side = 'right', title = '', body = '', footer = '', onClose } = {}) {
  const back = document.createElement('div'); back.className = 'ov-back';
  const dr = document.createElement('aside');
  dr.className = `dr ${side}`; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-modal', 'true'); dr.setAttribute('aria-label', title); dr.tabIndex = -1;
  dr.innerHTML = `${side === 'bottom' ? '<div class="grab" aria-hidden="true"></div>' : ''}<div class="dr-head"><h3>${esc(title)}</h3><button class="ov-x" type="button" data-close aria-label="Fechar">${IC.x}</button></div>
    <div class="dr-body">${body}</div>${footer ? `<div class="dr-foot">${footer}</div>` : ''}`;
  document.body.append(back, dr);
  void dr.offsetHeight; dr.classList.add('in');
  const unlock = lockScroll(), untrap = trapFocus(dr);
  let closed = false;
  const close = () => {
    if (closed) return; closed = true; unlayer(); untrap(); unlock();
    dr.classList.remove('in', 'drag'); dr.style.transform = ''; back.classList.add('out');
    setTimeout(() => { dr.remove(); back.remove(); }, 380); onClose?.();
  };
  const unlayer = pushLayer(close);
  back.addEventListener('pointerdown', close);
  dr.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  // arrastar para fechar
  const axis = side === 'bottom' ? 'y' : 'x', dir = side === 'left' ? -1 : 1;
  let start = null, last = 0, lastT = 0, vel = 0;
  dr.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input, a, textarea, select') || (side !== 'bottom' && e.pointerType === 'mouse' && !e.target.closest('.dr-head'))) return;
    if (side === 'bottom' && !e.target.closest('.grab, .dr-head')) return;
    start = axis === 'x' ? e.clientX : e.clientY; last = start; lastT = performance.now(); dr.setPointerCapture(e.pointerId); dr.classList.add('drag');
  });
  dr.addEventListener('pointermove', (e) => {
    if (start === null) return;
    const p = axis === 'x' ? e.clientX : e.clientY, now = performance.now();
    vel = (p - last) / Math.max(1, now - lastT); last = p; lastT = now;
    let d = (p - start) * dir; d = d < 0 ? d / 6 : d;
    const total = axis === 'x' ? dr.offsetWidth : dr.offsetHeight;
    dr.style.transform = axis === 'x' ? `translateX(${d * dir}px)` : `translateY(${d}px)`;
    back.style.opacity = String(1 - Math.max(0, d) / total);
  });
  const end = () => {
    if (start === null) return;
    const d = (last - start) * dir, total = axis === 'x' ? dr.offsetWidth : dr.offsetHeight; start = null;
    dr.classList.remove('drag'); back.style.opacity = '';
    if (d > total * 0.35 || vel * dir > 0.5) close(); else dr.style.transform = '';
  };
  dr.addEventListener('pointerup', end); dr.addEventListener('pointercancel', end);
  return { el: dr, close };
}

const CART = [['Fone Bluetooth Pro', 'R$ 499'], ['Capa de couro', 'R$ 129'], ['Carregador 65W', 'R$ 219']];
const MENU = [[IC.home, 'Início'], [IC.user, 'Perfil'], [IC.star, 'Favoritos', '12'], [IC.gear, 'Configurações'], [IC.out, 'Sair']];

export function render(el) {
  const root = stack(el, `<div class="ov-row"><button class="ov-btn solid" data-s="right">Carrinho (direita)</button><button class="ov-btn" data-s="left">Menu (esquerda)</button><button class="ov-btn" data-s="bottom">Compartilhar (baixo)</button></div>
    <p class="ov-out">Arraste pelo cabeçalho (ou pela alça, no de baixo) para fechar</p>`);
  root.addEventListener('click', (e) => {
    const s = e.target.closest('[data-s]')?.dataset.s; if (!s) return;
    if (s === 'right') openDrawer({ side: s, title: 'Seu carrinho (3)', body: `<div class="dr-list">${CART.map(([n, p]) => `<div class="dr-item">${IC.file}${n}<small>${p}</small></div>`).join('')}</div>`, footer: `<button class="ov-btn" data-close>Continuar comprando</button><button class="ov-btn solid">Finalizar · R$ 847</button>` });
    if (s === 'left') openDrawer({ side: s, title: 'Menu', body: `<div class="dr-list">${MENU.map(([i, n, c]) => `<div class="dr-item">${i}${n}${c ? `<small>${c}</small>` : ''}</div>`).join('')}</div>` });
    if (s === 'bottom') openDrawer({ side: s, title: 'Compartilhar', body: `<div class="dr-list">${[[IC.link, 'Copiar link'], [IC.share, 'Enviar por e-mail'], [IC.copy, 'Duplicar']].map(([i, n]) => `<div class="dr-item" data-close>${i}${n}</div>`).join('')}</div>` });
  });
}

export const code = `import { openDrawer } from './drawer.js';

openDrawer({ side: 'right', title: 'Carrinho', body: '…', footer: '<button class="ov-btn solid">Finalizar</button>' });
// elementos com data-close fecham a gaveta`;
