import { stack, out } from './_shared.js';

export const meta = {
  id: 'slider', name: 'Slider e intervalo', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['slider', 'range', 'intervalo', 'faixa', 'preco', 'volume', 'arrastar', 'min', 'max'],
  description: 'Slider simples ou de intervalo com bolha de valor, passo, teclado e arraste suave.',
};

/** createSlider(el, { min, max, step, value: number | [a, b], format, onChange, ticks }) */
export function createSlider(root, { min = 0, max = 100, step = 1, value = 50, format = (v) => v, onChange, ticks } = {}) {
  const range = Array.isArray(value);
  let vals = range ? [...value] : [value];
  root.innerHTML = `<div class="sl"><div class="sl-track"><div class="sl-fill"></div></div>${vals.map((_, i) =>
    `<div class="sl-thumb" role="slider" tabindex="0" aria-valuemin="${min}" aria-valuemax="${max}" data-i="${i}"><span class="sl-bub"></span></div>`).join('')}</div>
    ${ticks ? `<div class="sl-ticks">${ticks.map((t) => `<span>${format(t)}</span>`).join('')}</div>` : ''}`;
  const sl = root.querySelector('.sl'), fill = sl.querySelector('.sl-fill'), thumbs = [...sl.querySelectorAll('.sl-thumb')];
  const pct = (v) => ((v - min) / (max - min)) * 100;
  const snap = (v) => Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min));
  const paint = () => {
    thumbs.forEach((t, i) => { t.style.left = `${pct(vals[i])}%`; t.setAttribute('aria-valuenow', vals[i]); t.firstElementChild.textContent = format(vals[i]); });
    const a = range ? pct(vals[0]) : 0, b = pct(vals[range ? 1 : 0]);
    fill.style.left = `${a}%`; fill.style.width = `${b - a}%`;
  };
  const set = (i, v) => {
    v = snap(v);
    if (range) v = i === 0 ? Math.min(v, vals[1]) : Math.max(v, vals[0]);
    if (v === vals[i]) return;
    vals[i] = +v.toFixed(6); paint(); onChange?.(range ? [...vals] : vals[0]);
  };
  const fromX = (x) => { const r = sl.getBoundingClientRect(); return min + ((x - r.left) / r.width) * (max - min); };
  let drag = -1;
  sl.addEventListener('pointerdown', (e) => {
    const v = fromX(e.clientX);
    drag = e.target.closest('.sl-thumb') ? +e.target.closest('.sl-thumb').dataset.i
      : range ? (Math.abs(v - vals[0]) <= Math.abs(v - vals[1]) ? 0 : 1) : 0;
    if (range && vals[0] === vals[1]) drag = v < vals[0] ? 0 : 1;
    sl.setPointerCapture(e.pointerId); thumbs[drag].classList.add('drag'); thumbs[drag].focus({ preventScroll: true });
    set(drag, v); e.preventDefault();
  });
  sl.addEventListener('pointermove', (e) => { if (drag >= 0) set(drag, fromX(e.clientX)); });
  const end = () => { if (drag >= 0) thumbs[drag].classList.remove('drag'); drag = -1; };
  sl.addEventListener('pointerup', end); sl.addEventListener('pointercancel', end);
  thumbs.forEach((t, i) => t.addEventListener('keydown', (e) => {
    const big = (max - min) / 10;
    const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big }[e.key];
    if (d) { set(i, vals[i] + d); e.preventDefault(); }
    if (e.key === 'Home') { set(i, min); e.preventDefault(); } if (e.key === 'End') { set(i, max); e.preventDefault(); }
  }));
  paint();
  return { get value() { return range ? [...vals] : vals[0]; } };
}

const brl = (v) => `R$ ${v.toLocaleString('pt-BR')}`;

export function render(el) {
  const root = stack(el, `<div><span class="in-lbl">Volume</span><div data-a></div></div>
    <div><span class="in-lbl">Faixa de preço</span><div data-b></div></div><p class="in-out"></p>`);
  const st = { volume: 60, preco: [200, 800] }, o = root.querySelector('.in-out');
  const show = () => { o.textContent = out(st); };
  createSlider(root.querySelector('[data-a]'), { value: 60, format: (v) => `${v}%`, onChange: (v) => { st.volume = v; show(); } });
  createSlider(root.querySelector('[data-b]'), { min: 0, max: 1000, step: 10, value: [200, 800], format: brl, ticks: [0, 250, 500, 750, 1000], onChange: (v) => { st.preco = v; show(); } });
  show();
}

export const code = `import { createSlider } from './slider.js';

createSlider(el, { min: 0, max: 1000, step: 10, value: [200, 800], format: (v) => 'R$ ' + v });`;
