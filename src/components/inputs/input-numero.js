import { stack, ICONS, out } from './_shared.js';

export const meta = {
  id: 'input-numero', name: 'Input numérico (stepper)', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['input', 'numero', 'stepper', 'quantidade', 'contador', 'incrementar', 'mais', 'menos', 'carrinho'],
  description: 'Botões − e + com repetição ao segurar, mínimo, máximo, passo e setas do teclado.',
};

/** createStepper(el, { value, min, max, step, onChange, size }) */
export function createStepper(root, { value = 0, min = -Infinity, max = Infinity, step = 1, onChange, size = '' } = {}) {
  root.innerHTML = `<div class="num ${size}"><button type="button" data-d="-1" aria-label="Diminuir">${ICONS.minus}</button>
    <input type="number" inputmode="decimal" value="${value}" aria-label="Quantidade"><button type="button" data-d="1" aria-label="Aumentar">${ICONS.plus}</button></div>`;
  const box = root.firstElementChild, input = box.querySelector('input'), [dec, inc] = box.querySelectorAll('button');
  const dp = (String(step).split('.')[1] || '').length;
  const set = (v, dir) => {
    v = Math.min(max, Math.max(min, +(+v).toFixed(dp)));
    if (Number.isNaN(v)) v = Math.max(min, 0);
    const changed = v !== value; value = v; input.value = v;
    dec.disabled = v <= min; inc.disabled = v >= max;
    if (changed && dir) { box.classList.remove('bump-up', 'bump-down'); void box.offsetWidth; box.classList.add(dir > 0 ? 'bump-up' : 'bump-down'); }
    if (changed) onChange?.(v);
  };
  let t1, t2;
  const stop = () => { clearTimeout(t1); clearInterval(t2); };
  box.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const d = +b.dataset.d; set(value + d * step, d);
    t1 = setTimeout(() => { t2 = setInterval(() => set(value + d * step, d), 60); }, 380);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => box.addEventListener(ev, stop));
  box.addEventListener('keydown', (e) => { if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const d = +e.target.dataset.d; set(value + d * step, d); } });
  input.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const d = e.key === 'ArrowUp' ? 1 : -1; set(value + d * step * (e.shiftKey ? 10 : 1), d); } });
  input.addEventListener('change', () => set(input.value));
  set(value);
  return { get value() { return value; }, set value(v) { set(v); } };
}

export function render(el) {
  const root = stack(el, `<div><span class="in-lbl">Quantidade (0–10)</span><div data-a></div></div>
    <div><span class="in-lbl">Peso em kg (passo 0,5)</span><div data-b></div></div><p class="in-out"></p>`);
  const st = { qtd: 1, peso: 2.5 }, o = root.querySelector('.in-out');
  const show = () => { o.textContent = out(st); };
  createStepper(root.querySelector('[data-a]'), { value: 1, min: 0, max: 10, size: 'lg', onChange: (v) => { st.qtd = v; show(); } });
  createStepper(root.querySelector('[data-b]'), { value: 2.5, min: 0, max: 200, step: 0.5, onChange: (v) => { st.peso = v; show(); } });
  show();
}

export const code = `import { createStepper } from './input-numero.js';

createStepper(el, { value: 1, min: 0, max: 10, step: 1, onChange: (v) => console.log(v) });
// Segure o botão para repetir · Shift+↑ soma 10x o passo`;
