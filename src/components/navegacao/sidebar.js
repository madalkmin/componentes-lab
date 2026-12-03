import { stack, IC, esc } from './_shared.js';

export const meta = {
  id: 'sidebar', name: 'Menu lateral recolhível', category: 'navegacao', styles: ['minimal', 'soft'],
  tags: ['sidebar', 'menu lateral', 'barra lateral', 'recolher', 'colapsar', 'rail', 'dashboard', 'submenu', 'admin'],
  description: 'Sidebar de dashboard que recolhe para trilho de ícones (com tooltip), submenus em acordeão, badges e perfil no rodapé.',
};

/** createSidebar(el, { brand, sections: [{ title, items: [{ id, label, icon, badge?, children?: [{ id, label }] }] }], onSelect(id) }) */
export function createSidebar(root, { brand = 'Acme', sections = [], value, mini = false, onSelect } = {}) {
  let cur = value ?? sections[0]?.items[0]?.id;
  const item = (it) => it.children
    ? `<button type="button" class="sb-it" data-g="${it.id}" aria-expanded="false" data-tip="${esc(it.label)}">${IC[it.icon]}<span>${esc(it.label)}</span>${IC.down.replace('<svg', '<svg class="chev"')}</button><div class="sb-sub"><div>${it.children.map((c) => `<button type="button" class="sb-it" data-id="${c.id}"><span>${esc(c.label)}</span></button>`).join('')}</div></div>`
    : `<button type="button" class="sb-it" data-id="${it.id}" data-tip="${esc(it.label)}">${IC[it.icon]}<span>${esc(it.label)}</span>${it.badge ? `<span class="bd">${it.badge}</span>` : ''}</button>`;
  root.innerHTML = `<aside class="sb ${mini ? 'mini' : ''}"><div class="sb-head"><span class="sb-logo">◆</span><span>${esc(brand)}</span><button type="button" class="sb-tog" aria-label="Recolher menu">${IC.left}</button></div>
    ${sections.map((s) => `<div class="sb-sec">${esc(s.title)}</div>${s.items.map(item).join('')}`).join('')}
    <div class="sb-foot"><span class="av">AS</span><div>Ana Souza<small>Plano Pro</small></div></div></aside>`;
  const sb = root.firstElementChild;
  const mark = () => sb.querySelectorAll('[data-id]').forEach((b) => { const on = b.dataset.id === cur; b.classList.toggle('on', on); b.toggleAttribute('aria-current', on); });
  let tip;
  const hideTip = () => tip?.remove();
  sb.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('sb-tog')) { sb.classList.toggle('mini'); b.setAttribute('aria-label', sb.classList.contains('mini') ? 'Expandir menu' : 'Recolher menu'); hideTip(); return; }
    if (b.dataset.g) {
      if (sb.classList.contains('mini')) { sb.classList.remove('mini'); }
      const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); b.nextElementSibling.classList.toggle('open', open); return;
    }
    if (b.dataset.id) { cur = b.dataset.id; mark(); onSelect?.(cur); }
  });
  sb.addEventListener('pointerover', (e) => {
    const b = e.target.closest('[data-tip]'); hideTip(); if (!b || !sb.classList.contains('mini')) return;
    const r = b.getBoundingClientRect();
    tip = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'nv-tip', textContent: b.dataset.tip }));
    Object.assign(tip.style, { left: `${r.right + 10}px`, top: `${r.top + r.height / 2}px` });
  });
  sb.addEventListener('pointerleave', hideTip);
  mark();
  return { toggle: () => sb.classList.toggle('mini') };
}

export function render(el) {
  const root = stack(el, `<div class="sbx"><div data-s></div><main class="sb-main"><h4 data-t>Painel</h4><div class="nv-ph"><i></i><i></i><i></i><i></i><i></i></div></main></div>`, 'wide');
  const names = { painel: 'Painel', proj: 'Projetos', msg: 'Mensagens', agenda: 'Agenda', rel: 'Relatórios', 'r-vendas': 'Relatórios · Vendas', 'r-trafego': 'Relatórios · Tráfego', 'r-equipe': 'Relatórios · Equipe', conf: 'Configurações' };
  createSidebar(root.querySelector('[data-s]'), {
    sections: [
      { title: 'Geral', items: [{ id: 'painel', label: 'Painel', icon: 'home' }, { id: 'proj', label: 'Projetos', icon: 'folder' }, { id: 'msg', label: 'Mensagens', icon: 'chat', badge: 4 }, { id: 'agenda', label: 'Agenda', icon: 'cal' }] },
      { title: 'Análise', items: [{ id: 'rel', label: 'Relatórios', icon: 'chart', children: [{ id: 'r-vendas', label: 'Vendas' }, { id: 'r-trafego', label: 'Tráfego' }, { id: 'r-equipe', label: 'Equipe' }] }, { id: 'conf', label: 'Configurações', icon: 'gear' }] },
    ],
    onSelect: (id) => { root.querySelector('[data-t]').textContent = names[id]; },
  });
}

export const code = `import { createSidebar } from './sidebar.js';

createSidebar(el, {
  brand: 'Acme',
  sections: [{ title: 'Geral', items: [
    { id: 'painel', label: 'Painel', icon: 'home', badge: 4 },
    { id: 'rel', label: 'Relatórios', icon: 'chart', children: [{ id: 'vendas', label: 'Vendas' }] },
  ] }],
  onSelect: (id) => navegar(id),
});`;
