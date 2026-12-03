import './select.css';

export const meta = {
  id: 'segmented', name: 'Segmented control', category: 'selects', styles: ['minimal', 'soft'],
  tags: ['segmentado', 'toggle', 'abas', 'tabs', 'radio', 'botoes', 'switch', 'opcoes'],
  description: 'Opções lado a lado com indicador deslizante elástico e teclado (setas).',
};

/** createSegmented(el, { options: [{ value, label, icon? }], value, onChange }) */
export function createSegmented(root, { options, value = options[0]?.value, onChange }) {
  root.innerHTML = `<div class="seg" role="radiogroup"><span class="seg-ind"></span>${options.map((o) =>
    `<button type="button" class="seg-btn" role="radio" data-v="${o.value}">${o.icon ?? ''}${o.label}</button>`).join('')}</div>`;
  const seg = root.firstElementChild, ind = seg.querySelector('.seg-ind');
  const btns = [...seg.querySelectorAll('.seg-btn')];
  const set = (v, emit = true) => {
    value = v;
    btns.forEach((b) => { const on = b.dataset.v === String(v); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1;
      if (on) { ind.style.width = `${b.offsetWidth}px`; ind.style.transform = `translateX(${b.offsetLeft}px)`; } });
    if (emit) onChange?.(v);
  };
  seg.addEventListener('click', (e) => { const b = e.target.closest('.seg-btn'); if (b) set(b.dataset.v); });
  seg.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault();
    const i = (btns.findIndex((b) => b.dataset.v === String(value)) + d + btns.length) % btns.length;
    set(btns[i].dataset.v); btns[i].focus();
  });
  requestAnimationFrame(() => set(value, false));
  return { get value() { return value; }, set value(v) { set(v, false); } };
}

const ic = (d) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export function render(el) {
  el.innerHTML = `<div class="seg-demo"><div data-a></div><div data-b></div><p class="cs-demo-out" style="margin:0"></p></div>`;
  const out = el.querySelector('.cs-demo-out');
  const st = { periodo: 'mes', view: 'grade' };
  const show = () => { out.textContent = `valor: ${JSON.stringify(st)}`; };
  createSegmented(el.querySelector('[data-a]'), {
    value: 'mes', onChange: (v) => { st.periodo = v; show(); },
    options: [{ value: 'dia', label: 'Dia' }, { value: 'semana', label: 'Semana' }, { value: 'mes', label: 'Mês' }, { value: 'ano', label: 'Ano' }],
  });
  createSegmented(el.querySelector('[data-b]'), {
    value: 'grade', onChange: (v) => { st.view = v; show(); },
    options: [
      { value: 'lista', label: 'Lista', icon: ic('<path d="M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01"/>') },
      { value: 'grade', label: 'Grade', icon: ic('<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/>') },
      { value: 'quadro', label: 'Quadro', icon: ic('<rect x="3" y="3" width="4" height="14" rx="1.5"/><rect x="8.5" y="3" width="4" height="9" rx="1.5"/><rect x="14" y="3" width="3" height="11" rx="1.5"/>') },
    ],
  });
  show();
}

export const code = `import { createSegmented } from './segmented.js';

createSegmented(el, {
  value: 'mes',
  options: [{ value: 'dia', label: 'Dia' }, { value: 'mes', label: 'Mês' }],
  onChange: (v) => console.log(v),
});`;
