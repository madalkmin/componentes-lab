import { stack, field, wire, setState, ICONS } from './_shared.js';

export const meta = {
  id: 'color-picker', name: 'Seletor de cor', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['cor', 'color', 'picker', 'hex', 'paleta', 'swatch', 'tema', 'copiar'],
  description: 'Prévia clicável (seletor nativo), campo HEX validado, paleta pronta e copiar.',
};

const PALETTE = ['#6d5efc', '#3b82f6', '#06b6d4', '#10b981', '#84cc16', '#f59e0b', '#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#64748b', '#111827'];
const norm = (v) => { v = v.trim().replace(/^#?/, '#'); if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + [...v.slice(1)].map((c) => c + c).join(''); return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null; };

/** createColorPicker(el, { value, palette, onChange }) */
export function createColorPicker(root, { value = PALETTE[0], palette = PALETTE, onChange } = {}) {
  root.classList.add("co");
  root.innerHTML = `<div class="co-top"><label class="co-prev" aria-label="Abrir seletor de cor"><input type="color" value="${value}"></label>
    ${field({ label: 'HEX', value, attrs: 'maxlength="7" spellcheck="false" autocomplete="off"', trailing: `<button type="button" class="fi-btn co-copy" aria-label="Copiar">Copiar</button>` })}</div>
    <div class="co-sw">${palette.map((c) => `<button type="button" style="--c:${c}" data-c="${c}" aria-label="${c}"></button>`).join('')}</div>`;
  wire(root);
  const nat = root.querySelector('input[type=color]'), hex = root.querySelector('.fi-input'), fi = root.querySelector('.fi'), copy = root.querySelector('.co-copy');
  const set = (c, from) => {
    value = c; root.style.setProperty('--co', c);
    if (from !== 'hex') hex.value = c; if (from !== 'nat') nat.value = c;
    root.querySelectorAll('.co-sw button').forEach((b) => b.classList.toggle('on', b.dataset.c === c));
    setState(fi, null); fi.classList.add('is-filled'); onChange?.(c);
  };
  nat.addEventListener('input', () => set(nat.value, 'nat'));
  hex.addEventListener('input', () => { const c = norm(hex.value); if (c && hex.value.replace('#', '').length === 6) set(c, 'hex'); });
  hex.addEventListener('blur', () => { const c = norm(hex.value); c ? set(c) : setState(fi, 'error', 'Use o formato #RRGGBB'); });
  root.querySelector('.co-sw').addEventListener('click', (e) => { const c = e.target.dataset.c; if (c) set(c); });
  copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(value); } catch {} copy.textContent = 'Copiado!'; setTimeout(() => (copy.textContent = 'Copiar'), 1200); });
  set(value);
  return { get value() { return value; }, set value(c) { const n = norm(c); if (n) set(n); } };
}

export function render(el) {
  const root = stack(el, `<div data-c></div><p class="in-out"></p>`);
  const o = root.querySelector('.in-out');
  createColorPicker(root.querySelector('[data-c]'), { onChange: (c) => { o.textContent = `valor: "${c}"`; } });
}

export const code = `import { createColorPicker } from './color-picker.js';

createColorPicker(el, { value: '#6d5efc', onChange: (hex) => console.log(hex) });`;
