import { stack, IC, esc } from './_shared.js';

export const meta = {
  id: 'dock', name: 'Dock com ampliação', category: 'navegacao', styles: ['glass'],
  tags: ['dock', 'macos', 'barra de apps', 'ampliar', 'zoom', 'magnificacao', 'icones', 'lancador', 'vidro'],
  description: 'Barra de apps de vidro onde os ícones crescem conforme a distância do mouse, com rótulo, ponto de "aberto" e pulo ao clicar.',
};

/** createDock(el, { items: [{ id, label, icon, bg }], base = 46, max = 76, range = 140, onOpen(id) }) */
export function createDock(root, { items = [], base = 46, max = 76, range = 140, onOpen } = {}) {
  root.innerHTML = `<nav class="dk" aria-label="Apps">${items.map((it) => (it === '|' ? '<span class="dk-sep"></span>' : `<button type="button" class="dk-it" data-id="${it.id}" aria-label="${esc(it.label)}" style="--g:${it.bg}">${IC[it.icon]}</button>`)).join('')}</nav>`;
  const dk = root.firstElementChild, btns = [...dk.querySelectorAll('.dk-it')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = (x) => btns.forEach((b) => {
    let s = base;
    if (x != null && !reduce) { const r = b.getBoundingClientRect(), d = Math.abs(x - (r.left + r.width / 2)); s = base + (max - base) * Math.max(0, Math.cos(Math.min(1, d / range) * Math.PI / 2)); }
    b.style.width = b.style.height = `${s}px`;
  });
  dk.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && size(e.clientX));
  dk.addEventListener('pointerleave', () => size(null));
  dk.addEventListener('click', (e) => {
    const b = e.target.closest('.dk-it'); if (!b) return;
    if (!b.classList.contains('run')) { b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce'); setTimeout(() => { b.classList.remove('bounce'); b.classList.add('run'); }, 1000); }
    onOpen?.(b.dataset.id);
  });
}

export function render(el) {
  const root = stack(el, `<div class="dk-stage" data-d></div><p class="nv-out">Passe o mouse pela dock · clique para "abrir"</p>`, 'wide');
  const g = (a, b) => `linear-gradient(160deg,${a},${b})`;
  createDock(root.querySelector('[data-d]'), { items: [
    { id: 'home', label: 'Início', icon: 'home', bg: g('#60a5fa', '#2563eb') }, { id: 'chat', label: 'Mensagens', icon: 'chat', bg: g('#4ade80', '#16a34a') },
    { id: 'cal', label: 'Calendário', icon: 'cal', bg: g('#fb7185', '#e11d48') }, { id: 'fotos', label: 'Fotos', icon: 'image', bg: g('#fbbf24', '#ea580c') },
    { id: 'cam', label: 'Câmera', icon: 'camera', bg: g('#9ca3af', '#4b5563') }, { id: 'musica', label: 'Favoritos', icon: 'heart', bg: g('#f472b6', '#db2777') },
    '|', { id: 'code', label: 'Editor', icon: 'code', bg: g('#a78bfa', '#6d28d9') }, { id: 'conf', label: 'Ajustes', icon: 'gear', bg: g('#94a3b8', '#334155') }, { id: 'lixo', label: 'Lixeira', icon: 'trash', bg: g('#e5e7eb', '#9ca3af') },
  ] });
}

export const code = `import { createDock } from './dock.js';

createDock(el, {
  items: [{ id: 'home', label: 'Início', icon: 'home', bg: '#2563eb' }, '|', { id: 'conf', label: 'Ajustes', icon: 'gear', bg: '#334155' }],
  base: 46, max: 76, range: 140,
  onOpen: (id) => abrir(id),
});`;
