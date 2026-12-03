import './feedback.css';

const P = (d, w = 2) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  success: P('<path d="M5 10.5l3.2 3.2L15 7"/>', 2.6),
  error: P('<path d="M6.5 6.5l7 7M13.5 6.5l-7 7"/>', 2.6),
  warning: P('<path d="M10 5.5v5.5M10 14.5h.01"/>', 2.8),
  info: P('<path d="M10 9v5.5M10 5.5h.01"/>', 2.8),
  x: P('<path d="M6 6l8 8M14 6l-8 8"/>', 1.8),
  bell: P('<path d="M5 8a5 5 0 0110 0c0 4.5 2 6 2 6H3s2-1.5 2-6M8.5 17a1.7 1.7 0 003 0"/>', 1.7),
  mail: P('<rect x="2.5" y="4" width="15" height="12" rx="2.5"/><path d="M3 5.5l7 5 7-5"/>', 1.7),
  trash: P('<path d="M4 6h12M8 6V4.5h4V6M5.5 6l.8 10h7.4l.8-10"/>', 1.7),
  check: P('<path d="M5 10.5l3.2 3.2L15 7"/>', 2.4),
  cart: P('<path d="M2.5 3h2l2 10h9l1.5-7H6"/><circle cx="8" cy="16.5" r="1"/><circle cx="15" cy="16.5" r="1"/>', 1.7),
};
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const icon = (tone) => `<span class="fb-ic" data-tone="${tone}">${IC[tone] ?? IC.info}</span>`;
export function stack(el, html, cls = '') { el.innerHTML = `<div class="fb-demo ${cls}">${html}</div>`; return el.firstElementChild; }
