import './botoes.css';

const P = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  arrow: P('<path d="M5 12h14M13 6l6 6-6 6"/>'), check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6), x: P('<path d="M6 6l12 12M18 6L6 18"/>', 2.4),
  copy: P('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 012-2h9"/>', 1.8),
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.2 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.1-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>',
  trash: P('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', 1.8), chev: P('<path d="M6 9l6 6 6-6"/>', 2.2),
  send: P('<path d="M4 12l16-8-6 16-3-7z"/>', 1.8), save: P('<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>', 1.8),
  bookmark: P('<path d="M6 4h12v17l-6-4-6 4z"/>', 1.8),
};
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function stack(el, html, cls = '') { el.innerHTML = `<div class="bt-demo ${cls}">${html}</div>`; return el.firstElementChild; }
export const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export function onOutside(els, fn) {
  const h = (e) => { if (!els.some((x) => x?.contains(e.target))) fn(e); };
  setTimeout(() => document.addEventListener('pointerdown', h), 0);
  return () => document.removeEventListener('pointerdown', h);
}
