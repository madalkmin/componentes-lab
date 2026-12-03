import { stack, out, esc } from './_shared.js';

export const meta = {
  id: 'tags-coloridas', name: 'Editor de tags coloridas', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['tags', 'etiquetas', 'cores', 'labels', 'chips', 'categorias', 'editor', 'marcadores'],
  description: 'Enter ou vírgula criam a tag com cor automática; clique na tag para trocar a cor; Backspace remove.',
};

const COLORS = ['#6d5efc', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#f97316', '#ef4444', '#ec4899', '#64748b'];

/** createTagEditor(el, { value: [string | { label, color }], onChange }) */
export function createTagEditor(root, { value = [], onChange, placeholder = 'Adicionar tag…' } = {}) {
  let tags = value.map((t, i) => (typeof t === 'string' ? { label: t, color: COLORS[i % COLORS.length] } : t));
  root.innerHTML = `<div class="tg glow"><input placeholder="${placeholder}" aria-label="Nova tag"></div>`;
  const tg = root.firstElementChild, input = tg.querySelector('input');
  let pal = null;
  const closePal = () => { pal?.remove(); pal = null; tg.querySelectorAll('.tag.hot').forEach((t) => t.classList.remove('hot')); };
  const draw = () => {
    tg.querySelectorAll('.tag').forEach((t) => t.remove());
    input.insertAdjacentHTML('beforebegin', tags.map((t, i) => `<span class="tag" style="--t:${t.color}" data-i="${i}">${esc(t.label)}<span class="tag-x" role="button" aria-label="Remover ${esc(t.label)}">×</span></span>`).join(''));
    onChange?.(tags.map((t) => ({ ...t })));
  };
  const add = (raw) => {
    const label = raw.trim(); if (!label) return;
    const dup = tags.findIndex((t) => t.label.toLowerCase() === label.toLowerCase());
    if (dup >= 0) { tg.querySelector(`.tag[data-i="${dup}"]`)?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 300); return; }
    tags.push({ label, color: COLORS[tags.length % COLORS.length] }); draw();
  };
  const remove = (i) => {
    closePal(); const el = tg.querySelector(`.tag[data-i="${i}"]`); el.classList.add('out');
    setTimeout(() => { tags.splice(i, 1); draw(); }, 170);
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(input.value); input.value = ''; }
    if (e.key === 'Backspace' && !input.value && tags.length) remove(tags.length - 1);
  });
  input.addEventListener('paste', (e) => { const t = e.clipboardData.getData('text'); if (t.includes(',')) { e.preventDefault(); t.split(',').forEach(add); } });
  tg.addEventListener('click', (e) => {
    const x = e.target.closest('.tag-x'); if (x) { remove(+x.parentElement.dataset.i); return; }
    if (e.target.closest('.tg-pal')) return;
    const tag = e.target.closest('.tag');
    if (!tag) { closePal(); input.focus(); return; }
    const i = +tag.dataset.i; closePal(); tag.classList.add('hot');
    pal = document.createElement('div'); pal.className = 'tg-pal';
    pal.innerHTML = COLORS.map((c) => `<button type="button" style="--c:${c}" data-c="${c}" class="${c === tags[i].color ? 'on' : ''}" aria-label="Cor ${c}"></button>`).join('');
    pal.style.left = `${tag.offsetLeft}px`; pal.style.top = `${tag.offsetTop + tag.offsetHeight + 6}px`;
    pal.addEventListener('click', (ev) => { const c = ev.target.dataset.c; if (c) { tags[i].color = c; closePal(); draw(); } });
    tg.append(pal);
  });
  const outside = (e) => { if (!root.isConnected) return document.removeEventListener('pointerdown', outside); if (!tg.contains(e.target)) closePal(); };
  document.addEventListener('pointerdown', outside);
  draw();
  return { get value() { return tags.map((t) => ({ ...t })); } };
}

export function render(el) {
  const root = stack(el, `<div data-tg></div><p class="in-out"></p>`);
  const o = root.querySelector('.in-out');
  createTagEditor(root.querySelector('[data-tg]'), { value: ['Design', 'Urgente', 'Frontend'], onChange: (t) => { o.textContent = out(t.map((x) => x.label)); } });
}

export const code = `import { createTagEditor } from './tags-coloridas.js';

createTagEditor(el, { value: ['Design', { label: 'Bug', color: '#ef4444' }], onChange: (tags) => console.log(tags) });`;
