import { stack, IC, MONTHS, monthHTML, today, same, addMonths, esc } from './_shared.js';

export const meta = {
  id: 'calendario-eventos', name: 'Calendário de eventos', category: 'datas', styles: ['minimal', 'soft'],
  tags: ['calendario', 'eventos', 'agenda', 'mensal', 'compromissos', 'bolinhas', 'lista do dia', 'marcadores'],
  description: 'Mês com bolinhas coloridas por evento e painel lateral com a lista do dia selecionado.',
};

/** createEventCalendar(el, { events: [{ date: Date, title, time, color }] }) */
export function createEventCalendar(root, { events = [] } = {}) {
  let sel = today(), view = new Date(sel.getFullYear(), sel.getMonth(), 1), dx = 0;
  const on = (d) => events.filter((e) => same(e.date, d)).sort((a, b) => a.time.localeCompare(b.time));
  root.innerHTML = `<div class="dt-card ec"><div><div class="cl-head"><div class="cl-title" style="padding-left:6px;font-weight:700;font-size:15px"></div>
    <button class="dt-ib" type="button" data-n="-1" aria-label="Mês anterior">${IC.left}</button><button class="dt-ib" type="button" data-n="1" aria-label="Próximo mês">${IC.right}</button></div><div data-g></div></div><div class="ec-side" aria-live="polite"></div></div>`;
  const draw = () => {
    root.querySelector('.cl-title').textContent = `${MONTHS[view.getMonth()]} ${view.getFullYear()}`;
    root.querySelector('[data-g]').innerHTML = monthHTML(view, { title: false, anim: dx, cls: (d) => (same(d, sel) ? 'sel' : ''),
      extra: (d) => { const es = on(d); return es.length ? `<span class="ec-dots">${es.slice(0, 3).map((e) => `<i style="--e:${e.color}"></i>`).join('')}</span>` : ''; } });
    dx = 0;
    const es = on(sel);
    root.querySelector('.ec-side').innerHTML = `<h4>${sel.toLocaleDateString('pt-BR', { weekday: 'long' })}</h4><small>${sel.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })} · ${es.length || 'nenhum'} evento${es.length === 1 ? '' : 's'}</small>
      ${es.length ? `<ul class="ec-list">${es.map((e, i) => `<li style="--e:${e.color};animation-delay:${i * 50}ms"><div><b>${esc(e.title)}</b><small>${e.time}</small></div></li>`).join('')}</ul>` : '<div class="ec-empty">Dia livre ☀️</div>'}`;
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) { view = addMonths(view, +b.dataset.n); dx = +b.dataset.n; draw(); }
    if (b.dataset.t) { sel = new Date(+b.dataset.t); if (sel.getMonth() !== view.getMonth()) { dx = sel > view ? 1 : -1; view = new Date(sel.getFullYear(), sel.getMonth(), 1); } draw(); }
  });
  draw();
}

export function render(el) {
  const t = today(), d = (n) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + n);
  const root = stack(el, `<div data-c></div>`, 'wide');
  createEventCalendar(root.querySelector('[data-c]'), { events: [
    { date: d(0), title: 'Daily do time', time: '09:00', color: '#6d5efc' }, { date: d(0), title: 'Design review', time: '14:00', color: '#ec4899' }, { date: d(0), title: 'Academia', time: '19:00', color: '#10b981' },
    { date: d(1), title: 'Entrevista', time: '10:30', color: '#0ea5e9' }, { date: d(3), title: 'Aniversário da Ana 🎂', time: 'Dia todo', color: '#f59e0b' },
    { date: d(5), title: 'Deploy v2.0', time: '16:00', color: '#e5484d' }, { date: d(5), title: 'Happy hour', time: '18:30', color: '#f59e0b' },
    { date: d(-2), title: 'Retro da sprint', time: '15:00', color: '#6d5efc' }, { date: d(8), title: 'Viagem', time: '07:00', color: '#0ea5e9' }, { date: d(12), title: 'Workshop', time: '13:00', color: '#10b981' },
  ] });
}

export const code = `import { createEventCalendar } from './calendario-eventos.js';

createEventCalendar(el, { events: [{ date: new Date(2026, 11, 3), title: 'Daily', time: '09:00', color: '#6d5efc' }] });`;
