import { stack, IC, esc } from './_shared.js';

export const meta = {
  id: 'bottom-nav', name: 'Barra inferior mobile', category: 'navegacao', styles: ['soft'],
  tags: ['bottom nav', 'tab bar', 'barra inferior', 'mobile', 'app', 'fab', 'botao flutuante', 'acoes rapidas', 'celular'],
  description: 'Tab bar de app com indicador deslizante, badge e botão central que abre ações rápidas em leque.',
};

/** createBottomNav(el, { items: [{ id, label, icon, badge? }] (4 itens; FAB fica no meio), actions: [{ label, icon, color }], onChange(id), onAction(label) }) */
export function createBottomNav(root, { items = [], actions = [], value, onChange, onAction } = {}) {
  let cur = value ?? items[0].id;
  const btn = (it) => `<button type="button" class="bn-it" data-id="${it.id}">${IC[it.icon]}${esc(it.label)}${it.badge ? `<span class="dot">${it.badge}</span>` : ''}</button>`;
  const half = Math.ceil(items.length / 2);
  root.insertAdjacentHTML('beforeend', `<div class="bn-scrim"></div><div class="bn-acts">${actions.map((a) => `<button type="button" data-a="${esc(a.label)}" style="--e:${a.color}"><span>${IC[a.icon]}</span>${esc(a.label)}</button>`).join('')}</div>
    <nav class="bnv" aria-label="Abas"><span class="bn-ind"></span>${items.slice(0, half).map(btn).join('')}<div class="bn-fab-w"><button type="button" class="bn-fab" aria-label="Criar" aria-expanded="false">${IC.plus}</button></div>${items.slice(half).map(btn).join('')}</nav>`);
  const nav = root.querySelector('.bnv'), ind = nav.querySelector('.bn-ind'), fab = nav.querySelector('.bn-fab');
  const setFab = (v) => { fab.classList.toggle('open', v); fab.setAttribute('aria-expanded', v); root.querySelector('.bn-acts').classList.toggle('open', v); root.querySelector('.bn-scrim').classList.toggle('open', v); };
  const pick = (id) => {
    cur = id;
    nav.querySelectorAll('.bn-it').forEach((b) => { const on = b.dataset.id === id; b.classList.toggle('on', on); b.toggleAttribute('aria-current', on); if (on) { ind.style.left = `${b.offsetLeft + b.offsetWidth / 2 - 14}px`; b.querySelector('.dot')?.remove(); } });
    onChange?.(id);
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (e.target.closest('.bn-scrim')) return setFab(false); if (!b) return;
    if (b === fab) setFab(!fab.classList.contains('open'));
    else if (b.dataset.a) { setFab(false); onAction?.(b.dataset.a); }
    else if (b.dataset.id) { setFab(false); pick(b.dataset.id); }
  });
  setTimeout(() => pick(cur), 0);
}

export function render(el) {
  const root = stack(el, `<div class="bn-phone"><div class="bn-screen"><div class="bn-page"><h4>Início</h4><div class="nv-ph"><i></i><i></i><i></i><i></i><i></i><i></i></div></div></div></div><p class="nv-out">toque nas abas ou no +</p>`);
  const h = root.querySelector('h4'), o = root.querySelector('.nv-out');
  const items = [{ id: 'inicio', label: 'Início', icon: 'home' }, { id: 'busca', label: 'Buscar', icon: 'search' }, { id: 'chat', label: 'Chat', icon: 'chat', badge: 3 }, { id: 'perfil', label: 'Perfil', icon: 'user' }];
  createBottomNav(root.querySelector('.bn-screen'), {
    items,
    actions: [{ label: 'Foto', icon: 'camera', color: '#ec4899' }, { label: 'Nota', icon: 'edit', color: '#6d5efc' }, { label: 'Evento', icon: 'cal', color: '#10b981' }],
    onChange: (id) => { h.textContent = items.find((i) => i.id === id).label; h.style.animation = 'none'; void h.offsetHeight; h.style.animation = ''; },
    onAction: (a) => { o.textContent = `ação: ${a}`; },
  });
}

export const code = `import { createBottomNav } from './bottom-nav.js';

createBottomNav(telaEl, {
  items: [{ id: 'inicio', label: 'Início', icon: 'home' }, { id: 'chat', label: 'Chat', icon: 'chat', badge: 3 }],
  actions: [{ label: 'Foto', icon: 'camera', color: '#ec4899' }],
  onChange: (id) => navegar(id), onAction: (a) => criar(a),
});`;
