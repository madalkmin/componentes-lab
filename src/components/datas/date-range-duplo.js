import { stack, IC, monthHTML, today, same, between, addMonths, diffDays, iso, out } from './_shared.js';

export const meta = {
  id: 'date-range-duplo', name: 'Reserva (dois meses)', category: 'datas', styles: ['minimal', 'soft'],
  tags: ['reserva', 'hotel', 'check-in', 'check-out', 'passagem', 'viagem', 'dois meses', 'intervalo', 'diarias', 'preco'],
  description: 'Dois meses lado a lado com check-in/check-out, preço por noite em cada dia, mínimo de noites e total.',
};

const price = (d) => { const base = [389, 289, 289, 309, 329, 459, 499][d.getDay()]; return base - ((d.getDate() * 7) % 40); };

/** createBooking(el, { minNights, onChange({ checkin, checkout, nights, total }) }) */
export function createBooking(root, { minNights = 2, onChange } = {}) {
  let ci = null, co = null, hover = null, field = 'ci', view = new Date(today().getFullYear(), today().getMonth(), 1), dx = 0;
  root.innerHTML = `<div class="hotel"><button type="button" data-f="ci"><small>Check-in</small><b></b></button><button type="button" data-f="co"><small>Check-out</small><b></b></button></div>
    <div class="dt-card" style="padding:0"><div class="dp-months"><button class="dt-ib" type="button" data-nav="-1" aria-label="Anterior">${IC.left}</button><button class="dt-ib" type="button" data-nav="1" aria-label="Próximo">${IC.right}</button><div data-m0></div><div data-m1></div></div></div>
    <div class="hotel-sum"><span data-sum></span><b data-total></b></div>`;
  const t = today();
  const draw = () => {
    const end = co ?? (ci && hover && hover > ci ? hover : null);
    const cls = (d) => {
      if (d < t) return 'off';
      const c = []; if (same(d, ci)) c.push('r-start'); if (same(d, end) || (same(d, ci) && !end)) c.push('r-end');
      if (between(d, ci, end)) c.push(co ? 'in' : 'prev');
      if (ci && !co && d > ci && diffDays(ci, d) < minNights) c.push('off');
      if (price(d) < 270) c.push('cheap');
      return c.join(' ');
    };
    const extra = (d) => (d < t ? '' : `<small>${price(d)}</small>`);
    root.querySelector('[data-m0]').innerHTML = monthHTML(view, { cls, extra, hideOut: true, anim: dx });
    root.querySelector('[data-m1]').innerHTML = monthHTML(addMonths(view, 1), { cls, extra, hideOut: true, anim: dx });
    dx = 0;
    const [b0, b1] = root.querySelectorAll('.hotel b');
    b0.textContent = ci ? ci.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Adicionar data'; b0.classList.toggle('ph', !ci);
    b1.textContent = co ? co.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Adicionar data'; b1.classList.toggle('ph', !co);
    root.querySelectorAll('.hotel button').forEach((b) => b.classList.toggle('on', b.dataset.f === field));
    const nights = ci && co ? diffDays(ci, co) : 0;
    let total = 0; for (let i = 0; i < nights; i++) total += price(new Date(ci.getFullYear(), ci.getMonth(), ci.getDate() + i));
    root.querySelector('[data-sum]').textContent = nights ? `${nights} noites · média R$ ${Math.round(total / nights)}/noite` : ci ? `Mínimo de ${minNights} noites` : 'Escolha o check-in';
    root.querySelector('[data-total]').textContent = nights ? total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '';
    return { nights, total };
  };
  root.addEventListener('pointerover', (e) => { const b = e.target.closest('.cl-d'); if (b && ci && !co && +b.dataset.t !== hover?.getTime()) { hover = new Date(+b.dataset.t); draw(); } });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.nav) { const n = addMonths(view, +b.dataset.nav); if (n >= new Date(t.getFullYear(), t.getMonth(), 1)) { view = n; dx = +b.dataset.nav; draw(); } }
    else if (b.dataset.f) { field = b.dataset.f; if (field === 'ci') { co = null; } draw(); }
    else if (b.dataset.t && !b.classList.contains('off')) {
      const d = new Date(+b.dataset.t);
      if (field === 'ci' || !ci || d <= ci) { ci = d; co = null; field = 'co'; }
      else { co = d; field = 'ci'; const r = draw(); onChange?.({ checkin: iso(ci), checkout: iso(co), ...r }); return; }
      draw();
    }
  });
  draw();
}

export function render(el) {
  const root = stack(el, `<div data-b style="display:grid;gap:12px"></div><p class="dt-out"></p>`, 'wide');
  const o = root.querySelector('.dt-out'); o.textContent = out(null);
  createBooking(root.querySelector('[data-b]'), { onChange: (v) => { o.textContent = out(v); } });
}

export const code = `import { createBooking } from './date-range-duplo.js';

createBooking(el, { minNights: 2, onChange: ({ checkin, checkout, nights, total }) => reservar(...) });`;
