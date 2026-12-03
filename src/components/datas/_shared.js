import './datas.css';

const P = (d, w = 1.9) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  left: P('<path d="M12.5 5l-5 5 5 5"/>'), right: P('<path d="M7.5 5l5 5-5 5"/>'), down: P('<path d="M5 7.5l5 5 5-5"/>'),
  cal: P('<rect x="3" y="4" width="14" height="13" rx="2"/><path d="M3 8h14M7 2.5v3M13 2.5v3"/>', 1.7),
  clock: P('<circle cx="10" cy="10" r="7.5"/><path d="M10 6v4l2.5 2"/>', 1.7),
  x: P('<path d="M6 6l8 8M14 6l-8 8"/>'), plus: P('<path d="M10 4v12M4 10h12"/>'), check: P('<path d="M4.5 10.5l3.5 3.5 7.5-8"/>', 2.2),
  moon: P('<path d="M16 12.5A6.5 6.5 0 017.5 4 6.5 6.5 0 1016 12.5z"/>', 1.7),
};
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function stack(el, html, cls = '') { el.innerHTML = `<div class="dt-demo ${cls}">${html}</div>`; return el.firstElementChild; }
export const out = (v) => `valor: ${JSON.stringify(v)}`;

/* ---------- Utilitários de data ---------- */
export const WD = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
export const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
export const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const today = () => day0(new Date());
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);
export const same = (a, b) => !!a && !!b && a.getTime() === b.getTime();
export const between = (d, a, b) => a && b && d > a && d < b;
export const diffDays = (a, b) => Math.round((day0(b) - day0(a)) / 864e5);
export const pad = (n) => String(n).padStart(2, '0');
export const fmt = (d) => (d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : '');
export const fmtShort = (d) => (d ? d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '') : '');
export const iso = (d) => (d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : null);

/**
 * monthHTML(view, { cls(d) → string, extra(d) → html, hideOut, title })
 * Gera a grade de um mês (6 semanas). Cada dia vira <button class="cl-d" data-t="timestamp">.
 */
export function monthHTML(view, { cls = () => '', extra = () => '', hideOut = false, title = true, anim = 0 } = {}) {
  const y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), t = today();
  const days = Array.from({ length: 42 }, (_, i) => new Date(y, m, i - first + 1));
  return `${title ? `<div class="cl-mtitle">${MONTHS[m]} ${y}</div>` : ''}<div class="cl-grid ${anim ? 'cl-anim' : ''}" style="--dx:${anim * 16}px" role="grid">${WD.map((w) => `<span class="cl-wd">${w}</span>`).join('')}
    ${days.map((d) => { const out = d.getMonth() !== m; if (out && hideOut) return '<span></span>';
      return `<button type="button" class="cl-d ${out ? 'out' : ''} ${same(d, t) ? 'today' : ''} ${cls(d)}" data-t="${d.getTime()}" tabindex="-1" aria-label="${d.toLocaleDateString('pt-BR', { dateStyle: 'full' })}">${d.getDate()}${extra(d)}</button>`; }).join('')}</div>`;
}

/** Fecha ao clicar fora */
export function onOutside(els, fn) {
  const h = (e) => { if (!els.some((el) => el?.contains(e.target))) fn(e); };
  document.addEventListener('pointerdown', h, true);
  return () => document.removeEventListener('pointerdown', h, true);
}
