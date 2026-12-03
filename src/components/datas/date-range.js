import { stack, IC, monthHTML, today, same, between, addDays, addMonths, diffDays, fmtShort, iso, out, onOutside, MONTHS } from './_shared.js';

export const meta = {
  id: 'date-range', name: 'Seletor de intervalo', category: 'datas', styles: ['minimal', 'soft'],
  tags: ['intervalo', 'periodo', 'range', 'de ate', 'datas', 'filtro', 'relatorio', 'ultimos 7 dias', 'atalhos'],
  description: 'Dois cliques definem início e fim, com prévia ao passar o mouse e atalhos como "Últimos 7 dias".',
};

const PRESETS = () => {
  const t = today(), y = t.getFullYear(), m = t.getMonth();
  return [
    ['Hoje', t, t], ['Ontem', addDays(t, -1), addDays(t, -1)], ['Últimos 7 dias', addDays(t, -6), t], ['Últimos 30 dias', addDays(t, -29), t],
    ['Este mês', new Date(y, m, 1), new Date(y, m + 1, 0)], ['Mês passado', new Date(y, m - 1, 1), new Date(y, m, 0)], ['Este ano', new Date(y, 0, 1), new Date(y, 11, 31)],
  ];
};

/** createDateRange(el, { onChange({ start, end }) }) */
export function createDateRange(root, { onChange, placeholder = 'Selecione um período' } = {}) {
  let start = null, end = null, hover = null, view = new Date(today().getFullYear(), today().getMonth(), 1), dx = 0;
  root.innerHTML = `<div class="dp"><button class="dp-trigger" type="button" aria-haspopup="dialog">${IC.cal}<span data-v></span></button>
    <div class="dp-pop" role="dialog" aria-label="Escolher período"><div class="dp-presets"></div><div class="dp-main"><div class="cl-head"><div class="cl-title" style="padding-left:6px;font-weight:700"></div>
      <button class="dt-ib" type="button" data-nav="-1" aria-label="Mês anterior">${IC.left}</button><button class="dt-ib" type="button" data-nav="1" aria-label="Próximo mês">${IC.right}</button></div>
      <div class="cl-body"></div><div class="cl-foot"><span data-info></span><span><button type="button" data-clear style="color:var(--c-muted)">Limpar</button><button type="button" data-ok>Aplicar</button></span></div></div></div></div>`;
  const dp = root.firstElementChild, body = dp.querySelector('.cl-body');
  let offOut = null;
  const label = () => {
    dp.querySelector('[data-v]').innerHTML = start ? `${fmtShort(start)}<span class="arrow">→</span>${end ? fmtShort(end) : '…'}${end ? `<span class="nights">${diffDays(start, end) + 1} dias</span>` : ''}` : `<span class="ph">${placeholder}</span>`;
  };
  const draw = () => {
    const a = start, b = end ?? (start && hover ? hover : null), [lo, hi] = a && b && b < a ? [b, a] : [a, b];
    dp.querySelector('.cl-title').textContent = `${MONTHS[view.getMonth()]} ${view.getFullYear()}`;
    body.innerHTML = monthHTML(view, { title: false, anim: dx, cls: (d) => {
      const c = [];
      if (same(d, lo)) c.push('r-start'); if (same(d, hi) || (same(d, lo) && !hi)) c.push('r-end');
      if (between(d, lo, hi)) c.push(end ? 'in' : 'prev');
      return c.join(' ');
    } });
    dx = 0;
    const ps = PRESETS();
    dp.querySelector('.dp-presets').innerHTML = ps.map(([n, s, e], i) => `<button type="button" data-p="${i}" class="${same(s, start) && same(e, end) ? 'on' : ''}">${n}</button>`).join('');
    dp.querySelector('[data-info]').textContent = start && end ? `${diffDays(start, end) + 1} dias selecionados` : start ? 'Escolha a data final' : 'Escolha a data inicial';
    label();
  };
  const emit = () => onChange?.({ start: iso(start), end: iso(end) });
  const setOpen = (v) => { dp.classList.toggle('open', v); offOut?.(); offOut = v ? onOutside([dp], () => setOpen(false)) : null; if (v) draw(); };
  dp.querySelector('.dp-trigger').addEventListener('click', () => setOpen(!dp.classList.contains('open')));
  dp.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  body.addEventListener('pointerover', (e) => { const b = e.target.closest('.cl-d'); if (b && start && !end && +b.dataset.t !== hover?.getTime()) { hover = new Date(+b.dataset.t); draw(); } });
  dp.querySelector('.dp-pop').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.nav) { view = addMonths(view, +b.dataset.nav); dx = +b.dataset.nav; draw(); }
    else if (b.dataset.t) {
      const d = new Date(+b.dataset.t);
      if (!start || end) { start = d; end = null; }
      else { if (d < start) [start, end] = [d, start]; else end = d; emit(); }
      draw();
    } else if (b.dataset.p) { const [, s, e2] = PRESETS()[+b.dataset.p]; start = s; end = e2; view = new Date(e2.getFullYear(), e2.getMonth(), 1); draw(); emit(); }
    else if ('clear' in b.dataset) { start = end = null; draw(); emit(); }
    else if ('ok' in b.dataset) setOpen(false);
  });
  label();
  return { get value() { return { start, end }; } };
}

export function render(el) {
  const root = stack(el, `<div data-r></div><p class="dt-out"></p><div style="height:330px"></div>`);
  const o = root.querySelector('.dt-out'); o.textContent = out({ start: null, end: null });
  createDateRange(root.querySelector('[data-r]'), { onChange: (v) => { o.textContent = out(v); } });
}

export const code = `import { createDateRange } from './date-range.js';

createDateRange(el, { onChange: ({ start, end }) => filtrar(start, end) }); // "2026-12-01", "2026-12-07"`;
