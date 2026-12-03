import { stack, esc, num, onVisible } from './_shared.js';

export const meta = {
  id: 'anel-progresso', name: 'Anel de progresso', category: 'dados', styles: ['minimal', 'soft'],
  tags: ['anel', 'progresso', 'circular', 'donut', 'radial', 'porcentagem', 'meta', 'armazenamento', 'atividade', 'aneis'],
  description: 'Anéis SVG animados com valor no centro, em tamanhos variados, e anéis concêntricos estilo "atividade".',
};

/** ring({ value 0–100, size, stroke, color, label }) → html ; use animateRings(root) depois de inserir */
export function ring({ value = 0, size = 120, stroke = 10, color, label = '', text, cls = '' } = {}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return `<div class="rg ${cls}" role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(label)}" style="--e:${color || 'var(--c-primary)'}">
    <svg width="${size}" height="${size}"><circle class="bg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}"/><circle class="fg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-c="${c}" data-v="${value}"/></svg>
    <div class="rg-in"><b>${text ?? `${num(value)}%`}</b>${label && !cls.includes('sm') ? `<small>${esc(label)}</small>` : ''}</div></div>`;
}
/** rings concêntricos: [{ value, color, label }] */
export function rings(list, { size = 150, stroke = 13, gap = 4 } = {}) {
  return `<div class="rg" style="width:${size}px;height:${size}px">${list.map((it, i) => { const s = size - i * (stroke + gap) * 2;
    return `<div style="position:absolute">${ring({ ...it, size: s, stroke, text: '' }).replace('<div class="rg-in"><b></b><small>' + esc(it.label) + '</small></div>', '')}</div>`; }).join('')}</div>`;
}
export function animateRings(root) {
  const go = () => root.querySelectorAll('circle.fg').forEach((c) => { c.style.strokeDashoffset = +c.dataset.c * (1 - Math.min(100, +c.dataset.v) / 100); });
  onVisible(root, () => setTimeout(go, 30));
}
export function setRing(rg, value) { const c = rg.querySelector('circle.fg'); c.dataset.v = value; c.style.strokeDashoffset = +c.dataset.c * (1 - value / 100); rg.setAttribute('aria-valuenow', value); rg.querySelector('.rg-in b').textContent = `${num(value)}%`; }

export function render(el) {
  const act = [{ value: 82, color: '#e5484d', label: 'Mover' }, { value: 64, color: '#10b981', label: 'Exercício' }, { value: 45, color: '#0ea5e9', label: 'Em pé' }];
  const root = stack(el, `<div class="rg-row">${ring({ value: 72, label: 'da meta', size: 130 })}${ring({ value: 38, label: 'armazenamento', color: '#f59e0b', size: 110, stroke: 8 })}
    <div style="display:grid;gap:8px">${ring({ value: 100, size: 52, stroke: 5, color: '#10b981', cls: 'sm', label: 'Perfil' })}${ring({ value: 25, size: 52, stroke: 5, color: '#e5484d', cls: 'sm', label: 'Tarefas' })}</div>
    <div style="display:grid;justify-items:center;gap:8px">${rings(act)}<div class="ch-leg">${act.map((a) => `<span><i style="--e:${a.color}"></i>${a.label}</span>`).join('')}</div></div></div>
    <div class="rg-act"><button class="dx-btn" data-v="-10">−10</button><button class="dx-btn" data-v="10">+10</button></div>`, 'wide');
  animateRings(root);
  root.querySelector('.rg-act').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; const rg = root.querySelector('.rg'); setRing(rg, Math.max(0, Math.min(100, +rg.getAttribute('aria-valuenow') + +b.dataset.v))); });
}

export const code = `import { ring, rings, animateRings, setRing } from './anel-progresso.js';

el.innerHTML = ring({ value: 72, label: 'da meta', size: 130, color: '#6d5efc' });
animateRings(el);
setRing(el.querySelector('.rg'), 80);`;
