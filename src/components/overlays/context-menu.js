import { stack, IC } from './_shared.js';
import { openMenu } from './_menu.js';

export const meta = {
  id: 'context-menu', name: 'Menu de contexto', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['menu de contexto', 'clique direito', 'context menu', 'botao direito', 'acoes', 'submenu', 'atalhos'],
  description: 'Clique direito (ou Shift+F10) abre menu na posição do cursor, com submenus e atalhos.',
};

/** contextMenu(area, items | (event) => items, { onSelect }) */
export function contextMenu(area, items, { onSelect } = {}) {
  let m = null;
  const open = (x, y, e) => { m?.close(true); area.classList.add('on'); m = openMenu({ x, y }, typeof items === 'function' ? items(e) : items, { onSelect, onClose: () => area.classList.remove('on') }); setTimeout(() => m.focusFirst(), 30); };
  area.addEventListener('contextmenu', (e) => { e.preventDefault(); open(e.clientX, e.clientY, e); });
  area.addEventListener('keydown', (e) => { if ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu') { e.preventDefault(); const r = area.getBoundingClientRect(); open(r.left + 20, r.top + 20, e); } });
}

export function render(el) {
  const root = stack(el, `<div class="ctx-zone" tabindex="0">Clique com o botão direito aqui</div><p class="ov-out">&nbsp;</p>`);
  const out = root.querySelector('.ov-out');
  contextMenu(root.querySelector('.ctx-zone'), [
    { label: 'Voltar', kbd: 'Alt ←' }, { label: 'Avançar', kbd: 'Alt →', disabled: true }, { label: 'Recarregar', kbd: 'Ctrl R' }, { sep: true },
    { label: 'Copiar', icon: IC.copy, kbd: 'Ctrl C' }, { label: 'Editar', icon: IC.edit, kbd: 'E' },
    { label: 'Mover para', icon: IC.file, sub: [{ label: 'Projetos' }, { label: 'Arquivados' }, { label: 'Mais pastas', sub: [{ label: '2025' }, { label: '2026' }] }] },
    { label: 'Favoritar', icon: IC.star, kbd: 'F' }, { sep: true }, { label: 'Excluir', icon: IC.trash, kbd: 'Del', danger: true },
  ], { onSelect: (it) => { out.textContent = `escolheu: ${it.label}`; } });
}

export const code = `import { contextMenu } from './context-menu.js';

contextMenu(area, [{ label: 'Copiar', kbd: 'Ctrl C' }, { label: 'Mover', sub: [{ label: 'Pasta A' }] }, { sep: true }, { label: 'Excluir', danger: true }],
  { onSelect: (item) => console.log(item.label) });`;
