import { field, wire, setState, stack, out } from './_shared.js';
import { mask } from './input-mascara.js';

export const meta = {
  id: 'input-data-hora', name: 'Data e hora', category: 'inputs', styles: ['minimal', 'soft'],
  tags: ['data', 'hora', 'date', 'time', 'calendario', 'datepicker', 'agendamento', 'horario', 'mascara'],
  description: 'Digite com máscara ou escolha no mini calendário animado; horários em grade de 30 min.',
};

const CH = (d) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const parse = (v) => { const [d, m, y] = v.split('/').map(Number); const dt = new Date(y, m - 1, d); return v.length === 10 && dt.getDate() === d && dt.getMonth() === m - 1 ? dt : null; };
const same = (a, b) => a && b && a.toDateString() === b.toDateString();

/** createDateTime(el, { onChange({ date, time }) }) */
export function createDateTime(root, { onChange } = {}) {
  const times = Array.from({ length: 30 }, (_, i) => { const m = 8 * 60 + i * 30; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; });
  root.innerHTML = `<div class="dt-row">
    <div class="dt" data-d>${field({ label: 'Data', icon: 'cal', attrs: 'inputmode="numeric" autocomplete="off"' })}<div class="ipop cal"></div></div>
    <div class="dt tm" data-t>${field({ label: 'Hora', icon: 'clock', attrs: 'inputmode="numeric" autocomplete="off"' })}<div class="ipop"><div class="tm-list">${times.map((t) => `<button type="button">${t}</button>`).join('')}</div></div></div></div>`;
  wire(root);
  const dBox = root.querySelector('[data-d]'), tBox = root.querySelector('[data-t]');
  const dIn = dBox.querySelector('input'), tIn = tBox.querySelector('input'), cal = dBox.querySelector('.cal');
  let sel = null, view = new Date(); view.setDate(1);
  const emit = () => onChange?.({ date: sel ? fmt(sel) : null, time: /^\d\d:\d\d$/.test(tIn.value) ? tIn.value : null });
  const drawCal = (dx = 0) => {
    const y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), today = new Date();
    const days = Array.from({ length: 42 }, (_, i) => new Date(y, m, i - first + 1));
    cal.innerHTML = `<div class="cal-head"><b>${view.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b><div class="cal-nav"><button type="button" data-m="-1" aria-label="Mês anterior">${CH('M12.5 5l-5 5 5 5')}</button><button type="button" data-m="1" aria-label="Próximo mês">${CH('M7.5 5l5 5-5 5')}</button></div></div>
      <div class="cal-grid ${dx ? 'cal-anim' : ''}" style="--dx:${dx * 14}px">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((w) => `<span class="wd">${w}</span>`).join('')}
      ${days.map((d) => `<button type="button" class="cal-d ${d.getMonth() !== m ? 'out' : ''} ${same(d, today) ? 'today' : ''} ${same(d, sel) ? 'sel' : ''}" data-t="${d.getTime()}">${d.getDate()}</button>`).join('')}</div>
      <div class="cal-foot"><button type="button" data-today>Hoje</button><button type="button" data-clear style="color:var(--c-muted)">Limpar</button></div>`;
  };
  const sync = (inp) => inp.closest('.fi').classList.toggle('is-filled', !!inp.value);
  const setDate = (d) => { sel = d; dIn.value = d ? fmt(d) : ''; sync(dIn); if (d) view = new Date(d.getFullYear(), d.getMonth(), 1); setState(dIn.closest('.fi'), null); drawCal(); emit(); };
  const toggle = (box, v) => { [dBox, tBox].forEach((b) => b !== box && b.classList.remove('open')); box?.classList.toggle('open', v); };
  dIn.addEventListener('focus', () => { drawCal(); toggle(dBox, true); });
  tIn.addEventListener('focus', () => toggle(tBox, true));
  dIn.addEventListener('input', () => {
    dIn.value = mask(dIn.value, '99/99/9999'); const d = parse(dIn.value);
    if (d) { sel = d; view = new Date(d.getFullYear(), d.getMonth(), 1); drawCal(); emit(); }
  });
  dIn.addEventListener('blur', () => { if (dIn.value && !parse(dIn.value)) setState(dIn.closest('.fi'), 'error', 'Data inválida'); });
  tIn.addEventListener('input', () => {
    let v = mask(tIn.value, '99:99'); const [h, mi] = v.split(':').map(Number);
    if (h > 23) v = '23' + v.slice(2); if (mi > 59) v = v.slice(0, 3) + '59';
    tIn.value = v; emit();
  });
  cal.addEventListener('pointerdown', (e) => e.preventDefault());
  cal.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { view.setMonth(view.getMonth() + +b.dataset.m); drawCal(+b.dataset.m); }
    else if (b.dataset.t) { setDate(new Date(+b.dataset.t)); toggle(dBox, false); tIn.focus(); }
    else if ('today' in b.dataset) { setDate(new Date(new Date().toDateString())); toggle(dBox, false); }
    else if ('clear' in b.dataset) setDate(null);
  });
  const tl = tBox.querySelector('.tm-list');
  tl.addEventListener('pointerdown', (e) => e.preventDefault());
  tl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    tIn.value = b.textContent; sync(tIn); tl.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === b));
    toggle(tBox, false); tIn.blur(); emit();
  });
  const outside = (e) => { if (!root.isConnected) return document.removeEventListener('pointerdown', outside); if (!root.contains(e.target)) toggle(null, false); };
  document.addEventListener('pointerdown', outside);
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Tab') toggle(null, false); });
}

export function render(el) {
  const root = stack(el, `<div data-dt></div><p class="in-out"></p>`);
  const o = root.querySelector('.in-out'); o.textContent = out({ date: null, time: null });
  createDateTime(root.querySelector('[data-dt]'), { onChange: (v) => { o.textContent = out(v); } });
}

export const code = `import { createDateTime } from './input-data-hora.js';

createDateTime(el, { onChange: ({ date, time }) => console.log(date, time) }); // "03/12/2026", "14:30"`;
