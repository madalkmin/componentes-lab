import './overlays.css';

const P = (d, w = 1.8) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  x: P('<path d="M6 6l8 8M14 6l-8 8"/>'),
  copy: P('<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2"/>'),
  edit: P('<path d="M12.5 4.5l3 3L7 16H4v-3z"/>'),
  trash: P('<path d="M4 6h12M8 6V4.5h4V6M5.5 6l.8 10h7.4l.8-10"/>'),
  share: P('<path d="M10 3v10M6 7l4-4 4 4M4 12v3a2 2 0 002 2h8a2 2 0 002-2v-3"/>'),
  star: P('<path d="M10 2.8l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.1l5-.7z"/>'),
  user: P('<circle cx="10" cy="7" r="3.2"/><path d="M3.5 17c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/>'),
  gear: P('<circle cx="10" cy="10" r="2.5"/><path d="M10 2.5v2M10 15.5v2M17.5 10h-2M4.5 10h-2M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4M15.3 15.3l-1.4-1.4M6.1 6.1L4.7 4.7"/>'),
  out: P('<path d="M12 4h3a1 1 0 011 1v10a1 1 0 01-1 1h-3M8 14l-4-4 4-4M4 10h9"/>'),
  chev: P('<path d="M7.5 5l5 5-5 5"/>'),
  check: P('<path d="M4.5 10.5l3.5 3.5 7.5-8"/>', 2.2),
  search: P('<circle cx="9" cy="9" r="5.5"/><path d="M13.5 13.5L17 17"/>'),
  plus: P('<path d="M10 4v12M4 10h12"/>'),
  file: P('<path d="M11.5 2.5H6a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V7z"/><path d="M11.5 2.5V7H16"/>'),
  moon: P('<path d="M16 12.5A6.5 6.5 0 017.5 4 6.5 6.5 0 1016 12.5z"/>'),
  home: P('<path d="M3 9l7-6 7 6v8a1 1 0 01-1 1h-4v-5H8v5H4a1 1 0 01-1-1z"/>'),
  alert: P('<path d="M10 3l8 14H2z"/><path d="M10 8v4M10 14.5h.01"/>', 2),
  left: P('<path d="M12.5 5l-5 5 5 5"/>', 2),
  right: P('<path d="M7.5 5l5 5-5 5"/>', 2),
  zoom: P('<circle cx="9" cy="9" r="5.5"/><path d="M13.5 13.5L17 17M9 6.5v5M6.5 9h5"/>'),
  pin: P('<path d="M10 18s6-5.3 6-10a6 6 0 10-12 0c0 4.7 6 10 6 10z"/><circle cx="10" cy="8" r="2.2"/>'),
  link: P('<path d="M8.5 11.5a3.5 3.5 0 005 0l2.5-2.5a3.5 3.5 0 00-5-5L10 5M11.5 8.5a3.5 3.5 0 00-5 0L4 11a3.5 3.5 0 005 5l1-1"/>'),
};
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function stack(el, html, cls = '') { el.innerHTML = `<div class="ov-demo ${cls}">${html}</div>`; return el.firstElementChild; }

/* ---------- Camadas (Esc fecha a de cima) ---------- */
const layers = [];
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && layers.length) { e.preventDefault(); layers[layers.length - 1](); } });
export const pushLayer = (close) => { layers.push(close); return () => { const i = layers.indexOf(close); if (i >= 0) layers.splice(i, 1); }; };

/* ---------- Trava de rolagem ---------- */
let locks = 0;
export function lockScroll() {
  if (!locks++) { const w = innerWidth - document.documentElement.clientWidth; document.documentElement.style.overflow = 'hidden'; document.documentElement.style.paddingRight = `${w}px`; }
  return () => { if (!--locks) { document.documentElement.style.overflow = ''; document.documentElement.style.paddingRight = ''; } };
}

/* ---------- Foco preso ---------- */
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
export function trapFocus(box, initial) {
  const prev = document.activeElement;
  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll(FOCUSABLE)].filter((x) => x.offsetParent !== null);
    if (!f.length) { e.preventDefault(); return; }
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  box.addEventListener('keydown', onKey);
  setTimeout(() => (initial ?? box.querySelector('[autofocus]') ?? box.querySelector(FOCUSABLE) ?? box).focus({ preventScroll: true }), 40);
  return () => { box.removeEventListener('keydown', onKey); prev?.focus?.({ preventScroll: true }); };
}

/* ---------- Posicionamento flutuante (flip + shift) ---------- */
export function position(anchor, float, { placement = 'bottom-start', offset = 8, arrow } = {}) {
  const a = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : anchor;
  const f = float.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, m = 8;
  let [side, align = 'center'] = placement.split('-');
  const opp = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  const space = { top: a.top, bottom: vh - a.bottom, left: a.left, right: vw - a.right };
  const need = side === 'top' || side === 'bottom' ? f.height + offset : f.width + offset;
  if (space[side] < need && space[opp[side]] > space[side]) side = opp[side];
  let x, y;
  if (side === 'top' || side === 'bottom') {
    y = side === 'top' ? a.top - f.height - offset : a.bottom + offset;
    x = align === 'start' ? a.left : align === 'end' ? a.right - f.width : a.left + a.width / 2 - f.width / 2;
  } else {
    x = side === 'left' ? a.left - f.width - offset : a.right + offset;
    y = align === 'start' ? a.top : align === 'end' ? a.bottom - f.height : a.top + a.height / 2 - f.height / 2;
  }
  x = Math.min(Math.max(m, x), vw - f.width - m); y = Math.min(Math.max(m, y), vh - f.height - m);
  float.style.left = `${x}px`; float.style.top = `${y}px`;
  float.dataset.side = side;
  float.style.transformOrigin = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[side] + ' ' + (side === 'top' || side === 'bottom' ? `${a.left + a.width / 2 - x}px` : `${a.top + a.height / 2 - y}px`);
  if (arrow) {
    if (side === 'top' || side === 'bottom') arrow.style.cssText = `left:${Math.min(Math.max(12, a.left + a.width / 2 - x - 6), f.width - 24)}px;${side === 'top' ? 'bottom:-6px' : 'top:-6px'}`;
    else arrow.style.cssText = `top:${Math.min(Math.max(12, a.top + a.height / 2 - y - 6), f.height - 24)}px;${side === 'left' ? 'right:-6px' : 'left:-6px'}`;
  }
  return side;
}

/** Fecha ao clicar fora de qualquer um dos elementos. Retorna o desligador. */
export function onOutside(els, fn) {
  const h = (e) => { if (!els.some((el) => el?.contains(e.target))) fn(e); };
  setTimeout(() => document.addEventListener('pointerdown', h, true), 0);
  return () => document.removeEventListener('pointerdown', h, true);
}

/** Anima saída: adiciona classe e remove após a transição */
export function leave(el, cls = 'out', ms = 220) { el.classList.add(cls); setTimeout(() => el.remove(), ms); }
