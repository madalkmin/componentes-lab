import { stack, IC } from './_shared.js';
import { openMenu } from './_menu.js';

export const meta = {
  id: 'dropdown-menu', name: 'Dropdown menu', category: 'overlays', styles: ['minimal', 'soft'],
  tags: ['dropdown', 'menu', 'acoes', 'opcoes', 'perfil', 'conta', 'submenu', 'checkbox', 'radio', 'teclado'],
  description: 'Menu de ações com ícones, atalhos, separadores, submenus, itens marcáveis/radio e navegação por teclado.',
};

/** createDropdown(button, items, { placement, onSelect }) */
export function createDropdown(btn, items, opts = {}) {
  let m = null;
  btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false');
  const open = () => {
    btn.setAttribute('aria-expanded', 'true');
    m = openMenu(btn, items, { ...opts, onClose: () => { btn.setAttribute('aria-expanded', 'false'); m = null; btn.focus({ preventScroll: true }); } });
    setTimeout(() => m?.focusFirst(), 30);
  };
  btn.addEventListener('pointerdown', (e) => { if (m) { e.preventDefault(); m.close(); } });
  btn.addEventListener('click', () => { if (!m && btn.getAttribute('aria-expanded') === 'false') open(); });
  btn.addEventListener('keydown', (e) => { if ((e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') && !m) { e.preventDefault(); open(); } });
}

export function render(el) {
  const root = stack(el, `<div class="ov-row" style="justify-content:space-between">
    <button class="ov-btn dd-trigger" data-a>${IC.user}Minha conta ${IC.chev}</button>
    <button class="ov-btn dd-trigger" data-b>${IC.gear}Exibição ${IC.chev}</button></div><p class="ov-out">&nbsp;</p><div style="height:220px"></div>`);
  const out = root.querySelector('.ov-out');
  const say = (it) => { out.textContent = `${it.label}${it.type ? ` → ${it.checked}` : ''}`; };
  createDropdown(root.querySelector('[data-a]'), [
    { html: '<div class="mn-head"><i></i><div><b>Ana Souza</b><small>ana@empresa.com</small></div></div>' }, { sep: true },
    { label: 'Perfil', icon: IC.user, kbd: 'Ctrl P' }, { label: 'Configurações', icon: IC.gear, kbd: 'Ctrl ,' },
    { label: 'Compartilhar', icon: IC.share, sub: [{ label: 'Copiar link', icon: IC.link }, { label: 'Enviar por e-mail', icon: IC.file }, { sep: true }, { label: 'Exportar PDF', icon: IC.file }] },
    { label: 'Faturamento', icon: IC.star, disabled: true }, { sep: true }, { label: 'Sair', icon: IC.out, danger: true },
  ], { onSelect: say });
  createDropdown(root.querySelector('[data-b]'), [
    { heading: 'Mostrar' }, { label: 'Barra lateral', type: 'check', checked: true }, { label: 'Miniaturas', type: 'check' }, { label: 'Linhas de grade', type: 'check', checked: true },
    { sep: true }, { heading: 'Densidade' }, { label: 'Compacta', type: 'radio', group: 'd' }, { label: 'Confortável', type: 'radio', group: 'd', checked: true }, { label: 'Espaçosa', type: 'radio', group: 'd' },
  ], { placement: 'bottom-end', onSelect: say });
}

export const code = `import { createDropdown } from './dropdown-menu.js';

createDropdown(botao, [
  { label: 'Perfil', icon: '…', kbd: 'Ctrl P' },
  { label: 'Compartilhar', sub: [{ label: 'Copiar link' }] },
  { sep: true },
  { label: 'Modo compacto', type: 'check', checked: false },
  { label: 'Sair', danger: true },
], { onSelect: (item) => console.log(item.label) });`;
