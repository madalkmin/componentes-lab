import { stack, IC, slideTo, esc, out } from './_shared.js';

export const meta = {
  id: 'segmented-icones', name: 'Segmented com ícones', category: 'navegacao', styles: ['soft', 'minimal'],
  tags: ['segmented', 'alternar', 'toggle', 'visualizacao', 'grade', 'lista', 'icones', 'botoes agrupados', 'switcher'],
  description: 'Alternador com ícones e pílula deslizante; na versão compacta, só o item ativo revela o texto.',
};

/** createSegIcons(el, { items: [{ id, label, icon }], iconOnly, vivid, onChange(id) }) */
export function createSegIcons(root, { items = [], value, iconOnly = false, vivid = false, label = 'Visualização', onChange } = {}) {
  let cur = value ?? items[0].id;
  root.innerHTML = `<div class="sg ${iconOnly ? 'icon-only' : ''} ${vivid ? 'vivid' : ''}" role="radiogroup" aria-label="${esc(label)}"><span class="sg-ind"></span>${items.map((i) => `<button type="button" role="radio" data-id="${i.id}" aria-label="${esc(i.label)}" title="${iconOnly ? esc(i.label) : ''}">${IC[i.icon]}<span><em>${esc(i.label)}</em></span></button>`).join('')}</div>`;
  const sg = root.firstElementChild, ind = sg.querySelector('.sg-ind');
  const pick = (id, focus) => {
    cur = id;
    sg.querySelectorAll('[role=radio]').forEach((b) => { const on = b.dataset.id === id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    const b = sg.querySelector(`[data-id="${id}"]`);
    slideTo(ind, b, sg); setTimeout(() => slideTo(ind, b, sg), 320);
    onChange?.(id);
  };
  sg.addEventListener('click', (e) => { const b = e.target.closest('[role=radio]'); if (b) pick(b.dataset.id); });
  sg.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault();
    const i = items.findIndex((x) => x.id === cur); pick(items[(i + d + items.length) % items.length].id, true);
  });
  new ResizeObserver(() => slideTo(ind, sg.querySelector(`[data-id="${cur}"]`), sg)).observe(sg);
  pick(cur);
}

export function render(el) {
  const root = stack(el, `<div class="sg-row" data-a></div><div class="sg-row" data-b></div><div class="sg-row" data-c></div><p class="nv-out"></p>`);
  const o = root.querySelector('.nv-out'), show = (id) => { o.textContent = out(id); };
  createSegIcons(root.querySelector('[data-a]'), { items: [{ id: 'grade', label: 'Grade', icon: 'grid' }, { id: 'lista', label: 'Lista', icon: 'list' }, { id: 'agenda', label: 'Agenda', icon: 'cal' }], onChange: show });
  createSegIcons(root.querySelector('[data-b]'), { iconOnly: true, items: [{ id: 'home', label: 'Início', icon: 'home' }, { id: 'busca', label: 'Buscar', icon: 'search' }, { id: 'alertas', label: 'Alertas', icon: 'bell' }, { id: 'perfil', label: 'Perfil', icon: 'user' }], onChange: show });
  createSegIcons(root.querySelector('[data-c]'), { vivid: true, items: [{ id: 'fotos', label: 'Fotos', icon: 'image' }, { id: 'curtidas', label: 'Curtidas', icon: 'heart' }, { id: 'codigo', label: 'Código', icon: 'code' }], onChange: show });
}

export const code = `import { createSegIcons } from './segmented-icones.js';

createSegIcons(el, {
  items: [{ id: 'grade', label: 'Grade', icon: 'grid' }, { id: 'lista', label: 'Lista', icon: 'list' }],
  iconOnly: false, vivid: false,
  onChange: (id) => trocarVisualizacao(id),
});`;
