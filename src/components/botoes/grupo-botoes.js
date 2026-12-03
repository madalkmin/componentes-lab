import { stack, IC, esc, onOutside } from './_shared.js';

export const meta = {
  id: 'grupo-botoes', name: 'Grupo e split button', category: 'botoes', styles: ['minimal'],
  tags: ['grupo', 'split button', 'botao dividido', 'toolbar', 'alinhamento', 'opcoes', 'menu', 'acao principal', 'toggle'],
  description: 'Grupo de botões toggle (seleção única ou múltipla) e split button: ação principal + menu com alternativas, com teclado completo.',
};

/** buttonGroup(el, { items: [{ id, label, icon }], multi, value, onChange }) */
export function buttonGroup(root, { items = [], multi = false, value = [], label = 'Opções', onChange } = {}) {
  let v = new Set(value);
  root.innerHTML = `<div class="bt-grp" role="group" aria-label="${esc(label)}">${items.map((i) => `<button type="button" data-id="${i.id}" ${i.icon ? `aria-label="${esc(i.label)}" title="${esc(i.label)}"` : ''}>${i.icon || esc(i.label)}</button>`).join('')}</div>`;
  const draw = () => root.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', v.has(b.dataset.id)));
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const id = b.dataset.id;
    if (multi) v.has(id) ? v.delete(id) : v.add(id); else v = new Set([id]);
    draw(); onChange?.(multi ? [...v] : id);
  });
  draw();
}

/** splitButton(el, { label, onClick, options: [{ label, desc, onClick }] }) */
export function splitButton(root, { label, icon = '', onClick, options = [] } = {}) {
  root.innerHTML = `<div class="bt-split"><button type="button" class="bt">${icon}${esc(label)}</button><button type="button" class="bt caret" aria-haspopup="menu" aria-expanded="false" aria-label="Mais opções">${IC.chev}</button></div>`;
  const wrap = root.firstElementChild, caret = wrap.querySelector('.caret');
  let menu, off;
  const close = (focus) => { menu?.remove(); menu = null; off?.(); caret.setAttribute('aria-expanded', false); if (focus) caret.focus(); };
  const open = () => {
    menu = Object.assign(document.createElement('div'), { className: 'bt-menu', role: 'menu', innerHTML: options.map((o, i) => `<button type="button" role="menuitem" data-i="${i}" tabindex="-1">${esc(o.label)}${o.desc ? `<small>${esc(o.desc)}</small>` : ''}</button>`).join('') });
    wrap.append(menu); caret.setAttribute('aria-expanded', true); menu.querySelector('button').focus();
    off = onOutside([menu, caret], () => close());
    menu.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) { options[+b.dataset.i].onClick?.(); close(true); } });
    menu.addEventListener('keydown', (e) => {
      const its = [...menu.querySelectorAll('button')], i = its.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') its[(i + 1) % its.length].focus(); else if (e.key === 'ArrowUp') its.at(i - 1).focus();
      else if (e.key === 'Escape' || e.key === 'Tab') close(e.key === 'Escape'); else return; if (e.key !== 'Tab') e.preventDefault();
    });
  };
  wrap.firstElementChild.addEventListener('click', () => onClick?.());
  caret.addEventListener('click', () => (menu ? close() : open()));
  caret.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' && !menu) { e.preventDefault(); open(); } });
}

const A = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
export function render(el) {
  const root = stack(el, `<div data-a></div><div data-b></div><div data-c></div><p class="bt-out">—</p>`);
  const out = (t) => { root.querySelector('.bt-out').textContent = t; };
  buttonGroup(root.querySelector('[data-a]'), { label: 'Visualização', value: ['sem'], items: [{ id: 'dia', label: 'Dia' }, { id: 'sem', label: 'Semana' }, { id: 'mes', label: 'Mês' }, { id: 'ano', label: 'Ano' }], onChange: (v) => out(`visão: ${v}`) });
  buttonGroup(root.querySelector('[data-b]'), { label: 'Formatação', multi: true, value: ['b'], onChange: (v) => out(`formato: ${v.join(', ') || 'nenhum'}`), items: [
    { id: 'b', label: 'Negrito', icon: A('<path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z"/>') }, { id: 'i', label: 'Itálico', icon: A('<path d="M14 5h-4M14 19h-4M14 5l-4 14"/>') },
    { id: 'u', label: 'Sublinhado', icon: A('<path d="M7 4v7a5 5 0 0010 0V4M5 20h14"/>') }, { id: 's', label: 'Tachado', icon: A('<path d="M5 12h14M16 6.5C15 5 13.6 4.5 12 4.5c-2.5 0-4 1.3-4 3 0 3.5 8 2.5 8 7 0 2-1.8 3.5-4.2 3.5-2 0-3.5-.8-4.3-2.3"/>') }] });
  splitButton(root.querySelector('[data-c]'), { label: 'Publicar', onClick: () => out('publicado'), options: [
    { label: 'Agendar publicação', desc: 'Escolha dia e hora', onClick: () => out('agendar…') }, { label: 'Salvar como rascunho', desc: 'Visível só pra você', onClick: () => out('rascunho salvo') },
    { label: 'Publicar para equipe', desc: 'Só membros do time', onClick: () => out('publicado p/ equipe') }] });
}

export const code = `import { buttonGroup, splitButton } from './grupo-botoes.js';

buttonGroup(el, { items: [{ id: 'dia', label: 'Dia' }, { id: 'sem', label: 'Semana' }], value: ['sem'], onChange: (v) => {} });
splitButton(el2, { label: 'Publicar', onClick: publicar, options: [{ label: 'Agendar', desc: 'Escolha dia e hora', onClick: agendar }] });`;
