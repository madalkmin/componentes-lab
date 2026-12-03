import { stack, IC, today, addDays, same, pad, esc } from './_shared.js';

export const meta = {
  id: 'agenda-semanal', name: 'Agenda semanal', category: 'datas', styles: ['minimal', 'soft'],
  tags: ['agenda', 'semana', 'eventos', 'arrastar', 'drag and drop', 'redimensionar', 'calendario', 'reunioes', 'horarios', 'scheduler'],
  description: 'Grade de segunda a sexta com eventos arrastáveis (encaixe de 15 min), redimensionáveis e criação com clique.',
};

const START = 8, END = 19, HOUR = 48, SNAP = 0.25;
const COLORS = ['#6d5efc', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'];
const hm = (t) => `${pad(Math.floor(t))}:${pad(Math.round((t % 1) * 60))}`;
const monday = (d) => addDays(d, -((d.getDay() + 6) % 7));

/** createWeek(el, { events: [{ day: 0-4, start: 9.5, end: 11, title, color }], onChange(events) }) */
export function createWeek(root, { events = [], onChange } = {}) {
  let evs = events.map((e, i) => ({ id: i + 1, ...e })), week = monday(today()), nid = 100;
  root.innerHTML = `<div class="wk"><div class="wk-top"><b data-title></b><button class="dt-btn" type="button" data-today>Hoje</button>
    <button class="dt-ib" type="button" data-w="-1" aria-label="Semana anterior">${IC.left}</button><button class="dt-ib" type="button" data-w="1" aria-label="Próxima semana">${IC.right}</button></div>
    <div class="wk-head"></div><div class="wk-scroll"><div class="wk-body"><div class="wk-times">${Array.from({ length: END - START }, (_, i) => `<div>${i ? `${START + i}:00` : ''}</div>`).join('')}</div>${Array.from({ length: 5 }, (_, d) => `<div class="wk-col" data-d="${d}" style="height:${(END - START) * HOUR}px"></div>`).join('')}</div></div></div>`;
  const wk = root.firstElementChild, cols = [...wk.querySelectorAll('.wk-col')];
  const draw = () => {
    const days = Array.from({ length: 5 }, (_, i) => addDays(week, i));
    wk.querySelector('[data-title]').textContent = `${days[0].toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} – ${days[4].toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    wk.querySelector('.wk-head').innerHTML = `<div></div>${days.map((d) => `<div class="${same(d, today()) ? 'today' : ''}">${d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}<b>${d.getDate()}</b></div>`).join('')}`;
    cols.forEach((c, d) => {
      c.innerHTML = evs.filter((e) => e.day === d).map((e) => `<div class="wk-ev" data-id="${e.id}" style="--e:${e.color};top:${(e.start - START) * HOUR}px;height:${(e.end - e.start) * HOUR - 2}px">
        <b>${esc(e.title)}</b><small>${hm(e.start)} – ${hm(e.end)}</small><span class="rz"></span></div>`).join('');
      const now = new Date(), t = now.getHours() + now.getMinutes() / 60;
      if (same(addDays(week, d), today()) && t >= START && t <= END) c.insertAdjacentHTML('beforeend', `<div class="wk-now" style="top:${(t - START) * HOUR}px"></div>`);
    });
  };
  let drag = null;
  wk.addEventListener('pointerdown', (e) => {
    const ev = e.target.closest('.wk-ev'); if (!ev) return;
    const it = evs.find((x) => x.id === +ev.dataset.id), col = ev.parentElement;
    drag = { it, ev, resize: !!e.target.closest('.rz'), y0: e.clientY, x0: e.clientX, s0: it.start, e0: it.end, d0: it.day, w: col.offsetWidth, moved: false };
    ev.setPointerCapture(e.pointerId); ev.classList.add('drag'); e.preventDefault();
  });
  wk.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dy = Math.round((e.clientY - drag.y0) / HOUR / SNAP) * SNAP, { it } = drag;
    if (Math.abs(e.clientY - drag.y0) + Math.abs(e.clientX - drag.x0) > 3) drag.moved = true;
    if (drag.resize) it.end = Math.min(END, Math.max(it.start + SNAP * 2, drag.e0 + dy));
    else {
      const len = drag.e0 - drag.s0; it.start = Math.min(END - len, Math.max(START, drag.s0 + dy)); it.end = it.start + len;
      it.day = Math.min(4, Math.max(0, drag.d0 + Math.round((e.clientX - drag.x0) / drag.w)));
    }
    if (drag.ev.parentElement !== cols[it.day]) cols[it.day].append(drag.ev);
    Object.assign(drag.ev.style, { top: `${(it.start - START) * HOUR}px`, height: `${(it.end - it.start) * HOUR - 2}px` });
    drag.ev.querySelector('small').textContent = `${hm(it.start)} – ${hm(it.end)}`;
  });
  const end = () => { if (!drag) return; drag.ev.classList.remove('drag'); const moved = drag.moved; drag = null; if (moved) onChange?.(evs.map((x) => ({ ...x }))); draw(); };
  wk.addEventListener('pointerup', end); wk.addEventListener('pointercancel', end);
  wk.addEventListener('dblclick', (e) => {
    const c = e.target.closest('.wk-col'); if (!c || e.target.closest('.wk-ev')) return;
    const y = e.clientY - c.getBoundingClientRect().top, s = Math.min(END - 1, START + Math.floor(y / HOUR / 0.5) * 0.5);
    evs.push({ id: nid++, day: +c.dataset.d, start: s, end: s + 1, title: 'Novo evento', color: COLORS[nid % COLORS.length] }); draw(); onChange?.(evs.map((x) => ({ ...x })));
  });
  wk.querySelector('.wk-top').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.w) week = addDays(week, 7 * +b.dataset.w); else week = monday(today());
    draw();
  });
  draw();
  setTimeout(() => { wk.querySelector('.wk-scroll').scrollTop = HOUR * 0.5; }, 0);
}

export function render(el) {
  const root = stack(el, `<div data-w></div><p class="dt-out">Arraste para mover (inclusive entre dias), puxe a borda de baixo para redimensionar, duplo clique cria</p>`, 'wide');
  createWeek(root.querySelector('[data-w]'), { events: [
    { day: 0, start: 9, end: 10, title: 'Daily do time', color: '#6d5efc' }, { day: 0, start: 14, end: 15.5, title: 'Design review', color: '#ec4899' },
    { day: 1, start: 10.5, end: 12, title: 'Entrevista', color: '#0ea5e9' }, { day: 2, start: 9, end: 10, title: 'Daily do time', color: '#6d5efc' },
    { day: 2, start: 13, end: 14, title: 'Almoço com cliente', color: '#f59e0b' }, { day: 3, start: 15, end: 17, title: 'Workshop de acessibilidade', color: '#10b981' },
    { day: 4, start: 11, end: 12, title: '1:1 com gestor', color: '#0ea5e9' }, { day: 4, start: 16, end: 17, title: 'Retro da sprint', color: '#ec4899' },
  ] });
}

export const code = `import { createWeek } from './agenda-semanal.js';

createWeek(el, {
  events: [{ day: 0, start: 9, end: 10.5, title: 'Daily', color: '#6d5efc' }], // day 0 = segunda
  onChange: (eventos) => salvar(eventos),
});`;
