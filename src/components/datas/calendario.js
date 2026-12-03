import { stack, IC, MONTHS, monthHTML, today, same, fmt, out, addMonths } from './_shared.js';

export const meta = {
  id: 'calendario', name: 'Calendário', category: 'datas', styles: ['minimal', 'soft'],
  tags: ['calendario', 'data', 'date picker', 'dia', 'mes', 'ano', 'bloqueados', 'min', 'max', 'teclado'],
  description: 'Escolha de dia com troca animada de mês, salto para meses/anos, dias bloqueados e teclado (setas, PgUp/PgDn).',
};

/** createCalendar(el, { value, min, max, isDisabled(d), onChange(date) }) → { value } */
export function createCalendar(root, { value = null, min, max, isDisabled = () => false, onChange } = {}) {
  let sel = value, view = new Date((sel ?? today()).getFullYear(), (sel ?? today()).getMonth(), 1), mode = 'days', focus = sel ?? today();
  root.innerHTML = `<div class="dt-card cl" tabindex="0" role="application" aria-label="Calendário"><div class="cl-head"><div class="cl-title"></div>
    <button class="dt-ib" type="button" data-nav="-1" aria-label="Anterior">${IC.left}</button><button class="dt-ib" type="button" data-nav="1" aria-label="Próximo">${IC.right}</button></div>
    <div class="cl-body"></div><div class="cl-foot"><span data-lbl></span><button type="button" data-today>Hoje</button></div></div>`;
  const card = root.firstElementChild, body = card.querySelector('.cl-body'), title = card.querySelector('.cl-title');
  const off = (d) => (min && d < min) || (max && d > max) || isDisabled(d);
  const draw = (anim = 0) => {
    const y = view.getFullYear();
    if (mode === 'days') {
      title.innerHTML = `<button type="button" data-mode="months">${MONTHS[view.getMonth()]}</button><button type="button" data-mode="years">${y}</button>`;
      body.innerHTML = monthHTML(view, { title: false, anim, cls: (d) => `${same(d, sel) ? 'sel' : ''} ${off(d) ? 'off' : ''} ${same(d, focus) ? 'kf' : ''}` });
      body.querySelector('.kf')?.setAttribute('tabindex', '0');
    } else if (mode === 'months') {
      title.innerHTML = `<button type="button" data-mode="years">${y}</button>`;
      body.innerHTML = `<div class="cl-mgrid ${anim ? 'cl-anim' : ''}" style="--dx:${anim * 16}px">${MONTHS.map((m, i) => `<button type="button" class="cl-m ${sel && sel.getFullYear() === y && sel.getMonth() === i ? 'sel' : ''} ${today().getFullYear() === y && today().getMonth() === i ? 'cur' : ''}" data-m="${i}">${m.slice(0, 3)}</button>`).join('')}</div>`;
    } else {
      const start = Math.floor(y / 12) * 12;
      title.innerHTML = `<button type="button" disabled style="cursor:default">${start} – ${start + 11}</button>`;
      body.innerHTML = `<div class="cl-mgrid years ${anim ? 'cl-anim' : ''}" style="--dx:${anim * 16}px">${Array.from({ length: 12 }, (_, i) => start + i).map((yy) => `<button type="button" class="cl-m ${sel?.getFullYear() === yy ? 'sel' : ''} ${today().getFullYear() === yy ? 'cur' : ''}" data-y="${yy}">${yy}</button>`).join('')}</div>`;
    }
    card.querySelector('[data-lbl]').textContent = sel ? sel.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Nenhuma data';
  };
  const nav = (d) => { if (mode === 'days') view = addMonths(view, d); else if (mode === 'months') view = new Date(view.getFullYear() + d, view.getMonth(), 1); else view = new Date(view.getFullYear() + d * 12, 0, 1); draw(d); };
  const pick = (d) => { if (off(d)) { card.animate([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], 200); return; } sel = d; focus = d; if (d.getMonth() !== view.getMonth()) view = new Date(d.getFullYear(), d.getMonth(), 1); draw(); onChange?.(d); };
  card.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.nav) nav(+b.dataset.nav);
    else if (b.dataset.mode) { mode = b.dataset.mode; draw(); }
    else if (b.dataset.m) { view = new Date(view.getFullYear(), +b.dataset.m, 1); mode = 'days'; draw(); }
    else if (b.dataset.y) { view = new Date(+b.dataset.y, view.getMonth(), 1); mode = 'months'; draw(); }
    else if (b.dataset.t) pick(new Date(+b.dataset.t));
    else if ('today' in b.dataset) { mode = 'days'; pick(today()); }
  });
  card.addEventListener('keydown', (e) => {
    if (mode !== 'days') return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (step) { e.preventDefault(); focus = new Date(focus.getFullYear(), focus.getMonth(), focus.getDate() + step); }
    else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); focus = new Date(focus.getFullYear(), focus.getMonth() + (e.key === 'PageUp' ? -1 : 1), focus.getDate()); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(focus); return; }
    else return;
    const dir = focus.getMonth() - view.getMonth() + (focus.getFullYear() - view.getFullYear()) * 12;
    if (dir) view = new Date(focus.getFullYear(), focus.getMonth(), 1);
    draw(Math.sign(dir)); body.querySelector('.kf')?.focus();
  });
  draw();
  return { get value() { return sel; }, set value(d) { sel = d; draw(); } };
}

export function render(el) {
  const root = stack(el, `<div data-c></div><p class="dt-out"></p>`);
  const o = root.querySelector('.dt-out'); o.textContent = out(null);
  const t = today();
  createCalendar(root.querySelector('[data-c]'), {
    min: new Date(t.getFullYear() - 1, 0, 1), isDisabled: (d) => d.getDay() === 0 || d.getDay() === 6,
    onChange: (d) => { o.textContent = out(fmt(d)); },
  });
}

export const code = `import { createCalendar } from './calendario.js';

createCalendar(el, {
  min: new Date(), // bloqueia passado
  isDisabled: (d) => d.getDay() === 0, // bloqueia domingos
  onChange: (data) => console.log(data),
});`;
