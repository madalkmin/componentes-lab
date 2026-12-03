import { stack, IC, esc } from './_shared.js';

export const meta = {
  id: 'menu-radial', name: 'Menu radial', category: 'navegacao', styles: ['soft', 'neo'],
  tags: ['menu radial', 'pie menu', 'circular', 'gestos', 'segurar', 'arrastar', 'fab', 'acoes', 'contexto'],
  description: 'Segure em qualquer ponto e arraste até uma ação: os itens abrem em círculo e o mais próximo da direção é destacado. Também abre em leque pelo botão.',
};

/** createRadial(stage, { items: [{ id, label, icon, color }], radius = 78, onPick(id) }) */
export function createRadial(stage, { items = [], radius = 78, onPick } = {}) {
  const rd = Object.assign(document.createElement('div'), { className: 'rd' });
  const layout = (start = -90, span = 360, R = radius) => {
    const n = items.length, step = span === 360 ? 360 / n : span / (n - 1);
    rd.innerHTML = `<span class="rd-c"></span>${items.map((it, i) => { const a = ((start + i * step) * Math.PI) / 180;
      return `<button type="button" class="rd-it" data-id="${it.id}" aria-label="${esc(it.label)}" data-a="${start + i * step}" style="--x:${Math.cos(a) * R}px;--y:${Math.sin(a) * R}px;--e:${it.color}">${IC[it.icon]}</button>`; }).join('')}<span class="rd-lbl"></span>`;
  };
  stage.append(rd);
  let hot = null, press = null, mode = null;
  const lbl = () => rd.querySelector('.rd-lbl');
  const setHot = (b) => { if (b === hot) return; hot?.classList.remove('hot'); hot = b; b?.classList.add('hot'); lbl().textContent = b?.getAttribute('aria-label') || ''; lbl().classList.toggle('show', !!b); if (b) navigator.vibrate?.(8); };
  const openAt = (x, y, m, start, span, R) => { layout(start, span, R); Object.assign(rd.style, { left: `${x}px`, top: `${y}px` }); void rd.offsetWidth; rd.classList.add('open'); mode = m; };
  const close = () => { rd.classList.remove('open'); setHot(null); mode = null; fab.classList.remove('open'); fab.setAttribute('aria-expanded', false); };
  const pick = (b) => { if (b) onPick?.(b.dataset.id); close(); };
  const fab = Object.assign(document.createElement('button'), { type: 'button', className: 'rd-fab', innerHTML: IC.plus }); fab.setAttribute('aria-label', 'Ações'); fab.setAttribute('aria-expanded', false);
  stage.append(fab);
  const rel = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.rd-fab, .rd-it')) return;
    if (mode) return close();
    const [x, y] = rel(e); press = setTimeout(() => { stage.setPointerCapture(e.pointerId); openAt(x, y, 'hold'); }, 220);
  });
  stage.addEventListener('pointermove', (e) => {
    if (mode !== 'hold') return;
    const [x, y] = rel(e), cx = parseFloat(rd.style.left), cy = parseFloat(rd.style.top), dx = x - cx, dy = y - cy;
    if (Math.hypot(dx, dy) < 24) return setHot(null);
    const a = (Math.atan2(dy, dx) * 180) / Math.PI;
    let best = null, bd = 999;
    rd.querySelectorAll('.rd-it').forEach((b) => { const d = Math.abs(((a - +b.dataset.a + 540) % 360) - 180); if (d < bd) { bd = d; best = b; } });
    setHot(best);
  });
  const up = () => { clearTimeout(press); if (mode === 'hold') pick(hot); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', () => { clearTimeout(press); if (mode === 'hold') close(); });
  stage.addEventListener('contextmenu', (e) => e.preventDefault());
  fab.addEventListener('click', () => {
    if (mode) return close();
    const r = stage.getBoundingClientRect(), f = fab.getBoundingClientRect();
    openAt(f.left - r.left + f.width / 2, f.top - r.top + f.height / 2, 'fab', 175, 100, 145); fab.classList.add('open'); fab.setAttribute('aria-expanded', true);
    rd.querySelector('.rd-it')?.focus();
  });
  rd.addEventListener('click', (e) => { const b = e.target.closest('.rd-it'); if (b && mode === 'fab') pick(b); });
  rd.addEventListener('pointerover', (e) => { if (mode === 'fab') setHot(e.target.closest('.rd-it')); });
  stage.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mode) { close(); fab.focus(); } });
}

export function render(el) {
  const root = stack(el, `<div class="rd-stage"><span>Segure em qualquer ponto e arraste até uma ação<br>ou use o botão +</span></div><p class="nv-out">—</p>`, 'wide');
  const o = root.querySelector('.nv-out');
  const items = [{ id: 'editar', label: 'Editar', icon: 'edit', color: '#6d5efc' }, { id: 'compartilhar', label: 'Compartilhar', icon: 'share', color: '#0ea5e9' }, { id: 'curtir', label: 'Curtir', icon: 'heart', color: '#ec4899' },
    { id: 'foto', label: 'Foto', icon: 'camera', color: '#f59e0b' }, { id: 'excluir', label: 'Excluir', icon: 'trash', color: '#e5484d' }, { id: 'conversar', label: 'Conversar', icon: 'chat', color: '#10b981' }];
  createRadial(root.querySelector('.rd-stage'), { items, onPick: (id) => { o.textContent = `ação: ${items.find((i) => i.id === id).label}`; } });
}

export const code = `import { createRadial } from './menu-radial.js';

createRadial(areaEl, { // areaEl precisa de position: relative
  items: [{ id: 'editar', label: 'Editar', icon: 'edit', color: '#6d5efc' }],
  radius: 78,
  onPick: (id) => executar(id),
});`;
