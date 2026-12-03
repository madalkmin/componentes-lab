import { stack, IC, esc } from './_shared.js';

export const meta = {
  id: 'breadcrumb', name: 'Breadcrumb que encolhe', category: 'navegacao', styles: ['minimal'],
  tags: ['breadcrumb', 'migalhas', 'trilha', 'caminho', 'hierarquia', 'pastas', 'reticencias', 'responsivo'],
  description: 'Trilha de navegação que esconde os níveis do meio em "…" quando falta espaço; clicar no "…" expande.',
};

/** createBreadcrumb(el, { items: [{ label, href }], onNavigate(index) }) — o último é a página atual */
export function createBreadcrumb(root, { items = [], onNavigate } = {}) {
  let expanded = false;
  root.innerHTML = '<nav aria-label="Você está em"><ol class="bc"></ol></nav>';
  const ol = root.querySelector('ol');
  const li = (it, i, last) => `<li>${last ? `<span aria-current="page">${esc(it.label)}</span>` : `<a href="${it.href || '#'}" data-i="${i}">${i === 0 ? IC.home : ''}${esc(it.label)}</a>`}</li>`;
  const draw = (hide) => {
    const n = items.length;
    if (!hide || expanded || n <= 3) ol.innerHTML = items.map((it, i) => li(it, i, i === n - 1)).join('');
    else ol.innerHTML = li(items[0], 0) + `<li><button type="button" data-more aria-label="Mostrar ${hide} níveis ocultos">…</button></li>` + items.slice(n - (n - 1 - hide)).map((it, k, a) => li(it, n - a.length + k, k === a.length - 1)).join('');
  };
  const fit = () => {
    if (expanded) { draw(0); return; }
    for (let h = 0; h <= Math.max(0, items.length - 2); h++) { draw(h); if (ol.scrollHeight <= 36 || h === items.length - 2) return; }
  };
  ol.addEventListener('click', (e) => {
    if (e.target.closest('[data-more]')) { expanded = true; draw(0); ol.querySelectorAll('li').forEach((l, i) => i > 0 && i < items.length - 1 && l.classList.add('new')); return; }
    const a = e.target.closest('a[data-i]'); if (!a) return; e.preventDefault();
    const i = +a.dataset.i; items = items.slice(0, i + 1); expanded = false; fit(); onNavigate?.(i);
  });
  new ResizeObserver(fit).observe(root);
  fit();
  return { set(next) { items = next; expanded = false; fit(); } };
}

export function render(el) {
  const root = stack(el, `<div class="bc-box" data-b></div><p class="nv-out">Arraste o canto inferior direito da caixa para estreitar · clique num nível para voltar</p><button class="nv-btn" data-r style="justify-self:center">Restaurar caminho</button>`, 'wide');
  const path = ['Início', 'Projetos', 'Componentes Lab', 'Design system', 'Navegação', 'Breadcrumb'].map((label) => ({ label }));
  const bc = createBreadcrumb(root.querySelector('[data-b]'), { items: path });
  root.querySelector('[data-r]').onclick = () => bc.set(path);
}

export const code = `import { createBreadcrumb } from './breadcrumb.js';

createBreadcrumb(el, {
  items: [{ label: 'Início', href: '/' }, { label: 'Projetos', href: '/p' }, { label: 'Atual' }],
  onNavigate: (i) => console.log('nível', i),
});`;
