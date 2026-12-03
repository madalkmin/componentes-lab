import { stack, IC, MONTHS, today, out, pad } from './_shared.js';

export const meta = {
  id: 'month-picker', name: 'Seletor de mês/ano', category: 'datas', styles: ['minimal', 'soft'],
  tags: ['mes', 'ano', 'competencia', 'validade', 'cartao', 'vencimento', 'relatorio mensal', 'mm/aa'],
  description: 'Grade de meses com navegação por ano; variação de validade de cartão (MM/AA) bloqueando o passado.',
};

/** createMonthPicker(el, { value: { y, m }, minPast: false, onChange({ y, m }) }) */
export function createMonthPicker(root, { value = null, blockPast = false, onChange, short = false } = {}) {
  let sel = value, y = sel?.y ?? today().getFullYear(), dx = 0;
  const t = today();
  root.innerHTML = `<div class="dt-card"><div class="cl-head"><div class="cl-title" style="padding-left:6px"><b data-y></b></div>
    <button class="dt-ib" type="button" data-n="-1" aria-label="Ano anterior">${IC.left}</button><button class="dt-ib" type="button" data-n="1" aria-label="Próximo ano">${IC.right}</button></div><div data-g></div></div>`;
  const draw = () => {
    root.querySelector('[data-y]').textContent = y;
    root.querySelector('[data-g]').innerHTML = `<div class="cl-mgrid ${dx ? 'cl-anim' : ''}" style="--dx:${dx * 16}px">${MONTHS.map((m, i) => {
      const past = blockPast && (y < t.getFullYear() || (y === t.getFullYear() && i < t.getMonth()));
      return `<button type="button" class="cl-m ${sel?.y === y && sel?.m === i ? 'sel' : ''} ${t.getFullYear() === y && t.getMonth() === i ? 'cur' : ''}" data-m="${i}" ${past ? 'disabled' : ''}>${short ? pad(i + 1) : m.slice(0, 3)}</button>`;
    }).join('')}</div>`;
    dx = 0;
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) { const ny = y + +b.dataset.n; if (blockPast && ny < t.getFullYear()) return; y = ny; dx = +b.dataset.n; draw(); }
    if (b.dataset.m) { sel = { y, m: +b.dataset.m }; draw(); onChange?.(sel); }
  });
  draw();
  return { get value() { return sel; } };
}

export function render(el) {
  const root = stack(el, `<div><p class="dt-out" style="text-align:left;margin-bottom:6px">Competência do relatório</p><div data-a></div></div>
    <div><p class="dt-out" style="text-align:left;margin-bottom:6px">Validade do cartão (passado bloqueado)</p><div data-b></div></div><p class="dt-out" data-o></p>`);
  const o = root.querySelector('[data-o]'), st = { competencia: null, validade: null };
  const show = () => { o.textContent = out(st); }; show();
  createMonthPicker(root.querySelector('[data-a]'), { onChange: ({ y, m }) => { st.competencia = `${MONTHS[m]}/${y}`; show(); } });
  createMonthPicker(root.querySelector('[data-b]'), { blockPast: true, short: true, onChange: ({ y, m }) => { st.validade = `${pad(m + 1)}/${String(y).slice(2)}`; show(); } });
}

export const code = `import { createMonthPicker } from './month-picker.js';

createMonthPicker(el, { blockPast: true, short: true, onChange: ({ y, m }) => console.log(m + 1, y) });`;
