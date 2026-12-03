import './dados.css';

const P = (d, w = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  up: P('<path d="M12 19V5M5 12l7-7 7 7"/>'), down: P('<path d="M12 5v14M19 12l-7 7-7-7"/>'),
  sort: P('<path d="M8 9l4-4 4 4M16 15l-4 4-4-4"/>'), chev: P('<path d="M9 6l6 6-6 6"/>', 2.2),
  search: P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'), x: P('<path d="M6 6l12 12M18 6L6 18"/>', 2),
  check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6), plus: P('<path d="M12 5v14M5 12h14"/>', 2.2),
  folder: P('<path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>', 1.7),
  file: P('<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/>', 1.7),
  trash: P('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', 1.7), dl: P('<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>'),
};
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function stack(el, html, cls = '') { el.innerHTML = `<div class="dx-demo ${cls}">${html}</div>`; return el.firstElementChild; }
export const brl = (n, d = 0) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: d, minimumFractionDigits: d });
export const num = (n, d = 0) => n.toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d });
export const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Roda fn uma vez quando el entra na tela */
export function onVisible(el, fn, threshold = 0.3) {
  if (!('IntersectionObserver' in window)) return fn();
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { threshold });
  io.observe(el);
}
/** Anima de 0→1 em ms com ease-out (setTimeout, funciona em aba de fundo) */
export function tween(ms, step) {
  if (reduce()) return step(1);
  const t0 = performance.now();
  const go = () => { const p = Math.min(1, (performance.now() - t0) / ms); step(1 - (1 - p) ** 3); if (p < 1) setTimeout(go, 16); };
  go();
}
export const PEOPLE = [
  ['Ana Souza', 'Design', 'Ativo', 9800, '2023-03-14'], ['Bruno Lima', 'Engenharia', 'Ativo', 14200, '2021-08-02'], ['Carla Mendes', 'Produto', 'Férias', 12500, '2022-01-20'],
  ['Diego Rocha', 'Engenharia', 'Ativo', 16900, '2020-05-11'], ['Elisa Prado', 'Marketing', 'Inativo', 8700, '2024-02-05'], ['Felipe Araújo', 'Vendas', 'Ativo', 7600, '2023-09-30'],
  ['Gabriela Nunes', 'Engenharia', 'Ativo', 18300, '2019-11-18'], ['Heitor Campos', 'Suporte', 'Férias', 5900, '2024-06-01'], ['Isabela Faria', 'Design', 'Ativo', 11100, '2022-07-07'],
  ['João Pedro', 'Vendas', 'Inativo', 6800, '2021-04-22'], ['Karina Teles', 'Produto', 'Ativo', 13400, '2020-10-09'], ['Lucas Moreira', 'Suporte', 'Ativo', 6200, '2023-12-12'],
].map(([nome, area, status, salario, desde], i) => ({ id: i + 1, nome, area, status, salario, desde }));
export const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');
export const GRAD = ['#6d5efc,#ec4899', '#0ea5e9,#10b981', '#f59e0b,#e5484d', '#8b5cf6,#0ea5e9', '#10b981,#84cc16', '#ec4899,#f59e0b'];
export const avatar = (name, i = 0, cls = 'dx-av') => `<span class="${cls}" style="--g:linear-gradient(135deg,${GRAD[i % GRAD.length]})" title="${esc(name)}">${initials(name)}</span>`;
export function onOutside(els, fn) {
  const h = (e) => { if (!els.some((x) => x?.contains(e.target))) fn(e); };
  setTimeout(() => document.addEventListener('pointerdown', h), 0);
  return () => document.removeEventListener('pointerdown', h);
}
